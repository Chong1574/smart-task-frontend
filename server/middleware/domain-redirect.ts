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

  if (pathname === '/estudio' || pathname.startsWith('/estudio/')) {
    return sendRedirect(event, 'https://shongyi.com/#laboratorio', 301);
  }

  if (host === 'www.shongyi.com') {
    return sendRedirect(event, `https://shongyi.com${url}`, 301);
  }

  // shongyi.com: Engineering card, portfolio, and Taskman.
  // Redirect 3D store paths to elrincondebrandy.com preserving SEO & deep links.
  if (
    pathname === '/bazar' ||
    pathname.startsWith('/bazar/') ||
    pathname === '/checkout' ||
    pathname.startsWith('/checkout/') ||
    pathname === '/rastreo' ||
    pathname.startsWith('/rastreo/')
  ) {
    return sendRedirect(event, `https://elrincondebrandy.com${url}`, 301);
  }
});
