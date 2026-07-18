# 地球 online 桌面插件 / Beta

这是地球 online 桌面插件的浏览器内测包。它可以作为窄窗口使用，也可以拖动放大或全屏使用。

## 快速打开

如果使用已经部署好的地址，直接打开：

```text
/index.html
```

手机体验入口：

```text
/mobile.html
```

## 本地启动

需要 Node.js 18 或更新版本：

```bash
export NOTION_TOKEN='只在服务端设置的新 Token'
export NOTION_FORUM_DB='39ffe48eb5f78044a4f6db30c3270950'
export NOTION_LEADERBOARD_DB='39ffe48eb5f780da844de7a099798098'
node server.mjs
```

然后打开：

```text
http://127.0.0.1:4173/index.html
```

没有配置 `NOTION_TOKEN` 时，应用会使用本地 fallback，不会把前端弄坏。

## 桌面端功能

- 不限行业的今日任务
- 截图 / 文字成果凭证
- XP、能量、连续上线
- 独立任务记录
- 彩蛋任务和长期协议
- 普通 / 剧情 / 生存 / 通关模式
- 社区发帖、反应、排行榜和 PK
- 桌面备忘录和浏览器提醒
- 首次设置、岗位偏向和任务刷新时间
- 430px 窄窗、宽屏和全屏自适应

## 安全

不要把 Notion Token 写入 `index.html`、`app.js`、localStorage 或公开下载包。正式内测时请配置邀请码 / 白名单后再公开服务地址。
