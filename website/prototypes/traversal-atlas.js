const pageData=JSON.parse(document.querySelector('#pages').textContent),pageById=Object.fromEntries(pageData.map(p=>[p.id,p]));
const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
if(!gl){document.querySelector('#error').hidden=false;document.querySelector('#error').textContent='This proof requires WebGL 2.';throw Error('WebGL2 unavailable');}
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');let paused=motionPreference.matches,elapsed=0,liveTime=true,previewHour=12,shadowDirty=true,lastSunKey='',frameHandle=0;const coasts=[],phases=[];
const vs=`#version 300 es
precision highp float;
in vec3 position;in vec3 normal;in vec3 color;
uniform mat4 viewProjection;uniform mat4 lightProjection;uniform float time;
out vec3 world;out vec3 n;out vec3 tint;out vec4 shadowPosition;out vec2 smokeUV;
void main(){world=position;n=normal;tint=color;smokeUV=vec2(0.);
 if(color.x< -4.5){world.x+=sin(time*.65+color.y)*.65;tint=vec3(.26,.19,.12);}
 else if(color.x< -3.5){world.x+=sin(time*.24+color.y)*1.2;world.z+=cos(time*.24+color.y)*.8;world.y+=sin(time*2.+color.y)*.035;tint=vec3(.80,.67,.42);}
 else if(color.x< -2.5){float life=fract(time*.24+color.y);world.y+=life*1.65;world.x+=life*.55;world.z+=life*.12;smokeUV=normal.xy;}
 else if(color.x< -1.5){world.x+=sin(time*1.7+position.y*5.)*normal.y*.075;tint=vec3(.64,.29,.12);n=vec3(0.,0.,1.);}
 shadowPosition=lightProjection*vec4(world,1.);gl_Position=viewProjection*vec4(world,1.);}`;
