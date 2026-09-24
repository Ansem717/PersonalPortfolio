// The geography and distance-sampled camera engine remain in atlas-camera.fragment.html.
const placements={
 home:[0,0,'islands'], 'About Me':[-2200,-600,'crescent'],
 'Video Games':[1500,-2600,'islands'],
 'Video Games/WHITESPACE':[-900,-4700,'crescent'],
 'Video Games/Strike Arena Wasteland':[1900,-5300,'canyon'],
 'Video Games/The Maddening Mercy':[4400,-4100,'spiral'],
 'Video Games/Shellturr':[4700,-1900,'steps'],
 'Video Games/PCGDungeon':[2600,-400,'fracture'],
 'Board Games':[-2300,2200,'quarry'],
 'Board Games/Ondoka':[-5200,1100,'steps'],
 'Board Games/Helios':[-5200,3600,'spiral'],
 'Board Games/Dracing':[-3000,5000,'canyon'],
 'Board Games/Demon Daybreak':[-600,4100,'fracture'],
 'Other Projects':[2800,2300,'steps'],
 'Other Projects/Wednesday Games':[1200,5700,'quarry'],
 'Other Projects/OKAY-i':[3900,5000,'crescent'],
 'Other Projects/Skill Exchange':[5700,3100,'islands']
};
// Keep newly discovered folders reachable even before they receive a curated anchor.
data.pages.forEach((p,i)=>{if(!placements[p.id])placements[p.id]=[7200+i*1800,0,'islands'];});
// Ten percent shorter inter-page distances, keeping the composed geography.
Object.values(placements).forEach(p=>{p[0]*=.9;p[1]*=.9;});
const regions=Object.fromEntries(data.pages.map((p,i)=>{
 const [x,y,shape]=placements[p.id]||[7200+i*1800,0,'islands'];
 const sites=p.sections.slice(1).map((s,j)=>[s.title,(-340+j*290)*.9,(-280+(j%2)*480)*.9,80+j*9,55,null,j+1]);
 p.children.forEach((id,j)=>{const dest=placements[id];const a=Math.atan2(dest[1]-y,dest[0]-x);sites.push([pagesById[id].title,Math.cos(a)*470,Math.sin(a)*370,100,65,id,0]);});
 return [p.id,{title:p.title,geo:shape.toUpperCase()+' / '+(p.parent?'PAGE':'HOME'),note:'Follow a labeled path. Dashed markers are headings within this page.',x,y,parent:p.parent,seed:11+i*23,shape,zoom:1,sites}];
}));
