# Notion Integration Runbook

## Security first

The integration guide contains a Notion token. Do not place that token in `index.html`, `app.js`, Git, or a browser bundle. Because it was shared in a document, rotate it in Notion before using the integration in a real environment, then store the replacement only in `NOTION_TOKEN`.

## Start the proxy

From this directory:

```bash
export NOTION_TOKEN='replace-with-a-rotated-token'
export NOTION_FORUM_DB='39ffe48eb5f78044a4f6db30c3270950'
export NOTION_LEADERBOARD_DB='39ffe48eb5f780da844de7a099798098'
node server.mjs
```

The widget is served at `http://127.0.0.1:4173`. Without `NOTION_TOKEN`, the proxy remains in fallback mode and the widget continues to use localStorage.

## Notion permissions

Share the Forum Posts and Leaderboard database pages with the Notion integration. The integration needs read/write access for posts and read access for rankings. The Player Profiles database is not wired yet because the guide marks it as pending creation.

## Implemented endpoints

- `GET /api/health`
- `GET /api/forum`
- `POST /api/forum`
- `GET /api/leaderboard`

The browser client calls these endpoints opportunistically. A failed remote request never clears local posts or local leaderboard data.

## Next remote step

Add `PATCH /api/leaderboard/:pageId` only after deciding how XP writes are serialized. For real PK and XP, use an append-only event or a small transactional API in front of Notion; do not let two clients overwrite the same XP total concurrently.
