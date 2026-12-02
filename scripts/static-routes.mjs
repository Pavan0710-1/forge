import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';
import { routes } from '../src/content.mjs';
import { basePath } from './base-path.mjs';

const entry = await readFile('dist/index.html', 'utf8');
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const server = await createServer({
  configFile: false,
  base: basePath,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});

function pageMetadata(template, title, description) {
  return template
    .replace(/<title>.*?<\/title>/, '<title>' + escapeHtml(title) + '</title>')
    .replace(/(<meta name="description" content=")[^"]*/, '$1' + escapeHtml(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + escapeHtml(title))
    .replace(/(<meta property="og:description" content=")[^"]*/, '$1' + escapeHtml(description));
}

function fillPage(template, rendered, path) {
  const preloads = rendered.match(/^(?:<link\b[^>]*\/>)+/)?.[0] || '';
  const markup = rendered.slice(preloads.length);
  return template
    .replace('</head>', () => preloads + '</head>')
    .replace('<div id="root"></div>', () => '<div id="root" data-prerender-path="' + escapeHtml(path) + '">' + markup + '</div>');
}

try {
  const { render } = await server.ssrLoadModule('/src/render.jsx');
  for (const [route, [title, description]] of Object.entries(routes)) {
    const directory = join('dist', route.slice(1));
    await mkdir(directory, { recursive: true });
    const template = route === '/' ? entry : pageMetadata(entry, title + ' | FORGE', description);
    await writeFile(join(directory, 'index.html'), fillPage(template, render(route), route));
  }
  const notFound = pageMetadata(entry, 'Page not found | FORGE', 'Find your way back to FORGE.');
  await writeFile('dist/404.html', fillPage(notFound, render('/404'), '/404'));
} finally {
  await server.close();
}
