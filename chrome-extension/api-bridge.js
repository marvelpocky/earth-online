// API Bridge — 劫持 fetch 请求，路由到 Render 服务器
window.__EO_RENDER = 'https://earth-online-ic7i.onrender.com';

const _origFetch = window.fetch;
window.fetch = function(url, options) {
  // 相对路径 API 请求代理到 Render 服务器
  if (typeof url === 'string' && url.startsWith('/api/')) {
    url = window.__EO_RENDER + url;
  }
  return _origFetch(url, options);
};
