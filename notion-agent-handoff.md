# 地球 online Notion 接入执行单

> 请另一个智能体按此文档执行。不要把 Notion Token 写入前端代码、Git 或聊天记录。

## 目标

让地球 online 桌面插件与 Notion 云端共享：

- 社区帖子
- 帖子反应
- XP 排行榜
- 后续玩家档案和备忘录

当前插件已经有本地 fallback。Notion 暂时不可用时，不能让页面白屏或丢失本地数据。

## 当前数据库

论坛帖子数据库：

```text
39ffe48eb5f78044a4f6db30c3270950
```

排行榜数据库：

```text
39ffe48eb5f780da844de7a099798098
```

玩家档案数据库：尚未创建。

## 先处理安全问题

集成指南中曾出现过旧 Token。请在 Notion 后台：

1. 找到对应的 Internal Integration。
2. 轮换 / 重新生成 Token。
3. 旧 Token 作废。
4. 新 Token 只放入服务端环境变量 `NOTION_TOKEN`。
5. 不要把 Token 放入 `index.html`、`app.js`、浏览器 localStorage、Git 或回复内容。

## Notion 权限

将以下数据库页面通过 Notion `Connections` 分享给该 Integration：

- 论坛帖子
- 排行榜
- 后续玩家档案

论坛帖子需要读写权限，排行榜至少需要读权限；如果要更新 XP，需要写权限。

## 数据库 Schema

### 论坛帖子

| 属性 | 类型 |
|---|---|
| 名称 | Title |
| 玩家ID | rich_text |
| 等级称号 | rich_text |
| 帖子类型 | select |
| 内容 | rich_text |
| 发布时间 | date |
| 反应 | rich_text，JSON |

帖子类型需要和插件映射：

```text
吐槽工位
今日副本
任务分享
抽象表达
PK 擂台
```

### 排行榜

| 属性 | 类型 |
|---|---|
| 名称 | Title |
| 总经验 | number |
| 等级 | number |
| 称号 | rich_text |
| 本周XP | number |

### 玩家档案，后续创建

| 属性 | 类型 |
|---|---|
| 玩家ID | Title |
| 上班时间 | rich_text |
| 下班时间 | rich_text |
| 总经验值 | number |
| 等级 | number |
| 称号 | rich_text |
| 连续打卡 | number |
| 流失次数 | number |
| 当前任务ID | rich_text |
| 任务截止 | date |
| 便签 | rich_text，JSON |

## 本地代码位置

项目目录：

```text
/Users/wangyiduo/cola/coding-cola/project-20260716-233545-cf3c6524
```

已经存在：

- `index.html`：桌面插件 UI
- `style.css`：紧凑 430px 小窗口样式
- `app.js`：任务、社区、PK、备忘录、本地 fallback
- `server.mjs`：Notion 安全代理
- `data-contract.md`：跨客户端数据契约
- `notion-integration.md`：集成说明

## 运行服务

在项目目录执行：

```bash
export NOTION_TOKEN='新的 Token，只在服务端环境变量中设置'
export NOTION_FORUM_DB='39ffe48eb5f78044a4f6db30c3270950'
export NOTION_LEADERBOARD_DB='39ffe48eb5f780da844de7a099798098'
node server.mjs
```

默认地址：

```text
http://127.0.0.1:4173
```

## 已实现 API

### 健康检查

```text
GET /api/health
```

预期：

```json
{"ok":true,"notionConfigured":true}
```

### 读取论坛

```text
GET /api/forum
```

### 发帖

```text
POST /api/forum
Content-Type: application/json
```

示例：

```json
{
  "title": "吐槽工位 / 深夜幸存者",
  "author": "地球玩家0822",
  "titleTag": "Lv.1 新手观察员",
  "type": "吐槽工位",
  "text": "老板说这个很简单。",
  "time": "2026-07-17T16:00:00+08:00",
  "reactions": {}
}
```

### 读取排行榜

```text
GET /api/leaderboard
```

### 更新排行榜

```text
PATCH /api/leaderboard/{notion_page_id}
Content-Type: application/json
```

示例：

```json
{
  "totalXp": 150,
  "level": 2,
  "title": "初级地球居民",
  "weeklyXp": 50
}
```

## 验收顺序

请严格按以下顺序测试：

1. `GET /api/health` 返回 `notionConfigured: true`。
2. `GET /api/forum` 能返回至少一条 Notion 帖子，或返回空数组但不是权限错误。
3. 在插件社区页发布测试帖子。
4. 回到 Notion 确认测试帖子出现。
5. `GET /api/leaderboard` 能读取排行榜。
6. 更新一个测试玩家的 XP，确认 Notion 对应页面数值改变。
7. 暂时移除 `NOTION_TOKEN`，确认插件仍能打开并使用本地数据。
8. 删除测试帖子，避免污染正式论坛。

## 分工

### 智能体 / 服务端

- 读取和写入 Notion
- 任务生成
- 任务内容评分
- XP 计算和排行榜更新
- 彩蛋触发
- 多端同步
- 冲突处理

### 桌面插件

- 展示任务
- 展示社区和排行榜
- 收集截图 / 文字凭证
- 记录备忘录
- 本地离线缓存
- 调用 `/api` 接口
- Notion 不可用时继续工作

## 重要限制

不要让桌面插件直接调用 Notion API。原因：

- Token 会暴露
- 桌面端和手机 App 都要重复处理权限
- XP 和 PK 更新容易产生覆盖冲突
- 后续切换数据库会变得困难

正确结构：

```text
桌面插件 / 手机 App / Agent
              ↓
        Earth Online API
              ↓
            Notion
```

玩家档案数据库创建后，再把行业、上班时间、等级、XP、连续打卡和备忘录从 localStorage 逐步迁移到云端。
