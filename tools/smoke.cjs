const fs=require('fs'),vm=require('vm'),assert=require('assert');
let slides=[],draws=0,controls=0,buttons=[],frame;
const ctx=new Proxy({},{get:(o,k)=>(...args)=>{draws++;for(let a of args)if(typeof a==='number')assert(Number.isFinite(a));if(k==='createRadialGradient')return {addColorStop(){}}}});
function item(tag){let o={dataset:{},classList:{add(){},remove(){},toggle(){}},before(e){if(e.dataset.page)slides.push(e)},replaceChildren(){},insertAdjacentHTML(){},getContext(){return ctx},append(){},setAttribute(){},getTotalLength(){return 100},getPointAtLength(x){return {x,y:x}}};if(['button','input'].includes(tag))buttons.push(o);return o}
global.document={querySelector:item,createElement:item,createElementNS:item,addEventListener(){},querySelectorAll:()=>[]};
global.Image=class{};global.cancelAnimationFrame=()=>{};global.requestAnimationFrame=f=>(frame=f,1);global.deploy=async()=>{throw Error()};
for(let f of ['notes.js','lecture.js','experiments.js'])vm.runInThisContext(fs.readFileSync(f,'utf8'));
assert.equal(vm.runInThisContext('Object.keys(cues).length'),52);
// 04A: points Z, V, A_1, W and A saved in the source construction.
const close=(x,y)=>assert(Math.abs(x-y)<1e-9*Math.max(1,Math.abs(y)),x+' vs '+y);
const original=coneSection(-1,2.48,7);
const reference=[[1.0205846257513524,-.506174497669591,1.2246872457794133],
 [-5.767713134347545,-2.8605852222507715,-4.614251351181911]];
