(() => {
const $ = s => document.querySelector(s);
const canvas = $('#particles');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const backdrop = canvas.parentElement;
let scroll=0, px=0, py=0, anim=0, last=0, time=0;
let galaxyWeight=0;
const clamp = x => Math.max(0,Math.min(1,x));
let draw;
function fallback(){
 draw=null;
 backdrop.classList.remove('ready');
}
try {
// Additive light is drawn onto an opaque base. Transparent RGB is discarded
// by some compositors even when the framebuffer contains bright pixels.
const gl = canvas.getContext('webgl', {alpha:false,antialias:false,depth:false});
if(gl){
 gl.clearColor(5/255,6/255,9/255,1);
 const program=gl.createProgram();
 const shader=(type,src)=>{
   const s=gl.createShader(type);
   gl.shaderSource(s,src);
   gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
 };
 shader(gl.VERTEX_SHADER,`
 precision highp float;
 attribute vec4 seed;
 uniform vec2 view,mouse,extent;
 uniform float galaxyWeight;
 uniform float t,scale,dpr,glow;
 varying vec3 light;
 const float TAU=6.2831853;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
   float u=seed.x, v=seed.y, k=seed.z, j=seed.w;
   float angle=u*TAU+t*.083;
   float h=2.*v-1.;
   float r=sqrt(max(0.,1.-h*h));
   vec3 n=vec3(r*cos(angle),h,r*sin(angle));
   // A rippling shell, with narrow density ridges and ejected grains.
   float drift=t*.24;
   float w=2.4*n.x+2.*n.z+sin(4.*n.y+drift);
   float wave=sin(5.*n.y+w+drift)+.45*sin(n.z*7.-n.x*3.+drift);
   float crease=sin(21.*n.y+3.*wave+3.*n.z);
   vec3 orb=n*(.98+.036*wave+.014*crease+.04*(k-.5));
   orb.y+=.062*wave;
   orb.xy=rot(-.31)*orb.xy;
   float energy=(.24+.65*pow(1.-abs(n.z),2.)+.21*wave*wave)*(.4+1.1*j);
   if(k>.84){
     orb*=1.+pow((k-.84)/.16,3.)*(.4+1.3*j);
     energy*=.78;
   }
   // A tilted belt of separate streamlines wraps the sphere.
   if(k<.31){
     float layer=k/.31-.5;
     float a=u*TAU+t*.12;
     float b=1.38+.22*layer+.20*h*h*h+.018*sin(74.*v);
     if(k<.05)b+=.85*j*j;
     orb=vec3(b*cos(a),.18*b*sin(a)+.12*sin(2.*a+layer*2.+drift)+layer*.15+.018*h,b*sin(a));
     orb.xy=rot(.41)*orb.xy;
     energy=(.65+1.3*j)*(1.1-1.25*abs(layer))*(orb.z<0.&&length(orb.xy)<.96?.09:1.);
   }
   // Four spiral arms rotate around the tilted galactic disc.
   float radius=pow(v,.68)*1.58;
   float arm=floor(k*4.)*1.570796+radius*3.9+.24*t+pow(2.*abs(u-.5),2.)*1.5;
   vec3 galaxy=vec3(cos(arm)*radius,(j-.5)*(.12+.45*exp(-radius*3.)),sin(arm)*radius);
   galaxy.yz=rot(.49+.13*sin(drift))*galaxy.yz;
   galaxy.xy=rot(.4)*galaxy.xy;
   vec3 p=mix(orb,galaxy,galaxyWeight);
   float phase=2.*galaxyWeight*(1.-galaxyWeight);
   p+=phase*.65*vec3(sin(19.*k),cos(j*12.),sin(v*18.));
   p.xy+=mouse*(.03+.055*p.z);
   float intensity=mix(energy,.33+.7*exp(-radius*2.),galaxyWeight);
   float heat=.68*p.x+.5*p.y+.19*sin(4.*p.y+t*.23)+.16*(j-.5);
   heat=mix(heat,1.-radius,galaxyWeight);
   vec3 color=mix(vec3(.055,.31,1.),vec3(.37,.72,1.),smoothstep(-.85,.18,heat));
   color=mix(color,vec3(1.,.31,.105),smoothstep(.02,.53,heat));
   color=mix(color,vec3(1.,.59,.31),smoothstep(.6,1.3,heat));
   float size=.82+1.5*j*j+3.5*pow(j,50.);
   if(k>.971){size*=1.5;intensity*=.73;}
   light=color*1.34*intensity*(.78+.22*sin(170.*u+t*1.35));
   gl_PointSize=size*dpr;
   if(glow>.5){
     gl_PointSize=42.*dpr;
     light*=.025*size;
   }
   gl_Position=vec4((p.xy*scale/extent+view)*2.-1.,0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 light;
 void main(){
   vec2 uv=gl_PointCoord*2.-1.;
   float d=dot(uv,uv);
   gl_FragColor=vec4(light*(exp(-4.8*d)+.19*exp(-2.*d)),1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const count=128000;
 const seeds=new Float32Array(count*4);
 let s=51;
 for(let i=0;i<seeds.length;i++){
   s=(Math.imul(s,1664525)+1013904223)>>>0;
   seeds[i]=s/4294967296;
 }
 const loc=gl.getAttribLocation(program,'seed');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,seeds,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(loc);
 gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0);
 gl.enable(gl.BLEND);
 gl.blendFunc(gl.ONE,gl.ONE);
 const un=Object.fromEntries(['view','extent','mouse','galaxyWeight','t','scale','dpr','glow'].map(k=>[k,gl.getUniformLocation(program,k)]));
 let total, probeX, probeY, checkFrame;
 const probe = new Uint8Array(48*48*4);
 function size(){
   const width=canvas.clientWidth,height=canvas.clientHeight;
   const mobile=width<=760, dpr=Math.min(devicePixelRatio,2);
   canvas.width=width*dpr;canvas.height=height*dpr;
   gl.viewport(0,0,canvas.width,canvas.height);
   probeX=Math.round(canvas.width*(mobile?.5:.721))-24;
   probeY=Math.round(canvas.height*(mobile?.677:.5))-24;
   checkFrame=true;
   gl.uniform2f(un.extent,width,height);
   gl.uniform2f(un.view,mobile?.5:.721,mobile?.677:.5);
   const scale=mobile?Math.min(.325*width,.18*height):Math.min(.208*width,.335*height);
   gl.uniform1f(un.scale,scale);
   total=mobile?44000:count;
   gl.uniform1f(un.dpr,dpr*Math.min(1.55,scale/285)*Math.sqrt(count/total));
 }
 size();
 new ResizeObserver(()=>{size();request()}).observe(canvas);
 draw=()=>{
   gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform1f(un.galaxyWeight,galaxyWeight);
   gl.uniform2f(un.mouse,px,py);
   gl.uniform1f(un.t,time);
   gl.uniform1f(un.glow,1);
   gl.drawArrays(gl.POINTS,0,total/18);
   gl.uniform1f(un.glow,0);
   gl.drawArrays(gl.POINTS,0,total);
   // Check the actual image once per buffer size, before hiding the poster.
   if(checkFrame){
     checkFrame=false;
     gl.readPixels(probeX,probeY,48,48,gl.RGBA,gl.UNSIGNED_BYTE,probe);
     if(gl.getError()!==gl.NO_ERROR || !probe.some((c,i)=>i%4!==3 && c>16)){
       fallback();
       return;
     }
     backdrop.classList.add('ready');
   }
 };
}
} catch(error) {
 console.warn('静态粒子模式',error);
}
canvas.addEventListener('webglcontextlost',fallback);
function frame(now){
 anim=0;
 if(document.hidden||scrollY>$('.intro').offsetHeight)return;
 const dt=Math.min((now-last)/1000,.05);
 last=now;
 if(!reduced.matches)time+=dt;
 if(draw){
   try{draw()}catch(error){fallback();console.warn('静态粒子模式',error)}
 }
 if(draw&&!reduced.matches)request();
}
function request(){if(!anim)anim=requestAnimationFrame(frame)}
function update(){
 $('header').classList.toggle('filled',scrollY>30);
 const lead=Math.max(0,$('.hero').offsetHeight-innerHeight);
 scroll=clamp((scrollY-lead)/Math.max(1,$('.intro').offsetHeight-$('.hero').offsetHeight));
 const copy=$('.intro-copy'),idea=$('.idea');
 const a=clamp((scroll-.04)*2.7), b=clamp((scroll-.38)*2.6);
 copy.style.opacity=1-a;
 copy.inert=a>.5;
 idea.style.opacity=b;
 idea.setAttribute('aria-hidden',b<.5);
 if(!reduced.matches){
   copy.style.translate='0 '+(-a*40)+'px';
   idea.style.translate='0 '+((1-b)*40)+'px';
 }
 $('.footbar').style.opacity=1-a;
 $('.footbar').inert=a>.5;
 // Keep the two resting shapes in sync with their respective text blocks.
 const progress=clamp((scroll-.08)/.56);
 const showGalaxy=progress>=.5;
 galaxyWeight=reduced.matches?Number(showGalaxy):progress*progress*(3-2*progress);
 backdrop.dataset.scene=showGalaxy?'galaxy':'planet';
 request();
}
addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType!=='mouse')return;
 px=e.clientX/innerWidth-.5; py=.5-e.clientY/innerHeight;
});
addEventListener('scroll',update,{passive:true});
addEventListener('resize',update);
document.addEventListener('visibilitychange',request);
reduced.addEventListener('change',update);
update();
})();
