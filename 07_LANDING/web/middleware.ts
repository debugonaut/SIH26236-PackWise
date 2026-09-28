import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Internationalized pathnames, plus the unprefixed product routes: a bare
  // /login or /dashboard/... is redirected to the default locale instead of
  // 404-ing, so links saved before the locale prefix existed keep working.
  matcher: ['/', '/(en|hi|bn|te|mr|ta|gu|kn|ml|pa)/:path*', '/login', '/dashboard/:path*']
};
