import { defineConfig } from 'vite';

// Link previews (WhatsApp, iMessage, Slack) require absolute og:image URLs.
const host = process.env.SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'massimo-invite.vercel.app';
const siteUrl = (host.startsWith('http') ? host : `https://${host}`).replace(/\/$/, '');

export default defineConfig({
  plugins: [
    {
      name: 'site-url',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replaceAll('%SITE_URL%', siteUrl),
      },
    },
  ],
});
