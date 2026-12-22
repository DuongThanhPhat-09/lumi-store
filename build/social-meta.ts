import type { Plugin } from 'vite';

/** The public address of the site: SITE_URL if it is set, otherwise what the host reports while building. */
function siteUrl(env: NodeJS.ProcessEnv): string | undefined {
  const address =
    env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) || (env.NETLIFY && env.URL) || env.CF_PAGES_URL;
  return address ? new URL(address).origin : undefined;
}

/** Sites that show link previews only accept a full address for the image, which is not known until the site is built for a host. */
export function socialMetaPlugin(): Plugin {
  return {
    name: 'lumi-social-meta',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const origin = siteUrl(process.env);
        if (!origin) {
          console.warn('SITE_URL is not set, so link previews may have no image. See "Production build" in README.md.');
          return html;
        }
        return html.replaceAll('content="/og-image.jpg"', `content="${origin}/og-image.jpg"`);
      },
    },
  };
}