const fs=`#version 300 es
precision highp float;
in vec3 world;in vec3 n;in vec3 tint;in vec4 shadowPosition;in vec2 smokeUV;
uniform sampler2D shadowMap;uniform vec3 lightDirection;uniform vec3 eye;uniform float time;uniform float daylight;uniform vec3 sunColor;uniform vec4 coasts[8];uniform float phases[8];
out vec4 outputColor;
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.52+noise(p*2.03)*.26+noise(p*4.07)*.13+noise(p*8.13)*.065;}
float shadow(){vec3 p=shadowPosition.xyz/shadowPosition.w*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 1.;float s=0.;float bias=max(.004*(1.-dot(normalize(n),lightDirection)),.0025);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float z=texture(shadowMap,p.xy+vec2(x,y)/1024.).r;s+=p.z-bias<=z?1.:0.;}return s/9.;}
void main(){
 if(tint.x< -2.5){float r=length(smokeUV);float life=fract(time*.24+tint.y);float alpha=(1.-smoothstep(.1,1.,r))*.40*sin(life*3.14159);outputColor=vec4(mix(vec3(.20,.23,.24),vec3(.65,.61,.51),daylight),alpha);return;}
 if(tint.x< -.5){outputColor=vec4(vec3(1.,.58,.19)*(.20+.8*(1.-daylight)),1.);return;}
 if(world.y< -.04){
  float a=sin(world.x*2.8+world.z*.8-time*1.7),b=sin(world.z*4.2-world.x*.6-time*1.15);
  vec3 wn=normalize(vec3(a*.075,1.,b*.07));float shade=shadow();
  float fresnel=pow(1.-max(0.,dot(wn,normalize(eye-world))),3.);
  vec3 water=mix(vec3(.027,.058,.078),vec3(.058,.115,.145),daylight)*(.8+.2*b*.2);
  float glitter=pow(max(0.,dot(wn,normalize(lightDirection+normalize(eye-world)))),100.);
  float current=sin(world.x*1.6+world.z*3.4-time*1.35+sin(world.x*.7-world.z*.3)*1.8);
  float streak=smoothstep(.91,.995,current)*(.35+.65*noise(vec3(world.x*.5-time*.3,0.,world.z*.7-time*.2)));
  water+=vec3(.035,.075,.095)*streak*(.6+.4*daylight);
  water+=sunColor*glitter*shade*daylight*.48+vec3(.06,.09,.10)*fresnel;
  float shore=100.;for(int i=0;i<8;i++){vec2 q=(world.xz-coasts[i].xy)/coasts[i].zw;float angle=atan(q.y,q.x),k=phases[i];float r=1.+.10*sin(angle*3.+k)+.075*sin(angle*5.-k*.7)+.035*sin(angle*11.+k*2.)+.012*sin(angle*27.+k);shore=min(shore,(length(q)-r)*min(coasts[i].z,coasts[i].w));}
  float foam=(1.-smoothstep(.02,.20,shore))*(.55+.15*sin(time*.7+world.x*4.+world.z*3.));water+=vec3(.15,.19,.18)*foam*(.4+.6*daylight);water*=1.-.32*(1.-shade)*daylight;outputColor=vec4(water,1.);return;
 }
 vec3 norm=normalize(n);float grain=noise(world*26.);vec3 bump=vec3(sin(world.x*12.),sin(world.y*12.+2.),sin(world.z*12.+5.))*.3;norm=normalize(norm+bump*.14);float diffuse=max(0.,dot(norm,lightDirection));float s=shadow();float large=noise(world*1.7);float fine=hash(vec3(gl_FragCoord.xy,7.));float side=1.-smoothstep(.15,.8,n.y);float strata=.83+.17*smoothstep(.12,.55,fract(world.y*14.+noise(world*3.)*.26));float veins=smoothstep(.46,.49,noise(vec3(world.x*5.,world.y*50.,world.z*5.)));vec3 base=tint*(.72+large*.36+grain*.25+(fine-.5)*.16);base*=mix(1.,strata,side);base*=1.-side*veins*.12;float ambient=.22+max(norm.y,0.)*.16;vec3 c=base*(ambient+diffuse*s*daylight*1.30*sunColor);vec3 halfDir=normalize(lightDirection+normalize(eye-world));float spec=pow(max(0.,dot(norm,halfDir)),32.)*.095*s*daylight;c+=vec3(1.,.78,.43)*spec;float crease=1.-side*.12*(1.-strata);c*=crease;float distanceFog=clamp((length(eye-world)-22.)/50.,0.,.18);c=mix(c,vec3(.22,.16,.105),distanceFog);c=pow(c,vec3(.92));outputColor=vec4(c,1.);}`;
