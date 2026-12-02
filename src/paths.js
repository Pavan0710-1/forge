const base = import.meta.env.BASE_URL;

export function siteUrl(path) {
  return path.startsWith('/') && !path.startsWith('//') ? base + path.slice(1) : path;
}

export function siteRoute(pathname) {
  const route = pathname.startsWith(base) ? pathname.slice(base.length - 1) : pathname;
  return route.replace(/\/+$/, '') || '/';
}