original.balls.forEach(({z,focus},i)=>{
 const [height,x,y]=reference[i];close(z,height);close(focus[0],x);close(focus[2],y)
});
const initial=original.generator(Math.atan2(-5.259113064337038,4.619711005736129));
initial.A.forEach((v,i)=>close(v,[-.5087930941309328,.5792138090599191,1.2181931265552866][i]));
for(const [a,c,d,count] of [[-1,2.48,7,2],[-6,3,7,2],[5,-4,1,2],[0,3,7,0],[5,0,7,0],[0,0,7,0],[7,original.H,7,1]]){
 const {H,n,balls,generator}=coneSection(a,c,d);
 assert.equal(balls.length,count);
 for(const {z,r,focus:[x,,h]} of balls){
  close(r,Math.abs(z)*d/Math.hypot(H,d));close(r,Math.abs(a*z-a*c)/n);
  close(c*x+a*h,a*c);close(Math.hypot(x,h-z),r)
 }
 for(let j=0;j<360;j++){
  const {A}=generator(j*Math.PI/180);if(!A)continue;
  close(c*A[0]+a*A[2],a*c);close(Math.hypot(A[0],A[1]),Math.abs(A[2])*d/H)
 }
}
let count=0,steps=0;
for(let s of slides){
const parts=(s.innerHTML.match(/data-step=/g)||[]).length;steps+=parts+1;
for(let [_,path] of s.innerHTML.matchAll(/(?:src|poster|href)="((?:assets|models)\/[^"]+)"/g))assert(fs.statSync(path).size>0);
if(!s.dataset.key)continue;count++;buttons=[];let elements={};s.querySelector=k=>elements[k]??=item(k);
let a=createLab(s,0);
for(let i=0;i<=parts;i++)a.step(i);
for(let b of buttons){
 if(b.oninput){for(let v of [b.min,b.max,0.5]){b.value=v;b.oninput();controls++}}
 if(b.onclick){b.onclick();if(b.className==='play')frame(performance.now()+50);controls++}
}
a.pause();a.dispose()
}
const index=fs.readFileSync('index.html','utf8');
for(const [,path] of index.matchAll(/(?:src|href)="((?:assets|models)\/[^"]+)"/g))assert(fs.statSync(path).size>0,path);
const movies=slides.filter(s=>s.className==='kit movie');
assert.equal(movies.length,3);
for(const [i,name] of ['beam','star-web','window-web'].entries()){
 const path='assets/'+name+'.mp4',html=movies[i].innerHTML;
 assert(html.includes('src="'+path+'"')&&html.includes('preload="none"'),path);
 const data=fs.readFileSync(path);
 assert.equal(data.toString('ascii',4,8),'ftyp',path);
 const moov=data.indexOf('moov'),mdat=data.indexOf('mdat');
 assert(moov>0&&mdat>0&&data.includes('avc1'),path);
 if(name.endsWith('-web'))assert(moov<mdat,'Expected fast start: '+path);
}
// Page renumbering must preserve the exact lecture order and note bindings.
const {pageGroups,buildPagePlan,pageHash,resolvePageHash}=require('../page-order.js');
const staticSlides=[...index.matchAll(/<section data-page="(\d+)" data-name="([^"]+)"/g)].map(([,page,name])=>({dataset:{page,name}}));
const plan=buildPagePlan([...staticSlides,...slides]);
const {ids,legacyIds}=plan;
const expected='01a 01b 02a 03b 02b 03a 03c 18h 04a 04b 05a 05b 05c 05d 06a 06b 07a 06c 08a 08b 09a 10a 11a 15b 16a 15a 17a 17b 17c 17d 17e 18b 18a 18i 18c 18d 18e 18f 18g 18j 19a 20a 21a 21b 12a 13a 14a 11b 22a 22b 22c 23a 26b 23b 23c 24a 26a 26c 25a 27a 28a 28b 29a 29b 30a 31a 32a 33a 33b 34a 35a 35b 35c 36a 37a 38a 38b 39a 40a 41a 42a 43a 44a 44b 44c 45a 46a 47a 48a 48b 49a 49b 49c 49d 49e 50a 51a 51b 51c 51d 52a';
assert.equal(legacyIds.join(' '),expected,'Lecture order changed');
assert.equal(pageGroups.length,52);assert.equal(ids.length,101);
assert.equal(new Set(ids).size,101);assert.deepEqual(ids,[...ids].sort());
const notes=vm.runInThisContext('({cues,slideCues})');
for(const [i,id] of ids.entries()){
 const old=legacyIds[i],slide=plan.slides[i];
 if(i>=ids.indexOf('27a'))assert.equal(id,old,'Post-break numbering changed');
 assert.deepEqual(resolvePageHash(plan,pageHash(id,3)),{index:i,step:3});
 assert.deepEqual(resolvePageHash(plan,'#'+old+'-2'),{index:i,step:2});
 const cue=notes.slideCues[old]||notes.cues[slide.dataset.page];
 assert(cue&&cue.t&&cue.n,'Missing speaker note: '+id);
}
for(const old of ['19b','19c'])assert.equal(resolvePageHash(plan,'#'+old).index,ids.indexOf('20a'));
for(const removed of ['#50b','#p50b'])assert.deepEqual(resolvePageHash(plan,removed),{index:ids.indexOf('50a'),step:3});
const slideAt=id=>plan.slides[ids.indexOf(id)];
assert(slideAt('23g').innerHTML.includes('<h2>錯視的成因：細節不夠，腦補來湊</h2>'));
assert(slideAt('23g').innerHTML.includes('都可以被看成同一點。'));
assert(slideAt('25a').innerHTML.includes('<h2>一邊是<s>友情</s>，一邊是愛情</h2>'));
assert(slideAt('49c').innerHTML.includes('<h2>String Art</h2>'));
assert.deepEqual([...slideAt('50a').innerHTML.matchAll(/<figure data-step="(\d+)"/g)].map(m=>m[1]),['1','2','3']);
assert.equal(ids[legacyIds.indexOf('18g')],'18b');
assert.equal(ids[legacyIds.indexOf('23b')],'23f');
assert.equal(ids[legacyIds.indexOf('26c')],'25b');
assert.equal(ids[legacyIds.indexOf('25a')],'26a');
const jumpNames={'21a':'直尺能貼平這片洋芋片嗎？','26a':'你也可以設計自己的變身立體','51d':'保持熱情','28b':'如果半徑不一樣呢？','42a':'切點在弦的哪裡？','49d':'筆尖一定要在輪子邊上嗎？','50a':'三個待驗證的問題'};
for(const s of slides)for(const [,id] of s.innerHTML.matchAll(/data-jump="([^"]+)"/g)){
 assert(ids.includes(id),id);
 assert.equal(plan.slides[ids.indexOf(id)].dataset.name,jumpNames[id],id);
}
const indexRows=['# 數學普拉模 — 最新頁碼索引','',
 '52 個主題、101 張畫面。依實際播放順序編號，50B 已移除並整合至 50A，其餘編號不變。','',
 '新版網址使用 `index.html#p18b`（例如 18B），逐步揭曉可加 `-2`。舊版網址如 `index.html#18g` 仍會到達原本的畫面。','',
 '| 新編號 | 畫面名稱 | 舊編號 |','| --- | --- | --- |'];