const depthVS=`#version 300 es
in vec3 position;uniform mat4 viewProjection;void main(){gl_Position=viewProjection*vec4(position,1.);}`;
const depthFS=`#version 300 es
precision highp float;void main(){}`;
function program(v,f){const p=gl.createProgram();for(const [type,src]of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
const main=program(vs,fs),depth=program(depthVS,depthFS),buffer=gl.createBuffer();let vertices=[],count=0,opaqueCount=0,seed=1487;const smoke=[];
function rnd(x){const n=Math.sin(x*127.1+seed*17.13)*43758.5453;return n-Math.floor(n);}
function shape(a,k){return 1+.10*Math.sin(a*3+k)+.075*Math.sin(a*5-k*.7)+.035*Math.sin(a*11+k*2)+.012*Math.sin(a*27+k);}
function tri(a,b,c,col){const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const p of [a,b,c])vertices.push(...p,...n.map(v=>v/l),...col);}
function island(cx,cz,rx,rz,height,col,key){rx*=.90+rnd(key+51)*.2;rz*=.90+rnd(key+87)*.2;height*=.85+rnd(key+29)*.3;const segments=160,layers=28,k=rnd(key)*6.28,topY=height;
 function ring(y,scale,j){return Array.from({length:segments},(_,i)=>{const a=i/segments*Math.PI*2,r=shape(a,k)*scale;return [cx+Math.cos(a)*rx*r+Math.sin(j*.27+k)*.035,y+Math.sin(a*8+k)*.014*scale,cz+Math.sin(a)*rz*r];});}
 coasts.push(cx,cz,rx*1.32,rz*1.32);phases.push(k);let previous=ring(.02,1.32,0);
 for(let j=1;j<=layers;j++){const t=j/layers,y=height*t,scale=1.32-.32*t+(j%11===0?.026:0)+(rnd(key*100+j)-.5)*.016,next=ring(y,scale,j);for(let i=0;i<segments;i++){const k2=(i+1)%segments;const c=col.map(v=>v*(.60+.12*t+(j%4)*.016));tri(previous[i],next[k2],previous[k2],c);tri(previous[i],next[i],next[k2],c);}previous=next;}
 // Fine top-surface rings provide actual low-relief geometry, not a flat textured cap.
 let outer=previous;
 for(let j=1;j<=20;j++){const s=1-j/20,inner=ring(topY+.025*Math.sin(j*.13),s,layers);for(let i=0;i<segments;i++){const k2=(i+1)%segments;tri(outer[i],inner[k2],outer[k2],col);tri(outer[i],inner[i],inner[k2],col);}outer=inner;}
 if(key<=5)settlement(cx,cz,rx,rz,height,key);
}
// Small static settlement meshes: no inhabitants, physics, or simulation state.
function box(x,y,z,w,h,d,col){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],C=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];for(const q of [[a,A,B,b],[b,B,C,c],[c,C,E,e],[e,E,A,a],[A,E,C,B]]){tri(q[0],q[1],q[2],col);tri(q[0],q[2],q[3],col);}}
function house(x,y,z,k){const w=.32+rnd(k)*.22,d=.3+rnd(k+2)*.15,h=.30+rnd(k+3)*.20;box(x,y,z,w,h,d,[.71,.61,.43]);const a=[x-w*.57,y+h,z-d*.6],b=[x+w*.57,y+h,z-d*.6],c=[x+w*.57,y+h,z+d*.6],e=[x-w*.57,y+h,z+d*.6],r1=[x-w*.57,y+h+.25,z],r2=[x+w*.57,y+h+.25,z];const roof=[.30,.18,.105];tri(a,r1,r2,roof);tri(a,r2,b,roof);tri(e,c,r2,roof);tri(e,r2,r1,roof);tri(a,e,r1,[.58,.47,.32]);tri(b,r2,c,[.58,.47,.32]);box(x,y+h*.5,z+d*.501,w*.19,h*.27,.008,[-1,0,0]);box(x+w*.24,y+h*.5,z+d*.501,w*.16,h*.24,.009,[-1,0,0]);if(k%3===0){box(x+w*.25,y+h,z-d*.2,.08,.32,.08,[.37,.29,.21]);for(let j=0;j<5;j++)smoke.push([x+w*.25,y+h+.34,z-d*.2,j/5]);}}
function settlement(cx,cz,rx,rz,y,key){y+=.045;for(let j=0;j<4;j++)box(cx+(j-1.5)*.45,y+.02,cz+.12,.07,.20,.07,[-5,j+key,0]);const n=key===1?12:6;for(let i=0;i<n;i++){const a=i*2.399+key,r=.22+Math.sqrt(i/n)*.35,x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;house(x,y,z,key*100+i);}
 // A short pale path and a tiny civic tower give each cluster a readable center.
 box(cx,y-.012,cz,rx*.95,.025,.13,[.64,.50,.31]);box(cx,y,cz,.4,.72,.4,[.60,.50,.35]);const peak=[cx,y+1.08,cz],r=.30;for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,b=a+Math.PI/2;tri([cx+Math.cos(a)*r,y+.72,cz+Math.sin(a)*r],peak,[cx+Math.cos(b)*r,y+.72,cz+Math.sin(b)*r],[.30,.19,.11]);}
 box(cx+.45,y,cz,.027,1.1,.027,[.40,.28,.15]);const flag=[[cx+.46,y+1.08,cz],[cx+.88,y+.99,cz],[cx+.46,y+.83,cz]];for(let i=0;i<3;i++)vertices.push(...flag[i],0,i===1?1:0,1,-2,0,0);
}
function addSmoke(x,y,z,phase){const s=.16,points=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const i of [0,1,2,0,2,3]){const [u,v]=points[i];vertices.push(x+u*s*.88,y+v*s,z-u*s*.47,u,v,0,-3,phase,0);}}
function boat(x,z,phase){const y=.12,col=[-4,phase,0];tri([x-.4,y,z],[x+.4,y,z],[x,y,z+.24],col);tri([x-.4,y,z],[x,y,z-.24],[x+.4,y,z],col);tri([x,y,z],[x,y+.65,z],[x+.32,y+.05,z],col);}
function build(){vertices=[];smoke.length=0;coasts.length=0;phases.length=0;
 const ground=[.22,.16,.105];tri([-80,-.08,-80],[-80,-.08,80],[80,-.08,80],ground);tri([-80,-.08,-80],[80,-.08,80],[80,-.08,-80],ground);
 // Large offset landforms, rather than repeated circular islands on a grid.
 island(-3.8,3.6,4.9,3.2,2.6,[.55,.35,.19],1);
 island(1.8,-4.1,3.9,2.45,4.0,[.88,.78,.58],2);
 island(6.6,-.7,2.9,1.9,3.0,[.60,.29,.14],3);
 island(8.5,4.0,2.5,1.9,2.0,[.53,.39,.25],4);
 island(7.0,8.0,2.25,1.55,1.3,[.49,.33,.20],5);
 // Low distant strata establish a continuous terrain bed and scale.
 island(-8,-7,7.2,3.2,.55,[.31,.225,.145],6);
 island(9,-8,5.5,2.3,.7,[.34,.25,.16],7);
 island(-10,9,4.8,2.9,.65,[.35,.24,.14],8);
 boat(-6,10,0);boat(2,10,2);boat(11,-4,4);opaqueCount=vertices.length/9;for(const puff of smoke)addSmoke(...puff);shadowDirty=true;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);count=vertices.length/9;document.querySelector('#seed').textContent='Seed '+seed;document.querySelector('#stats').textContent=(count/3).toLocaleString()+' triangles · 0 image assets';draw();}
