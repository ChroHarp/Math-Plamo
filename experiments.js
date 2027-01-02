"use strict";
// A single closed path, sampled at equal arclength. Coefficients are cached across slides.
let portraitData;
function fourierPortrait(){
 if(portraitData)return portraitData;
 // Sampling uses the browser's SVG arc length implementation.
 const guide=document.createElementNS('http://www.w3.org/2000/svg','path');
 guide.setAttribute('d',`M10 251 Q12 199 34 183 L76 149 83 115 91 108
 Q81 108 81 91 Q69 80 78 67 Q69 48 86 43 Q88 24 102 25 Q111 5 128 14
 Q141 19 147 10 Q154 11 151 19 Q169 15 170 36 Q185 39 182 56 Q194 66 180 84
 L177 97 173 81 Q161 69 156 76 L169 73 Q157 68 151 77 L152 86
 Q160 78 166 85 Q160 90 154 86 Q158 79 160 84 Q161 89 156 85 L152 86
 L159 102 155 107 149 106 Q142 102 139 109 Q142 106 149 108 L145 112
 Q139 112 133 117 Q138 115 145 117 L156 116 Q150 121 140 119
 L148 122 Q159 119 158 113 L154 108 Q162 107 158 99 L150 80
 Q147 73 138 74 Q127 68 113 84 Q124 75 137 77 L139 85 Q127 77 117 88
 Q127 82 137 86 Q127 91 124 86 Q127 81 130 86 Q128 90 125 86
 L116 89 Q103 92 104 72 Q94 56 109 50 Q99 61 117 64 Q108 57 117 41
 Q122 59 141 53 Q124 52 129 39 Q138 30 151 49 Q157 60 164 52 Q160 65 170 68
 L174 80 172 105 Q173 125 158 139 Q144 149 115 132 L101 121 97 109
 Q82 103 88 90 Q94 85 100 97 L97 86 101 91 101 112 Q108 137 139 143
 Q159 147 170 133 L185 143 195 178 Q236 194 239 251 L198 251 192 183 172 137
 L167 175 143 182 114 144 Q140 156 169 143 L161 153 Q148 163 124 157
 L134 168 162 163 141 176 169 245 157 251 112 141 87 117 84 132 120 177
 L92 165 129 195 Q115 183 113 196 Q115 206 125 201 L147 250 79 251 63 215
 L80 250 Z`);
 const length=guide.getTotalLength(),points=Array.from({length:768},(_,i)=>{
  const p=guide.getPointAtLength(i*length/768);return [(p.x-128)/125,(132-p.y)/125]});
 const terms=[];
 for(let n=-160;n<=160;n++){
  let a=0,b=0;points.forEach(([x,y],i)=>{const t=2*Math.PI*n*i/points.length;
   a+=x*Math.cos(t)+y*Math.sin(t);b+=y*Math.cos(t)-x*Math.sin(t)});
  terms.push([Math.hypot(a,b)/points.length,n,Math.atan2(b,a)])
 }
 return portraitData={points,terms:terms.sort((a,b)=>b[0]-a[0])}
}
// 04A uses the original cone apex O, base centre E and plane c x + a z = ac.
// A Dandelin sphere has equal distances to the plane and a cone generator.
function coneSection(a,c,d){
 const H=11.06088164084108,n=Math.hypot(a,c),s=d/Math.hypot(d,H);
 const balls=[];
 if(a*c!==0){
  for(const sign of [-1,1]){
   const denom=a+sign*n*s;
   if(Math.abs(denom)<1e-10)continue; // Parabola: the other centre is at infinity.
   const z=a*c/denom,r=Math.abs(z)*s,offset=(a*z-a*c)/(n*n);
   balls.push({z,r,focus:[-c*offset,0,z-a*offset]})
  }
 }
 function generator(t){
  const G=[d*Math.cos(t),d*Math.sin(t),-H];
  const den=c*G[0]-a*H;
  const k=Math.abs(den)>1e-10?a*c/den:Infinity;
  return {G,A:Number.isFinite(k)?G.map(v=>k*v):null,k}
 }
 return {H,n,balls,generator}
}
// Keep the iframe in its final parent. Moving a loaded iframe reloads its document.
// Corresponding circle and inscribed-square points lie at the same height y.
// Rays from A and B meet at the same parameter p, even when p exceeds 1.
function squareCircleGeometry(){
 const a=2,h=2.65,A=[a,0,h],B=[-a,0,h];
 function pair(t){
  const x=Math.cos(t),y=Math.sin(t),u=Math.sign(x)*(1-Math.abs(y));
  const p=2*a/(2*a+u-x);
  return {circle:[x,y,0],square:[u,y,0],point:[a+p*(x-a),p*y,h*(1-p)]}
 }
 function imageFrom([eyeX],[x,y,z]){
  return [(h*x-eyeX*z)/(h-z),h*y/(h-z)]
 }
 return {A,B,pair,imageFrom}
}
function heartCircleGeometry(){
 const a=2.4,h=2.65,A=[-a,0,h],B=[a,0,h];
 const ring=t=>[Math.cos(t),Math.sin(t),0];
 const heart=t=>[(-13*Math.cos(t)+5*Math.cos(2*t)+2*Math.cos(3*t)+Math.cos(4*t))/16,Math.sin(t)**3,0];
 function pair(t,sign){
  const H=heart(t),[f,g]=H,x=sign*Math.sqrt(Math.max(0,1-g*g));
  const p=2*a/(2*a+x-f);
  return {circle:[x,g,0],heart:H,point:[a+p*(f-a),p*g,h*(1-p)]}
 }
 return {A,B,ring,heart,pair}
}
// Off-axis pinhole projection. A shift of the lens keeps the z=0 plane
// front-facing at the two viewpoints without changing the spatial curve.
function squareCircleCamera([yaw,pitch,center,distance,scale,shift]){
 const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
 const position=[c*shift-s*u*distance,-s*shift-c*u*distance,center+v*distance];
 function cameraPoint([x,y,z]){
  const across=c*x-s*y,along=s*x+c*y,dz=z-center;
  return [across,along*v+dz*u,distance+along*u-dz*v]
 }
 function projectPoint(p){
  const [right,up,depth]=cameraPoint(p);
  const k=scale/Math.max(.06,depth);
  return [k*(distance*right+shift*(depth-distance)),k*distance*up]
 }
 return {position,cameraPoint,projectPoint}
}
const preparedModels=new WeakMap();
const keepModel=section=>['purple','conicIntro'].includes(section.dataset.key);
function releaseModel(section){
 const job=preparedModels.get(section);
 if(!job)return;
 preparedModels.delete(section);
 section.classList.remove('preparing');
 clearTimeout(job.timer);
 job.api?.stopAnimation?.();
 job.host.replaceChildren();
 job.resolve(null);
}
function prepareModel(section){
 const cached=preparedModels.get(section);
 if(cached)return cached.ready;
 const {key,model}=section.dataset,host=section.querySelector('.gg');
 if(keepModel(section))section.classList.add('preparing');
 const job={host};
 job.ready=new Promise(resolve=>job.resolve=resolve);
 preparedModels.set(section,job);
 const current=()=>preparedModels.get(section)===job;
 const fail=()=>{if(current())releaseModel(section)};
 job.timer=setTimeout(fail,30000);
 (async()=>{
  const Applet=await deploy(host,false);
  if(!current())return;
  const cone=key==='conicIntro',ladder=key==='ladder';
  const app=new Applet({id:'geo'+key,appName:'classic',language:'zh',country:'TW',
   width:cone?978:ladder?1450:800,height:cone?738:ladder?650:710,ggbBase64:originals[model],
   showMenuBar:false,showAlgebraInput:false,showToolBar:false,
   showResetIcon:true,showZoomButtons:true,preventFocus:true,useBrowserForJS:false,
   appletOnLoad(instance){
    if(!current())return;
    try{
     const plane=['waves','heart','optics','wave','rotor','bead'].includes(model);
     instance.setPerspective(plane?'G':'T');
     if(['wave','rotor','bead'].includes(model))instance.setCoordSystem(-2.6,2.6,-2.3075,2.3075);
     if(keepModel(section)){
      job.resume=!cone&&!!instance.isAnimationRunning?.();
      instance.stopAnimation?.();
     }
     clearTimeout(job.timer);job.api=instance;job.resolve(instance);
    }catch{fail()}
   }},true);
  app.inject('drawing');
 })().catch(fail);
 return job.ready;
}
// Keep one configuration across the three parts of the geometric proof.
const proofState={k:3,phase:80};
function createLab(section,initial,rewind){
 const get=x=>section.querySelector(x),canvas=get('canvas'),ctx=canvas.getContext('2d'),bench=get('.bench');
 const {key,model}=section.dataset,has=(...keys)=>keys.includes(key);
 const {sin,cos,PI,sqrt,hypot,abs,atan2,min,max}=Math,tau=2*PI;
 const blue='#105bc3',orange='#d64b0a',ink='#142435',grey='#81909c',green='#007961',violet='#6e35c9';
 let unit=249,ox=400,oy=350,step=initial,progress=0,raf=0,duration=10;
 let yaw=-.67,pitch=.43,draw=()=>{},stepChange=()=>{},slider,play,old,dead=false;
 let values=()=>({}),api,localMode=()=>{},pauseScene=()=>{},nativeMode=()=>{},syncExtra=()=>{};
 function sync(){
  if(!api)return;
  for(const [name,value] of Object.entries(values()))api.setValue(name,value);
  syncExtra(api)
 }
 const V=(t,r=1)=>[r*cos(t),r*sin(t)],add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,r)=>a.map(x=>x*r);
 const sub=(a,b)=>add(a,mul(b,-1)),J=([x,y])=>[-y,x],O=[0,0],lerp=(a,b,s)=>add(a,mul(sub(b,a),s));
 function project([x,y,z]){
  if(z===undefined)return [ox+unit*x,oy-unit*y];
  const u=x*cos(yaw)-y*sin(yaw),v=x*sin(yaw)+y*cos(yaw);
  return [ox+unit*u,oy-unit*(z*cos(pitch)+v*sin(pitch))]
 }
 function line(points,c=ink,w=3,dash=[],fill=''){
  ctx.beginPath();points.forEach((p,i)=>{let xy=project(p);if(i)ctx.lineTo(...xy);else ctx.moveTo(...xy)});
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  ctx.lineWidth=w;ctx.strokeStyle=c;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
 }
 const samples=(f,n=180,b=tau,a=0)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));
 const curve=(f,b=tau,c=ink,w=4,n=250,a=0)=>line(samples(f,n,b,a),c,w);
 function text(s,x,y,c=ink,size=28,align='center'){
  ctx.fillStyle=c;ctx.font=`${size}px "KaTeXMain","Cambria Math","Microsoft JhengHei",sans-serif`;ctx.textAlign=align;ctx.fillText(s,x,y)
 }
 function dot(p,c=ink,label='',r=8,dx=20,dy=-15){
  const [x,y]=project(p);ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();
  if(label)text(label,x+dx,y+dy,c)
 }
 function arrow(a,b,c=ink,label='',w=5){
  const [x,y]=project(a),[u,v]=project(b),t=atan2(v-y,u-x);
  if(hypot(v-y,u-x)<2)return;
  line([a,b],c,w);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(u,v);
  for(const d of [-.45,.45])ctx.lineTo(u-19*cos(t+d),v-19*sin(t+d));ctx.fill();
  if(label)text(label,u+21*cos(t),v+23*sin(t)+8,c)
 }
 const circle=(p,r,c=grey,w=2,fill='')=>line(samples(t=>add(p,V(t,r))),c,w,[],fill);
 function axes(){line([[ -366/unit,0],[366/unit,0]],grey,1.6);line([[0,-313/unit],[0,313/unit]],grey,1.6)}
 function node(tag,parent=bench,txt=''){let n=document.createElement(tag);n.textContent=txt;parent.append(n);return n}
 canvas.width=1600;canvas.height=1420;
 bench.replaceChildren();ctx.setTransform(2,0,0,2,0,0);ctx.lineJoin=ctx.lineCap='round';
 function render(){
  if(dead)return;
  ctx.clearRect(0,0,800,710);draw();sync();
  if(slider)slider.set(progress);
 }
 function pause(){cancelAnimationFrame(raf);raf=0;if(play)play.textContent='▶ 播放'}
 function seek(t){pause();progress=t;render()}
 function row(items,parent=bench){
  const r=node('div',parent);return items.map(([name,fn])=>{const b=node('button',r,name);b.onclick=()=>{fn(b);render()};return b})
 }
 function choices(labels,fn,index=0){
  let buttons=row(labels.map((label,i)=>[label,()=>{set(i);fn(i)}]));
  function set(i){buttons.forEach((b,j)=>b.classList.toggle('on',i===j))}
  set(index);return set
 }
 function range(name,lo,hi,inc,value,change,fmt=x=>String(+x.toFixed(2)),parent=bench){
  const label=node('label',parent,name),input=node('input',label),out=node('output',label);
  Object.assign(input,{type:'range',min:lo,max:hi,step:inc});input.setAttribute('aria-label',name);
  function set(v){input.value=v;out.value=fmt(v)}
  input.oninput=()=>{set(+input.value);change(+input.value);render()};set(value);return {set,input}
 }
 function timeline(t=0,seconds=10,extras=[],fmt=x=>Math.round(100*x)+'%'){
  progress=t;duration=seconds;
  slider=range(has('numberLine')?'t':'進度',0,1,.0001,t,x=>progress=x,fmt);
  play=row([['▶ 播放',start],[has('numberLine')?'回起點':'歸零',()=>seek(0)],...extras])[0];
  play.className='play';play.onclick=start;
 }
 let direction=1,playbackRate=1;
 function start(){
  if(raf)return pause();
  if(has('numberLine')){
   if(progress===0)direction=1;
   if(progress===1)direction=-1;
  }else if(progress>=1)progress=0;
  const stop=has('period')?(Math.floor(progress*3+1e-6)+1)/3:1;
  play.textContent='Ⅱ 暫停';old=performance.now();
  function tick(now){
   progress+=direction*max(0,min(100,now-old))/(1000*duration)*playbackRate;old=now;
   if(has('numberLine')){
    if(progress>=1||progress<=0){progress=progress>=1?1:0;direction=-direction}
   }else if(progress>=stop){progress=stop;pause();render();return}
   render();raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
 }
 // Shared camera tween. Retarget from the current pose, including after manual rotation.
 let cameraFrame=0,eyeMix=0,eyeX=0;
 function stopCamera(){cancelAnimationFrame(cameraFrame);cameraFrame=0}
 function glide(a,b,mix=0,eye=eyeX){
  stopCamera();
  const from=[yaw,pitch,eyeMix,eyeX],start=performance.now();
  const target=[yaw+atan2(sin(a-yaw),cos(a-yaw)),b,mix,eye];
  if(!eyeMix)from[3]=eye;
  if(target.every((v,i)=>abs(v-from[i])<1e-9))return;
  function frame(now){
   const t=min(1,max(0,(now-start)/820)),s=t*t*(3-2*t);
   [yaw,pitch,eyeMix,eyeX]=lerp(from,target,s);
   render();cameraFrame=t<1?requestAnimationFrame(frame):0
  }
  if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)frame(start+820);
  else cameraFrame=requestAnimationFrame(frame)
 }
 function spin(){
  canvas.classList.add('drag');canvas.dataset.ui='';
  let x,y;canvas.onpointerdown=e=>{stopCamera();canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY};
  canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId))return;
   yaw+=(e.clientX-x)*.009;pitch=max(-PI/2,min(PI/2,pitch+(e.clientY-y)*.009));x=e.clientX;y=e.clientY;render()};
 }
 const view=(a,b)=>{yaw=a;pitch=b};
 const camera=[['俯視',()=>glide(0,PI/2)],['側視',()=>glide(0,0)],['斜視',()=>glide(-.67,.43)]];
 if(has('numberLine')){
  unit=292;
  timeline(0,8,[['t = 0',()=>seek(.5)]],v=>(2*v-1).toFixed(2)+'π');
  slider.input.setAttribute('aria-label','參數 t');
  draw=()=>{
   const u=2*progress-1;
   for(const [y,x,c,name] of [[.46,u,blue,'t / π'],[-.46,sin(PI*u),orange,'sin t']]){
    const top=project([0,y])[1];
    text(name,108,top-70,c,36,'left');
    text('x = '+(+x.toFixed(3)),692,top-70,c,32,'right');
    line([[-1,y],[1,y]],ink,3);
    for(let i=-4;i<=4;i++){
     const h=i%2?.018:.036;
     line([[i/4,y-h],[i/4,y+h]],ink,3);
     if(i%2===0)text(String(i/4).replace('-','−'),ox+unit*i/4,top+52);
    }
    dot([x,y],c,'',15)
   }
  }
 }
 if(has('tangent')){
  unit=245;ox=350;oy=400;
  const t=PI/6,p=V(t),home=PI/2;
  let angle=initial?t:home;
  function moveQ(next){
   if(step&&next!==t)rewind?.();
   angle=next
  }
  row([['重設 Q',()=>moveQ(home)]]);
  canvas.classList.add('drag');canvas.dataset.ui='';
  canvas.setAttribute('aria-label','沿圓拖曳 Q 到 P，觀察切線向量與兩個相似三角形');
  function pointer(e){
   const rect=canvas.getBoundingClientRect();
   return [(e.clientX-rect.left)*800/rect.width-ox,oy-(e.clientY-rect.top)*710/rect.height]
  }
  canvas.onpointerdown=e=>{
   const [x,y]=pointer(e),[qx,qy]=V(angle,unit);
   if(hypot(x-qx,y-qy)<44)canvas.setPointerCapture(e.pointerId)
  };
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return;
   const [x,y]=pointer(e);
   if(hypot(x,y)<20)return;
   const target=atan2(y,x);
   moveQ(target<=t+.065?t:min(t+1.3,target));
   render()
  };
  stepChange=n=>{if(n)angle=t};
  function arcMark(center,start,end,r,color,double=false){
   for(const radius of double?[r,r+.025]:[r])
    curve(a=>add(center,V(a,radius)),end,color,3,32,start)
  }
  function label(name,at,dx,dy,color){
   const [x,y]=project(at);text(name,x+dx,y+dy,color,33)
  }
  draw=()=>{
   const contact=angle===t,q=V(angle);
   section.classList.toggle('touching',contact);
   axes();circle(O,1,grey,3);
   if(!contact){
    line([O,p],ink,3);line([O,q],grey,2,[6,6]);
    const length=hypot(...sub(q,p)),d=mul(sub(q,p),1/length);
    const size=min(.103,length*.60),base=sub(q,mul(d,size)),wing=mul([d[1],-d[0]],size*.42);
    line([p,q],ink,5);line([q,add(base,wing),sub(base,wing),q],ink,1,[],ink);
    circle(q,.075,orange,2,'#d64b0a16');dot(q,orange,'Q',min(8,length*unit/5),9,-28)
   }else{
    // Draw the limiting direction at P. PQ itself is zero at coincidence.
    const [x,y]=p,F=[x,0],tip=add(p,mul([-y,x],.91)),K=[x,tip[1]];
    if(step>=1){
     line([O,F,p,O],ink,3,[],'#105bc311');
     line([p,K,tip,p],ink,3,[],'#d64b0a0e');
     line([O,F],blue,5);line([F,p],orange,5);
     line([p,K],blue,5);line([K,tip],orange,5);
     label('x',lerp(O,F,.5),0,37,blue);label('y',lerp(F,p,.5),-24,9,orange);
     label('Δx',lerp(K,tip,.5),0,-15,orange);label('Δy',lerp(p,K,.5),34,8,blue);
    }
    if(step>=2){
     for(const [vertex,s] of [[F,1],[K,-1]]){
      line([add(vertex,[-.06,0]),add(vertex,[-.06,.06*s]),add(vertex,[0,.06*s])],ink,2)
     }
     // OP and the tangent are perpendicular. Mark the two acute angle pairs.
     arcMark(O,0,t,.24,green);arcMark(p,PI/2,PI/2+t,.24,green);
     arcMark(p,PI+t,1.5*PI,.133,violet,true);arcMark(tip,t-PI/2,0,.133,violet,true);
     const a=mul(p,-.082),b=mul([-y,x],.082);
     line([add(p,a),add(add(p,a),b),add(p,b)],ink,2);
    }
    arrow(p,tip,ink,'',6);
    circle(p,.074,orange,3)
   }
   dot(O,ink,'O',5,-21,31);dot(p,blue,'P',9,29,6)
  }
 }
 if(has('ellipse','lissa','curves','lerp','race','speed')){
  let a=1,b=1,k=1,h=2,mode=0;
  let reference=true;
  if(has('ellipse','lissa')){
   const amp=has('ellipse');
   values=()=>({a,b,k,h:amp?1:h,t:progress*tau});
   function parameter(name,initial,assign){
    const box=get('[data-coeff="'+name+'"]');
    const update=x=>{assign(x);box.value=String(+x.toFixed(1))};
    update(initial);
    range(name,amp?.2:1,amp?2:9,amp?.1:1,initial,update);
   }
   parameter(amp?'a':'k',amp?a:k,x=>amp?a=x:k=x);
   parameter(amp?'b':'h',amp?b:h,x=>amp?b=x:h=x);
   if(!amp){
    const label=node('label',bench,'參照單位圓');label.className='reference';
    const check=node('input',label);check.type='checkbox';check.checked=true;
    check.onchange=()=>{reference=check.checked;render()}
   }
   nativeMode=()=>{
    api.evalCommand?.('refCircle: x^2 + y^2 = 1');
    api.evalCommand?.('refPoint = (cos(t), sin(t))');
    api.setLineStyle?.('refCircle',1);api.setColor?.('refCircle',70,87,106);
    api.setColor?.('refPoint',0,121,97);
    for(const id of ['refPoint','refCircle'])api.setLabelVisible?.(id,false);
    syncExtra(api)
   };
   syncExtra=g=>{for(const id of ['refPoint','refCircle'])g.setVisible?.(id,reference)}
  }
  const domains=[[0,tau],[-2,2],[-tau,tau],[0,3*tau]];
  if(has('curves')){
   const labels=['橢圓','拋物線','正弦','螺線'];
   function select(i){
    mode=i;progress=0;
    const xy=['1.8 cos t<br>y = sin t','t<br>y = t² − 1.7','t<br>y = sin t','(1 + 0.1t) cos t<br>y = (1 + 0.1t) sin t'][i];
    const bounds=['0 ≤ t ≤ 2π','−2 ≤ t ≤ 2','−2π ≤ t ≤ 2π','0 ≤ t ≤ 6π'][i];
    formula(labels[i],'<span class="formula">x = '+xy+'</span><small>'+bounds+'</small>')
   }
   choices(labels,i=>{select(i);if(!raf)start()});select(0)
  }
  if(has('lerp')){
   const s=range('s',-1,2,.01,.5,x=>a=x);a=.5;
   row([0,.5,1,-.5].map(x=>[x+'',()=>{a=x;s.set(x)}]))
  }else timeline(has('curves','race','speed')?0:has('ellipse')?.125:.18,9,[['半程',()=>seek(.5)]],v=>{
   if(!has('curves'))return (2*v).toFixed(2)+'π';
   const [lo,hi]=domains[mode],t=lo+(hi-lo)*v;
   return mode===1?t.toFixed(2):(t/PI).toFixed(2)+'π'
  });
  draw=()=>{
   const t=tau*progress;
   if(has('lerp')){
    unit=160;const A=[-.73,-.46],B=[.73,.46],P=lerp(A,B,a);
    line([lerp(A,B,-1),lerp(A,B,2)],grey,2,[8,6]);line([A,B],ink,5);dot(A,blue,'A',10,-10,39);dot(B,orange,'B',10,-5,40);dot(P,green,'P',11);return
   }
   if(has('race','speed')){
    const race=has('race');unit=race?105:111;
    const list=race?[1,-1,2,1]:[1,progress];
    list.forEach((f,i)=>{
     ox=400+(race?352:265)*(i%2-.5);oy=race?174+Math.floor(i/2)*354:350;
     const offset=i===3?PI:0,c=[blue,orange,ink,green][i],p=V(t*f+offset);
     circle(O,1,grey,3);arrow(O,p,c);curve(u=>V(u+offset),t*f,c,5);
     for(let j=0;j<=progress*16;j++)dot(V(offset+tau*j/16*(!race&&i?j/16:f)),c,'',4);
     dot(p,c);text((race?['e(t)','e(−t)','e(2t)','e(t + π)']:['e(t)','e(t² / 2π)'])[i],ox,oy-129,c,34);
     text((f*progress).toFixed(2)+' 圈',ox,oy+146,c)
    });return
   }
   if(has('curves')){
    unit=[165,130,56,110][mode];axes();
    const f=u=>{const x=4*u-2;return [[1.8*cos(tau*u),sin(tau*u)],[x,x*x-1.7],[2*PI*x/2,sin(PI*x)],V(6*PI*u,1+.6*PI*u)][mode]};
    curve(f,progress,blue,5,440);dot(f(progress),orange);
    return
   }
   unit=has('ellipse')?150:264;axes();let f=u=>[a*cos(k*u),b*sin(has('ellipse')?u:h*u)];
   curve(f,tau,grey,2,540);curve(f,t,blue,5,540);
   if(reference){
    const q=V(t),p=f(t);
    line(samples(x=>V(x)),'#455e73',3,[9,9]);
    if(has('ellipse')){const corner=[p[0],q[1]];
     line([q,corner],green,4,[6,5]);line([corner,p],orange,4,[6,5])
    }
    dot(q,green,'',11)
   }
   dot(f(t),orange,'P',8,20,f(t)[1]>1.8?32:-15)
  }
 }
