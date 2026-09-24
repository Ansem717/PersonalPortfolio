import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('website/content');
const titles=JSON.parse(fs.readFileSync('website/prototypes/atlas-content-titles.json','utf8'));
const folders=Object.keys(titles).map(id=>({id,dir:path.join(root,id),title:titles[id]}));
const oldTitles=Object.fromEntries(folders.map(p=>[p.id,fs.readFileSync(path.join(p.dir,'content.md'),'utf8').match(/^# (.+)$/m)?.[1]]));
const paras=[
'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Vestibulum id ligula porta felis euismod semper. Donec ullamcorper nulla non metus auctor fringilla. Curabitur blandit tempus porttitor. Maecenas faucibus mollis interdum. Sed posuere consectetur est at lobortis.',
'Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Nullam quis risus eget urna mollis ornare vel eu leo. Aenean lacinia bibendum nulla sed consectetur. Cras mattis consectetur purus sit amet fermentum. Etiam porta sem malesuada magna mollis euismod. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.',
'Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh, ut fermentum massa justo sit amet risus. Donec sed odio dui. Nulla vitae elit libero, a pharetra augue. Suspendisse potenti.',
'Aliquam erat volutpat. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Quisque non purus at lorem tincidunt interdum. Nam congue sapien vitae sem consequat, eget facilisis magna posuere. Proin nec arcu non neque tincidunt malesuada.'
];
for(const [n,p] of folders.entries()){
 const file=path.join(p.dir,'content.md'),raw=fs.readFileSync(file,'utf8');
 const sections=raw.split(/^## /m);const children=folders.filter(c=>path.dirname(c.id).replaceAll('\\','/')===(p.id||'.')&&c.id);
 const normalize=target=>{const child=children.find(c=>path.basename(c.id)===target||oldTitles[c.id]===target);if(child)return '[['+path.basename(child.id)+']]';const asset=path.join(p.dir,'Assets',target);if(fs.existsSync(asset))return `![Lorem ipsum](Assets/${target})`;return '';};
 const blocks=sections.map((old,i)=>{
  const heading=i?'## '+old.split('\n')[0].trim():'# '+p.title;
  const refs=[...old.matchAll(/\[\[([^\]]+)\]\]/g)].map(m=>normalize(m[1])).filter(Boolean);
  const imgs=[...old.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(m=>fs.existsSync(path.join(p.dir,m[1]))?`![Lorem ipsum](${m[1]})`:'').filter(Boolean);
  const copy=[heading,paras[(n+i)%4],...refs,...imgs];
  for(let k=0;k<4+(n+i)%4;k++)copy.push(paras[(n+i+k+1)%4]);
  if(i)copy.splice(3,0,'- Lorem ipsum dolor sit amet.\n- Consectetur adipiscing elit.\n- Integer posuere erat a ante.','### Lorem ipsum',paras[(i+2)%4]);
  return copy.join('\n\n');
 });
 fs.writeFileSync(file,blocks.join('\n\n')+'\n');
 fs.writeFileSync(path.join(p.dir,'brief.md'),paras[n%4].split('. ').slice(0,2).join('. ')+'.\n');
 const assets=path.join(p.dir,'Assets');fs.mkdirSync(assets,{recursive:true});if(!fs.readdirSync(assets).length)fs.writeFileSync(path.join(assets,'.gitkeep'),'');
}
console.log(`Updated ${folders.length} page fixtures; preserved images, PDFs and H2 stops.`);
