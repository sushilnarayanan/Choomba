// jee.choomba.site serves the Samjho JEE app from /jee/ in this same Pages project.
// Everything else passes through untouched.
export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (url.hostname.startsWith('jee.') && !url.pathname.startsWith('/jee/') && !url.pathname.startsWith('/api/')) {
    url.pathname = '/jee' + url.pathname;
    return env.ASSETS.fetch(new Request(url.toString(), request));
  }
  return next();
}