// Geometry from the supplied 3D constructions. These controls also drive
 // the original hidden GeoGebra numbers when the native view is open.
 function formula(title,body){
  get('.equations').innerHTML=`<div class="derive"><strong>${title}</strong>${body}</div>`;typesetVariables(get('.equations'))
 }
 function net(f,m=16,n=16,color=blue){
  for(let i=0;i<=m;i++)curve(t=>f(i/m,t),1,color+'8c',1.7,42);
  for(let j=0;j<=n;j++)curve(t=>f(t,j/n),1,color+'85',1.5,48)
 }
 if(has('conicIntro')){
  spin();
  const homeAngle=atan2(-5.259113064337038,4.619711005736129);
  let a=-1,c=2.48,d=7,showBalls=true,moving=true,angle=homeAngle;
  let motion=0,lastTime=0,scene,extent,trail=[],trailAngle=angle;
  const background=document.createElement('canvas');
  background.width=canvas.width;background.height=canvas.height;
  const backdrop=background.getContext('2d');
  const home=()=>view(-.58,.18);
  home();
  const x=range('左右',-8,8,.1,a,v=>a=v);
  const z=range('上下',-8,8,.01,c,v=>c=v);
  const radius=range('半徑',1,10,1,d,v=>d=v);
  values=()=>({a,c,d,c_1:showBalls?1:0,i:moving?1:0});
  function clearTrail(){trail=[];trailAngle=angle}
  function preset(left,up){
   a=left;c=up;x.set(a);z.set(c);clearTrail()
  }
  row([['橢圓',()=>preset(-6,3)],['雙曲線',()=>preset(-1,2.48)],
   ['重設',()=>{
    glide(-.58,.18);angle=homeAngle;preset(-1,2.48);d=7;radius.set(d);
    moving=showBalls=true;api?.reset?.();updateMotion()
   }]]);
  const [toggle,ballsButton]=row([
   ['暫停軌跡',()=>{moving=!moving;updateMotion()}],
   ['隱藏內切球',()=>{showBalls=!showBalls;updateButtons()}]
  ]);
  function updateButtons(){
   toggle.textContent=moving?'暫停軌跡':'繼續軌跡';
   ballsButton.textContent=showBalls?'隱藏內切球':'顯示內切球';
   toggle.setAttribute('aria-pressed',String(moving));
   ballsButton.setAttribute('aria-pressed',String(showBalls))
  }
  function updateMotion(){
   cancelAnimationFrame(motion);motion=0;updateButtons();
   if(dead)return;
   if(api){
    api.setAnimating('G',moving);
    if(moving)api.startAnimation();else api.stopAnimation?.()
   }else if(moving){
    lastTime=performance.now();motion=requestAnimationFrame(tick)
   }
  }
  nativeMode=updateMotion;
  localMode=()=>{if(!dead){render();updateMotion()}};
  pauseScene=()=>{moving=false;updateMotion()};
  function tick(now){
   if(dead||api||!moving)return;
   angle+=tau*max(0,min(100,now-lastTime))/9000;lastTime=now;
   // Restore the stationary geometry without rebuilding the mesh or updating the applet.
   ctx.clearRect(0,0,800,710);ctx.drawImage(background,0,0,800,710);
   drawMotion();
   motion=requestAnimationFrame(tick)
  }
  function drawMotion(){
   if(!scene.n)return;
   const {G,A,k}=scene.generator(angle);
   const edge=mul(G,extent/scene.H);
   line([mul(edge,-1),edge],ink,2.8);
   dot(G,ink,'G',6,15,25);
   // Sample by angle rather than frame count. A pole of the hyperbola leaves no connecting line.
   while(angle-trailAngle>=tau/360){
    trailAngle+=tau/360;
    const point=scene.generator(trailAngle);
    if(abs(point.k)*scene.H<=extent)trail.push(point.A);
    if(trail.length>360)trail.shift()
   }
   ctx.beginPath();
   for(const p of trail){
    const [u,v]=project(p);ctx.moveTo(u+2.5,v);ctx.arc(u,v,2.5,0,tau)
   }
   ctx.fillStyle='#d42929';ctx.fill();
   if(A&&abs(k)*scene.H<=extent)dot(A,'#d31d2b','A',8,19,-14)
  }
  function sphere({z,r}){
   const [u,v]=project([0,0,z]),R=r*unit;
   if(R<.25)return;
   const shade=ctx.createRadialGradient(u-.36*R,v-.4*R,.03*R,u,v,R);
   shade.addColorStop(0,'#ffede3');shade.addColorStop(.32,'#f89984eb');
   shade.addColorStop(.78,'#c9413dce');shade.addColorStop(1,'#86242cc2');
   ctx.beginPath();ctx.arc(u,v,R,0,tau);ctx.fillStyle=shade;ctx.fill();
   ctx.strokeStyle='#86242c';ctx.lineWidth=1.4;ctx.stroke();
   // The cone touches the sphere along a circle in a horizontal plane.
   const contactZ=z*(1-(r/z)**2);
   line(samples(t=>[...V(t,d*abs(contactZ)/scene.H),contactZ],80),'#802336a0',1.5,[5,5])
  }
  let geometryKey='';
  draw=()=>{
   const key=[a,c,d].join('/');
   if(key!==geometryKey){geometryKey=key;clearTrail()}
   scene=coneSection(a,c,d);
   const {H,n,balls,generator}=scene;
   const visible=balls.filter(b=>abs(b.z)+b.r<=3*H);
   extent=max(H,...visible.map(b=>abs(b.z)+b.r));
   const base=d*extent/H;
   unit=min(26,312/hypot(extent,base));
   for(const sign of [-1,1]){
    const rim=t=>[...V(t,base),sign*extent];
    const shade=sign>0?'#148956':'#9d5038';
    for(let i=0;i<28;i++){
     const t=i*tau/28;
     line([[0,0,0],rim(t),rim(t+tau/28)],shade+'35',1,[],shade+'15')
    }
    curve(rim,tau,shade,2);
    if(extent>H)curve(t=>[...V(t,d),sign*H],tau,shade+'80',1.4)
   }
   if(n){
    const foot=[a*c*c/(n*n),0,a*a*c/(n*n)];
    const plane=(x,y)=>add(foot,[x*a/n,y,-x*c/n]);
    const w=extent*1.1,h=base*1.26;
    line([plane(-w,-h),plane(-w,h),plane(w,h),plane(w,-h),plane(-w,-h)],'#468f9a98',2,[],'#45b8c533');
    if(showBalls)visible.forEach(sphere);
    let last;
    for(let i=0;i<=1080;i++){
     const {A,k}=generator(i*tau/1080);
     const pt=abs(k)*H<=extent?A:null;
     if(last&&pt&&abs(pt[2]-last[2])<extent*.18)line([last,pt],orange,4);
     last=pt
    }
    if(!a&&c)for(const dir of [-1,1])line([[0,-dir*base,-extent],[0,dir*base,extent]],orange,4);
    dot([0,0,0],ink,'O',5,-19,10);
    if(showBalls){
     visible.forEach(({focus},i)=>dot(focus,green,i?'F₂':'F₁',6,-23,-13));
     if(visible.length<balls.length)text('另一顆內切球在畫面外',400,690,grey,21)
    }
   }else text('移動平面，讓三點不共線。',400,675);
   backdrop.clearRect(0,0,background.width,background.height);
   backdrop.drawImage(canvas,0,0);
   drawMotion()
  };
  updateButtons()
 }
 if(has('twist')){
  // Twist DNA.ggb: a is the centre circle. b,d are antipodal offsets
  // in its moving plane. The strip direction is u × b′, not a fixed axis.
  spin();unit=63;oy=355;view(-.87,.77);
  const pink='#c2087a',gold='#c59a12',Z=[0,0,1];
  let n=5.5;
  const domain=2*tau;
  const radial=t=>[cos(t),sin(t),0],tangent=t=>[-sin(t),cos(t),0];
  const center=t=>mul(radial(t),4);
  function strand(t,phase=0){
   const a=n*t+phase,c=cos(a),s=sin(a),R=radial(t),T=tangent(t);
   const u=add(mul(R,c),mul(Z,s)),p=add(center(t),u);
   const velocity=add(mul(T,4+c),add(mul(R,-n*s),mul(Z,n*c)));
   const side=add(mul(T,-n),mul(add(mul(R,-s),mul(Z,c)),4+c));
   return {p,u,velocity,side}
  }
  const normal=v=>mul(v,1/hypot(...v));
  range('扭轉圈數 n',.5,10,.5,n,x=>n=x);
  timeline(.6/domain,24,[],v=>(4*v).toFixed(2)+'π');
  const controls=node('div');controls.className='view-controls';
  row(camera,controls);
  values=()=>({n,kt:domain*progress,st:step+1});
  nativeMode=()=>api.stopAnimation?.();
  let lastStage=-1;
  syncExtra=g=>{
   if(step===lastStage)return;
   lastStage=step;
   if(g.setLineStyle)g.setLineStyle('a',1);
   const visible=[['a','l','m','p','A','C'],['a','b','u','w','f','A','C'],['h','j','l3']][step];
   for(const id of ['a','b','h','j','l3','u','w','f','A','C','l','m','p'])g.setVisible?.(id,visible.includes(id))
  };
  localMode=()=>{lastStage=-1};
  stepChange=i=>{
   pause();progress=0;
   if(i===2)glide(-.28,1.22);
   else{
    glide(i?-.34:-.87,i?.98:.77);
    if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)start()
   }
  };
  if(initial===2)view(-.28,1.22);
  function ribbons(){
   const pieces=[],segments=480,depth=([x,y,z])=>z*sin(pitch)-(x*sin(yaw)+y*cos(yaw))*cos(pitch);
   const pair=t=>[strand(t),strand(t,PI)];
   const edge=({p,side})=>[add(p,mul(side,.045)),add(p,mul(side,-.045))];
   let prev=pair(0);
   for(let i=1;i<=segments;i++){
    const next=pair(tau*i/segments);
    for(let j=0;j<2;j++){
     const pt=next[j],shade=.80+.20*abs(depth(normal(pt.u)));
     const rgb=j?[208,12,130]:[24,70,205];
     const color='rgb('+rgb.map(v=>Math.round(v*shade)).join(',')+')';
     pieces.push({z:depth(pt.p),points:[...edge(prev[j]),...edge(pt).reverse()],color})
    }
    if(i%6===0){
     const [a,b]=next.map(q=>q.p);
     for(let k=0;k<6;k++)pieces.push({z:depth(lerp(a,b,(k+.5)/6))-.04,points:[lerp(a,b,k/6),lerp(a,b,(k+1)/6)]})
    }
    prev=next
   }
   pieces.sort((a,b)=>a.z-b.z);
   for(const {points,color} of pieces){
    if(color)line(points,color,1.3,[],color);
    else line(points,gold,3.7)
   }
  }
  draw=()=>{
   const t=progress*domain,{p,u,velocity,side}=strand(t);
   if(step<2)line(samples(center),grey,3,[10,8]);
   if(step===2){ribbons();dot(p,orange,'',6);return}
   const P=step?p:center(t);
   if(!step){

    line([center(t),p],grey,2,[6,5]);
    curve(x=>add(P,add(mul(radial(t),cos(x)),mul(Z,sin(x)))),tau,grey,1.8);
    curve(x=>strand(x).p,t,blue,3.6,960);dot(p,blue,'',7);
   }else{
    curve(x=>strand(x).p,domain,ink,4,1080);
    arrow(center(t),p,green,'',5);
    for(const sign of [-1,1])curve(x=>{
     const q=strand(x);return add(q.p,mul(q.side,.045*sign))
    },t,blue,2,960);
    line([add(p,mul(side,-.045)),add(p,mul(side,.045))],pink,6)
   }
   const axes=step?[u,normal(velocity),normal(side)]:[radial(t),tangent(t),Z];
   axes.forEach((v,i)=>{
    if(step&&i===0)return;
    arrow(P,add(P,mul(v,1.18)),[green,pink,blue][i],(step?['u','w','f']:['R','T','Z'])[i],4)
   });
   if(step)text('u = P − C',400,684,green,30);
   dot(center(t),grey,'C',7,-20,28);
   dot(p,ink,'P',7,20,-15)
  }
 }
 if(has('wizard')){
  spin();unit=77;oy=470;view(-.41,.32);
  let stage=6;
  values=()=>({step:stage});
  const choose=x=>{stage=x;get('.gg').classList.remove('loading')};
  const level=range('構造',1,6,1,stage,choose);
  row(['底線','方向','錐面','彎曲','帽緣','完成'].map((name,i)=>[name,()=>{choose(i+1);level.set(stage)}]));
  const path=t=>[...V(t,1-cos(t)),0],brim=t=>[...add(V(t+PI/2,3),V(t,sin(t))),cos(3*t)];
  draw=()=>{
   curve(path,tau,violet,4);
   if(stage===2)arrow([0,0,0],[1,0,2],orange,'u');
   if(stage>=3)net((s,t)=>add(mul(path(t*tau),1-s),[2*s,stage===3?0:.2*s*sin(20*s),4*s]),34,32,violet);
   if(stage>=5)curve(brim,tau,violet);
   if(stage===6)net((s,t)=>lerp(path(t*tau+PI/2),brim(t*tau),s),18,48,violet)
  }
 }
 if(has('sweep')){
  spin();unit=148;view(-.6,.45);
  let mode=0;
  const descriptions=[
   ['平移','C(t) = (cos t, sin t, 0)<br>v = (1, 0, 2)<span class="formula">X(t, p) = C(t) + p v</span><small>0 ≤ t ≤ 2π，0 ≤ p ≤ 1</small>'],
   ['放射','B = (a, 0, na)，C(t) = (cos t, sin t, 0)<br>X = B + p [C(t) − B]<span class="formula">x = (1 − p)a + p cos t<br>y = p sin t<br>z = (1 − p)na</span><small>a = 1，n = 2，0 ≤ p ≤ 1</small>'],
   ['旋轉','r(t) = 0.8 + 0.35 cos(πt)<span class="formula">x = r(t) cos u<br>y = r(t) sin u<br>z = t</span><small>0 ≤ t ≤ 2，0 ≤ u ≤ 2π</small>'],
   ['掃掠','C(t) = (cos t, sin t, 0.16t)<br>以 N、B 張成圓形截面。<span class="formula">X = C(t) + r (N cos u + B sin u)</span><small>r = 0.32，0 ≤ t ≤ 4π，0 ≤ u ≤ 2π</small>']
  ];
  function select(i){mode=i;progress=0;formula(...descriptions[i])}
  choices(['平移','放射','旋轉','掃掠'],i=>{select(i);if(!raf)start()});
  timeline(0,9,camera);select(0);
  draw=()=>{
   const p=progress,C=t=>[...V(t),0],B=[1,0,2];
   // Center the construction in the camera without changing the model coordinates.
   const center=pt=>sub(pt,mode===3?[0,0,.16*tau]:[.35,0,1]);
   let f;
   if(mode===0||mode===1){
    f=(a,b)=>center(mode?lerp(B,C(b*tau),a):add(C(b*tau),mul(B,a)));
    curve(t=>center(C(t)),tau,grey,3);dot(center(B),ink,mode?'B':'',5);
    if(mode)for(let i=0;i<8;i++)line([center(B),center(C(i*PI/4))],grey,1,[6,7]);
    else arrow(center(C(0)),center(add(C(0),B)),blue,'v')
   }else if(mode===2){
     f=(a,b)=>center([...V(tau*a,.8+.35*cos(tau*b)),2*b]);
    line([center([0,0,-.35]),center([0,0,2.3])],grey,2,[7,6]);
    curve(b=>f(0,b),1,grey,3)
   }else{
    const spine=t=>[...V(t),.16*t];
    curve(x=>center(spine(x)),2*tau,grey,2);
    f=(a,b)=>{
     const t=a*2*tau,u=b*tau,N=[-cos(t),-sin(t),0],bin=mul([.16*sin(t),-.16*cos(t),1],1/hypot(1,.16));
     return center(add(spine(t),add(mul(N,.32*cos(u)),mul(bin,.32*sin(u)))))
    }
   }
   if(p>0)net((a,b)=>f(p*a,b),mode===3?40:20,24);
   curve(b=>f(p,b),1,orange,5);dot(f(p,0),orange);
   text((mode===2?'u = '+(2*p).toFixed(2)+'π':mode===3?'t = '+(4*p).toFixed(2)+'π':'p = '+p.toFixed(2)),400,690,blue)
  }
 }
 if(has('saber','jet')){
  spin();
  const jet=has('jet'),limit=jet?8:11,first=jet?0:1;
  let stage=first,kh=1.9,shift=0;
  const labels=jet?['九片噴射瓣','拆出一片','固定起點','兩支方向向量','橢圓弧','掃出一片','繞軸複製','再加四種曲面','五層交錯']:
   ['','移動圓環','錐形外廓','加入正弦波','振幅衰減','繞軸旋轉','錯開半個 π','換一條路徑','切向與鉛直方向','垂直截面','沿拋物線掃掠','第二層光束'];
  function explain(){
   let desc;
   if(jet){
    desc=[
     '每隔 40° 旋轉一次。<br>360° ÷ 9 = 40°',
     '−π/12 ≤ t ≤ π/12<br>0 ≤ p ≤ π/2',
     'A = (0, 0, 2.5)',
     '<b>u(t) = h (0, sin t, cos t)</b><br><em>v = (cos φ, sin φ, 0)</em>',
     'X = A + u(t) cos p + v sin p<br>固定 t，改變 p。',
     'X = A + u(t) cos p + v sin p<br>改變 t，掃出曲面。',
     'θ = 2kπ/9　　k = 1, …, 9',
     '改變高度、寬度和張角。<br>把四種不同的瓣片放在一起。',
     'θ₁ = 2kπ/9<br>θ₂ = (2k + 1)π/9<br>兩組錯開 20°。'
    ][stage]
   }else{
    desc=['','x = t，y = g(t) cos u，z = g(t) sin u<br>g(t) = 1 − t/(10π)',
     'g(t) = 1 − t/(10π)<br>0 ≤ t ≤ 10π',
     'q(t) = sin(0.8t)<br>g(t) = 1 − t/(10π)',
     'f(t) = sin(0.8t) (1 − t/(10π))',
     'X = (t, f(t) cos u, f(t) sin u)<br>0 ≤ u ≤ 2π',
     '第二層　x = t + π/2<br>半徑縮成 0.8 ∣f(t)∣。',
     'C(t) = (t, t²/15, 0)<br>−4π ≤ t ≤ 6π',
     'T = C′(t) / ∥C′(t)∥<br>w = (0, 0, 1)',
     'V = T × w<br>r = ∣f(t + 4π)∣',
     'X = C(t) + r (w cos u + V sin u)',
     'X₂ = C(t + π/2) + r (w cos u + V sin u)'
    ][stage]
   }
   formula(labels[stage],desc)
  }
  const level=range('步驟',first,limit,1,stage,x=>{stage=x;explain()});
  function jump(s){stage=min(limit,max(first,s));level.set(stage);explain()}
  row([['上一步',()=>jump(stage-1)],['下一步',()=>jump(stage+1)],['重來',()=>jump(first)],['完成',()=>jump(limit)]]);
  if(jet){
   range('瓣高 h',.5,3,.05,kh,x=>kh=x);
   range('偏角 φ',-3,PI,.01,shift,x=>shift=x);
  }
  timeline(jet?.5:0,9);
  values=()=>jet?{step:stage,kh,shift,kt:(progress-.5)*PI/6}:{step:stage,kt:progress*10*PI};
  explain();
  if(jet){
   unit=102;view(-.6,.34);
   draw=()=>{
    const A=[0,0,2.5],v=[cos(shift),sin(shift),0],t=(progress-.5)*PI/6;
    // [base, vertical radius, transverse radius, half aperture, offset in x, stagger]
    const layers=[[2.5,kh,1,12,0,0],[0,4,.5,20,-.5,1],[3.5,1,1.2,6,0,1],[1.3,3,.6,16,0,0],[.7,3.5,.3,30,0,1]];
    const center=P=>sub(P,[0,0,2.25]);
    function petal(i,k=0){
     const [z,h,r,d,x,odd]=layers[i],angle=(2*k+(stage===7?0:odd))*PI/9;
     return (a,b)=>{
      const t=(2*a-1)*PI/d,p=PI*b/2,w=i?[r,0,0]:v;
      let [X,Y,Z]=add(add([x,0,z],mul([0,sin(t),cos(t)],h*cos(p))),mul(w,sin(p)));
      return center([X*cos(angle)-Y*sin(angle),X*sin(angle)+Y*cos(angle),Z])
     }
    }
    line([[0,0,-2.55],[0,0,2.7]],grey,2,[6,5]);
    if(stage>=2&&stage<=4){
     let o=center(A);dot(o,ink,'A');
     if(stage>=3){arrow(o,add(o,mul([0,sin(t),cos(t)],kh)),blue,'u');arrow(o,add(o,v),orange,'v')}
     if(stage===4)curve(p=>petal(0)(progress,p),1,green,5)
    }else if(stage===1||stage===5)net(petal(0),14,14,green);
    else{
     for(let i=0;i<(stage===8?5:1);i++)for(let k=0;k<9;k++)net(petal(i,k),4,3,[green,blue,orange,violet,ink][i]);
     if(stage===7)for(let i=1;i<5;i++)net(petal(i),6,5,orange);
    }
   }
  }else{
   view(-.22,.36);
   draw=()=>{
    const L=10*PI,q=t=>sin(.8*t),g=t=>1-t/L,f=t=>g(t)*q(t),kt=progress*L;
    unit=21;oy=355;
    const straight=(t,y=0,z=0)=>[t-L/2,y,z];
    if(stage<=6){
     line([straight(0),straight(L)],grey,2,[6,4]);
     const ring=(t,u,r,delta=0)=>straight(t+delta,r*cos(u),r*sin(u));
     if(stage===1){
      const o=straight(kt);arrow(o,add(o,[0,1,0]),blue);arrow(o,add(o,[0,0,1]),orange);
      curve(u=>ring(kt,u,g(kt)),tau,blue,4)
     }
     if(stage===2)net((a,b)=>ring(a*L,b*tau,g(a*L)),22,12);
     if(stage===2||stage===3)curve(t=>straight(t,g(t)),L,blue);
     if(stage===3||stage===4||stage===5)curve(t=>straight(t,stage===3?q(t):f(t)),L,orange);
     if(stage>=5)net((a,b)=>ring(a*L,b*tau,f(a*L)),92,14,violet);
     if(stage===6)net((a,b)=>ring(a*9.5*PI,b*tau,.8*f(a*9.5*PI),PI/2),88,12,orange);
     return
    }
    const C=t=>[t-PI,t*t/15-11,0],T=t=>mul([1,2*t/15,0],1/hypot(1,2*t/15)),W=[0,0,1],V=t=>[T(t)[1],-T(t)[0],0];
    const ring=(t,u,d=0)=>add(C(t+d),mul(add(mul(W,cos(u)),mul(V(t),sin(u))),abs(f(t+4*PI))));
    unit=17;viewForCurve();
    function viewForCurve(){
     curve(t=>C(t),6*PI,grey,3,200,-4*PI);
     const t=kt-4*PI,o=C(t);
     if(stage===8||stage===9){
      arrow(o,add(o,mul(W,3)),ink,'w');arrow(o,add(o,mul(T(t),3)),blue,'T');
      if(stage===9){arrow(o,add(o,mul(V(t),3)),orange,'V');curve(u=>ring(t,u),tau,violet,4)}
     }
     if(stage>=10)net((a,b)=>ring(a*L-4*PI,tau*b),92,12,violet);
     if(stage===11)net((a,b)=>ring(a*9.5*PI-4*PI,tau*b,PI/2),88,12,orange)
    }
   }
  }
 }

 if(has('squareCircle')){
  const {A,B,pair}=squareCircleGeometry();
  const points=samples(pair,320),rims=[points.map(p=>p.circle),points.map(p=>p.square)];
  const intersection=points.map(p=>p.point);
  const loops=rims.map((rim,i)=>rim.map((p,k)=>lerp(i?B:A,p,.69+.09*sin(3*tau*k/320))));
  const wide=[0,.64,1.08,13,146,0];
  const eyePose=eye=>[0,PI/2,0,eye[2],248,eye[0]];
  const poses=[eyePose(A),wide,eyePose(B),wide,[0,PI/2,0,10,156,0],[0,.44,0,9,252,0],wide];
  // Rim opacities, cone growth, loop traces, intersection, separation, probe.
  const stages=[
   [1,0, 0,0, 0,0, 0,0,0],
   [1,0, 1,0, 1,0, 0,0,0],
   [0,1, 0,0, 0,0, 0,0,0],
   [0,1, 0,1, 0,1, 0,0,0],
   [1,1, 0,0, 0,0, 0,1,0],
   [0,0, 0,0, 0,0, 1,0,0],
   [1,1, 1,1, 0,0, 1,0,1]
  ];
  let pose=poses[initial].slice(),parts=stages[initial].slice(),focus=0,probe=.1;
  let free=pose.slice(),previous=initial,manual=false;
  const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
  function fly(target,ms,build=false,cross=false){
   stopCamera();manual=false;
   const start=performance.now(),from=pose.slice(),before=parts.slice(),goal=stages[step];
   // Clear the demonstration loop before leaving its cone. Moving the eye
   // through the base plane with that loop still visible sends it off screen.
   const release=!goal[2]&&!goal[3]&&(before[4]>0||before[5]>0);
   const turn=atan2(sin(target[0]-from[0]),cos(target[0]-from[0]));
   const end=target.slice();end[0]=from[0]+turn;
   function tick(now){
    const t=min(1,max(0,(now-start)/ms));
    const travel=ease(build?t/.49:release?(t-.28)/.72:t);
    if(!manual)pose=lerp(from,end,travel);
    // Travel between eyes on a shallow arc outside the model.
    if(cross&&!manual){
     const lift=sin(PI*travel);
     pose[1]-=.42*lift;pose[3]+=3*lift;pose[4]-=51*lift
    }
    parts=before.map((value,i)=>{
     let phase=ease(t);
     if(release){
      if(i===4||i===5)phase=ease(t/.26);
      else if(i===2||i===3)phase=ease((t-.12)/.16);
      else phase=travel
     }else if(build){
      if(i===2||i===3)phase=ease((t-.49)/.32);
      else if(i===4||i===5)phase=ease((t-.79)/.21);
      else phase=travel
     }
     return value+(goal[i]-value)*phase
    });
    if(t===1){if(!manual)pose=end.slice();parts=goal.slice()}
    render();
    cameraFrame=t<1?requestAnimationFrame(tick):0
   }
   if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    pose=end;parts=goal.slice();render()
   }else cameraFrame=requestAnimationFrame(tick)
  }
  function changeEye(i){
   const cross=focus&&i&&focus!==i;
   focus=i;
   fly(i?eyePose(i===1?A:B):free,cross?1520:1250,false,cross)
  }
  const select=choices(['自由視角','從 A 看','從 B 看'],changeEye);
  const controls=bench.firstElementChild;
  const track=node('div');track.className='trace-intersection';
  range('沿交線移動',0,1,.001,probe,n=>probe=n,n=>Math.round(360*n)+'°',track);
  function syncControls(){
   bench.hidden=[0,2,4].includes(step);track.hidden=step!==6;
   canvas.classList.toggle('drag',!bench.hidden);
   if(bench.hidden)delete canvas.dataset.ui;else canvas.dataset.ui='';
   if(controls){
    controls.children[1].hidden=step===3;
    controls.children[2].hidden=step===1
   }
  }
  syncControls();
  stepChange=n=>{
   if(n===previous)return;
   const build=(n===1||n===3)&&previous===n-1;
   previous=n;focus=0;select(0);syncControls();
   free=poses[n].slice();
   fly(free,build?2100:1120,build)
  };
  // The two coordinates move the camera, never the vertices. At full elevation
  // the sensor is parallel to z=0 and lateral travel reaches both projection centers.
  let lastX,lastY,dragging=false;
  canvas.onpointerdown=e=>{
   if(bench.hidden)return;
   canvas.setPointerCapture(e.pointerId);lastX=e.clientX;lastY=e.clientY;dragging=false
  };
  canvas.onpointermove=e=>{
   if(bench.hidden||!canvas.hasPointerCapture(e.pointerId))return;
   const dx=e.clientX-lastX,dy=e.clientY-lastY;
   if(!dx&&!dy)return;
   if(!dragging){manual=true;stopCamera();parts=stages[step].slice();dragging=true}
   lastX=e.clientX;lastY=e.clientY;
   const width=canvas.getBoundingClientRect().width||800;
   const x=max(B[0],min(A[0],pose[5]+dx*12/width));
   const tilt=max(-PI/2,min(PI/2,pose[1]+dy*6/width));
   const home=poses[step],mix=ease((tilt-home[1])/(PI/2-home[1]));
   pose=[0,tilt,home[2]*(1-mix),home[3]*(1-mix)+A[2]*mix,home[4]*(1-mix)+248*mix,x];
   focus=tilt===PI/2&&abs(x)===A[0]?(x>0?1:2):0;
   select(focus);if(!focus)free=pose.slice();render()
  };
  pauseScene=()=>{
   if(dead)return;
   pose=focus?eyePose(focus===1?A:B):free.slice();parts=stages[step].slice();render()
  };
  draw=()=>{
   // Project every rim, generator and curve with one camera, including at A/B.
   ox=400;oy=350;unit=1;
   const {cameraPoint,projectPoint:screen,position}=squareCircleCamera(pose);
   const nearEye=min(hypot(...sub(position,A)),hypot(...sub(position,B)));
   const detail=ease(nearEye/.88),spread=parts[7],mark=pair(tau*probe);
   const inkPath=(path,c)=>{
    line(path,'#fffdf7',12);line(path,c,7)
   };
   for(let i=0;i<2;i++){
    const opacity=parts[i],growth=parts[2+i],eye=i?B:A,c=i?orange:blue;
    if(opacity<.001)continue;
    const offset=(i?1:-1)*1.26*spread;
    const rim=rims[i].map(p=>[p[0]+offset,p[1],0]);
    const contour=rim.map(screen);
    if(growth>.001){
     // Grow the surface along its actual generators, starting at the rim.
     const ext=1+.16*parts[8],depth=cameraPoint(eye)[2];
     const outer=rim.map(p=>screen(lerp(eye,p,ext)));
     const cap=rim.map(p=>{
      const z=cameraPoint(p)[2];
      const clipped=depth<.12?min(growth,(z-.12)/(z-depth)):growth;
      return screen(lerp(p,eye,clipped))
     });
     ctx.globalAlpha=opacity*detail*ease(depth/.9)*ease(growth/.25);
     for(let j=0;j<320;j+=8){
      line([cap[j],outer[j],outer[j+8],cap[j+8],cap[j]],c+'24',1,[],c+'0c')
     }
     if(i)for(let j=0;j<320;j+=80)line([cap[j],outer[j]],c,3);
     if(growth<.999)line(cap,c,2);
     if(ext>1)line(outer,c+'80',1.5);
     ctx.globalAlpha*=ease((growth-.88)/.12);
     if(depth>.12){
      dot(screen(eye),c,i?'B':'A',10,0,-22);
      if(parts[8]){ctx.globalAlpha*=parts[8];line([screen(eye),screen(lerp(eye,mark.point,1.13))],c,3,[10,6])}
     }
    }
    const facing=ease(hypot(...sub(position,eye))/.88);
    ctx.globalAlpha=opacity*(detail+(1-detail)*(1-facing));
    line(contour,c,4+3*(1-growth),[],growth<.01?c+'0c':'');
    if(spread>.72){
     ctx.globalAlpha=ease((spread-.72)/.28);const [x,y]=project(screen([offset,-1.46,0]));
     text(i?'從 B 看':'從 A 看',x,y,c,34)
    }
   }
   for(let i=0;i<2;i++){
    const trace=parts[4+i];
    if(trace>.001){
     const growing=stages[step][4+i];
     ctx.globalAlpha=growing?ease(trace*5):trace;
     inkPath((growing?loops[i].slice(0,1+Math.ceil(trace*320)):loops[i]).map(screen),ink)
    }
   }
   if(parts[6]){
    ctx.globalAlpha=parts[6];inkPath(intersection.map(screen),green);
    if(parts[8]){ctx.globalAlpha=parts[8];dot(screen(mark.point),ink,'',11)}
   }
   ctx.globalAlpha=1;
   if(step>=5)text(nearEye<1e-6?(position[0]>0?'A　圓':'B　正方形'):'往下拖到底，再向右看 A、向左看 B',400,691,ink,26)
  }
 }
 if(has('cones')){
  const {A,B,ring,heart,pair}=heartCircleGeometry();
  const wide=[-.27,.64,-.1,13,101,0],curveWide=[-.74,.44,-.55,11,215,0];
  const third=[-1.23,.20,-.35,13,91,0],curveThird=[-1.23,.20,-.6,11,210,0];
  const eyePose=eye=>[0,PI/2,0,eye[2],248,eye[0]];
  const rims=[samples(ring,320),samples(heart,320)];
  const branches=[1,-1].map(sign=>samples(t=>pair(t,sign),480));
  // Extend both cones as far as their farthest intersection.
  const extent=max(1.31,...branches.flatMap(ps=>ps.map(p=>1-p.point[2]/A[2])))+.025;
  let hidden=initial>=3,previous=initial,manual=false;
  let free=(hidden?curveWide:wide).slice(),pose=free.slice(),focus=0;
  const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
  function fly(target,cross=false){
   stopCamera();manual=false;
   const start=performance.now(),from=pose.slice(),end=target.slice(),ms=cross?1520:1250;
   end[0]=from[0]+atan2(sin(end[0]-from[0]),cos(end[0]-from[0]));
   function tick(now){
    const t=min(1,max(0,(now-start)/ms)),s=ease(t);
    if(!manual){
     pose=lerp(from,end,s);
     if(cross){
      const lift=sin(PI*s);
      pose[1]-=.42*lift;pose[3]+=3*lift;pose[4]-=51*lift
     }
    }
    if(t===1&&!manual)pose=end.slice();
    render();cameraFrame=t<1?requestAnimationFrame(tick):0
   }
   if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    pose=end;render()
   }else cameraFrame=requestAnimationFrame(tick)
  }
  const select=choices(['自由視角','從 A 看','從 B 看'],i=>{
   const cross=focus&&i&&focus!==i;
   focus=i;fly(i?eyePose(i===1?A:B):free,cross)
  },focus);
  const eyeA=bench.firstElementChild?.children[1];
  if(eyeA)eyeA.hidden=!initial;
  const [,toggle]=row([['第三視角',()=>{focus=0;select(0);free=(hidden?curveThird:third).slice();fly(free)}],
                       [hidden?'顯示錐面':'隱藏錐面',()=>setHidden(!hidden)]]);
  function setHidden(value){
   if(hidden===value)return;
   hidden=value;toggle.textContent=hidden?'顯示錐面':'隱藏錐面';
   free=(hidden?curveWide:wide).slice();
   if(!focus)fly(free)
  }
  stepChange=n=>{
   if(n!==previous){
    if(eyeA)eyeA.hidden=!n;
    if(!n&&focus===1){focus=0;select(0);fly(free)}
    setHidden(n>=3)
   }
   previous=n
  };
  canvas.classList.add('drag');canvas.dataset.ui='';
  let lastX,lastY,dragging=false;
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);lastX=e.clientX;lastY=e.clientY;dragging=false
  };
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return;
   const dx=e.clientX-lastX,dy=e.clientY-lastY;
   if(!dx&&!dy)return;
   if(!dragging){manual=true;stopCamera();focus=0;select(0);dragging=true}
   lastX=e.clientX;lastY=e.clientY;
   const amount=1-Math.exp(-hypot(dx,dy)*.017);
   pose[0]+=dx*.009;pose[1]=max(-PI/2,min(PI/2,pose[1]+dy*.009));
   const home=hidden?curveWide:wide;
   for(let i=2;i<6;i++)pose[i]+=(home[i]-pose[i])*amount;
   free=pose.slice();render()
  };
  pauseScene=()=>{if(!dead){pose=focus?eyePose(focus===1?A:B):free.slice();render()}};
  draw=()=>{
   ox=400;oy=350;unit=1;
   const {cameraPoint,projectPoint:screen,position}=squareCircleCamera(pose);
   const near=min(hypot(...sub(position,A)),hypot(...sub(position,B)));
   const detail=ease(near/.88),both=step>=1;
   if(!hidden){
    for(let i=0;i<2;i++){
     if(i===0&&!both)continue;
     const eye=i?B:A,c=i?orange:blue,rim=rims[i],depth=cameraPoint(eye)[2];
     const alpha=detail*ease(depth/.9);
     const cap=rim.map(p=>{
      const r=cameraPoint(p)[2];
      return screen(lerp(p,eye,depth<.12?min(1,max(0,(r-.12)/(r-depth))):1))
     });
     const outer=rim.map(p=>screen(lerp(eye,p,extent)));
     ctx.globalAlpha=alpha;
     for(let j=0;j<320;j+=8)
      line([cap[j],outer[j],outer[j+8],cap[j+8],cap[j]],c+'24',1,[],c+'0c');
     line(outer,c+'60',1.5);
     if(depth>.12)dot(screen(eye),c,i?'B':'A',10,0,-22);
     const facing=ease(hypot(...sub(position,eye))/.88);
     ctx.globalAlpha=detail+(1-detail)*(1-.9*facing);
     line(rim.map(screen),c,4)
    }
   }
   if(step>=2||hidden){
    ctx.globalAlpha=1;
    const paths=branches.map(ps=>ps.map(p=>screen(p.point)));
    for(const path of paths)line(path,'#fffdf7',12);
    for(const path of paths)line(path,green,7);
   }
   ctx.globalAlpha=1
  }
 }
 if(has('helix','dna','frame','tube','saddle','factor','ruled','ray')){
  spin();let rise=.16,u=.4,v=-.5,mode=0,eye=0,hide=false,h=6,r=.9,angle=.6;
  unit=161;
  if(has('saddle','ruled'))view(-.33,.50);
  if(has('helix')){view(0,PI/2);range('c',-.22,.22,.01,rise,x=>rise=x)}
  if(has('tube'))range('u',0,tau,.01,angle,x=>angle=x);
  if(has('ruled')){
   values=()=>({w:4*progress-2,m:step>=1?2:1});
   range('u',-2,2,.02,u,x=>u=x);range('v',-2,2,.02,v,x=>v=x);
   row([['隱藏面',b=>{hide=!hide;b.textContent=hide?'顯示面':'隱藏面'}],['畫完',()=>seek(1)]])
  }
  if(has('ray')){
   choices(['自由視角','眼 A','眼 B'],i=>{
    eye=i;glide(yaw,pitch,i?1:0,i?i===1?-2.4:2.4:eyeX)
   });
   range('p',.72,1.17,.01,r,x=>r=x);
  }else if(has('saddle','factor'))row(camera);
  else timeline(has('ruled')?0:has('dna')?1:has('frame','tube')?.4:1,12,camera);
  function mesh(f,m=20,n=20,color=blue){
   for(let i=0;i<=m;i++)curve(t=>f(i/m,t),1,color+'90',1.9,54);
   for(let j=0;j<=n;j++)curve(t=>f(t,j/n),1,color+'70',1.6,54)
  }
  draw=()=>{
   if(has('ray')){
    const L=2.4,H=2.65,A=[-L,0,H],B=[L,0,H],c=[cos(.9),sin(.9),0];
    unit=111;oy=475;
    const flat=p=>{
     const [sx,sy]=project(p),d=H-p[2],w=(1-eyeMix)*H+eyeMix*d;
     const x=(H*p[0]-eyeX*p[2]),y=H*p[1];
     return [((sx-400)*(1-eyeMix)*H+eyeMix*250*x)/(w*unit),
             ((475-sy)*(1-eyeMix)*H+eyeMix*(250*y+125*d))/(w*unit)]
    };
    if(eyeMix>0){
     ctx.globalAlpha=eyeMix;
     line([[-366/unit,125/unit],[366/unit,125/unit]],grey,1.6);
     line([[0,-188/unit],[0,438/unit]],grey,1.6);
     if(eye)text('眼 '+(eye===1?'A':'B'),400,36);
     ctx.globalAlpha=1
    }
    ctx.globalAlpha=1-eyeMix;
    dot(A,blue,'A');dot(B,orange,'B');
    line([A,lerp(A,c,1.6)],ink);
    ctx.globalAlpha=1;
    dot(flat(c),blue,'C',11,-24,28);dot(flat(lerp(A,c,r)),orange,'S',7,21,-17);
    return
   }
   if(has('ruled','saddle','factor')){
    unit=108;const f=(a,b)=>[(a+b)/2,(a-b)/2,a*b];
    if(has('saddle')){
     mesh((a,b)=>{const [x,y]=V(b*tau,1.65*a);return [x,y,x*x-y*y]},14,36,'#996306');
     curve(x=>[x,0,x*x],1.65,blue,6,80,-1.65);
     if(step)curve(y=>[0,y,-y*y],1.65,orange,6,80,-1.65)
     return
    }
    unit=76;
    if(!hide)mesh((a,b)=>f(4*a-2,4*b-2),20,20,'#6a7c88');
    const both=step>=1;
    for(let i=0;i<=40*progress;i++){
     let x=i/10-2;line([f(x,-2),f(x,2)],blue+'99',2);
     if(both)line([f(-2,x),f(2,x)],orange+'99',2)
    }
    let w=progress*4-2;
    if(has('ruled')){dot(f(w,-2),blue);line([f(w,-2),f(w,2)],blue,4);
     if(both){dot(f(-2,w),orange);line([f(-2,w),f(2,w)],orange,4)}}
    line([f(u,-2),f(u,2)],blue,5);if(both)line([f(-2,v),f(2,v)],orange,5);
    dot(f(u,v),ink,'P');return
   }
   const t=4*PI*progress,C=x=>[cos(x),sin(x),rise*(x-tau)],N=x=>[-cos(x),-sin(x),0];
   const T=x=>mul([-sin(x),cos(x),rise],1/hypot(1,rise)),B=x=>mul([rise*sin(x),-rise*cos(x),1],1/hypot(1,rise));
   const ring=(x,b)=>add(C(x),add(mul(N(x),.32*cos(b)),mul(B(x),.32*sin(b))));
    if(has('helix'))unit=181;
   curve(C,4*PI,grey,1.8);curve(C,t,blue,5);let p=C(t);dot(p,blue);
   if(has('dna')&&step){
    const other=x=>[-cos(x),-sin(x),rise*(x-tau)];
    curve(other,t,orange,5);for(let i=0;i<=40*progress;i++){const x=i*PI/10;line([C(x),other(x)],ink,2.6)}
   }
   if(has('frame')){
    arrow(p,add(p,T(t)),blue,'T');if(step)arrow(p,add(p,N(t)),orange,'N');
    if(step>1)arrow(p,add(p,B(t)),green,'B');if(step>2)curve(x=>ring(t,x),tau,violet)
   }
   if(has('tube')){
    if(step)curve(x=>ring(x,angle),t,green,5);
    if(step>1)mesh((a,b)=>ring(t*a,b*tau),42,14);
    curve(x=>ring(t,x),tau,orange,5);dot(ring(t,angle),green)
   }
  }
 }
 if(has('purple')){
  let side=0,mix=0,transition=0;
  pauseScene=()=>{cancelAnimationFrame(transition);mix=side;if(!dead)render()};
  const imgs=['','-side'].map(x=>{let i=new Image();i.onload=()=>render();i.src='assets/Hollow-Purple-v3'+x+'.png';return i});
  const labels=['波紋','發光核心','外圍環帶','第一片岩刃','岩刃與碎石','電弧與火花'];
  let layer=1;
  choices(['正面','側面'],i=>{
   cancelAnimationFrame(transition);side=i;
   const from=mix,start=performance.now();
   const tick=now=>{
    const t=min(1,max(0,(now-start)/420));
    mix=from+(side-from)*t*t*(3-2*t);
    render();if(t<1)transition=requestAnimationFrame(tick)
   };
   if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)mix=side;
   else transition=requestAnimationFrame(tick)
  });
  const views=bench.firstElementChild;
  const layers=node('div');layers.className='purple-layers';
  if(views)views.className='purple-views';
  function updateLayer(n){
   layer=max(1,min(6,Math.round(n)));
   level.set(layer);
   formula(labels[layer-1],'第 '+layer+' 層 ／ 共 6 層')
  }
  const level=range('層次',1,6,1,layer,updateLayer,String,layers);
  row([['上一層',()=>updateLayer(layer-1)],['下一層',()=>updateLayer(layer+1)],['重來',()=>updateLayer(1)],['完成',()=>updateLayer(6)]],layers);
  values=()=>({s:layer});
  nativeMode=()=>updateLayer(layer);
  localMode=()=>{if(!dead)get('.equations').textContent='正面與側面'};
  localMode();
  draw=()=>{imgs.forEach((im,i)=>{
   if(!im.naturalWidth)return;
   const f=min(795/im.naturalWidth,690/im.naturalHeight);
   ctx.globalAlpha=i?mix:1-mix;
   ctx.drawImage(im,(800-im.width*f)/2,(710-im.height*f)/2,im.width*f,im.height*f)
  });ctx.globalAlpha=1}
 }

 if(has('coin','sum','cusp','sign','period','relative','inverse','irr')){
  const classify=has('cusp','sign'),counting=has('relative','inverse');
  let p=has('period')||counting?5:has('irr')?7:has('sign')?-2:classify?3:2;
  let q=has('period')||counting?3:has('irr')?5:1;
  let k=p/q,turns=q;
  const fraction=(m,n)=>String(m).replace('-','−')+(n===1?'':'/'+n);
  const vector=x=>V(k*x,1/k),F=x=>add(V(x),vector(x));
  values=()=>({k,a:1/k,t:progress*turns*tau});
  function set(m,n=1){
   // Keep the phase when changing wheel size. Only the final duration changes.
   const t=progress*turns;
   p=m;q=n;k=m/n;turns=m===sqrt(2)?24:n;duration=6*turns;
   progress=raf?(t%turns)/turns:progress===1?1:min(1,t/turns);
  }
  if(model==='rotor')nativeMode=()=>{
   // The presentation controls k, and the signed radius always follows it.
   for(const name of ['k','a'])api.setVisible?.(name,false)
  };
  if(has('sum'))range('k',1.25,6,.25,2,x=>{const n=Number.isInteger(x)?1:Number.isInteger(2*x)?2:4;set(x*n,n)});
  if(classify){
   const rates=has('sign')?[-2,-3,-4,2,3,4]:[2,3,4];
   choices(rates.map(n=>String(n).replace('-','−')),i=>set(rates[i]),has('sign')?0:1)
  }
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  if(counting){
   const presets=['5/3','−5/3','3/5','−3/5'];
   let fields,feedback;
   if(has('relative')){
    const inputs=node('div');inputs.className='ratio-inputs';
    fields=['p','q'].map((name,i)=>{
     const input=node('input',node('label',inputs,name));
     input.type='text';input.value=String(i?q:p);
     input.onfocus=()=>input.select();
     input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
     input.oninput=()=>{
      const [m,n]=fields.map(el=>{
       const v=String(el.value).normalize('NFKC').trim().replace('−','-');
       return /^[+-]?\d+$/.test(v)?Number(v):NaN
      });
      const warn=msg=>{select(-1);feedback.textContent=msg;feedback.classList.add('invalid')};
      if(!Number.isSafeInteger(m)||!Number.isSafeInteger(n)||!m||!n)return warn('請輸入非零整數');
      if(abs(m)===abs(n))return warn(m===n?'k = 1 是圓，請換一組':'k = −1 是線段，請換一組');
      const d=gcd(abs(m),abs(n))*Math.sign(n);
      if(max(abs(m/d),abs(n/d))>360)return warn('約分後請在 ±360 以內');
      set(m/d,n/d);updateRatio();render()
     };
     return input
    });
    feedback=node('span',inputs);feedback.setAttribute('aria-live','polite')
   }
   const select=choices(presets,i=>{
    set([5,-5,3,-3][i],i<2?3:5);
    if(fields){fields[0].value=String(p);fields[1].value=String(q);updateRatio()}
   });
   function updateRatio(){
    const label=fraction(p,q);
    feedback.classList.remove('invalid');feedback.textContent='k = '+label;
    select(presets.indexOf(label))
   }
   if(fields)updateRatio()
  }
  if(has('irr')){
   choices(['7/5','√2'],i=>{set(i?sqrt(2):7,i?1:5);progress=0});
   playbackRate=4;
   range('播放速度',1,24,1,playbackRate,x=>playbackRate=x,x=>x+'×')
  }
  function locate(j){
   const n=abs(p-q);
   const mark=(j+2*n)%(2*n);seek(mark/(2*n))
  }
  if(classify||counting)row([['瓣點',()=>locate(0)],['尖點',()=>locate(1)],['下一個',()=>locate(Math.floor(progress*2*abs(p-q)+1e-7)+1)]]);
  if(has('coin')){
   let previous=initial;
   // Reveal the question with the pen at its starting position; resume by clicking play.
   stepChange=i=>{if(i>=3&&previous<3){pause();progress=0}previous=i}
  }
  const extras=has('period')?[1,2,3].map(i=>[i+' 圈',()=>seek(i/3)]):[['一半',()=>seek(.5)],['完整',()=>seek(1)]];
  timeline(has('period')?1/3:has('sign')?0:classify||counting?1:has('sum')?.13:0,6*turns,extras,x=>(x*turns).toFixed(2)+' 圈');
  draw=()=>{
   const t=progress*turns*tau,A=V(t),P=F(t),a=1/k;
   unit=has('coin')?190:270/(1+abs(a));oy=325;
   if(has('coin')){
    if(step>=1){
     line(samples(x=>V(x)),blue,2.5,[8,7]);curve(x=>V(x),t,blue,5);
     line([O,A],blue,3);
     const [u,v]=project(mul(A,.5));
     text('2r',u-85*sin(t),v-85*cos(t)+10,blue,32)
    }
    circle(O,.5,grey,4,'#b1a38124');circle(A,.5,orange,4,'#f0b43621');
    const [x,y]=project(A);
    if(!step)text('10',400,340,ink,43);
    else{dot(O,blue,'',6);dot(A,blue,'',6)}
    ctx.save();ctx.translate(x,y);ctx.rotate(-2*t);
    if(step<3)text('10',0,step?53:15,orange,43);
    ctx.beginPath();ctx.moveTo(-18,-68);ctx.lineTo(0,-82);ctx.lineTo(18,-68);
    ctx.strokeStyle=orange;ctx.lineWidth=5;ctx.stroke();ctx.restore();
    dot(mul(A,.5),ink,'',5);
    if(step>=3){curve(F,t,green,5);line([A,P],orange,3);dot(P,green,'',11)}
    if(step>=2)text('公轉 '+progress.toFixed(2)+' 圈　　 自轉 '+(2*progress).toFixed(2)+' 圈',400,682,blue);
    return
   }
   const n=abs(p-q),showMarks=(has('sign')?step>=2:classify&&step>=1)||counting&&step>=1;
   if(has('sum'))circle(O,1-a,grey,3,'#81909c10');
   if(showMarks){
    circle(O,abs(1+a),blue+'96',2);circle(O,abs(1-a),orange+'96',2)
   }
   line(samples(x=>V(x)),grey,1.6,[6,7]);circle(A,abs(a),grey,1.7);
   const cycles=max(abs(p),q);
   const count=has('relative')?max(90,Math.ceil(progress*cycles*96)):max(90,Math.ceil(t*42));
   if((classify&&!has('sign')||counting)||has('sign')&&step>=2)curve(F,turns*tau,'#5767774a',3,has('relative')?96*cycles:320*q);
   curve(F,t,ink,4,count);
   if(showMarks)for(let j=0;j<2*n;j++)dot(F(j*PI/abs(k-1)),j%2?orange:blue,'',7);
   arrow(O,A,blue);arrow(A,P,orange);dot(P,green,'',10);
   if(classify&&step>=(has('sign')?3:2)){
    // The signed radius reverses the second position for k<0, but ak=1.
    const a1=J(A),a2=J(V(k*t));
    const near=x=>add(P,mul(x,.13*(1+abs(a))));
    arrow(P,near(a1),blue,'',4);arrow(P,near(a2),orange,'',4);
    const cusp=abs(cos((k-1)*t/2))<1e-5,petal=abs(sin((k-1)*t/2))<1e-5;
    if(cusp||petal){
     const h=.94/max(1,abs(k));
     curve(F,t+h,green,6,60,t);arrow(F(t+.76*h),F(t+h),green,'',4);
     text(cusp?'尖點　速度抵消':'瓣點　速度同向',400,638,cusp?orange:blue,27)
    }
   }
   const label=k===sqrt(2)?'√2':fraction(p,q);
   if(counting&&step>=1){
    const delta=(k-1)*t/PI;
    const angle=x=>String(+x.toFixed(3)).replace('-','−')+'π';
    const j=Math.round(progress*2*n),onMark=abs(progress*2*n-j)<1e-7;
    function exactPi(num,den){
     if(!num)return '0';
     const d=gcd(abs(num),den),m=num/d,v=den/d;
     return (m<0?'−':'')+(abs(m)===1?'':abs(m))+'π'+(v===1?'':'/'+v)
    }
    const time=onMark?'t = '+exactPi(q*j,n):'t ≈ '+angle(t/PI);
    const result=has('inverse')?time:'k = '+label;
    const diff=onMark?'Δ = '+exactPi(Math.sign(p-q)*j,1):'Δ ≈ '+angle(delta);
    const endNote=has('inverse')&&progress===1?'　回到起點，只算一次':'';
    text(result+'　　 '+diff+endNote,400,647,ink,26);
    if(step>=3)text('尖點 '+n+' 個　　 瓣點 '+n+' 個',400,688,blue,29);
   }else if(has('sign')&&step>=2){
    text('瓣圓半徑 '+fraction(abs(p+q),abs(p)),230,685,blue);
    text('尖圓半徑 '+fraction(abs(p-q),abs(p)),570,685,orange)
   }else if(has('period')){
    text('圓心 '+(3*progress).toFixed(2)+' 圈　　 筆尖 '+(5*progress).toFixed(2)+' 圈',400,685,blue)
   }else text('k = '+label+(has('sum')&&step<2?'':'　　 a = '+(k===sqrt(2)?'1/√2':fraction(Math.sign(k)*q,abs(p)))),400,685)
  }
 }
 if(has('portrait','trace','three')){
  const face=!has('three'),data=face?fourierPortrait():null;
  let amount=has('trace')?150:5,overlay=false,arms=!has('trace'),r=.33,n=3,phi=0,cache='',path=[];
  if(face){
   const counts=has('trace')?[5,20,100,150]:[5,20,100],suffix=has('trace')?' 圓':' 項';
   choices(counts.map(n=>n+suffix),i=>{amount=counts[i];if(!raf)progress=1},has('trace')?3:0);
   row([['原線稿',()=>overlay=!overlay],['旋轉箭頭',()=>arms=!arms]])
  }else{
   range('r',0,.65,.01,r,x=>r=x);range('n',-8,8,1,n,x=>n=x);range('φ',-PI,PI,.01,phi,x=>phi=x)
  }
  timeline(1,face?18:8,[['完整',()=>seek(1)]]);
  draw=()=>{
   unit=face?297:188;
   const terms=has('trace')?[...data.terms.filter(p=>p[1]===0),...data.terms.filter(p=>p[1]!==0).slice(0,amount)]:face?data.terms.slice(0,amount):[[1,1,0],[.27,-2,.8],[r,n,phi]];
   function F(t,show=false){
    let a=O;
    for(const [radius,f,p] of terms){
     let b=add(a,V(t*f+p,radius));
     if(show&&arms&&(has('trace')||radius*unit>1)){
      if(f)circle(a,radius,'#8095a76b',1.4);
      if(radius*unit>22)arrow(a,b,f<0?orange:blue,'',3);else line([a,b],blue,1.4)
     }
     a=b
    }
    return a
   }
   const id=[amount,r,n,phi].join('/');
   if(cache!==id){path=samples(x=>F(x),1350);cache=id}
   if(overlay||has('portrait')&&step===2)line(data.points,orange,2.5,[6,5]);
   line(path.slice(0,1+Math.floor(progress*1350)),ink,4);dot(F(progress*tau,true),orange);
   if(face)text(amount+(has('trace')?' 個圓':' 項'),92,58,blue);
  }
 }
 if(has('reflect','double')){
  let angle=40,n=12,mode=0;
  unit=270;
  if(has('reflect')){
   const deg=range('t',1,359,1,angle,x=>angle=x,x=>x+'°');
   row([40,210].map(x=>[x+'°',()=>{angle=x;deg.set(x)}]))
  }else{
   choices(['12','48','180'],i=>{n=[12,48,180][i];mode=4});
   row([['接下一點',()=>mode=min(4,mode+1)],['所有起點',()=>mode=4],['重來',()=>{mode=0}]])
  }
  draw=()=>{
   circle(O,1,ink,3);
   if(has('reflect')){
    let t=angle*PI/180,A=V(t),B=V(2*t),L=V(0);
    arrow(L,A,blue);dot(L,blue,'L');dot(A,ink,'A');dot(O,ink,'O');
    if(step){line([O,mul(A,1.2)],grey,3,[9,6]);line([O,L],grey,2)}
    if(step>=2){
     arrow(A,B,orange);line([O,B],grey,2);dot(B,orange,'B');
     let arc=t>PI?t-tau:t;curve(x=>V(x,1.05),arc,blue,5);curve(x=>V(x+arc,1.05),arc,orange,5);
     for(const D of [L,B]){
      let d=sub(D,A),v=atan2(d[1],d[0]),w=t+PI;
      curve(x=>add(A,V(w+x,.16)),atan2(sin(v-w),cos(v-w)),green,3)
     }
    }
    if(step>=3)text('2 × '+angle+'° ≡ '+(angle*2%360)+'°　(mod 360°)',400,692);
   }else{
    const at=i=>V(tau*i/n);
    for(let i=0;i<n;i++){
     if(n===12){const [x,y]=project(mul(at(i),1.14));text(i,x,y+9)}
     dot(at(i),ink,'',n===12?6:2);
     if(mode===4)line([at(i),at(i*2)],blue,n>48?1.4:3)
    }
    if(n===12&&mode<4)for(let j=0;j<mode+1;j++)arrow(at(2**j),at(2**(j+1)),j===mode?orange:blue, '',4)
   }
  }
 }
 if(has('velocitySum','velocityTurn','velocityTangent')){
  const first=has('velocitySum'),last=has('velocityTangent');
  let from=initial,to=initial,stage=initial;
  const sweep=()=>last&&step===4;
  // The two radii subtend phase = (k-1)t. Stay away from degenerate
  // chords and zero velocity during the construction.
  choices(['k = 2','k = 3','k = 4','k = 5'],i=>proofState.k=i+2,proofState.k-2);
  range('兩半徑夾角',35,145,1,proofState.phase,x=>proofState.phase=x,x=>x+'°');
  function transition(start,end){
   stopCamera();from=start;to=end;
   const begin=performance.now(),duration=sweep()?7200:1200;
   function tick(now){
    if(dead)return;
    const f=min(1,max(0,(now-begin)/duration));
    stage=from+(to-from)*(sweep()?f:f*f*(3-2*f));
    render();cameraFrame=f<1?requestAnimationFrame(tick):0
   }
   if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)stage=end;
   else{stage=start;cameraFrame=requestAnimationFrame(tick)}
  }
  const replay=row([['重播這一步',()=>transition(step-1,step)]])[0];
  replay.hidden=!step;
  stepChange=n=>{
   replay.hidden=!n;
   if(n>to)transition(stage,n);
   else{stopCamera();to=stage=n}
  };
  pauseScene=()=>{stage=step};
  const ramp=x=>max(0,min(1,x));
  draw=()=>{
   const {k,phase}=proofState,R=1+1/k,t0=phase*PI/180/(k-1);
   const trail=last?ramp(stage-3):0,t=t0+tau*trail;
   const F=a=>add(V(a),V(k*a,1/k)),X=F(t),U=V(t),Q=V(t,R),P=V(k*t,R),M=mul(add(P,Q),.5);
   const angle=first?0:last?1-ramp(stage-1):ramp(stage-2);
   const enlarge=first?0:last?1-ramp(stage-1):ramp(stage-3);
   const moved=first?0:last?1-ramp(stage-2):ramp(stage);
   const at=lerp(X,O,moved),v=a=>V(a+(1-angle)*PI/2,1+enlarge/k);
   const u=v(t),w=v(k*t),S=add(at,add(u,w));
   const A=add(at,u),B=add(at,w);
   // Lock the scale through the rotation and enlargement so the viewer
   // can see unit vectors grow to the actual radius R.
   oy=330;
   const chordFactor=2*cos(phase*PI/360);
   const base=F(t0),sum=add(J(V(t0)),J(V(k*t0)));
   unit=min(215/R,301/max(R*chordFactor,hypot(...add(base,sum)),hypot(...add(base,J(V(t0)))),hypot(...add(base,J(V(k*t0))))));
   function label(p,name,color,dist=28){
    const [x,y]=project(p),r=hypot(x-ox,y-oy)||1;
    dot(p,color,'',7);text(name,x+dist*(x-ox)/r,y+dist*(y-oy)/r+9,color,27)
   }
   function tangent(){
    // Construct this line from the velocity alone, independently of the chord.
    const d=mul(sum,1/hypot(...sum));
    const extent=sqrt((290/unit)**2-(X[0]*d[1]-X[1]*d[0])**2);
    const along=X[0]*d[0]+X[1]*d[1];
    line([sub(X,mul(d,extent+along)),add(X,mul(d,extent-along))],violet,4,[11,7])
   }
   if(trail>0){
    for(let i=0;i<180*trail;i++){
     const a=t0+i*tau/180;line([V(a,R),V(k*a,R)],'#105bc35e',1.7)
    }
   }
   curve(F,tau,green+'a0',3,480);
   if(first){
    line(samples(a=>V(a)),grey,2,[7,7]);circle(U,1/k,grey,2);
    arrow(O,U,blue,'',4);arrow(U,X,orange,'',4);
    if(stage>0){
     const start=lerp(U,X,ramp(stage-1));
     const scale=ramp(stage);
     arrow(start,add(start,mul(u,scale)),blue,'',5);
     arrow(X,add(X,mul(w,scale)),orange,'',5);
     if(stage>1){
      ctx.globalAlpha=ramp(stage-1);line([A,S,B],grey,2,[6,5]);arrow(X,S,violet,'',6);ctx.globalAlpha=1
     }
     if(stage>2){ctx.globalAlpha=ramp(stage-2);tangent();ctx.globalAlpha=1}
    }
   }else{
    circle(O,R,grey,2);line([Q,P],ink,4);
    if(!last||stage<3){
     line([O,Q],blue+'77',3,[8,6]);line([O,P],orange+'77',3,[8,6]);
     if(!last){
      line([A,S,B],grey,2,[6,5]);arrow(at,A,blue,'',5);arrow(at,B,orange,'',5)
     }
     if(last&&stage>=1&&stage<3){
      const a=mul(M,.085*R/hypot(...M)),b=mul(sub(P,Q),.085*R/hypot(...sub(P,Q)));
      line([O,M],grey,3);line([sub(M,a),add(sub(M,a),b),add(M,b)],ink,2.5)
     }
     if(last&&stage<=1)line([O,M],violet,5);
     else if(last&&stage<2)arrow(O,mul(S,.5+.5*ramp(stage-1)),violet,'',6);
     else arrow(at,S,violet,'',6);
     if(last||stage>3){
      const offset=add(mul(M,24/hypot(...M)),mul(sub(P,Q),28/hypot(...sub(P,Q))));
      dot(M,violet,'M',7,offset[0],8-offset[1])
     }
    }
    if(last&&stage>=3&&trail===0)tangent();
    label(Q,'Q',blue);label(P,'P',orange)
   }
   dot(O,grey,'O',5,-18,24);label(X,'X',green,-31);
   if(first&&stage>=1){
    text('公轉速度',156,684,blue,27);text('自轉速度',391,684,orange,27);
    if(stage>=2)text('合速度',631,684,violet,27)
   }
   if(!first&&!last&&stage>=4)text('平行四邊形的兩條對角線互相平分',400,684,violet,27);
   if(last&&step===4)text('弦族與包絡線',400,684,green,27)
  }
 }
 // Use the report's convention Q = R e(qt), P = R e(pt), QX:XP = q:p.
 if(has('bead','division','partial','rational','negative','clip')){
  const external=has('negative','clip'),fractional=has('partial','rational');
  let p=external?-2:fractional?5:has('bead')?2:3,q=fractional?2:1,ratio=.5,family=true;
  let nodes=fractional?36:180;
  const k=()=>p/q,R=()=>1+q/p,W=()=>1-q/p;
  const at=x=>[V(q*x,R()),V(p*x,R())];
  const cut=x=>lerp(...at(x),ratio);
  const end=()=>has('partial')?tau/q:tau;
  values=()=>({t:progress*end()*q,k:k(),s:ratio});
  let handle;
  function reset(){
   ratio=has('bead')&&step<2?.5:q/(p+q);handle?.set(ratio)
  }
  if(has('bead')){
   handle=range('QX / QP',0,1,.001,.5,x=>ratio=x,x=>abs(x-1/3)<1e-6?'1/3':x.toFixed(3));
   row([['中點',()=>{ratio=.5;handle.set(ratio)}],['三等分點',()=>{ratio=1/3;handle.set(ratio)}]])
  }
  if(has('division'))choices(['2','3','4','5'],i=>{p=i+2;reset()},1);
  if(has('rational'))choices(['5/2','7/2','5/3'],i=>{p=[5,7,5][i];q=[2,2,3][i];reset()});
  if(fractional)range('弦族數量',6,200,1,nodes,x=>nodes=max(6,min(200,Math.round(x))),x=>x+' 條');
  if(has('clip'))choices(['−2','−3','−5','−7/5'],i=>{p=[-2,-3,-5,-7][i];q=i===3?5:1;reset()});
  stepChange=reset;reset();
  timeline(.187,12,[['切換弦族',()=>family=!family],['完整',()=>seek(1)]]);
  draw=()=>{
   const t=progress*end(),[Q,P]=at(t),X=cut(t);
   const clipped=has('clip')&&step>=2,finished=clipped&&step>=3;
   const extend=has('clip')||has('negative')&&step>=4;
   unit=external?276/W():268/R();oy=328;
   // Parametrizing the line by its normal also works at coincident endpoints.
   function ends(u,r){
    const m=(p+q)*u/2,D=R()*cos((p-q)*u/2);
    const M=V(m,D),offset=V(m+PI/2,sqrt(max(0,r*r-D*D)));
    return [sub(M,offset),add(M,offset)]
   }
   function segment(u){
    if(has('negative')&&extend)return [at(u)[1],cut(u)];
    return extend?ends(u,W()*(clipped?1:1.15)):at(u)
   }
   if(!finished)circle(O,R(),grey,2);
   if(has('clip')&&step>=1)circle(O,W(),orange,2.4);
   // Use fewer, equally spaced parameter samples so individual nails stay visible.
   const size=finished?60:nodes;
   if(family){
    for(let i=0;i<size;i++){
     const u=end()*i/size;
     line(segment(u),finished?'#1454b8ac':'#37629757',finished?1.9:1.6)
    }
    if(finished&&step>=4){
     for(let i=0;i<size;i++)for(const point of segment(end()*i/size))dot(point,orange,'',4.5);
    }
   }
   if(finished){
    const [first,last]=segment(step>=4?end()*Math.round(progress*size)/size:t);
    line([first,last],ink,3.5);
    for(const pt of [first,last])dot(pt,orange,'',8);
    return
   }
   const drawTrace=has('bead')?step>=1||ratio!==.5:has('division')?step>=2:!has('negative')||extend;
   if(drawTrace)curve(cut,end(),green,4,600*q);
   if(has('partial','rational')){
    for(let j=0;j<nodes;j++)dot(V(tau*j/nodes,R()),grey,'',nodes>84?2:3.5);
    if(step>=1||has('rational')){
     const pts=at(tau/nodes*(has('rational')?1:1/q));
     line(pts,orange,3,[5,4])
    }
   }
   const [L,H]=segment(t);
   line([L,H],ink,4);
   if(has('negative')&&step>=3){
    line([P,Q],blue,5);line([Q,X],green,5,extend?[]:[9,6])
   }
   if(clipped){dot(L,orange,'',10);dot(H,orange,'',10)}
   if(has('clip')&&!clipped)line([Q,P],blue,6);
   const coincident=hypot(...sub(Q,P))<1e-6;
   const sharp=hypot(...add(Q,P))<1e-6;
   if(coincident&&!extend)line(ends(t,R()*1.065),ink,3,[7,6]);
   function named(pt,c,label){
    const [x,y]=project(pt),dx=x-ox,dy=y-oy,r=hypot(dx,dy)||1;
    dot(pt,c,'',8);text(label,x+25*dx/r,y+25*dy/r+9,c,26)
   }
   named(Q,blue,coincident?'Q = P':'Q');if(!coincident)named(P,orange,'P');
   if(drawTrace||has('division')&&step>=1||has('negative')&&step>=3){
    if(has('bead','division')){
     line([Q,X],blue,5);line([X,P],orange,5)
    }
    if(!coincident){
     const [x,y]=project(X),a=(p+q)*t/2;
     dot(X,green,'',10);text('X',x-26*cos(a),y+26*sin(a)+9,green,26)
    }
   }
   let caption='k = '+(q===1?p:p+'/'+q);
   if(has('division')&&step>=1||has('rational')&&step>=2)caption+='　　 QX ∶ XP = '+q+' ∶ '+p;
   if(has('partial','rational'))caption=has('partial')?'1 → 2.5　　 2 → 5　　 3 → 7.5':q+' → '+p+'　　 '+2*q+' → '+2*p+'　　 '+3*q+' → '+3*p;
   if(has('bead'))caption=step===0&&ratio===.5?'Q → P':abs(ratio-1/3)<1e-6?'QX ∶ XP = 1 ∶ 2':ratio===.5?'QX ∶ XP = 1 ∶ 1':'QX / QP = '+ratio.toFixed(3);
   text(caption,400,684,ink,27)
  }
 }
 if(has('trochoid')){
  // k and a share the direction convention used on 30A. The sliders set magnitudes.
  let sign=-1,rate=2,reach=.5,turns=1;
  const k=()=>sign*rate,a=()=>sign*reach;
  const F=t=>add(V(t),V(k()*t,a()));
  values=()=>({k:k(),a:a(),t:progress*turns*tau});
  nativeMode=()=>{for(const name of ['k','a','t'])api.setVisible?.(name,false)};
  const speed=range('轉速倍率 |k|',2,7,.5,rate,x=>{
   const phase=progress*turns;
   rate=x;turns=Number.isInteger(rate)?1:2;duration=7*turns;
   progress=progress===1?1:(phase%turns)/turns
  });
  const rounded=x=>Math.abs(x-Number(x.toFixed(3)))>1e-10;
  const pen=range('筆尖距離 |a|',0,1,.001,reach,x=>reach=x,
   x=>rounded(x)?'≈ '+x.toFixed(3):String(+x.toFixed(3)));
  row([['回到輪緣',()=>{reach=1/rate;pen.set(reach)}],
       ['反向旋轉',()=>{sign=-sign}],
       ['重設',()=>{sign=-1;rate=2;reach=.5;turns=1;duration=7;speed.set(rate);pen.set(reach);seek(1)}]]);
  timeline(1,7,[['完整',()=>seek(1)]],x=>(x*turns).toFixed(2)+' 圈');
  draw=()=>{
   const total=turns*tau,t=progress*total,A=V(t),P=F(t),r=1/rate;
   unit=310/max(1.5,1+reach);oy=326;
   line(samples(x=>V(x)),grey+'92',1.8,[6,7]);
   circle(A,r,orange+'ac',2.6,'#d64b0a0b');
   if(progress<1)curve(F,total,ink+'50',3,720*turns);
   curve(F,t,ink,4.5,max(2,Math.ceil(720*turns*progress)));
   arrow(O,A,blue);arrow(A,P,orange);
   dot(A,blue,'',6);dot(P,green,'',9);
   const pos=reach===r?'輪緣':reach<r?'輪內':'輪外';
   const signed=x=>String(x).replace('-','−');
   const label=rounded(reach)?'≈ '+signed(a().toFixed(3)):'= '+signed(a());
   text('k = '+signed(k())+'　　 a '+label+'　　 筆尖在'+pos,400,687,ink,27)
  }
 }
 if(has('match','next')){
  let k=2,extend=false,family=true,mode=0;
  const answer=()=>1/(1+k);
  values=()=>({k,s:.5,t:progress*tau});
  if(has('match'))choices(['2','3'],i=>{k=i+2;extend=false});
  if(has('next'))choices(['旋輪線','雙重包絡？','曲線上連線'],i=>mode=i);
  timeline(.117,13,has('next')?[]:[['弦族',()=>family=!family],['延長',()=>extend=!extend]]);
  draw=()=>{
   let t=tau*progress;
   const A=V(t),B=V(k*t);
   const R=1;unit=286;
   if(has('next')){
    const f=x=>mode===1?V(x):add(V(x),V(-3*x,mode===0?.55:1/3));
    unit=193;
    for(let j=0;j<144;j++){
     let x=j*tau/144;line([f(x),f(mode===1?3*x+.8*sin(4*x):2*x)],blue+'83',1.5)
    }
    curve(f,tau,ink,3);line([f(t),f(mode===1?3*t+.8*sin(4*t):2*t)],orange,5);return
   }
   circle(O,1,grey,2);
   function chord(a,b,c,w){
    let d=sub(b,a),l=hypot(...d);
    if(l<1e-7)return;
    if(extend){
     const M=mul(add(a,b),.5),D=mul(d,(sqrt(max(0,R*R-M[0]**2-M[1]**2)))/l);
     line([sub(M,D),add(M,D)],c,w)
    }else line([a,b],c,w)
   }
   if(family){
    for(let i=0;i<168;i++){let x=tau*i/168;chord(V(x),V(k*x),'#52769768',1.5)}
   }

   if(has('match')&&step>0)curve(x=>lerp(V(x),V(k*x),answer()),tau,orange,4);
   chord(A,B,ink,4);dot(A,blue,'Q',9,-16,-16);dot(B,orange,'P');
  }
 }
 const host=get('.gg'),open=get('.open');let attempt=0,requested=false;
 const nativeOnly=has('ladder'),status=nativeOnly?get('.equations'):null;
 if(status)status.setAttribute('role','status');
 function closeGgb(){
  attempt++;requested=false;
  if(keepModel(section)){
   const job=preparedModels.get(section);
   if(api&&job){
    if(has('purple')&&api.isAnimationRunning)job.resume=api.isAnimationRunning();
    api.stopAnimation?.();
   }
  }else releaseModel(section);
  api=null;
  host.classList.remove('live','loading');delete host.dataset.ui;
  localMode();
  if(open){open.disabled=false;open.textContent=model==='bead'?'GeoGebra 基礎模型':'GeoGebra'}
 }
 async function launch(){
  if(requested){closeGgb();if(!nativeOnly)return}
  requested=true;const token=++attempt;
  const fail=()=>{if(token!==attempt)return;releaseModel(section);closeGgb();open.textContent='離線 · 重試 GGB';if(status)status.textContent='無法載入 GeoGebra，請確認網路後重試，或下載原始 .ggb 開啟。'};
  if(status)status.textContent='正在載入梯子 GeoGebra 模型…';
  open.textContent=nativeOnly?'載入中…':'載入中 · 取消';
  if(nativeOnly)open.disabled=true;
  if(has('wizard'))host.classList.add('loading');
  try{
   const instance=await prepareModel(section);
   if(token!==attempt)return;
   if(!instance)return fail();
   api=instance;
   sync();
   nativeMode();
   if(has('purple')&&preparedModels.get(section)?.resume)api.startAnimation?.();
   host.classList.remove('loading');host.dataset.ui='';host.classList.add('live');open.disabled=false;open.textContent=nativeOnly?'重新載入 GeoGebra':'返回本機互動'
  }catch{fail()}
 }
 if(open)open.onclick=launch;
 if(has('conicIntro'))localMode();else render();
 if(has('curves','sweep','numberLine'))start();
 if(has('purple','wizard','ladder'))launch();
 if(has('twist')&&initial<2&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)start();
 return {step(n){step=n;stepChange(n);render()},pause(){stopCamera();pause();pauseScene();api?.stopAnimation?.()},dispose(){
  dead=true;stopCamera();pauseScene();pause();closeGgb();canvas.onpointermove=canvas.onpointerdown=null;
  canvas.width=canvas.height=1;bench.replaceChildren();if(open)open.onclick=null
 }}
}
