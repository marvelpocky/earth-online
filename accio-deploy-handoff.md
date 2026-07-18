# 请 Accio Work 执行：地球 online 桌面插件公网内测部署

你现在负责把地球 online 桌面插件部署成可以给朋友和内测用户访问的公网版本，并生成可以放回 X Work 智能体的在线体验链接和下载链接。

请不要只给方案，请直接执行；如果某一步需要账号授权，再明确告诉我需要我点击哪里。

## 一、项目目标

地球 online 是一个面向所有电脑工作者的轻量桌面插件，同时有手机 Web 入口。

需要交付：

1. 一个公网 HTTPS 在线体验地址。
2. 一个手机端公网体验地址。
3. 一个桌面插件 Beta 压缩包下载地址。
4. Notion 论坛和排行榜继续由服务端代理访问。
5. Notion Token 绝不能暴露给浏览器用户。

## 二、项目目录

本地项目目录：

```text
/Users/wangyiduo/cola/coding-cola/project-20260716-233545-cf3c6524
```

核心文件：

```text
index.html
style.css
app.js
server.mjs
package.json
render.yaml
listenhub-20260716-235505-as9js5.png
mobile.html
mobile.css
mobile.js
```

部署说明：

```text
public-deploy-guide.md
release-readme.md
notion-integration.md
```

本地压缩包：

```text
releases/earth-online-desktop-beta-20260718.zip
```

## 三、安全要求

集成指南中曾经出现过旧 Notion Token。不要复用、复制或写入旧 Token。

请执行以下安全流程：

1. 在 Notion 后台轮换旧 Token。
2. 将新 Token 只保存到 Render 的环境变量 `NOTION_TOKEN`。
3. 不要把 Token 写入：
   - `index.html`
   - `app.js`
   - `server.mjs`
   - GitHub 文件
   - 压缩包
   - 浏览器 localStorage
   - 聊天消息
4. 如果无法安全获得新 Token，先暂停部署，不要把 Token 写进代码。

论坛数据库 ID：

```text
39ffe48eb5f78044a4f6db30c3270950
```

排行榜数据库 ID：

```text
39ffe48eb5f780da844de7a099798098
```

## 四、部署到 Render

推荐使用 Render，因为项目已经有 Node 服务端代理，入口是 `server.mjs`。

### Render 服务配置

如果使用 `render.yaml`，按文件配置；否则手动填写：

```text
Runtime: Node
Build Command: npm install
Start Command: npm start
```

环境变量：

```text
NOTION_TOKEN=轮换后的新 Token
NOTION_FORUM_DB=39ffe48eb5f78044a4f6db30c3270950
NOTION_LEADERBOARD_DB=39ffe48eb5f780da844de7a099798098
```

不要把 `NOTION_TOKEN` 设置为公开变量，也不要在部署日志中打印它。

### Render 部署完成后的检查

访问：

```text
https://你的服务地址.onrender.com/api/health
```

预期：

```json
{"ok":true,"notionConfigured":true}
```

然后检查：

```text
https://你的服务地址.onrender.com/index.html
https://你的服务地址.onrender.com/mobile.html
https://你的服务地址.onrender.com/api/forum
https://你的服务地址.onrender.com/api/leaderboard
```

## 五、必须验收的功能

### 桌面端

1. 页面可以打开。
2. 430px 窄窗口可用。
3. 浏览器拖动放大后恢复宽屏双栏。
4. 全屏时没有内容被锁在 430px 内。
5. 首次打开进入设置页。
6. 可以选择岗位 / 行业偏向。
7. 可以设置任务刷新时间。
8. 可以设置备忘录、任务和社区提醒。
9. 任务没有凭证时不能完成。
10. 提交文字凭证后可以完成任务。
11. 完成任务后 XP、能量、连续上线、任务记录变化。
12. 顶部“任务记录”可以打开独立页面。
13. 社区可以读到 Notion 帖子。
14. 发帖后 Notion 论坛数据库出现新帖子。
15. 排行榜可以读取。
16. 备忘录可以添加、完成、删除和提醒。

### 手机端

1. `mobile.html` 可以打开。
2. 可以看到今日任务、XP、能量和连续上线。
3. 可以提交手机端文字凭证。
4. 可以切换任务。
5. 可以请求通知权限。
6. 可以读取论坛动态。
7. 可以进入桌面端完整页面。

## 六、发布下载包

GitHub 不作为正式论坛，但可以作为 Beta 压缩包下载地址。

请执行：

1. 创建 GitHub 仓库。
2. 不要提交 Token、`.env` 或任何凭据。
3. 上传安全代码。
4. 创建 Release：

```text
Tag: v0.1.0-beta
Title: Earth Online Desktop Beta
```

5. 上传：

```text
releases/earth-online-desktop-beta-20260718.zip
```

6. 发布 Release。
7. 复制下载资产的 HTTPS 地址。

下载链接格式通常是：

```text
https://github.com/账号/仓库/releases/download/v0.1.0-beta/earth-online-desktop-beta-20260718.zip
```

## 七、返回给 X Work 智能体的文案

部署成功后，把真实地址替换到下面模板：

```text
地球 online 桌面插件 Beta 已开放体验。

电脑端在线体验：
https://你的Render地址.onrender.com/index.html

手机端在线体验：
https://你的Render地址.onrender.com/mobile.html

桌面插件 Beta 下载：
https://github.com/账号/仓库/releases/download/v0.1.0-beta/earth-online-desktop-beta-20260718.zip

电脑端适合在工作时使用，包含今日任务、真实成果凭证、备忘录、提醒、社区和 PK。
手机端适合离开电脑后继续完成任务和接收提醒。
首次使用请先完成“我的设定”。
```

## 八、内测安全限制

第一版公网内测不要直接完全公开 API。至少增加一种访问保护：

- 邀请码
- 测试白名单
- 简单登录
- 一次性邀请链接

如果当前无法马上加鉴权，至少：

- 不公开 `/api` 详细错误
- 限制发帖频率
- 限制排行榜写入
- 不允许前端直接修改任意玩家 XP
- 监控 Render 日志和 Notion API 使用量

## 九、最终报告格式

执行完成后，请只返回以下信息：

```text
部署状态：成功 / 失败
Render 在线地址：
桌面端地址：
手机端地址：
健康检查结果：
Notion 论坛读取：成功 / 失败
Notion 发帖写入：成功 / 失败
Notion 排行榜读取：成功 / 失败
GitHub Release 下载地址：
是否发现问题：
需要我手动授权的步骤：
```

不要在报告中输出 Notion Token。
