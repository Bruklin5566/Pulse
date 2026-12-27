// Keep the API and the full Windows installer, retire the old web player.
const home = 'https://mypulsemusic.github.io/';
const retire = `
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  await self.registration.unregister();
})()));
self.addEventListener('fetch', event => {
  if (event.request.mode === 'navigate' && new URL(event.request.url).pathname === '/')
    event.respondWith(Response.redirect('${home}', 302));
});`;

export function onRequest({ request, next }) {
  const { hostname, pathname } = new URL(request.url);
  if (hostname !== 'mypulsemusic.pages.dev' && !hostname.endsWith('.mypulsemusic.pages.dev')) return next();
  if (pathname.startsWith('/api/') || pathname === '/download' || pathname.startsWith('/win/')) return next();
  if (pathname === '/offline.js') {
    return new Response(retire, { headers: { 'Content-Type': 'application/javascript', 'Cache-Control': 'no-store' } });
  }
  if (pathname === '/' || pathname === '/index.html') return Response.redirect(home, 302);
  return new Response('Gone', { status: 410 });
}
