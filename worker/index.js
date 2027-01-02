// Worker entry: serves /api/* from the handlers in functions/, everything else from the static site in public/.
// Only /api/* reaches this code (see run_worker_first in wrangler.jsonc); other requests go straight to the assets.
import * as tutor from '../functions/api/jee/tutor.js';
import * as waitlist from '../functions/api/jee/waitlist.js';
import * as pro from '../functions/api/jee/pro.js';

const ROUTES = { '/api/jee/tutor': tutor, '/api/jee/waitlist': waitlist, '/api/jee/pro': pro };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const mod = ROUTES[url.pathname.replace(/\/+$/, '')];
    if (mod) {
      const m = request.method.toUpperCase();
      const handler = mod['onRequest' + m[0] + m.slice(1).toLowerCase()] || mod.onRequest;
      if (!handler) return new Response('Method not allowed', { status: 405 });
      return handler({ request, env, ctx, waitUntil: p => ctx.waitUntil(p) });
    }
    if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    // jee.choomba.site, once that domain points here and run_worker_first covers it, serves the app from /jee/
    if (url.hostname.startsWith('jee.') && !url.pathname.startsWith('/jee/')) {
      url.pathname = '/jee' + url.pathname;
      return env.ASSETS.fetch(new Request(url.toString(), request));
    }
    return env.ASSETS.fetch(request);
  },
};
