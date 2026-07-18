const $ = id => document.getElementById(id);
const toast = message => {
  const node = $('mobileToast');
  node.textContent = message;
  node.classList.add('show');
  setTimeout(() => node.classList.remove('show'), 2200);
};
const saved = JSON.parse(localStorage.getItem('earth-online-state') || '{}');
let xp = Number(saved.xp || 0);
let energy = Number(saved.energy ?? 72);
let streak = Number(saved.streak || 0);
const taskPool = [
  ['给自己留一句话', '写下现在最需要被记住的一件小事，让今天留下一个轻微但真实的坐标。'],
  ['完成一次小小的照顾', '喝一杯水，走到窗边看一分钟，再回来继续今天的轨道。'],
  ['整理一个生活角落', '拍下或写下一个你今天变得更清楚的小地方。']
];
let task = taskPool[Math.floor(Math.random() * taskPool.length)];
function render() {
  $('mobileXp').textContent = xp;
  $('mobileEnergy').textContent = energy;
  $('mobileStreak').textContent = streak;
  $('mobileTaskTitle').textContent = task[0];
  $('mobileTaskDescription').textContent = task[1];
  const today = new Date().toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' });
  $('mobileDate').textContent = `EARTH / ${today.toUpperCase()}`;
}
function save() {
  localStorage.setItem('earth-online-state', JSON.stringify({ ...saved, xp, energy, streak }));
}
async function loadPosts() {
  try {
    const result = await fetch('/api/forum').then(response => response.json());
    if (!result.ok || !result.posts?.length) return;
    $('mobilePosts').innerHTML = result.posts.slice(0, 3).map(post => `
      <article class="feed-item">
        <b>${post.author || '地球居民'} <span>${post.type || '动态'}</span></b>
        <p>${post.text || ''}</p>
      </article>`).join('');
  } catch {}
}
$('mobileReroll').onclick = () => {
  task = taskPool[Math.floor(Math.random() * taskPool.length)];
  $('mobileProof').value = '';
  render();
  toast('已切换一条生活任务');
};
$('mobileComplete').onclick = () => {
  if ($('mobileProof').value.trim().length < 4) {
    toast('先留下真实完成结果');
    return;
  }
  xp += 28;
  energy = Math.max(0, energy - 4);
  streak += 1;
  save();
  $('mobileProof').value = '';
  render();
  toast('任务完成，地球记住了这次行动');
};
$('mobileNotify').onclick = async () => {
  if (!('Notification' in window)) {
    toast('当前浏览器不支持系统提醒');
    return;
  }
  const permission = await Notification.requestPermission();
  toast(permission === 'granted' ? '提醒已开启' : '提醒权限未开启');
};
document.querySelectorAll('[data-action]').forEach(button => {
  button.onclick = () => {
    const action = button.dataset.action;
    if (action === 'desktop') location.href = '/index.html';
    if (action === 'community') location.href = '/index.html#community';
    if (action === 'memo') location.href = '/index.html#memo';
    if (action === 'pk') toast('PK 入口将在社区中开放');
  };
});
render();
loadPosts();
