const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
if(!gl){document.querySelector('#error').hidden=false;document.querySelector('#error').textContent='This proof requires WebGL 2.';throw Error('WebGL2 unavailable');}
const vs=`#version 300 es
precision highp float;
in vec3 position;in vec3 normal;in vec3 color;
uniform mat4 viewProjection;uniform mat4 lightProjection;
out vec3 world;out vec3 n;out vec3 tint;out vec4 shadowPosition;
void main(){world=position;n=normal;tint=color;shadowPosition=lightProjection*vec4(position,1.);gl_Position=viewProjection*vec4(position,1.);}`;
const fs=`#version 300 es
precision highp float;
in vec3 world;in vec3 n;in vec3 tint;in vec4 shadowPosition;
uniform sampler2D shadowMap;uniform vec3 lightDirection;uniform vec3 eye;
out vec4 outputColor;
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.52+noise(p*2.03)*.26+noise(p*4.07)*.13+noise(p*8.13)*.065;}
float shadow(){vec3 p=shadowPosition.xyz/shadowPosition.w*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 1.;float s=0.;float bias=max(.0018*(1.-dot(normalize(n),lightDirection)),.0010);for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){float z=texture(shadowMap,p.xy+vec2(x,y)/2048.).r;s+=p.z-bias<=z?1.:0.;}return s/25.;}
void main(){vec3 norm=normalize(n);float grain=fbm(world*26.);vec3 bump=vec3(noise(world*12.+2.),noise(world*12.+9.),noise(world*12.+17.))-.5;norm=normalize(norm+bump*.14);float diffuse=max(0.,dot(norm,lightDirection));float s=shadow();float large=fbm(world*1.7);float fine=hash(vec3(gl_FragCoord.xy,7.));float side=1.-smoothstep(.15,.8,n.y);float strata=.83+.17*smoothstep(.12,.55,fract(world.y*14.+noise(world*3.)*.26));float veins=smoothstep(.46,.49,noise(vec3(world.x*5.,world.y*50.,world.z*5.)));vec3 base=tint*(.72+large*.36+grain*.25+(fine-.5)*.16);base*=mix(1.,strata,side);base*=1.-side*veins*.12;float ambient=.24+max(norm.y,0.)*.20;vec3 c=base*(ambient+diffuse*s*.90);vec3 halfDir=normalize(lightDirection+normalize(eye-world));float spec=pow(max(0.,dot(norm,halfDir)),32.)*.065*s;c+=vec3(1.,.78,.43)*spec;float crease=1.-side*.12*(1.-strata);c*=crease;float distanceFog=clamp((length(eye-world)-22.)/50.,0.,.18);c=mix(c,vec3(.22,.16,.105),distanceFog);c=pow(c,vec3(.92));outputColor=vec4(c,1.);}`;
const depthVS=`#version 300 es
in vec3 position;uniform mat4 viewProjection;void main(){gl_Position=viewProjection*vec4(position,1.);}`;
const depthFS=`#version 300 es
precision highp float;void main(){}`;
function program(v,f){const p=gl.createProgram();for(const [type,src]of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
const main=program(vs,fs),depth=program(depthVS,depthFS),buffer=gl.createBuffer();let vertices=[],count=0,seed=1487,angle=-.85;
function rnd(x){const n=Math.sin(x*127.1+seed*17.13)*43758.5453;return n-Math.floor(n);}
function shape(a,k){return 1+.10*Math.sin(a*3+k)+.075*Math.sin(a*5-k*.7)+.035*Math.sin(a*11+k*2)+.012*Math.sin(a*27+k);}
function tri(a,b,c,col){const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const p of [a,b,c])vertices.push(...p,...n.map(v=>v/l),...col);}
function island(cx,cz,rx,rz,height,col,key){rx*=.90+rnd(key+51)*.2;rz*=.90+rnd(key+87)*.2;height*=.85+rnd(key+29)*.3;const segments=224,layers=36,k=rnd(key)*6.28,topY=height;
 function ring(y,scale,j){return Array.from({length:segments},(_,i)=>{const a=i/segments*Math.PI*2,r=shape(a,k)*scale;return [cx+Math.cos(a)*rx*r+Math.sin(j*.27+k)*.035,y+Math.sin(a*8+k)*.014*scale,cz+Math.sin(a)*rz*r];});}
 let previous=ring(.02,1.32,0);
 for(let j=1;j<=layers;j++){const t=j/layers,y=height*t,scale=1.32-.32*t+(j%11===0?.026:0)+(rnd(key*100+j)-.5)*.016,next=ring(y,scale,j);for(let i=0;i<segments;i++){const k2=(i+1)%segments;const c=col.map(v=>v*(.60+.12*t+(j%4)*.016));tri(previous[i],next[k2],previous[k2],c);tri(previous[i],next[i],next[k2],c);}previous=next;}
 // Fine top-surface rings provide actual low-relief geometry, not a flat textured cap.
 let outer=previous;
 for(let j=1;j<=30;j++){const s=1-j/30,inner=ring(topY+.025*Math.sin(j*.13),s,layers);for(let i=0;i<segments;i++){const k2=(i+1)%segments;tri(outer[i],inner[k2],outer[k2],col);tri(outer[i],inner[i],inner[k2],col);}outer=inner;}
}
function build(){vertices=[];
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
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);count=vertices.length/9;document.querySelector('#seed').textContent='Seed '+seed;document.querySelector('#stats').textContent=(count/3).toLocaleString()+' triangles · 0 image assets';draw();}
function norm(v){const l=Math.hypot(...v);return v.map(x=>x/l);}function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0);}
function look(eye,target){const z=norm(eye.map((x,i)=>x-target[i])),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];}
function ortho(l,r,b,t,n,f){return [2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1];}
function mul(a,b){const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
const shadow=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shadow);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const framebuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow framebuffer');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
function bind(p){gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,offset]of [['position',0],['normal',12],['color',24]]){const a=gl.getAttribLocation(p,name);if(a>=0){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,offset);}}}
function matrix(p,name,value){gl.uniformMatrix4fv(gl.getUniformLocation(p,name),false,value);}
function draw(){if(!count)return;const ratio=Math.min(devicePixelRatio||1,1.5),w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 const light=norm([Math.sin(angle)*.85,1,Math.cos(angle)*.85]),lightEye=light.map(x=>x*35),lp=mul(ortho(-24,24,-24,24,1,85),look(lightEye,[0,0,0]));
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);bind(depth);matrix(depth,'viewProjection',lp);gl.drawArrays(gl.TRIANGLES,0,count);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(.15,.115,.085,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);bind(main);const aspect=w/h,eye=[15,21,28],target=[0,0,1.7],size=12.8;matrix(main,'viewProjection',mul(ortho(-size*aspect,size*aspect,-size,size,1,100),look(eye,target)));matrix(main,'lightProjection',lp);gl.uniform3fv(gl.getUniformLocation(main,'lightDirection'),light);gl.uniform3fv(gl.getUniformLocation(main,'eye'),eye);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadow);gl.uniform1i(gl.getUniformLocation(main,'shadowMap'),0);gl.drawArrays(gl.TRIANGLES,0,count);}
document.querySelector('#regenerate').onclick=()=>{seed+=137;build();};document.querySelector('#rotate').onclick=()=>{angle+=.65;draw();};addEventListener('resize',draw);build();window.proof={stats:()=>({seed,triangles:count/3,images:document.images.length,webgl:gl.getParameter(gl.VERSION)}),draw};
