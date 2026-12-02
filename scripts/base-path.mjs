const path = (process.env.FORGE_BASE_PATH || '').replace(/^\/+|\/+$/g, '');

export const basePath = path ? '/' + path + '/' : '/';
