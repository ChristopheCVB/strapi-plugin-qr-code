# QR code plugin playground

This private Strapi app uses the plugin from the local pnpm workspace and stores content in SQLite. Install dependencies from the repository root as described in the [development guide](../README.md#development).

## First launch

Copy `playground/.env.example` to `playground/.env`. Run this command once per secret and replace the placeholders in `.env`. Use two distinct, comma-separated secrets for `APP_KEYS`.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Run `pnpm playground:dev` from the root, open <http://127.0.0.1:1337/admin>, and register your local administrator. The app starts with an empty Page collection.

## Try the QR code panel

1. In Content Manager, create a **Page** with a title and save it as a draft.
2. Open the **QR Code** panel and use the link or download the SVG, PNG, and EPS.
3. Publish the Page and open the Published tab. The QR code encodes a sample `example.com` URL with the document ID and the selected publication status.

Plugin source edits trigger a rebuild and restart, so save any open forms first. The watcher retries when you fix a build error and save the source. Use Ctrl+C to stop the app.

Update shared Strapi and SQLite versions in the catalog in [pnpm-workspace.yaml](../pnpm-workspace.yaml). The Strapi CLI validates React, React DOM, React Router DOM, and styled-components as semver in the app manifest. Keep those four entries in [the playground manifest](package.json) in sync with the root catalog so pnpm resolves one Strapi admin instance.

The local database lives at `playground/.tmp/data.db`. To start fresh, stop Strapi and remove that file and any matching `-wal` or `-shm` files. This deletes the local administrator and content.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm playground:dev` | Build and run Strapi with automatic rebuilds on plugin source edits. |
| `pnpm playground:build` | Build the plugin and the Strapi admin. |
| `pnpm typecheck:playground` | Check app types after building the plugin. |
| `pnpm playground:smoke` | Boot a built app with a disposable database and verify the admin and authenticated QR endpoint. |
| `pnpm playground:start` | Serve the built app. |
