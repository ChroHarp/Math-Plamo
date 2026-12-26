"use strict";
// Text stays in HTML, so exact Chinese terminology remains editable and sharp.
(() => {
  const cloud = document.getElementById("wordCloud");
  if (!cloud) return;
  const W = 1446, H = 697;
  const palette = ["#141e29", "#115cc4", "#d85312", "#526779", "#9b631e"];
  // Large anchors: name and the main areas of interest.
  const primary = [
    ["陳隆期", 166, 2, 718, 346, -7],
    ["數學", 119, 1, 800, 160, 0],
    ["鋼普拉", 91, 0, 510, 498, -5],
    ["資優教育", 88, 2, 1008, 492, 0],
    ["口琴", 91, 1, 429, 212, 0],
    ["3D 列印", 67, 1, 1054, 268, 0],
    ["獨立研究", 64, 0, 724, 610, 0],
    ["科技教育", 53, 1, 248, 381, 0],
    ["幾何", 60, 2, 1123, 380, 0],
    ["攝影", 57, 1, 302, 482, -90],
    ["GeoGebra", 61, 3, 625, 99, 0],
    ["Gundam", 55, 3, 957, 112, 0],
    ["AI 協作", 54, 1, 1180, 535, 0],
    ["古典音樂", 53, 3, 430, 303, 0],
    ["科展", 56, 2, 557, 585, 0],
  ];
  const themes = [
    [1, ["數論","解析幾何","參數曲面","三角函數","線性代數","微積分","包絡線","String Art","內外擺線","傅立葉級數","立體幾何","代數","旋輪線","錯視立體","數學藝術","雙曲拋物面","分點公式","向量","正多面體","數學建模","數學探究","數學科展","數學手作","曲線設計","函數","數學普拉模","空間想像","數學教育"]],
    [0, ["MG","RG","HG","PG","鋼彈","模型改造","噴槍","無縫處理","補土","空壓機","筆塗","墨線","刻線","舊化","改色","組裝","特效零件","模型攝影","塑膠模型","水貼","手作模型","光束軍刀","模型上色","模型展示"]],
    [2, ["平興數資","中學教師","數理資優班","教師研習","專題研究","課程設計","探究實作","資優課程","研究方法","中央輔導團","問題發現","學習動機","數學資優","跨域探究","科學人才培育","科學展覽","創意教學","科技課程","SEL","IB DP","學生研究","校際交流","數位教材","AI 備課"]],
    [3, ["半音階口琴","十孔口琴","爵士樂","現代音樂","Liberal Ensemble","樂團","重奏","獨奏","指揮","製譜","合奏","樂譜","低音口琴","室內樂","音樂會","和聲","攝影構圖","鏡頭","光影","紀實攝影"]],
    [1, ["Fusion 360","ESP32","智慧小車","雷射切割","Inkscape","RDWorks","Boxes.py","PLA","PETG","切片","3D 建模","IoT","智慧裝置","AIGC","Manim","生成式 AI","互動簡報","HTML","Three.js","參數化設計","曲面建模","立體列印","數位製造","程式設計","AI 素養","虛擬教室","教學科技"]],
  ];
  const lobes = [
    [723, 250, 370, 242], [421, 314, 275, 224],
    [1007, 327, 292, 226], [256, 472, 244, 177],
    [1194, 488, 246, 178], [725, 493, 605, 196]
  ];
  function inside(x,y) {
    if (x < 10 || x > W - 10 || y < 7 || y > H - 9) return false;
    return lobes.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1);
  }
  function render() {
    let seed = 852920;
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const ctx=document.createElement("canvas").getContext("2d");
    const family=getComputedStyle(cloud).fontFamily;
    const occupied=[];
    const fragment=document.createDocumentFragment();
    // Check oriented text boxes, so rotated words don't reserve their unused corners.
    function collides(a,b) {
      if(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom)return false;
      const dx=b.x-a.x,dy=b.y-a.y,dot=(x,y,u,v)=>x*u+y*v;
      for(const [nx,ny] of [[a.c,a.s],[-a.s,a.c],[b.c,b.s],[-b.s,b.c]]){
        const ar=a.w*Math.abs(dot(nx,ny,a.c,a.s))+a.h*Math.abs(dot(nx,ny,-a.s,a.c));
        const br=b.w*Math.abs(dot(nx,ny,b.c,b.s))+b.h*Math.abs(dot(nx,ny,-b.s,b.c));
        if(Math.abs(dot(dx,dy,nx,ny))>=ar+br)return false;
      }
      return true;
    }
    function place(text,startSize,color,anchorX,anchorY,rotation=0,minSize=16,weight=800,attempts=850) {
      for(let size=startSize;size>=minSize;size-=3) {
        ctx.font=weight+" "+size+"px "+family;
        const metrics=ctx.measureText(text);
        const rad=rotation*Math.PI/180;
        const c=Math.cos(rad),s=Math.sin(rad);
        const w=(metrics.width+Math.max(5,size*.06))/2,h=(size*(/[\u3400-\u9fff]/.test(text)?1.04:.90)+3)/2;
        const hw=Math.abs(c)*w+Math.abs(s)*h;
        const hh=Math.abs(s)*w+Math.abs(c)*h;
        for (let i=0;i<attempts;i++) {
          let x,y;
          if(i===0){x=anchorX;y=anchorY}
          else if(i<Math.min(420,attempts/2)) {
            const r=Math.sqrt(i)*19, q=i*2.399963;
            x=anchorX+Math.cos(q)*r;y=anchorY+Math.sin(q)*r*.73;
          } else {x=hw+rnd()*(W-2*hw);y=hh+rnd()*(H-2*hh)}
          const left=x-hw,right=x+hw,top=y-hh,bottom=y+hh;
          if(![[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0]].every(([u,v])=>inside(x+u*w*c-v*h*s,y+u*w*s+v*h*c)))continue;
          const box={x,y,c,s,w,h,left,right,top,bottom};
          if(occupied.some(r=>collides(box,r)))continue;
          occupied.push(box);
          const el=document.createElement("span");
          el.className="cloud-word";
          el.textContent=text;
          el.style.cssText="left:"+x.toFixed(1)+"px;top:"+y.toFixed(1)+"px;font-size:"+size+"px;color:"+palette[color]+";font-weight:"+weight+";--angle:"+rotation+"deg";
          fragment.append(el);
          return true;
        }
      }
      return false;
    }
    primary.forEach(([text,size,color,x,y,angle])=>place(text,size,color,x,y,angle,Math.round(size*.7),900));
    const words=themes.flatMap(([color,terms])=>terms.map((text,i)=>({text,color,size: i<7?36+Math.floor(rnd()*12):23+Math.floor(rnd()*13)})));
    words.sort((a,b)=>b.size-a.size);
    const skipped=[];
    for(const {text,color,size} of words) {
      const rotation=rnd()<.14?-90:0;
      const x=200+rnd()*(W-400),y=75+rnd()*(H-135);
      if(!place(text,size,color,x,y,rotation,18,750))skipped.push({text,color});
    }
    // Use extra small terms in the remaining gaps; keep primary terms prominent.
    const short=words.filter(w=>w.text.length<=4);
    const fillers=[...skipped,...words.filter(w=>w.text.length<=5),...short,...short,...short];
    for (const {text,color} of fillers.slice(0,360)) {
      const size=15+Math.floor(rnd()*7);
      place(text,size,color,60+rnd()*(W-120),35+rnd()*(H-70),rnd()<.30?-90:0,12,700,380);
    }
    cloud.replaceChildren(fragment);
  }
  let ready=false;
  function ensure(){
    if(ready)return;
    ready=true;
    render();
  }
  window.renderWordCloud=ensure;
  // Prepare after fonts settle and the initial cover has had a chance to paint.
  const schedule=()=>("requestIdleCallback" in window?requestIdleCallback(ensure,{timeout:2500}):setTimeout(ensure,80));
  if(document.fonts)document.fonts.ready.then(schedule);
  else schedule();
})();
