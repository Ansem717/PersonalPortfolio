import {compileContent} from './content-compiler.js';
const config=JSON.parse(document.querySelector('#wac-admin-config').textContent),folder=document.querySelector('#wac-folder'),status=document.querySelector('#wac-status'),details=document.querySelector('#wac-details'),buttons=[...document.querySelectorAll('.wrap button')];
async function request(operation,fields={}){const form=new FormData();form.set('action','wac_content');form.set('nonce',config.nonce);form.set('operation',operation);for(const [k,v]of Object.entries(fields))form.set(k,v);const response=await fetch(config.ajax,{method:'POST',body:form,credentials:'same-origin'});let body;try{body=await response.json();}catch{throw new Error('WordPress did not return a response. Your login may have expired or a hosting upload limit may have been reached.');}if(!body.success)throw new Error(body.data?.message||'Request rejected. Refresh this page and try again.');return body.data;}
function busy(value){buttons.forEach(b=>b.disabled=value);folder.disabled=value;}
document.querySelector('#wac-upload').addEventListener('click',async()=>{busy(true);details.textContent='';try{
 const all=[...folder.files];if(!all.length)throw new Error('Choose your content folder first.');
 const files=all.map(file=>({file,relative:file.webkitRelativePath.split('/').slice(1).join('/')})).filter(({relative})=>!relative.split('/').some(p=>p.startsWith('.'))&&/\.(md|svg|png|jpe?g|webp|gif|pdf)$/i.test(relative));
 if(!files.some(f=>f.relative==='content.md'))throw new Error('Choose the content folder itself, with content.md at its top level.');
 if(files.length>2000||files.reduce((sum,f)=>sum+f.file.size,0)>100*1024*1024)throw new Error('Folder must contain at most 2,000 supported files and 100 MB.');
 status.textContent='Checking content before uploading…';
 const local={files:await Promise.all(files.map(async({file,relative})=>({path:relative,...(/\.md$/i.test(relative)?{text:await file.text()}:{url:URL.createObjectURL(file)})})))};
 let checked;try{checked=await compileContent(local);}finally{local.files.forEach(f=>{if(f.url)URL.revokeObjectURL(f.url);});}
 if(checked.warnings.length){details.textContent=checked.warnings.map(w=>`${w.file}:${w.line} — ${w.type}: ${w.target}`).join('\n');throw new Error('Fix the listed content references before uploading. Existing content is unchanged.');}
 const {session}=await request('begin');
 for(let i=0;i<files.length;i++){const f=files[i];status.textContent=`Uploading ${i+1} of ${files.length}: ${f.relative}`;await request('file',{session,relative:f.relative,file:f.file});}
 status.textContent='Verifying the uploaded folder…';const review=await request('review',{session});const compiled=await compileContent(review);if(compiled.warnings.length)throw new Error('Uploaded content has unresolved references. Existing content is unchanged.');
 const result=await request('publish',{session,count:String(files.length)});status.textContent=result.message;document.dispatchEvent(new Event('wac-content-changed'));details.textContent=`${compiled.data.pages.length} pages uploaded. This was a complete folder replacement; removed local files are no longer part of the live content.`;
}catch(e){status.textContent=e.message;}finally{busy(false);}});
for(const operation of ['enable','disable','rollback'])document.querySelector('#wac-'+operation).addEventListener('click',async()=>{busy(true);try{const result=await request(operation);if(operation==='rollback')document.dispatchEvent(new Event('wac-content-changed'));status.textContent=result.message||(result.enabled?'Portfolio enabled on your homepage.':'Original theme homepage restored.');if(operation!=='rollback')document.querySelector('#wac-enabled').textContent='Homepage: '+(result.enabled?'portfolio enabled':'current theme');}catch(e){status.textContent=e.message;}finally{busy(false);}});
document.querySelector('#wac-mail-save').addEventListener('click',async()=>{busy(true);try{status.textContent=(await request('mail_settings',{email:document.querySelector('#wac-contact-email').value})).message;}catch(error){status.textContent=error.message;}finally{busy(false);}});

import './admin-editor.js';