function norm(v){const l=Math.hypot(...v);return v.map(x=>x/l);}function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0);}
function look(eye,target){const z=norm(eye.map((x,i)=>x-target[i])),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];}
function ortho(l,r,b,t,n,f){return [2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1];}
function mul(a,b){const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
const shadow=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shadow);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1024,1024,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const framebuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow framebuffer');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
function bind(p){gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,offset]of [['position',0],['normal',12],['color',24]]){const a=gl.getAttribLocation(p,name);if(a>=0){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,offset);}}}
function matrix(p,name,value){gl.uniformMatrix4fv(gl.getUniformLocation(p,name),false,value);}
const locations={'home':[-3.8,3.6],'Video Games':[1.8,-4.1],'Video Games/WHITESPACE':[6.6,-.7],'Board Games':[8.5,4.0],'About Me':[7,8]};
let currentPage='home',currentSection=0,journey=null,viewAll=false,cameraCenter=[-7.8,5.6],cameraSize=8.2,lastVP=null,frameTimes=[],lastFrame=0;
const reading=document.querySelector('#reading'),labels=document.querySelector('#labels');
function projectPoint(p){const m=lastVP,v=[p[0],p[1],p[2],1],r=[0,0,0,0];for(let i=0;i<4;i++)for(let j=0;j<4;j++)r[i]+=m[j*4+i]*v[j];return [(r[0]/r[3]*.5+.5)*innerWidth,(-r[1]/r[3]*.5+.5)*innerHeight];}
function draw(){if(!count)return;const ratio=Math.min(devicePixelRatio||1,1)*.85,w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 const now=new Date(),hour=liveTime?now.getHours()+now.getMinutes()/60:previewHour,phase=(hour-6)/12*Math.PI,elevation=Math.sin(phase),daylight=Math.max(0,Math.min(1,elevation*3.)),light=norm([Math.cos(phase),Math.max(.13,elevation),-.38]),warm=1.-Math.max(0,elevation),sunColor=[1.,.91-warm*.30,.72-warm*.35];const sunKey=hour.toFixed(2);if(sunKey!==lastSunKey){lastSunKey=sunKey;shadowDirty=true;}document.querySelector('#hour').value=hour;document.querySelector('#clock').textContent=(liveTime?'Local clock':'Preview')+' '+String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0')+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone;
 const lightEye=light.map(x=>x*35),lp=mul(ortho(-24,24,-24,24,1,85),look(lightEye,[0,0,0]));
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);if(shadowDirty){gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);bind(depth);matrix(depth,'viewProjection',lp);gl.drawArrays(gl.TRIANGLES,6,opaqueCount-6);shadowDirty=false;}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(.15,.115,.085,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);bind(main);const aspect=w/h,eye=[cameraCenter[0]+15,21,cameraCenter[1]+28],target=[cameraCenter[0],0,cameraCenter[1]],size=cameraSize;lastVP=mul(ortho(-size*aspect,size*aspect,-size,size,1,100),look(eye,target));matrix(main,'viewProjection',lastVP);matrix(main,'lightProjection',lp);gl.uniform3fv(gl.getUniformLocation(main,'lightDirection'),light);gl.uniform3fv(gl.getUniformLocation(main,'eye'),eye);gl.uniform1f(gl.getUniformLocation(main,'time'),elapsed);gl.uniform1f(gl.getUniformLocation(main,'daylight'),daylight);gl.uniform3fv(gl.getUniformLocation(main,'sunColor'),sunColor);gl.uniform4fv(gl.getUniformLocation(main,'coasts[0]'),coasts);gl.uniform1fv(gl.getUniformLocation(main,'phases[0]'),phases);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadow);gl.uniform1i(gl.getUniformLocation(main,'shadowMap'),0);gl.drawArrays(gl.TRIANGLES,0,opaqueCount);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,opaqueCount,count-opaqueCount);gl.depthMask(true);gl.disable(gl.BLEND);positionLabels();}