for(const [i,id] of ids.entries())indexRows.push('| '+id.toUpperCase()+' | '+plan.slides[i].dataset.name.replace(/\|/g,'／')+' | '+legacyIds[i].toUpperCase()+' |');
const pageIndex=indexRows.join('\n')+'\n';
if(process.argv.includes('--write-page-index'))fs.writeFileSync('PAGE-INDEX.md',pageIndex);
else assert.equal(fs.readFileSync('PAGE-INDEX.md','utf8').replace(/\r\n/g,'\n'),pageIndex,'Update page index: node tools/smoke.cjs --write-page-index');
console.log('All 101 page codes, legacy links, jump targets and speaker-note bindings passed.');
assert(slides.find(s=>s.className==='kit model-photo').innerHTML.includes('assets/effect.jpg'));
for(const [name,path] of [['你也可以設計自己的變身立體','illusion-printed.webp'],['列印成品','purple-printed.webp'],['七尖線纏繞','seven-cusp-string.webp']]){
 const html=slides.find(s=>s.dataset.name===name).innerHTML;
 assert(html.includes('assets/'+path));assert(html.includes('<h2>'+name+'</h2>'))
}
const phaseChart=slides.find(s=>s.className==='kit phase-count').innerHTML;
assert.equal((phaseChart.match(/class="petal"/g)||[]).length,10);
assert.equal((phaseChart.match(/class="cusp"/g)||[]).length,10);
assert.equal((phaseChart.match(/data-step=/g)||[]).length,3);
assert.equal((phaseChart.match(/class="phase-card"/g)||[]).length,2);
assert.equal((phaseChart.match(/<\/div><\/div>\s*<div class="phase-result" data-step=/g)||[]).length,2);
for(const name of ['phase-count-1.png','phase-count-2.png'])assert(phaseChart.includes('assets/'+name));
for(const [,file] of index.matchAll(/(?:src|href|data-gif)="([^"]+)"/g))if(!file.startsWith('http'))assert(fs.statSync(file).size>0);
for(let i=6;i<=52;i++)assert(slides.some(s=>+s.dataset.page===i))
console.log({slides:slides.length+(index.match(/<section /g)||[]).length,steps:steps+(index.match(/<section |data-step=/g)||[]).length,count,controls,draws})

