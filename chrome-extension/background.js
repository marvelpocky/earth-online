// 地球Online Chrome Extension · Service Worker
// 点击工具栏图标 → 打开侧边栏面板
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// 定时任务提醒 (每 10 分钟检查一次)
chrome.alarms.create('task-check', { periodInMinutes: 10 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'task-check') {
    chrome.storage.local.get(['taskRefreshTime', 'taskReminder'], (data) => {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const refreshTime = data.taskRefreshTime || '09:00';
      const [rh, rm] = refreshTime.split(':').map(Number);
      const refreshMinutes = rh * 60 + rm;
      
      if (currentMinutes >= refreshMinutes && currentMinutes < refreshMinutes + 15) {
        const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
        chrome.storage.local.get(['lastNotifyDate'], (d) => {
          if (d.lastNotifyDate !== today && data.taskReminder !== false) {
            chrome.notifications.create('task-refresh', {
              type: 'basic',
              iconUrl: 'icons/icon128.png',
              title: '地球Online · 任务已刷新',
              message: '今天的任务已经准备好了，打开面板看看吧。'
            });
            chrome.storage.local.set({ lastNotifyDate: today });
          }
        });
      }
    });
  }
});

// 安装/更新时打开欢迎页
chrome.runtime.onInstalled.addListener(() => {
  chrome.notifications.create('welcome', {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: '地球Online 已就绪',
    message: '点击工具栏图标打开面板，开始今天的任务吧。'
  });
});
