// Test-only preview proxy on ephemeral ports. Does not modify committed Vite config.
import { preview } from '../../../client/node_modules/vite/dist/node/index.js';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const target = process.env.P08_MOCK_BASE;
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(target || '')) throw new Error('Test proxy requires loopback mock target.');
const root = resolve(fileURLToPath(new URL('../../../client/', import.meta.url)));
const app = await preview({ root, preview: { host: '127.0.0.1', port: 0, proxy: { '/api': { target, changeOrigin: true } } } });
console.error(`P08 preview listening PORT=${app.httpServer.address().port}`);
