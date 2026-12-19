export default [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::session',
  'strapi::query',
  'strapi::body',
  { name: 'strapi::favicon', config: { path: '../assets/logo.png' } },
  'strapi::public',
]