function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function showReading(){const p=pageById[currentPage],s=p.sections[currentSection];reading.innerHTML=`<small>${esc(p.title)}</small><h1>${esc(s.title)}</h1>${s.html}`;reading.querySelectorAll('[data-child]').forEach(n=>{const child=pageById[n.dataset.child];n.innerHTML=child?`<button data-page="${esc(child.id)}">${esc(child.title)} →</button><p>${child.brief}</p>`:'';});reading.querySelectorAll('a[data-atlas-link]').forEach(a=>a.href='http://127.0.0.1:4175/atlas-procedural.html'+a.hash);reading.querySelectorAll('img').forEach(n=>n.remove());reading.querySelectorAll('[data-download]').forEach(n=>n.remove());reading.scrollTop=0;reading.style.transform='';reading.hidden=viewAll;document.querySelector('#page').value=currentPage;document.querySelector('#parent').disabled=currentPage==='home'&&!currentSection;document.title=p.title+' — traversal study';updateLabels();}
function updateLabels(){labels.innerHTML=pageData.map(p=>`<button data-page="${esc(p.id)}">${esc(p.title)}</button>`).join('')+(!viewAll?pageById[currentPage].sections.map((s,i)=>i!==currentSection?`<button class="section" data-section="${i}">${esc(s.title)}</button>`:'').join(''):'');}
function positionLabels(){if(!lastVP)return;for(const n of labels.children){const local=n.dataset.section!==undefined,id=local?currentPage:n.dataset.page,xy=locations[id],i=local?Number(n.dataset.section):0;const p=projectPoint([xy[0]+(local?(i===1?-1.4:1.4):0),3.8,xy[1]+(local?1.4:0)]);n.style.left=p[0]+'px';n.style.top=p[1]+'px';n.hidden=!!journey||p[0]<15||p[0]>innerWidth-15||p[1]<100||p[1]>innerHeight-50;}}
function go(id,index=0,push=true){if(!locations[id])return;viewAll=false;const start=[...cameraCenter],p=locations[id],end=[p[0]-4+(index===1?-.6:index===2?.6:0),p[1]+2],distance=Math.hypot(end[0]-start[0],end[1]-start[1]);journey={start,end,id,index,startTime:performance.now(),duration:Math.max(1800,Math.min(4800,1700+distance*170)),size:cameraSize};document.querySelector('#skip').hidden=false;if(push)history.pushState(null,'','#/'+id.split('/').map(encodeURIComponent).join('/')+'?section='+index);if(motionPreference.matches||!push)arrive();}
function arrive(){if(!journey)return;cameraCenter=journey.end;cameraSize=8.2;currentPage=journey.id;currentSection=journey.index;journey=null;document.querySelector('#skip').hidden=true;showReading();draw();}
function advance(now){if(!journey)return;const t=Math.min(1,(now-journey.startTime)/journey.duration),u=t*t*(3-2*t),dx=journey.end[0]-journey.start[0],dz=journey.end[1]-journey.start[1],bow=Math.sin(Math.PI*u)*.15;cameraCenter=[journey.start[0]+dx*u-dz*bow,journey.start[1]+dz*u+dx*bow];cameraSize=journey.size+(8.2-journey.size)*u;reading.style.transform=`translate(${-dx*u*25}px,${dz*u*15}px)`;if(t===1)arrive();}
function restore(){const [raw,q='']=location.hash.slice(2).split('?'),id=raw.split('/').map(decodeURIComponent).join('/')||'home',index=Number(new URLSearchParams(q).get('section'))||0;go(locations[id]?id:'home',Math.max(0,Math.min(2,index)),false);}
document.querySelector('#page').innerHTML=pageData.map(p=>`<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('');document.querySelector('#page').onchange=e=>go(e.target.value);document.querySelector('#parent').onclick=()=>go(currentSection?currentPage:pageById[currentPage].parent||'home');document.querySelector('#about').onclick=()=>go('About Me');document.querySelector('#overview').onclick=()=>{if(journey)arrive();viewAll=!viewAll;cameraCenter=viewAll?[0,1.7]:[locations[currentPage][0]-4,locations[currentPage][1]+2];cameraSize=viewAll?12.8:8.2;reading.hidden=viewAll;updateLabels();draw();};document.querySelector('#skip').onclick=arrive;
document.addEventListener('click',e=>{const b=e.target.closest('[data-page],[data-section]');if(b)go(b.dataset.page||currentPage,Number(b.dataset.section)||0);});addEventListener('popstate',restore);
document.querySelector('#regenerate').onclick=()=>{seed+=137;build();};document.querySelector('#hour').oninput=e=>{previewHour=Number(e.target.value);liveTime=false;shadowDirty=true;draw();};document.querySelector('#local').onclick=()=>{liveTime=true;shadowDirty=true;draw();};
function updatePause(){document.querySelector('#pause').textContent=paused?'Resume animation':'Pause animation';}document.querySelector('#pause').onclick=()=>{paused=!paused;updatePause();};motionPreference.addEventListener('change',()=>{paused=motionPreference.matches;updatePause();draw();});addEventListener('resize',draw);build();showReading();restore();updatePause();
let last=performance.now(),lastDraw=last;function loop(now){const dt=Math.min((now-last)/1000,.1);last=now;if(!document.hidden&&now-lastDraw>1000/24){if(!paused)elapsed+=Math.min((now-lastDraw)/1000,.5);if(journey||!paused||liveTime&&new Date().getMinutes()!==lastMinute){advance(now);if(lastFrame)frameTimes.push(now-lastFrame);lastFrame=now;if(frameTimes.length>120)frameTimes.shift();draw();lastMinute=new Date().getMinutes();}lastDraw=now;}frameHandle=requestAnimationFrame(loop);}let lastMinute=-1;document.addEventListener('visibilitychange',()=>{lastDraw=performance.now();});frameHandle=requestAnimationFrame(loop);
window.proof={stats:()=>({seed,boats:3,walkers:20,triangles:count/3,images:document.images.length,webgl:gl.getParameter(gl.VERSION),liveTime,previewHour,elapsed,paused,settlements:5,smokePuffs:smoke.length,currentPage,currentSection,traveling:!!journey,camera:[...cameraCenter],averageFrameMs:frameTimes.length?frameTimes.reduce((a,b)=>a+b,0)/frameTimes.length:0}),go,draw};
