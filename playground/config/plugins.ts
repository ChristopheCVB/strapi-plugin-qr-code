import type { Config } from 'strapi-plugin-qr-code/strapi-server'
import path from 'node:path'

export default {
  'qr-code': {
    enabled: true,
    resolve: path.dirname(require.resolve('strapi-plugin-qr-code/package.json')),
    config: {
      contentTypes: [
        {
          uid: 'api::page.page',
          computeValue: (_uid, status, document) =>
            `https://example.com/pages/${document.documentId}?status=${status}`,
          features: { link: true, svg: true, png: true, eps: true },
        },
      ],
    } satisfies Config,
  },
}
