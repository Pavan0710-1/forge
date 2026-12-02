import React from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import { App } from './app.jsx';
import { routes } from './content.mjs';
import { siteRoute } from './paths.js';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '@fontsource/barlow-condensed/latin-900.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import './style.css';

const path = siteRoute(window.location.pathname);
if (path !== '/' && routes[path]) document.title = routes[path][0] + ' | FORGE';
const root = document.getElementById('root');
if (root.dataset.prerenderPath === path) hydrateRoot(root, <App path={path} />);
else createRoot(root).render(<App path={path} />);
