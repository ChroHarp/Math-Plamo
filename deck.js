"use strict";
const $=id=>document.getElementById(id), deck=$("deck"), slides=[...deck.querySelectorAll("section")];
const nav=deck.querySelector("nav"), menu=$("menu");
const steps=s=>s.querySelectorAll("[data-step]").length;
const code=s=>String(s.dataset.page).padStart(2,"0");
const ids=slides.map((s,i)=>code(s)+String.fromCharCode(97+slides.slice(0,i).filter(v=>code(v)===code(s)).length));
// Keep original fragment IDs and speaker references when changing playback order.
function placeAfter(anchor,...moving){
  let previous=anchor;
  for(const id of moving){
    const from=ids.indexOf(id);
    if(from<0||!ids.includes(previous))throw Error('Unknown slide '+id+' or '+previous);
    const [slide]=slides.splice(from,1);
    ids.splice(from,1);
    const at=ids.indexOf(previous)+1;
    slides[at-1].after(slide);
    slides.splice(at,0,slide);
    ids.splice(at,0,id);
    previous=id;
  }
}
placeAfter('02a','03b');
placeAfter('03c','18h');
placeAfter('07a','06c');
placeAfter('21b','12a','13a','14a','11b');
placeAfter('18b','18a','18i');
placeAfter('18g','18j');
placeAfter('16a','15a');
placeAfter('23a','26b');
placeAfter('26c','25a');
let index=0,step=0,timer;
// 05A preserves the original wrapping and inline emphasis while revealing text.
const typed={slide:deck.querySelector("[data-typewriter]"),chars:[],count:0,frame:0};
if(typed.slide){
  for(const p of typed.slide.querySelectorAll("p")){
    const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      const fragment=document.createDocumentFragment();
      for(const letter of Array.from(node.data)){
        const s=document.createElement("span");s.className="type-char";s.textContent=letter;
        fragment.append(s);typed.chars.push(s);
      }
      node.replaceWith(fragment);
    }
  }
}
function revealTyped(n){
  n=Math.min(typed.chars.length,Math.max(0,n));
  typed.chars[typed.count]?.classList.remove("caret");
  for(let i=0;i<typed.chars.length;i++)typed.chars[i].classList.toggle("pending",i>=n);
  typed.count=n;
  typed.chars[n]?.classList.add("caret");
}
function finishTyping(){
  cancelAnimationFrame(typed.frame);typed.frame=0;
  if(typed.slide)revealTyped(typed.chars.length);
}
function startTyping(){
  finishTyping();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  revealTyped(0);
  const start=performance.now();
  function frame(now){
    revealTyped(Math.floor(Math.max(0,now-start-180)/23));
    if(typed.count<typed.chars.length)typed.frame=requestAnimationFrame(frame);
    else typed.frame=0;
  }
  typed.frame=requestAnimationFrame(frame);
}
function syncPortal(s){
  const gif=deck.querySelector("[data-gif]");
  if(!gif)return;
  if(s.contains(gif)&&!gif.hasAttribute("src"))gif.src=gif.dataset.gif;
  else if(!s.contains(gif))gif.removeAttribute("src");
}
function resize(){deck.style.setProperty("--scale",Math.min(innerWidth/1600,innerHeight/900))}
resize();window.addEventListener("resize",resize);
slides.forEach((s,i)=>{
  const link=document.createElement("button");
  link.innerHTML="<b>"+ids[i].toUpperCase()+"</b>"+s.dataset.name;
  link.onclick=()=>show(i);$("links").append(link);
});
const loading=$("loading");
const warmButton=$("warmModels");
warmButton.onclick=async(onReady)=>{
  if(warmButton.disabled)return;
  warmButton.disabled=true;
  warmButton.textContent="正在載入 04A、18G";
  const failed=[];
  await Promise.all(["conicIntro","purple"].map(async key=>{
    const i=slides.findIndex(s=>s.dataset.key===key),label=ids[i].toUpperCase();
    if(!await prepareModel(slides[i]))failed.push(label);
    if(typeof onReady==="function")onReady(label);
  }));
  warmButton.disabled=!failed.length;
  warmButton.textContent=failed.length?"重新載入 "+failed.join("、"):"04A、18G 已就緒";
};
async function boot(){
  deck.inert=true;
  const preload=await new Promise(resolve=>{
    $("preloadModels").onclick=()=>resolve(true);
    $("startNow").onclick=()=>resolve(false);
    $("preloadModels").focus();
  });
  $("modelChoice").hidden=true;
  $("loadProgress").hidden=false;
  const bar=loading.querySelector("progress"),status=loading.querySelector('[role="status"]');
  const skip=$("skipModels"),pending=new Set(preload?["04A","18G"]:[]);
  bar.max=1+pending.size;
  const done=label=>{
    pending.delete(label);
    bar.value++;
    status.textContent=pending.size?"正在載入 GeoGebra "+[...pending].join("、"):"正在準備封面…";
  };
  const images=[...deck.querySelectorAll(".cover img,.chapter img,.hobbies img,.model-photo img")];
  const paper=new Image();paper.src="assets/math-robot.webp";
  const art=Promise.allSettled([...images,paper].map(img=>img.decode())).then(()=>done("images"));
  const timer=preload?setTimeout(()=>{skip.hidden=false},4500):null;
  skip.onclick=()=>{
    for(const s of slides)if(keepModel(s)&&!preparedModels.get(s)?.api)releaseModel(s);
  };
  await Promise.all([art,document.fonts.ready,preload?warmButton.onclick(done):null]);
  clearTimeout(timer);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  loading.remove();deck.inert=false;
  readHash();
}
function show(i,n=0){
  if(i<0||i>=slides.length)return;
  const entering=index!==i||!slides[i].classList.contains("active");
  if(index!==i){pause();finishTyping()}
  menu.hidden=true;
  $("cue").hidden=true;
  index=i;step=Math.min(steps(slides[i]),Math.max(0,n));
  slides.forEach((s,j)=>{
    s.classList.toggle("active",j===i);
    $("links").children[j].classList.toggle("selected",j===i);
    s.querySelectorAll("[data-step]").forEach(el=>el.classList.toggle("seen",j===i&&+el.dataset.step<=step));
  });
  $("folio").textContent=ids[i].toUpperCase()+(steps(slides[i])?" · "+(step+1)+"/"+(steps(slides[i])+1):"");
  history.replaceState(null,"","#"+ids[i]+(step?"-"+step:""));

  if(entering&&slides[i].matches(".bio"))window.renderWordCloud?.();
  if(entering&&slides[i]===typed.slide)startTyping();
  syncPortal(slides[i]);
  lecture.enter(slides[i],step,entering);
  if(entering&&slides[i].matches(".lab")){
    apps.circle.showWhenReady=false;
    switchMode("circle",false);
  }
  if(slides[i].matches(".blank")) initApplet("blank");
}
function readHash(){
  let [id,k]=location.hash.slice(1).toLowerCase().split("-");
  if(id==="19b"||id==="19c")id="20a";
  show(Math.max(0,ids.indexOf(id)),Number(k)||0);
}
function advance(){
  if(slides[index]===typed.slide&&typed.frame){finishTyping();return}
  if(step<steps(slides[index]))show(index,step+1);
  else if(index<slides.length-1)show(index+1);
  else toggleMenu();
}
function back(){if(step)show(index,step-1);else if(index)show(index-1,steps(slides[index-1]))}
function toggleMenu(){
  $("cue").hidden=true;
  pause();lecture.pause();menu.hidden=!menu.hidden;
  if(!menu.hidden)$("links").children[index].scrollIntoView({block:"center"});
}
function toggleCue(){
  const panel=$("cue"),note=slideCues[ids[index]]||cues[slides[index].dataset.page];
  panel.querySelector("b").textContent=ids[index].toUpperCase()+"　"+note.t+" 分";
  panel.querySelector("p").textContent=note.n;
  panel.hidden=!panel.hidden;
}
$("cueBtn").onclick=$("dismiss").onclick=toggleCue;
async function full(){
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
}
$("prev").onclick=back;$("next").onclick=advance;$("menuBtn").onclick=$("folio").onclick=$("close").onclick=toggleMenu;
$("full").onclick=full;
deck.addEventListener("click",event=>{
  if(!menu.hidden||event.target.closest("[data-ui]"))return;
  if(event.clientX<deck.getBoundingClientRect().left+deck.getBoundingClientRect().width*.08)back();
  else advance();
});
document.addEventListener("pointermove",event=>{
  const box=deck.getBoundingClientRect();
  if(event.clientY<box.bottom-box.height*.09)return;
  nav.classList.add("show");clearTimeout(timer);timer=setTimeout(()=>nav.classList.remove("show"),1800);
});
document.addEventListener("keydown",event=>{
  if(deck.inert)return;
  if(event.ctrlKey||event.altKey||event.metaKey||event.target.closest(".native,input,textarea,select,[contenteditable]"))return;
  const key=event.key.toLowerCase();
  if(event.target.closest("button,a")&&[" ","enter"].includes(key))return;
  if(key==="m"||(!menu.hidden&&key==="escape"))toggleMenu();
  else if(menu.hidden&&(key==="n"||(!$("cue").hidden&&key==="escape")))toggleCue();
  else if(!menu.hidden)return;
  else if(["arrowright","arrowdown","pagedown"," ","enter"].includes(key))advance();
  else if(["arrowleft","arrowup","pageup","backspace"].includes(key))back();
  else if(key==="home")show(0);
  else if(key==="end")show(slides.length-1);
  else if(key==="f")full();
  else if(/^[1-6]$/.test(key))show(slides.findIndex(s=>s.dataset.page===key));
  else return;
  event.preventDefault();
});
window.addEventListener("hashchange",()=>{if(!deck.inert)readHash()});
document.addEventListener("visibilitychange",()=>{if(document.hidden){pause();lecture.pause()}});
const apps={blank:{},circle:{}};
let angle=45,run=0;
function pause(){cancelAnimationFrame(run);run=0;$("play").textContent="▶ 播放"}
function format(v){
  const n=Math.abs(v)<.0005?0:v;
  return (n===0||Math.abs(n)===1?"= ":"≈ ")+String(+n.toFixed(3)).replace("-","−");
}
function at(deg,sync=true){
  angle=Math.min(360,Math.max(0,deg));
  const t=angle*Math.PI/180,x=Math.cos(t),y=Math.sin(t),u=356+x*282,v=356-y*282;
  $("time").value=angle;
  const label={0:"0",30:"π/6",45:"π/4",60:"π/3",90:"π/2",120:"2π/3",135:"3π/4",150:"5π/6",180:"π",210:"7π/6",225:"5π/4",240:"4π/3",270:"3π/2",300:"5π/3",315:"7π/4",330:"11π/6",360:"2π"};
  $("angle").textContent=label[angle]||(+t.toFixed(3))+" rad";
  $("cos").textContent=format(x);$("sin").textContent=format(y);
  const path=(id,d)=>$(id).setAttribute("d",d);
  path("radius","M356 356L"+u+" "+v);path("ax","M356 356H"+u);path("ay","M356 356V"+v);
  path("dx","M"+u+" 356V"+v);path("dy","M356 "+v+"H"+u);
  path("arc",angle===360?"M414 356a58 58 0 1 0 -116 0a58 58 0 1 0 116 0":"M356 356H414A58 58 0 "+(angle>180?1:0)+" 0 "+(356+58*x)+" "+(356-58*y)+"Z");
  const mid=Math.max(.26,t/2);
  $("angleT").setAttribute("x",356+84*Math.cos(mid));
  $("angleT").setAttribute("y",356-84*Math.sin(mid));
  $("point").setAttribute("cx",u);$("point").setAttribute("cy",v);
  $("label").setAttribute("x",u+(x<0?-36:15));$("label").setAttribute("y",v+(y<0?36:-14));
  if(sync&&apps.circle.api)apps.circle.api.setValue("t",t);
}
$("time").oninput=e=>at(+e.target.value);
document.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{pause();at(+b.dataset.t)});
$("quarter").onclick=()=>{pause();at(angle>=360?0:(Math.floor(angle/90)+1)*90)};
$("reset").onclick=()=>{pause();at(0);alignCircle()};
$("play").onclick=()=>{
  if(run)return pause();
  if(angle===360)at(0);
  let previous=performance.now();
  function frame(now){
    at(angle+Math.min(100,Math.max(0,now-previous))*.036);previous=now;
    if(angle>=360)pause();else run=requestAnimationFrame(frame);
  }
  run=requestAnimationFrame(frame);$("play").textContent="Ⅱ 暫停";
};
function pointer(svg,e){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return [p.x,p.y];
}
function drag(e){
  const [x,y]=pointer($("plot"),e);
  at(Math.round(((Math.atan2(356-y,x-356)*180/Math.PI+360)%360)*10)/10);
}
$("plot").onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);drag(e)};
$("plot").onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))drag(e)};
const sketch=$("sketch");
function clearSketch(){
  sketch.innerHTML='<defs><pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse" x="740" y="358"><path d="M0 60V0H60" fill="none" stroke="#d8dde1" stroke-width="2"/></pattern></defs><rect width="1480" height="716" fill="url(#grid)"/><path d="M0 358H1480M740 0V716" stroke="#727b84" stroke-width="2"/>';
}
let pen;
sketch.onpointerdown=e=>{
  sketch.setPointerCapture(e.pointerId);const [x,y]=pointer(sketch,e);
  pen=document.createElementNS(sketch.namespaceURI,"path");
  pen.setAttribute("d","M"+x+" "+y+"l0 0");pen.setAttribute("style","stroke:#115cc4;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;fill:none");sketch.append(pen);
};
sketch.onpointermove=e=>{
  if(!sketch.hasPointerCapture(e.pointerId))return;
  const [x,y]=pointer(sketch,e);pen.setAttribute("d",pen.getAttribute("d")+"L"+x+" "+y);
};
function setAppletViews(api,circle){
  api.setPerspective(circle?"G":"AG");
  api.showAlgebraInput(!circle);
}
$("clear").onclick=()=>{
  if(!apps.blank.native)return clearSketch();
  apps.blank.api.reset();
  setAppletViews(apps.blank.api,false);
};
// Keep GeoGebra's document-level menus, styles and keyboard handlers inside the plot.
function deploy(host,circle){
  return new Promise((resolve,reject)=>{
    const frame=document.createElement("iframe");
    frame.title=circle?"GeoGebra 單位圓":"GeoGebra 繪圖區";
    frame.srcdoc='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden}</style><body><div id="drawing"></div></body></html>';
    frame.addEventListener("load",()=>{
      const doc=frame.contentDocument,script=doc.createElement("script");
      script.src="https://www.geogebra.org/apps/deployggb.js";
      script.onload=()=>resolve(frame.contentWindow.GGBApplet);
      script.onerror=()=>reject(Error("GeoGebra offline"));
      doc.head.append(script);
    },{once:true});
    host.replaceChildren(frame);
  });
}
function alignCircle(){
  const api=apps.circle.api;
  if(!api)return;
  api.setCoordSystem(-1.26,1.26,-1.26,1.26);
  api.setVisible("t",false);
}
function switchMode(name,native){
  const a=apps[name],circle=name==="circle";
  a.native=native;
  $(name+"Ggb").classList.toggle("ready",native);
  $(name+"Status").textContent=native?(circle?"GeoGebra":""):(circle?"本機互動":"本機畫板・點按或拖曳繪圖");
  $(circle?"openCircle":"openBlank").textContent=native?(circle?"切換本機圖":"切換畫板"):(a.api?"切換 GeoGebra":"載入 GeoGebra");
  if(native&&circle){alignCircle();at(angle)}
}
async function initApplet(name,retry=false){
  const a=apps[name],circle=name==="circle",host=$(name+"Ggb"),status=$(name+"Status");
  if(a.api){if(retry)switchMode(name,!a.native);return}
  if(circle&&retry)a.showWhenReady=true;
  if(a.loading||(!retry&&a.tried))return;
  a.tried=a.loading=true;
  const token=a.token=(a.token||0)+1;
  status.textContent=circle?"本機互動 · GGB 載入中":"本機畫板 · GGB 載入中";
  const fail=()=>{
    if(a.token!==token||a.api)return;
    a.token++;a.loading=false;host.replaceChildren();switchMode(name,false);
    if(retry)status.textContent=circle?"連線失敗，使用本機互動":"連線失敗，使用本機畫板";
  };
  const deadline=setTimeout(fail,16000);
  try{
    const GGBApplet=await deploy(host,circle);
    if(a.token!==token)return;
    const opts={
      id:name+"Applet",appName:"classic",language:"zh",country:"TW",width:circle?712:1480,height:circle?712:716,
      perspective:circle?"G":"AG",showToolBar:!circle,showAlgebraInput:!circle,showMenuBar:false,showResetIcon:false,
      showToolBarHelp:false,enableRightClick:!circle,enableShiftDragZoom:!circle,
      useBrowserForJS:false,showZoomButtons:!circle,allowStyleBar:!circle,preventFocus:true,
      ...(circle?{ggbBase64:G1_BASE64}:{}),
      appletOnLoad(api){
        if(a.token!==token)return;
        setAppletViews(api,circle);
        clearTimeout(deadline);a.loading=false;a.api=api;
        switchMode(name,!circle||a.showWhenReady);
      }
    };
    a.applet=new GGBApplet(opts,true);
    a.applet.inject("drawing");
  }catch{clearTimeout(deadline);fail()}
}
$("openBlank").onclick=()=>initApplet("blank",true);
$("openCircle").onclick=()=>initApplet("circle",true);
clearSketch();at(45);
if(!location.hash||/^#01a(?:-|$)/i.test(location.hash))boot();
else{loading.remove();readHash()}
