import React from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './app.jsx';

export function render(path) {
  return renderToString(<App path={path} />);
}
