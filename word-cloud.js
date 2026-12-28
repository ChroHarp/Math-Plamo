"use strict";
// Text stays in HTML, so exact Chinese terminology remains editable and sharp.
(() => {
  const cloud = document.getElementById("wordCloud");
  if (!cloud) return;
  const W = 1446, H = 697;
  const palette = ["#141e29", "#115cc4", "#d85312", "#526779", "#9b631e"];
  const themes = [
    [1, ["數論","解析幾何","參數曲面","三角函數","線性代數","微積分","包絡線","String Art","內外擺線","傅立葉級數","立體幾何","代數","旋輪線","錯視立體","數學藝術","雙曲拋物面","分點公式","向量","正多面體","數學建模","數學探究","數學科展","數學手作","曲線設計","函數","數學普拉模","空間想像","數學教育"]],
    [0, ["MG","RG","HG","PG","鋼彈","模型改造","噴槍","無縫處理","補土","空壓機","筆塗","墨線","刻線","舊化","改色","組裝","特效零件","模型攝影","塑膠模型","水貼","手作模型","光束軍刀","模型上色","模型展示"]],
    [2, ["平興數資","中學教師","數理資優班","教師研習","專題研究","課程設計","探究實作","資優課程","研究方法","中央輔導團","問題發現","學習動機","數學資優","跨域探究","科學人才培育","科學展覽","創意教學","科技課程","SEL","IB DP","學生研究","校際交流","數位教材","AI 備課"]],
    [3, ["半音階口琴","十孔口琴","爵士樂","現代音樂","Liberal Ensemble","樂團","重奏","獨奏","指揮","製譜","合奏","樂譜","低音口琴","室內樂","音樂會","和聲","攝影構圖","鏡頭","光影","紀實攝影"]],
    [1, ["Fusion 360","ESP32","智慧小車","雷射切割","Inkscape","RDWorks","Boxes.py","PLA","PETG","切片","3D 建模","IoT","智慧裝置","AIGC","Manim","生成式 AI","互動簡報","HTML","Three.js","參數化設計","曲面建模","立體列印","數位製造","程式設計","AI 素養","虛擬教室","教學科技"]],
  ];
const img=new Image();
  const finish=()=>cloud.classList.add('complete');
  let ready=false;
  function render(){
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(img,0,0,W,H);
    const bitmap=ctx.getImageData(0,0,W,H);
    // The same stencil supplies both the packing boundary and a faint final ink wash.
    const stride=W+1,area=new Uint32Array(stride*(H+1));
    for(let y=0;y<H;y++){
      let left=0;
      for(let x=0;x<W;x++){
        const i=(y*W+x)*4, gray=bitmap.data[i],j=(y+1)*stride+x+1;
        left+=gray<128?1:0;area[j]=area[j-stride]+left;
        bitmap.data.set([19,56,101,255-gray],i)
      }
    }
    ctx.putImageData(bitmap,0,0);
    const family=getComputedStyle(cloud).fontFamily;
    const grid=new Uint8Array(W*H);
    const words=themes.flatMap(([color,terms])=>terms.map(text=>[text,color]));
    const frag=document.createDocumentFragment();
    frag.append(canvas);
    const rnd=Math.random;
    function place(word,color,size,x,y,vertical=false,hero=false){
      ctx.font='900 '+size+'px '+family;
      const length=Math.ceil(ctx.measureText(word).width)+2,thick=Math.ceil(size*1.04)+1;
      const w=vertical?thick:length,h=vertical?length:thick;
      const l=Math.round(x-w/2),t=Math.round(y-h/2),r=l+w,b=t+h;
      if(l<0||t<0||r>W||b>H)return false;
      const pixels=area[b*stride+r]-area[t*stride+r]-area[b*stride+l]+area[t*stride+l];
      if(pixels<w*h*(hero?.87:.968))return false;
      for(let j=t;j<b;j+=2)for(let i=l;i<r;i+=2)if(grid[j*W+i])return false;
      for(let j=t;j<b;j++)grid.fill(1,j*W+l,j*W+r);
      const el=document.createElement('span');
      el.className='cloud-word';el.textContent=word;
      el.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+size+'px;font-weight:900;color:'+palette[color]+';--angle:'+(vertical?-90:0)+'deg;--delay:'+(hero?1.35+rnd()*.45:rnd()*1.72).toFixed(3)+'s';
      frag.append(el);
      return true
    }
    // Anchor the name in the forehead and the two interests on the shoulder plates.
    for(const [word,c,s,x,y,v] of [
      ['陳隆期',2,44,723,146,true],['數學',1,75,165,638],['鋼普拉',0,72,1278,642],
      ['資優教育',2,35,467,648],['3D 列印',1,36,981,652],['口琴',1,42,723,301],
      ['攝影',3,34,333,357,true],['獨立研究',1,32,1110,356,true],
      ['幾何',2,32,361,208],['科展',2,32,1086,208]
    ]){
      for(let size=s;size>=20;size-=2)if(place(word,c,size,x,y,v,true))break
    }
    for(const [size,count] of [[32,1200],[24,2200],[19,4200],[15,7500],[12,9500],[10,12500]]){
      for(let i=0;i<count;i++){
        const x=Math.floor(rnd()*W),y=Math.floor(rnd()*H);
        if(grid[y*W+x]||bitmap.data[(y*W+x)*4+3]<128)continue;
        const [word,color]=words[Math.floor(rnd()*words.length)];
        place(word,color,size,x,y,rnd()<.23)
      }
    }
    // Short symbols fill narrow antenna tips and panel seams.
    const symbols='πθ∑∫xyΔβαΩ∞√λφt';
    for(let y=5;y<H;y+=5)for(let x=5;x<W;x+=5){
      if(!grid[y*W+x]&&bitmap.data[(y*W+x)*4+3]>128)
        place(symbols[Math.floor(rnd()*symbols.length)],rnd()<.6?1:0,10,x,y)
    }
    cloud.replaceChildren(frag);
    ready=true;
  }
  img.onload=()=>{if(document.fonts)document.fonts.ready.then(render);else render()};
  img.src=aerialStencil;
  window.renderWordCloud=()=>{
    cloud.classList.remove('complete');
    if(ready)for(const el of cloud.querySelectorAll('.cloud-word'))el.style.setProperty('--delay',(Math.random()*1.8)+'s')
  };
  window.finishCloud=finish;
})();
