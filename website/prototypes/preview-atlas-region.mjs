import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import './build-atlas-region.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname;const file=name==='/'||name==='/atlas-region.html'?'atlas-region.html':name==='/atlas-procedural.html'?'atlas-procedural.html':null;if(!file){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(fs.readFileSync(path.join(here,file)));}).listen(4176,'127.0.0.1',()=>console.log('Region study: http://127.0.0.1:4176/atlas-region.html'));
