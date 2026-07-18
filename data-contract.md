# Earth Online Shared Data Contract

## Goal

The desktop widget and the future Agent-side forum should behave as two clients of one Earth Online data layer. They should share posts, reactions, XP scores, PK records, and reminders instead of maintaining two unrelated communities.

## Canonical entities

- `user`: `id`, `displayName`, `title`, `level`, `xp`, `avatar`
- `post`: `id`, `authorId`, `type`, `text`, `createdAt`, `xp`, `reactions`
- `reaction`: `postId`, `userId`, `emoji`, `createdAt`
- `pk_match`: `id`, `leftUserId`, `rightUserId`, `leftScore`, `rightScore`, `status`, `createdAt`
- `memo`: `id`, `ownerId`, `text`, `type`, `dueAt`, `done`, `remindedAt`
- `mission_record`: `id`, `userId`, `missionId`, `proof`, `xp`, `completedAt`

## Current prototype

The widget stores state in browser `localStorage` so it stays dependency-free and low-memory. The community seed data is only a cold-start fallback. It is not a shared database yet.

## Future adapter boundary

Keep UI code dependent on a small repository interface:

```js
posts.list(filter)
posts.create(post)
posts.react(postId, emoji)
pk.createMatch(userId)
pk.leaderboard()
memos.list(ownerId)
memos.upsert(memo)
```

The first remote adapter can target a small API backed by a single database. A Notion adapter can mirror selected forum records, but Notion should not be treated as the real-time PK database: reactions, XP increments, reminders, and match state need transactional writes and conflict handling.

## Sync rules

- `id` is generated once by the canonical data layer and reused by both clients.
- Every write carries `createdAt` and `updatedAt`.
- XP changes are append-only ledger events where possible; do not overwrite totals from two clients.
- The Agent client can read and write the same post and mission records through the adapter.
- Offline widget writes are queued locally and synced when a remote adapter is enabled.
