<div align="center" width="150px">
  <img style="width: 150px; height: auto;" src="assets/logo.png" alt="Logo - Strapi Plugin QR Code" />
</div>
<div align="center">
  <h1>Strapi v5 - Plugin QR Code</h1>
  <p>Strapi Plugin to easily show QR Codes</p>
  <a href="https://www.npmjs.org/package/strapi-plugin-qr-code">
    <img alt="GitHub package.json version" src="https://img.shields.io/github/package-json/v/ChristopheCVB/strapi-plugin-qr-code?label=npm&logo=npm">
  </a>
  <a href="https://www.npmjs.org/package/strapi-plugin-qr-code">
    <img src="https://img.shields.io/npm/dm/strapi-plugin-qr-code.svg" alt="Monthly download on NPM" />
  </a>
</div>

---

<div style="margin: 20px 0" align="center">
  <img style="width: 100%; height: auto;" src="assets/preview.png" alt="UI preview" />
</div>

A plugin for [Strapi Headless CMS](https://github.com/strapi/strapi) that provides an easy way to show QR Codes in Strapi entities.

## Features
- Show QR Code to strapi entities on update form. This QR Code leads to computed text. 

## Usage

To configure the **QR Code** plugin, add your configuration to the plugin settings. The configuration consist of an array of contentTypes with their own computeValue function:

```typescript
type Config = {
  contentTypes: Array<{
    uid: UID.ContentType
    populate?: Array<string> | '*'
    computeValue: (
      uid: UID.ContentType, 
      status: 'draft' | 'published', 
      document: Modules.Documents.Document<UID.ContentType>
    ): string | Promise<string>;
  }>,
};
```
This configuration allows you to define a computeValue for content-types associated. The plugin try to fetch the concerned entity and pass it to computeValue function in document parameters. The string output of the function is what is used to generate the QR Code.

### Example Configuration

```typescript
// config/plugins.ts
import type { Config as QRCodeConfig } from 'strapi-plugin-qr-code/strapi-server'

export default () => ({
  'qr-code': {
    enabled: true,
    config: {
      contentTypes: [
        {
          uid: 'api::content.content',
          computeValue: (uid, status, document) => {
            return `/${uid.split('.')[1]}?status=${status}&documentId=${document.documentId}`
          },
        },
        {
          uid: 'api::category.category',
          computeValue: (uid, status, document) => {
            return `My category is: ${document.name} - status: ${status} - edited: ${document.updatedDate}`
          },
        },
      ],
    } satisfies QRCodeConfig,
  }
})
```

## Development

Install [mise](https://mise.jdx.dev/) and activate it in your shell, then run:

```sh
mise trust
mise install
pnpm install --frozen-lockfile
```

The plugin requires Node 22.0.0 or later and a compatible Strapi v5 release. For development and CI, mise installs the Node version pinned in `devEngines.runtime` and enables Corepack to use the pnpm version pinned in `package.json`.

The repository includes a private [Strapi playground](playground/README.md) with SQLite and a Page collection for trying the QR code panel. After the one-time local environment setup, run `pnpm playground:dev` and open <http://127.0.0.1:1337/admin>. Plugin edits trigger a rebuild and restart.

```sh
pnpm typecheck:front
pnpm typecheck:back
pnpm lint
pnpm test --run
pnpm build
pnpm verify
pnpm --dir playground build
pnpm typecheck:playground
pnpm playground:smoke
```

Pull requests and releases share CI. After setup, lint, typechecking, and server tests run in parallel. Once they pass, one job builds and verifies the plugin and uses that build for the playground build, typecheck, and smoke test. The `ci / validate` check requires every CI job to succeed.

CI caches mise tools and the pnpm store. The npm publishing job uses the same setup with both caches disabled, then builds, verifies, and publishes to the npm registry using OIDC trusted publishing. Manual releases must target a Git tag.
