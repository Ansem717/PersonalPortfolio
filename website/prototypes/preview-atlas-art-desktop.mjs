import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import './build-atlas-art-desktop.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname;if(name!=='/'&&name!=='/atlas-art-desktop.html'){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(fs.readFileSync(path.join(here,'atlas-art-desktop.html')));}).listen(4177,'127.0.0.1',()=>console.log('Desktop art: http://127.0.0.1:4177/atlas-art-desktop.html#/Video%20Games'));
