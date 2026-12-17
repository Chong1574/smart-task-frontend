import { defineEventHandler, getRequestHeader, sendRedirect } from 'h3';

export default defineEventHandler((event) => {
  const hostHeader = (getRequestHeader(event, 'x-forwarded-host') || getRequestHeader(event, 'host') || '').toLowerCase();
  const host = hostHeader.split(':')[0];
  const url = event.node.req.url || '/';
  const pathname = url.split('?')[0];

  if (!host || host === 'localhost' || host === '127.0.0.1' || host.endsWith('.pages.dev')) {
    return;
  }

  if (
    pathname.startsWith('/_nuxt/') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/videos/') ||
    pathname.startsWith('/logo') ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    pathname === '/robots.txt' ||
    pathname === '/favicon.ico' ||
    pathname === '/og-cover.jpg'
  ) {
    return;
  }

  if (pathname === '/proteccion' || pathname === '/proteccion/') {
    return sendRedirect(event, 'https://arveck.com', 301);
  }

  if (host === 'www.elrincondebrandy.com') {
    return sendRedirect(event, `https://elrincondebrandy.com${url}`, 301);
  }

  if (host === 'elrincondebrandy.com') {
    if (pathname === '/taskman' || pathname.startsWith('/taskman/')) {
      return sendRedirect(event, `https://shongyi.com${url}`, 301);
    }
    return;
  }

  if (host === 'shongyi.com' || host === 'www.shongyi.com') {
    const keepOnShongyi =
      pathname === '/taskman' ||
      pathname.startsWith('/taskman/') ||
      pathname === '/login' ||
      pathname === '/register' ||
      pathname === '/forgot-password' ||
      pathname === '/auth-callback' ||
      pathname === '/privacidad' ||
      pathname === '/terminos';

    if (keepOnShongyi) {
      if (host === 'www.shongyi.com') {
        return sendRedirect(event, `https://shongyi.com${url}`, 301);
      }
      return;
    }

    return sendRedirect(event, `https://elrincondebrandy.com${url}`, 301);
  }
});