// Validate the bridge independently of a network connection or a GeoGebra install.
vm.runInThisContext(fs.readFileSync('models/originals.js','utf8'));
const bundles=vm.runInThisContext('originals');
assert.deepEqual(Buffer.from(bundles['Twist DNA']??bundles.dna,'base64'),fs.readFileSync('models/Twist DNA.ggb'));
assert.deepEqual(Buffer.from(bundles['Twist DNA-4pi'],'base64'),fs.readFileSync('models/Twist DNA-4pi.ggb'));
assert.deepEqual(Buffer.from(bundles['梯子'],'base64'),fs.readFileSync('models/梯子.ggb'));
for(const s of slides)if(s.dataset.model)assert(bundles[s.dataset.model],s.dataset.model);
const ladderSlide=slides.find(s=>s.dataset.key==='ladder');
assert.equal(ladderSlide.dataset.model,'梯子');
assert(ladderSlide.innerHTML.includes('models/梯子.ggb'));
assert(!ladderSlide.innerHTML.includes('p32.png'));
async function testModels(){
 const fixture=key=>{
  const section=slides.find(s=>s.dataset.key===key)||{
   ...item('section'),dataset:{key,model:index.match(/data-key="conicIntro" data-model="([^"]+)"/)[1]}
  };
  let nodes={};buttons=[];
  section.querySelector=k=>nodes[k]??=item(k);
  return {lab:createLab(section,0),nodes,model:section.dataset.model}
 };
 // 22A uses a pointer in scaled slide coordinates. Only Q moves, even after reveals.
 {
  const labels=new Map(),calls=[],strokes=[];
  const tangent=slides.find(s=>s.dataset.key==='tangent');
  assert(!/Δt|J\s|角速度/.test(tangent.innerHTML));
  const canvas=item('canvas');
  canvas.getContext=()=>new Proxy(ctx,{get:(o,k)=>k==='fillText'?(name,x,y)=>{
   labels.set(name,[x,y]);calls.push(name)
  }:o[k],set:(o,k,v)=>{if(k==='strokeStyle')strokes.push(v);return true}});
  canvas.getBoundingClientRect=()=>({left:75,top:20,width:400,height:355});
  canvas.setPointerCapture=id=>canvas.captured=id;
  canvas.hasPointerCapture=id=>id===canvas.captured;
  const event=(x,y)=>({pointerId:7,clientX:75+x/2,clientY:20+y/2});
  const scene={...item('section'),dataset:tangent.dataset};
  scene.querySelector=k=>k==='canvas'?canvas:k==='.open'?null:item(k);
  buttons=[];
  const motion=createLab(scene,0),fixed=labels.get('P');
  assert.deepEqual(buttons.map(b=>b.textContent),['重設 Q']);
  canvas.onpointerdown(event(350,400));assert(!canvas.captured);
  canvas.onpointerdown(event(350,155));assert.equal(canvas.captured,7);
  const moveTo=t=>{labels.clear();strokes.length=0;canvas.onpointermove(event(350+245*Math.cos(t),400-245*Math.sin(t)))};
  moveTo(.71);assert(labels.has('Q')&&!labels.has('Δx'));
  for(let step=0;step<=2;step++){
   motion.step(step);
   moveTo(Math.PI/6);
   for(const name of ['x','y','Δx','Δy'])assert.equal(labels.has(name),step>=1);
   for(const color of ['#007961','#6e35c9'])assert.equal(strokes.includes(color),step>=2);
   assert(!labels.has('Q')&&!labels.has('M'));assert.deepEqual(fixed,labels.get('P'));
   moveTo(.9);assert(labels.has('Q')&&!labels.has('Δy'));
   const [x,y]=labels.get('Q');close(Math.hypot(x-359,y-372),245)
  }
  buttons[0].onclick();close(labels.get('Q')[0],359);
  assert(!calls.some(s=>['v','dx','dy'].includes(s)));motion.dispose();assert.equal(canvas.onpointermove,null);
 }
 // 24A: the same closed spatial path projects onto both complete outlines.
 {
  const {A,B,pair,imageFrom}=squareCircleGeometry();
  const page=slides.find(s=>s.dataset.key==='squareCircle');
  assert.equal((page.innerHTML.match(/data-step=/g)||[]).length,6);
  const cameras=[A,B].map(eye=>{
   const camera=squareCircleCamera([0,Math.PI/2,0,eye[2],248,eye[0]]);
   eye.forEach((x,k)=>close(camera.position[k],x));
   return camera
  });
  for(let j=0;j<=1440;j++){
   const t=j*Math.PI/720,{point,circle,square}=pair(t);
   const a=imageFrom(A,point),b=imageFrom(B,point);
   cameras.forEach((camera,i)=>camera.projectPoint(point).forEach((v,k)=>close(v/248,(i?b:a)[k])));
   for(let k=0;k<2;k++){close(a[k],circle[k]);close(b[k],square[k])}
   close(Math.hypot(...a),1);close(Math.abs(b[0])+Math.abs(b[1]),1);close(a[1],b[1]);
   if(j%360===0)close(Math.hypot(a[0]-b[0],a[1]-b[1]),0)
  }
  const {lab,nodes}=fixture('squareCircle');
  for(const n of [0,1,2,3,4,5,6,5,4,3,2,1,0]){
   lab.step(n);assert.equal(nodes['.bench'].hidden,[0,2,4].includes(n))
  }
  lab.dispose()
 }
 // Drag the actual canvas from the free view to both eyes. Compare every
 // painted green point with the analytical outlines and with the preset buttons.
 for(const step of [5,6]){
  const section=slides.find(s=>s.dataset.key==='squareCircle'),canvas=item('canvas');
  let path=[],trace=[],color;
  canvas.getContext=()=>new Proxy(ctx,{get:(o,k)=>{
   if(k==='beginPath')return ()=>path=[];
   if(k==='moveTo'||k==='lineTo')return (x,y)=>path.push([x,y]);
   if(k==='stroke')return ()=>{if(color==='#007961')trace=path};
   return o[k]
  },set:(o,k,v)=>{if(k==='strokeStyle')color=v;return true}});
  canvas.getBoundingClientRect=()=>({width:480});
  canvas.setPointerCapture=()=>{};canvas.hasPointerCapture=()=>true;
  const nodes={canvas},scene={...item('section'),dataset:section.dataset};
  scene.querySelector=k=>nodes[k]??=item(k);buttons=[];
  const lab=createLab(scene,step),event=(clientX,clientY)=>({clientX,clientY,pointerId:2});
  for(const [x,key,name] of [[300,'circle','從 A 看'],[130,'square','從 B 看']]){
   canvas.onpointerdown(event(x===300?210:300,40));canvas.onpointermove(event(x,140));
   const dragged=trace;assert.equal(dragged.length,321);
   buttons.find(b=>b.textContent===name).onclick();frame(performance.now()+2000);
   dragged.forEach(([u,v],i)=>{
    const [a,b]=squareCircleGeometry().pair(i*Math.PI/160)[key];
    close(u,400+248*a);close(v,350-248*b);close(u,trace[i][0]);close(v,trace[i][1])
   })
  }
  lab.dispose()
 }
 // 44A–C: carry a chosen angle and k across the animation and back.
 {
  for(const key of ['velocitySum','velocityTurn','velocityTangent']){
   const {lab}=fixture(key),angle=buttons.find(b=>b.type==='range');
   if(key==='velocitySum'){
    buttons.find(b=>b.textContent==='k = 4').onclick();angle.value=105;angle.oninput()
   }
   close(+angle.value,105);assert.equal(proofState.k,4);
   for(let i=1;i<=(key==='velocitySum'?3:4);i++){
    lab.step(i);const start=performance.now();
    frame(start+600);frame(start+7500)
   }
   for(const k of [2,3,4,5])for(const phase of [35,80,105,145]){
    const t=phase*Math.PI/180/(k-1),R=1+1/k;
    const dx=R*(Math.cos(k*t)-Math.cos(t)),dy=R*(Math.sin(k*t)-Math.sin(t));
    const vx=-Math.sin(t)-Math.sin(k*t),vy=Math.cos(t)+Math.cos(k*t);
    close(dx*vy-dy*vx,0)
   }
   lab.step(0);lab.dispose()
  }
 }
 // 26A/C: project every point on both heart-circle branches from one spatial camera.
 {
  const {A,B,pair}=heartCircleGeometry();
  const cameras=[A,B].map(eye=>squareCircleCamera([0,Math.PI/2,0,eye[2],248,eye[0]]));
  for(let j=0;j<=1440;j++)for(const sign of [1,-1]){
   const {circle,heart,point}=pair(j*Math.PI/720,sign);
   cameras.forEach((camera,i)=>{
    camera.projectPoint(point).forEach((v,k)=>close(v/248,(i?heart:circle)[k]));
    close(camera.position[0],i?B[0]:A[0])
   });
   close(Math.hypot(circle[0],circle[1]),1)
  }
  for(const key of ['cones']){
   const {lab}=fixture(key);
   for(const name of ['從 A 看','從 B 看','自由視角','第三視角']){
    buttons.find(b=>b.textContent===name).onclick();frame(performance.now()+2000)
   }
   assert(buttons.some(b=>/錐面/.test(b.textContent)));
   lab.pause();lab.dispose()
  }
 }
 // The 150 rotating Fourier terms exclude the constant translation.
 {
  const {lab}=fixture('trace');
  const data=fourierPortrait();
  assert(data.terms.filter(p=>p[1]!==0).length>=150);
  for(const n of [5,20,100,150])buttons.find(b=>b.textContent===n+' 圓').onclick();
  lab.dispose()
 }
 // Changing the family sample count changes the lines (and the marked rim points).
 for(const key of ['partial','rational']){
  const original=slides.find(s=>s.dataset.key===key),canvas=item('canvas');
  let chords=0;
  canvas.getContext=()=>new Proxy(ctx,{get:(o,k)=>o[k],set:(o,k,v)=>{
   if(k==='strokeStyle'&&v==='#37629757')chords++;return true
  }});
  const scene={...item('section'),dataset:original.dataset};
  const nodes={canvas};scene.querySelector=k=>nodes[k]??=item(k);
  buttons=[];const lab=createLab(scene,0);
  const range=buttons.find(b=>b.type==='range'&&b.min===6&&b.max===200);
  assert(range);
  for(const n of [6,36,200,6]){
   chords=0;range.value=n;range.oninput();assert.equal(chords,n)
  }
  lab.dispose()
 }
 for(const [key,names,initial] of [['ellipse','ab',[1,1]],['lissa','kh',[1,2]]]){
  const test=fixture(key),inputs=buttons.filter(b=>b.oninput);
  for(const [i,name] of [...names].entries()){
   const output=test.nodes['[data-coeff="'+name+'"]'],input=inputs[i];
   assert.equal(+output.value,initial[i]);
   for(const v of [input.min,input.max,initial[i]]){
    input.value=v;input.oninput();assert.equal(+output.value,v)
   }
  }
  test.lab.dispose();
 }
 // Playing scenes keep advancing when a control changes. Paused scenes stay paused.
 for(const key of ['ellipse','sum','three','bead']){
  const scene=fixture(key),inputs=buttons.filter(b=>b.oninput);
  if(key==='sum')assert.equal(inputs.length,2,'28B has only k and progress');
  const play=buttons.find(b=>b.className==='play'),progress=inputs.at(-1);
  play.onclick();let t=performance.now();frame(t+=50);
  const change=()=>{inputs[0].value=key==='sum'?3:inputs[0].max;inputs[0].oninput()};
  change();assert.equal(play.textContent,'Ⅱ 暫停',key);
  const before=+progress.value;frame(t+=50);assert(+progress.value>before,key);
  play.onclick();change();assert.equal(play.textContent,'▶ 播放',key);
  scene.lab.dispose()
 }
 // 28A: the question reveal resets and pauses the coin, not the later steps.
 {
  const {lab}=fixture('coin'),progress=buttons.find(b=>b.type==='range'),play=buttons.find(b=>b.className==='play');
  lab.step(2);progress.value=.4;progress.oninput();play.onclick();
  frame(performance.now()+50);assert(+progress.value>.4);
  lab.step(3);close(+progress.value,0);assert.equal(play.textContent,'▶ 播放');
  play.onclick();frame(performance.now()+50);
  const before=+progress.value;assert(before>0);
  lab.step(4);close(+progress.value,before);assert.equal(play.textContent,'Ⅱ 暫停');
  lab.step(2);lab.step(3);close(+progress.value,0);assert.equal(play.textContent,'▶ 播放');
  lab.dispose()
 }
 // 29A offers only positive integers; 30A starts at zero with no reference trace.
 {
  const {lab}=fixture('cusp');
  assert.deepEqual(buttons.filter(b=>/^[−-]?\d+$/.test(b.textContent)).map(b=>b.textContent),['2','3','4']);
  lab.dispose();
  const section=slides.find(s=>s.dataset.key==='sign'),canvas=item('canvas'),labels=[],strokes=[];
  canvas.getContext=()=>new Proxy(ctx,{get:(o,k)=>k==='fillText'?name=>labels.push(name):o[k],set:(o,k,v)=>{
   if(k==='strokeStyle')strokes.push(v);return true
  }});
  const scene={...item('section'),dataset:section.dataset},nodes={canvas};
  scene.querySelector=k=>nodes[k]??=item(k);buttons=[];
  const sign=createLab(scene,0);
  close(+buttons.find(b=>b.type==='range').value,0);
  assert(labels.some(s=>s.includes('k = −2')||s.includes('k = -2')));
  assert(!strokes.includes('#5767774a'));sign.step(1);assert(!strokes.includes('#5767774a'));
  sign.step(2);assert(strokes.includes('#5767774a'));sign.dispose()
 }
 // 34A: adjusting the speed while playing changes the rate without interrupting playback.
 {
  const {lab}=fixture('irr'),[rate,progress]=buttons.filter(b=>b.type==='range'),play=buttons.find(b=>b.className==='play');
  assert.equal(+rate.value,4);assert.equal(+rate.max,24);
  play.onclick();let t=performance.now();frame(t+=50);
  rate.value=1;rate.oninput();let before=+progress.value;frame(t+=50);const slow=+progress.value-before;
  rate.value=12;rate.oninput();before=+progress.value;frame(t+=50);
  assert.equal(play.textContent,'Ⅱ 暫停');assert(slow>0);close(+progress.value-before,12*slow);
  lab.dispose()
 }
 // Both quiz reveals use paths generated from equations.
 for(const [name,asset] of [['Batman Curve','batman-curve.svg'],['Iron Man Curve','iron-man-curve.svg']]){
  const slide=slides.find(s=>s.dataset.name===name);
  assert(slide.innerHTML.includes('assets/'+asset));
  const svg=fs.readFileSync('assets/'+asset,'utf8');
  assert(svg.includes('<path '));assert(!/<image\b/.test(svg));
  if(name==='Iron Man Curve')assert.equal((svg.match(/<(path|circle) /g)||[]).length,109)
 }
 const relative=fixture('relative');
 const [numerator,denominator]=buttons.filter(b=>b.type==='text');
 const phase=buttons.find(b=>b.type==='range');
 const chooseRatio=(m,n,points)=>{
  numerator.value=m;denominator.value=n;denominator.oninput();
  buttons.find(b=>b.textContent==='尖點').onclick();
  close(+phase.value,1/(2*points))
 };
 chooseRatio('10','6',2);
 chooseRatio('−12','8',5);
 chooseRatio('7','-3',10);
 // Invalid drafts keep the last valid parameters until both fields are ready.
 for(const v of ['','0','1.5','-3','3'])chooseRatio(v,'3',10);
 buttons.find(b=>b.textContent==='3/5').onclick();
 assert.equal(numerator.value,'3');assert.equal(denominator.value,'5');
 relative.lab.dispose();
 const events=fixture('inverse'),eventInput=buttons.find(b=>b.oninput);
 for(const [key,n] of [['5/3',2],['−5/3',8],['3/5',2],['−3/5',8]]){
  const click=name=>buttons.find(b=>b.textContent===name).onclick();
  click(key);click('瓣點');close(+eventInput.value,0);
  click('尖點');close(+eventInput.value,1/(2*n));
  for(let j=2;j<=2*n;j++){click('下一個');close(+eventInput.value,j%(2*n)/(2*n))}
 }
 events.lab.dispose();
 console.log('Live parameters, pause state and cusp/petal navigation passed.');
 const comparison=fixture('numberLine');
 const param=buttons.find(b=>b.oninput);
 assert.equal(+param.value,0);
 let now=performance.now();
 for(let i=0;i<85;i++)frame(now+=100);
 assert(+param.value>.9&&+param.value<1);
 for(let i=0;i<80;i++)frame(now+=100);
 assert(+param.value>0&&+param.value<.1);
 comparison.lab.dispose();
 const curves=fixture('curves');
 for(const [i,term] of ['1.8 cos t','t² − 1.7','−2π ≤ t ≤ 2π','0 ≤ t ≤ 6π'].entries()){
  buttons[i].onclick();
  const input=buttons.find(b=>b.oninput);
  assert.equal(+input.value,0);frame(performance.now()+50);assert(+input.value>0);
  assert(curves.nodes['.equations'].innerHTML.includes(term))
 }
 curves.lab.dispose();
 const {lab,nodes}=fixture('sweep');
 const slider=buttons.find(b=>b.oninput);
 for(let i=0;i<4;i++){
  buttons[i].onclick();assert.equal(+slider.value,0);
  assert(nodes['.equations'].innerHTML.includes(['平移','放射','旋轉','掃掠'][i]));
  if(i===2)assert(nodes['.equations'].innerHTML.includes('0.35 cos(πt)'));
  slider.value=(i+1)/5;slider.oninput()
 }
 for(let i=0;i<4;i++){buttons[i].onclick();assert.equal(+slider.value,0);frame(performance.now()+50);assert(+slider.value>0)}
 lab.dispose();
 // Exercise the offline scene across a full revolution and check teardown.
 const pending=new Map();let nextFrame=0;
 global.requestAnimationFrame=fn=>{pending.set(++nextFrame,fn);return nextFrame};
 global.cancelAnimationFrame=id=>pending.delete(id);
 const local=fixture('conicIntro').lab;
 await Promise.resolve();
 const click=name=>buttons.find(b=>b.textContent===name).onclick();
 const start=performance.now();
 for(let i=1;i<=100;i++){
  assert.equal(pending.size,1);const [[id,cb]]=pending;pending.delete(id);cb(start+i*100)
 }
 click('暫停軌跡');assert.equal(pending.size,0);
 click('隱藏內切球');click('橢圓');click('顯示內切球');click('雙曲線');
 click('繼續軌跡');assert.equal(pending.size,1);
 click('重設');assert.equal(pending.size,1);
 local.dispose();assert.equal(pending.size,0);
 console.log('04A geometry, animation, toggles and teardown passed.');
 for(const [key,file,stage] of [['conicIntro','圓錐截痕模型'],['wizard',"Wizard's hat",6],['saber','Beam Sabre Curve',1],['jet','jet effect',0]]){
  let state={};
  global.deploy=async()=>class{
   constructor(opts){this.opts=opts}
   inject(){
    state.base64=this.opts.ggbBase64;
    this.opts.appletOnLoad({setPerspective:v=>state.view=v,setValue:(k,v)=>state[k]=v,
     setAnimating:(k,v)=>state[k]=v,startAnimation:()=>state.running=true});
   }
  };
  const {lab,model,nodes}=fixture(key);
  assert(!state.base64);
  if(key!=='wizard')await nodes['.open'].onclick();
  else await new Promise(r=>setImmediate(r));
  await Promise.resolve();
  assert.equal(model,file);assert.equal(state.view,'T');
  assert.deepEqual(Buffer.from(state.base64,'base64'),fs.readFileSync('models/'+file+'.ggb'));
  if(stage===undefined){
   assert(state.G&&state.running&&state.d===7&&state.c_1&&state.i);
   click('暫停軌跡');click('隱藏內切球');assert(!state.G&&!state.c_1&&!state.i)
  }
  else{
   assert.equal(state.step,stage);const level=buttons.find(b=>b.oninput);
   for(let i=+level.min;i<=+level.max;i++){level.value=i;level.oninput();assert.equal(state.step,i)}
  }
  lab.dispose()
 }
 const seen={},numbers={};
 global.deploy=async()=>class{
  constructor(opts){this.opts=opts}
  inject(){
   this.opts.appletOnLoad({setPerspective(){},setCoordSystem(){},evalCommand(){},
    setVisible:(name,value)=>seen[name]=value,setValue:(name,value)=>numbers[name]=value})
  }
 };
 const wheel=fixture('trochoid');
 assert.equal(wheel.model,'rotor');
 await wheel.nodes['.open'].onclick();
 const [speed,pen,phase49]=buttons.filter(b=>b.type==='range');
 const slideTo=(input,x)=>{input.value=x;input.oninput()};
 close(numbers.k,-2);close(numbers.a,-.5);close(numbers.t,2*Math.PI);
 slideTo(pen,.75);close(numbers.k,-2);close(numbers.a,-.75);
 slideTo(speed,3.5);close(numbers.k,-3.5);close(numbers.a,-.75);close(numbers.t,4*Math.PI);
 click('回到輪緣');close(numbers.a,1/numbers.k);
 click('反向旋轉');close(numbers.k,3.5);close(numbers.a,1/numbers.k);
 slideTo(phase49,.2);slideTo(speed,3);close(numbers.t,.8*Math.PI);close(numbers.a,2/7);
 click('重設');close(numbers.k,-2);close(numbers.a,-.5);close(numbers.t,2*Math.PI);
 wheel.lab.dispose();
 const twist=fixture('twist');
 assert.equal(twist.model,'Twist DNA-4pi');
 const progress=buttons.filter(b=>b.oninput)[1];
 await twist.nodes['.open'].onclick();
 for(let i=0;i<3;i++){
  twist.lab.step(i);
  assert.equal(numbers.st,i+1);assert.equal(numbers.n,5.5);
  assert(seen[['a','b','l3'][i]]);
  assert.equal(seen.a,i<2);assert.equal(seen.C,i<2);
  assert.equal(seen.h,i===2);assert.equal(seen.j,i===2);
  for(const [value,angle] of [[0,0],[.5,2*Math.PI],[1,4*Math.PI]]){
   progress.value=value;progress.oninput();assert.equal(numbers.kt,angle)
  }
 }
 twist.lab.dispose();
 const lissa=fixture('lissa');
 await lissa.nodes['.open'].onclick();
 const toggle=buttons.find(b=>b.type==='checkbox');
 assert(seen.refPoint&&seen.refCircle);
 toggle.checked=false;toggle.onchange();assert(!seen.refPoint&&!seen.refCircle);
 lissa.lab.dispose();
 console.log('GGB bindings, curve formulas, reference circle and Twisted DNA steps (0–4π) passed (mock API).')
 let ladderLoads=0,ladderApi;
 global.deploy=async()=>class{
  constructor(opts){this.opts=opts}
  inject(){
   ladderLoads++;
   assert.equal(this.opts.id,'geoladder');
   assert.equal(this.opts.width,1450);assert.equal(this.opts.height,650);
   assert.deepEqual(Buffer.from(this.opts.ggbBase64,'base64'),fs.readFileSync('models/梯子.ggb'));
   ladderApi={setPerspective(view){assert.equal(view,'T')},stopAnimation(){}};
   this.opts.appletOnLoad(ladderApi)
  }
 };
 const ladder=fixture('ladder'),ladderButton=ladder.nodes['.open'];
 await new Promise(r=>setImmediate(r));
 assert.equal(ladderLoads,1);
 assert.equal(ladderButton.textContent,'重新載入 GeoGebra');
 assert.equal(ladderButton.disabled,false);
 assert.equal(preparedModels.get(ladderSlide).api,ladderApi);
 await ladderButton.onclick();assert.equal(ladderLoads,2);
 ladder.lab.dispose();assert(!preparedModels.has(ladderSlide));
 global.deploy=async()=>{throw Error('offline')};
 const offlineLadder=fixture('ladder');
 await new Promise(r=>setImmediate(r));
 assert.equal(offlineLadder.nodes['.open'].textContent,'離線 · 重試 GGB');
 assert.equal(offlineLadder.nodes['.open'].disabled,false);
 assert(offlineLadder.nodes['.equations'].textContent.includes('無法載入'));
 offlineLadder.lab.dispose();
 console.log('23F native ladder auto-load, reset and offline cleanup passed (mock API).');
 const deckCode=fs.readFileSync('deck.js','utf8');
 {
  const nodes={},apps={blank:{},circle:{}},views=[];
  const $=key=>nodes[key]??=item(key);
  const deploy=async()=>class{
   constructor(opts){this.opts=opts}
   inject(){
    views.push([this.opts.perspective,this.opts.showAlgebraInput]);
    this.opts.appletOnLoad({reset(){views.push('reset')},setPerspective:p=>views.push(p),showAlgebraInput:b=>views.push(b)})
   }
  };
  const run=vm.runInNewContext(deckCode.slice(deckCode.indexOf('function setAppletViews'),deckCode.indexOf('// Keep GeoGebra'))+
   deckCode.slice(deckCode.indexOf('function switchMode'),deckCode.indexOf('$("openBlank").onclick'))+';initApplet',
   {apps,$,deploy,setTimeout,clearTimeout,G1_BASE64:'mock'});
  await run('blank');$('clear').onclick();await run('circle');
  assert.deepEqual(views,[['AG',true],'AG',true,'reset','AG',true,['G',false],'G',false]);
  console.log('04B algebra and input on load/reset, 06A graphics only (mock API), 22A Q drag passed.')
 }
 let loads=0,finish=[],layer;
 assert.deepEqual(Buffer.from(bundles['Hollow-Purple-v3'],'base64'),fs.readFileSync('models/Hollow-Purple-v3.ggb'));
 const targets=['conicIntro','purple'].map(key=>{
  const nodes={};
  return {...item('section'),dataset:{key,model:key==='purple'?'Hollow-Purple-v3':'圓錐截痕模型'},
   querySelector:k=>nodes[k]??=item(k)}
 });
 const warmButton={};
 vm.runInNewContext(deckCode.slice(deckCode.indexOf('const warmButton='),deckCode.indexOf('function show(')),{
  slides:targets,ids:['04a','18b'],prepareModel,$:()=>warmButton,
  deck:{querySelectorAll:()=>[]},window:{requestIdleCallback:fn=>fn()}
 });
 global.deploy=async()=>class{
  constructor(opts){this.opts=opts;loads++}
  inject(){finish.push(()=>this.opts.appletOnLoad({setPerspective(){},setValue(k,v){if(k==='s')layer=v},setAnimating(){},startAnimation(){},stopAnimation(){}}))}
 };
 const tick=()=>new Promise(r=>setImmediate(r));
 assert.equal(loads,0);
 const ready=warmButton.onclick();await tick();assert.equal(loads,2);
 const early=createLab(targets[1],0);early.dispose();finish[1]();await tick();
 assert.equal(loads,2);finish[0]();await ready;
 assert.equal(warmButton.textContent,'04A、18B 已就緒');
 for(let i=0;i<10;i++){
  for(const target of targets){
   buttons=[];
   const lab=createLab(target,0),button=target.querySelector('.open');
   if(target===targets[0]){
    assert.notEqual(button.textContent,'返回本機互動');
    await button.onclick();
   }
   await tick();assert.equal(button.textContent,'返回本機互動');
   if(target===targets[1]){
    assert.equal(layer,1);
    const control=buttons.find(b=>b.oninput);
    for(let n=1;n<=6;n++){control.value=n;control.oninput();assert.equal(layer,n)}
    click('上一層');assert.equal(layer,5);click('重來');assert.equal(layer,1);
    click('下一層');assert.equal(layer,2);click('完成');assert.equal(layer,6)
   }
   await button.onclick();await button.onclick();
   lab.dispose();assert(preparedModels.get(target).api);
  }
 }
 assert.equal(loads,2);
 targets.forEach(releaseModel);
 global.deploy=async()=>{throw Error('offline')};
 assert.equal(await prepareModel(targets[0]),null);
 assert(!preparedModels.has(targets[0]));
 console.log('Two applets reused across 10 round trips, in-flight navigation and failure cleanup passed (mock API).')
}
testModels().catch(e=>{console.error(e);process.exitCode=1})

