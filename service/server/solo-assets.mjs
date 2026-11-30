// Solo is a packaged offline game, not a classroom room or authority.
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {pipeline} from 'node:stream/promises';
import {fileURLToPath} from 'node:url';
const files = new Map(Object.entries({
  'index.html':'text/html; charset=utf-8','index.js':'text/javascript; charset=utf-8',
  'index.wasm':'application/wasm','index.pck':'application/octet-stream','index.png':'image/png',
  'index.audio.worklet.js':'text/javascript; charset=utf-8','index.audio.position.worklet.js':'text/javascript; charset=utf-8',
  'trailhead.html':'text/html; charset=utf-8','trailhead.css':'text/css; charset=utf-8','trailhead.mjs':'text/javascript; charset=utf-8',
  'credits.txt':'text/plain; charset=utf-8'
}));
export function soloName(raw) {
  if (raw==='/solo' || raw==='/solo/') return 'trailhead.html';
  if (typeof raw !== 'string' || !raw.startsWith('/solo/')) return null;
  if (/^\/solo\/index\.html\?animal=(?:fox|deer|winter)$/.test(raw)) return 'index.html';
  const name=raw.slice(6);
  return files.has(name)?name:null;
}
export async function serveSolo(req,res) {
  const name=soloName(req.url);
  if (!name || !['GET','HEAD'].includes(req.method)) throw Object.assign(new Error('Page unavailable'),{status:404});
  if(req.url==='/solo'){res.writeHead(308,{Location:'/solo/','Cache-Control':'no-store'});res.end();return;}
  // All file names come from the fixed allowlist; no user path is joined to a directory.
  const shared=name==='index.wasm' || name==='index.js';
  const file=fileURLToPath(new URL('../../'+(shared?'public-export/':'solo-export/')+name,import.meta.url));
  const {size}=await stat(file);
  res.writeHead(200,{'Content-Type':files.get(name),'Content-Length':size,
    'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin',
    'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'});
  if (req.method==='HEAD') res.end();
  else await pipeline(createReadStream(file),res);
}
