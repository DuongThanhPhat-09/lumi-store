import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

const fingerprint = (code: string) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`;

const POLICY: Record<string, string[]> = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  // Motion adds an empty style element when one message replaces another, and fills it by script. Only an empty one is allowed.
  'style-src': ["'self'", fingerprint('')],
  // Vite puts very small files straight into the stylesheet.
  'font-src': ["'self'", 'data:'],
  'img-src': ["'self'", 'data:'],
  'object-src': ["'none'"],
  'base-uri': ["'none'"],
  'form-action': ["'self'"],
};

/**
 * Writes the Content Security Policy into the page. It sits there rather than in the host's settings because it lists
 * the fingerprint of the inline preload script, which changes with every build. That way no 'unsafe-inline' is needed.
 * `frame-ancestors` only works as a header, so it is set in `vercel.json` and `public/_headers`.
 * Has to come after every plugin that adds an inline script.
 */
export function contentPolicyPlugin(): Plugin {
  return {
    name: 'lumi-content-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const page = html.replaceAll('\r\n', '\n');
        const inline = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code = '']) => fingerprint(code));
        const policy = Object.entries(POLICY)
          .map(([name, sources]) => [name, ...sources, ...(name === 'script-src' ? inline : [])].join(' '))
          .join('; ');
        const anchor = '<meta charset="UTF-8" />';
        if (!page.includes(anchor)) throw new Error('index.html needs its charset meta tag');
        return page.replace(anchor, () => `${anchor}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`);
      },
    },
  };
}
