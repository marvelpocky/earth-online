# 公网内测部署

## 推荐：Render 在线版本

Render 适合当前 Beta，因为它可以运行 `server.mjs`，并且把 Notion Token 放在服务端环境变量里。

1. 在 GitHub 创建一个私有仓库，把项目代码上传进去。
2. 打开 Render，使用 GitHub 登录。
3. 选择 `New` → `Web Service`。
4. 选择地球 online 项目仓库。
5. 配置：
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: `Free` 或最低配置
6. 在 Environment Variables 添加：

```text
NOTION_TOKEN=轮换后的新 Token
NOTION_FORUM_DB=39ffe48eb5f78044a4f6db30c3270950
NOTION_LEADERBOARD_DB=39ffe48eb5f780da844de7a099798098
```

7. 点击部署。
8. Render 会生成类似下面的地址：

```text
https://earth-online-beta.onrender.com
```

把下面两个地址放进 X Work 智能体：

```text
在线体验：https://earth-online-beta.onrender.com/index.html
手机体验：https://earth-online-beta.onrender.com/mobile.html
```

## GitHub Release 下载包

GitHub 不适合作为论坛，但适合存放版本压缩包：

1. 创建一个 GitHub 仓库。
2. 不要提交 `.env` 或 Token。
3. 创建版本标签，例如 `v0.1.0-beta`。
4. 打开 GitHub 的 `Releases` → `Draft a new release`。
5. 上传 `earth-online-desktop-beta-20260718.zip`。
6. 发布后复制 `Assets` 里的下载地址。

GitHub Release 下载地址通常类似：

```text
https://github.com/你的账号/仓库/releases/download/v0.1.0-beta/earth-online-desktop-beta-20260718.zip
```

## 选择哪个链接给用户

优先给智能体放在线体验链接，因为用户不需要安装 Node.js：

```text
https://earth-online-beta.onrender.com/index.html
```

压缩包链接只给需要本地运行或开发测试的人。

## 安全检查

- Notion Token 只能写在 Render 的 Environment Variables。
- 不要把 Token 写进 GitHub。
- 公网内测前增加邀请码或白名单。
- 如果使用 Render 免费服务，长时间没有访问后可能休眠，第一次打开会慢一些。
