import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 4174);
const notionToken = process.env.NOTION_TOKEN;
const notionVersion = '2022-06-28';
const forumDb = process.env.NOTION_FORUM_DB || '39ffe48eb5f780da844de7a099798098';
const leaderboardDb = process.env.NOTION_LEADERBOARD_DB || '39ffe48eb5f78044a4f6db30c3270950';

const json = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};

async function notion(path, options = {}) {
  if (!notionToken) throw new Error('NOTION_TOKEN is not configured');
  const response = await fetch(`https://api.notion.com/v1${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${notionToken}`, 'Content-Type': 'application/json', 'Notion-Version': notionVersion, ...(options.headers || {}) }
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || `Notion request failed: ${response.status}`);
  return body;
}

function richText(value) { return { rich_text: [{ text: { content: value } }] }; }
function title(value) { return { title: [{ text: { content: value } }] }; }
function textProperty(properties, name) { return properties?.[name]?.rich_text?.[0]?.plain_text || properties?.[name]?.title?.[0]?.plain_text || ''; }
function selectProperty(properties, name) { return properties?.[name]?.select?.name || ''; }
function numberProperty(properties, name) { return properties?.[name]?.number || 0; }
function pageToPost(page) {
  const p = page.properties || {};
  return { id: page.id, author: textProperty(p, '玩家ID') || '地球居民', title: textProperty(p, '名称') || '地球信号', titleTag: textProperty(p, '等级称号'), type: selectProperty(p, '帖子类型') || '吐槽工位', text: textProperty(p, '内容'), time: p['发布时间']?.date?.start || page.created_time, reactions: (() => { try { return JSON.parse(textProperty(p, '反应') || '{}'); } catch { return {}; } })() };
}
function pageToRank(page) {
  const p = page.properties || {};
  return { id: page.id, name: textProperty(p, '名称') || '地球居民', xp: numberProperty(p, '总经验'), level: numberProperty(p, '等级'), title: textProperty(p, '称号'), weeklyXp: numberProperty(p, '本周XP') };
}

async function handleApi(req, res, url) {
  try {
    if (req.method === 'GET' && url.pathname === '/api/health') return json(res, 200, { ok: true, notionConfigured: Boolean(notionToken) });
    if (req.method === 'GET' && url.pathname === '/api/forum') {
      const data = await notion(`/databases/${forumDb}/query`, { method: 'POST', body: JSON.stringify({ page_size: 20, sorts: [{ timestamp: 'created_time', direction: 'descending' }] }) });
      return json(res, 200, { ok: true, posts: data.results.map(pageToPost) });
    }
    if (req.method === 'POST' && url.pathname === '/api/forum') {
      const input = await readBody(req);
      const data = await notion('/pages', { method: 'POST', body: JSON.stringify({ parent: { database_id: forumDb }, properties: { 名称: title(input.title || '地球信号'), 玩家ID: richText(input.author || '地球居民'), 等级称号: richText(input.titleTag || 'Lv.1 新手观察员'), 帖子类型: { select: { name: input.type || '吐槽工位' } }, 内容: richText(input.text || ''), 发布时间: { date: { start: input.time || new Date().toISOString() } }, 反应: richText(JSON.stringify(input.reactions || {})) } }) });
      return json(res, 201, { ok: true, post: pageToPost(data) });
    }
    if (req.method === 'PATCH' && url.pathname.startsWith('/api/leaderboard/')) {
      const pageId = url.pathname.split('/').pop();
      const input = await readBody(req);
      const properties = {};
      if (typeof input.totalXp === 'number') properties['总经验'] = { number: input.totalXp };
      if (typeof input.level === 'number') properties['等级'] = { number: input.level };
      if (typeof input.title === 'string') properties['称号'] = richText(input.title);
      if (typeof input.weeklyXp === 'number') properties['本周XP'] = { number: input.weeklyXp };
      const data = await notion(`/pages/${pageId}`, { method: 'PATCH', body: JSON.stringify({ properties }) });
      return json(res, 200, { ok: true, ranking: pageToRank(data) });
    }
    if (req.method === 'GET' && url.pathname === '/api/leaderboard') {
      const data = await notion(`/databases/${leaderboardDb}/query`, { method: 'POST', body: JSON.stringify({ page_size: 20, sorts: [{ property: '总经验', direction: 'descending' }] }) });
      return json(res, 200, { ok: true, rankings: data.results.map(pageToRank) });
    }
    return json(res, 404, { ok: false, error: 'Unknown API route' });
  } catch (error) {
    return json(res, 503, { ok: false, error: error.message, fallback: true });
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => { let raw = ''; req.on('data', chunk => { raw += chunk; if (raw.length > 1024 * 1024) reject(new Error('Request too large')); }); req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch (error) { reject(error); } }); req.on('error', reject); });
}

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8' };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  const requested = url.pathname === '/' ? '/index.html' : url.pathname;
  const file = join(root, normalize(requested).replace(/^\.\.(?:[\\/]|$)/, ''));
  try { const fileStat = await stat(file); if (!fileStat.isFile()) throw new Error('not file'); const body = await readFile(file); res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end('Not found'); }
});
server.listen(port, () => console.log(`Earth Online widget: http://127.0.0.1:${port} (Notion proxy ${notionToken ? 'configured' : 'fallback mode'})`));
