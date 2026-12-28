"use strict";
const lecture=(()=>{
const before=document.querySelector('nav');
const book='gcyjjchr';
function qr(id=book,label='包絡線繪本'){
 const path=[book,'hy69dxfn'].includes(id)?'m':'classic';
 return `<a class="qr" data-ui target="_blank" rel="noopener" href="https://www.geogebra.org/${path}/${id}"><img alt="${label} QR" src="assets/qr-${id}.svg">${label}<br>${id}</a>`;
}
document.querySelector('.cover').insertAdjacentHTML('beforeend',qr());
function page(p,title,cls,html){
 const s=document.createElement('section');
 s.dataset.page=p;s.dataset.name=title;s.className='kit '+cls;s.innerHTML=html;
 before.before(s);return s
}
const reveal=(text,i=1)=>`<div data-step="${i}">${text}</div>`;
function picture(p,title,files,caption='',after='',footer=''){
 const list=files.split(' ');
 const images=list.map(f=>`<img loading="lazy" src="assets/${f}" alt="${title}">`).join('');
 return page(p,title,'photo'+(!caption&&!after?' fullpic':''),`<div class="photos" style="--count:${list.length}">${images}</div><div class="caption">${caption}${after?reveal(after):''}</div>${footer}`)
}
function movie(p,title,file,poster){
 const packed=['star','window'].includes(file);
 page(p,title,'movie',`<video data-ui muted controls playsinline preload="none" poster="assets/${poster}" ${packed?'data-packed="'+file+'"':'src="assets/'+file+'.mp4"'}></video>${packed?'<p class="video-status" hidden data-ui></p>':''}`)
}
function lab(p,key,title,lines,model='',link='',label='教材'){
 if(['ellipse','lissa'].includes(key))model='wave';
 if(['factor','ruled'].includes(key))model='ruled';
 if(['sum','cusp','sign','period','relative','inverse'].includes(key))model='rotor';
 if(['match','bead','velocity','balance','proof','negative','clip','counter','research'].includes(key))model='bead';
 if(model==='rotor'||key==='irr'){link='hcwhgap4';label='圓擺線'}
 if(model==='bead'||key==='next'){link='msmudz3s';label='弦族包絡線'}
 let s=page(p,title,'experiment',`<h2>${title}</h2><div class="equations">${lines.split('|').map((x,i)=>i?reveal(x,i):'<div>'+x+'</div>').join('')}</div>
 <div class="bench" data-ui></div><div class="figure"><canvas width="1" height="1" aria-label="${title}"></canvas><div class="gg"></div></div>
 <div class="resources" data-ui>${model?`<button class="open">GeoGebra</button><a href="models/${model}.ggb" download>下載 .ggb</a>`:''}${link?qr(link,label):''}</div>`);
 s.dataset.key=key;s.dataset.model=model;
}
function coefficient(name){
 return `<span class="coefficient"><i>${name}</i><output data-coeff="${name}" aria-label="${name}" aria-live="off"></output></span>`
}
lab(6,'ellipse','把圓拉長',`x = ${coefficient('a')} cos t<br>y = ${coefficient('b')} sin t`,'', 'b7geerfu','畫圓')
lab(6,'lissa','兩個方向，各走各的',`x = cos(${coefficient('k')} t)<br>y = sin(${coefficient('h')} t)|兩個方向各跑了幾次？`,'waves')
lab(7,'race','誰先回到起點？','t 是時間，e(t) 是位置。|<b>e(t)</b>　<em>e(−t)</em>　e(2t)　<span class="shifted">e(t + π)</span>|同一條路，方向和圈數呢？')
lab(8,'speed','同一圈也能忽快忽慢','<b>e(t)</b>　與　<em>e(t² / 2π)</em>|t = π　走了一半的時間。|角度分別是 π 和 π/2。')
lab(8,'numberLine','兩個點怎麼走？','<b>x = t / π</b><br><em>x = sin t</em><br>−π ≤ t ≤ π')
lab(9,'curves','其他常見的參數曲線','','spiral')
lab(10,'helix','乍看是一個圓','x = cos t，y = sin t|z = ct|轉一圈，Δz = 2πc')
lab(11,'dna','第二股螺旋在哪裡？','<b>e(t)</b>|<em>e(t + π)</em>|同一高度，相差半圈。')
lab(11,'twist','Twisted DNA','<strong>沿圓移動座標框架</strong>R = (cos t, sin t, 0)<br>C = 4R，Z = (0, 0, 1)<br><b>P = C + R cos(nt) + Z sin(nt)</b>|<strong>沿新曲線移動座標框架</strong>u = P − C<br>w = P′ / ‖P′‖<br><b>f = u × w</b>|<strong>把兩條帶子連起來</strong><b>P = C + R cos(nt) + Z sin(nt)</b><br><em>Q = C − R cos(nt) − Z sin(nt)</em><br>連接同一個 t 的 P 和 Q。','Twist DNA-4pi')
lab(12,'tangent','筆尖前進的方向','兩點愈來愈靠近⋯⋯|J 把向量逆時針轉 90°。|e′(t) = J e(t)<br>= (−sin t, cos t)')
lab(13,'frame','沿著路走，哪邊是上方？','<b>T</b>　前進的方向|<em>N</em>　轉彎的方向|B = T × N|讓圓環跟著這組座標走。')
lab(14,'tube','一個參數還是兩個？','t　沿著路走|u　沿著圓環走|X = C(t) + r (N cos u + B sin u)','sweep','cdamygqr','各種曲面')
lab(15,'wizard','Wizard’s hat','How to make it ?',"Wizard's hat",'zdxrbpgn','巫師帽')
lab(15,'sweep','構造曲面的方法','')
lab(16,'lerp','兩點之間的滑桿','中點　(A + B) / 2|P = A + s (B − A)|= (1 − s) <b>A</b> + s <em>B</em>')
picture(17,'光束特效','p83.jpeg','光束特效　Beam Effect')
picture(17,'光束軍刀','p85.png','光束軍刀　Beam Sabre')
lab(17,'saber','光束軍刀','', 'Beam Sabre Curve')
page(17,'曲線光束','parabola',`<h2>曲線光束<br><span>Parabola</span></h2>
 <img src="assets/p87.jpeg" alt="曲線光束實拍一"><img src="assets/p88.jpeg" alt="曲線光束實拍二">`)
movie(17,'彎曲光束實拍','beam','p87.jpeg')
lab(18,'jet','噴射特效','', 'jet effect','vvbdmbxn','噴射特效')
picture(18,'噴射特效實物','p92.png')
picture(18,'猜招式','p93.png','','橢球核心　＋　弧面外殼　＋　螺旋尾流')
picture(18,'靈丸','p94.png','靈丸　レイガン','',qr('k8rmq78h','靈丸'))
page(18,'暴風與纏繞','effect-pair',`<div><h2>暴風特效</h2><div class="storm"><img src="assets/p96.png" alt="暴風特效模型"><img src="assets/p97.jpeg" alt="暴風實景"></div></div>
 <div><h2>纏繞</h2><img src="assets/p98.png" alt="纏繞特效"></div>`)
page(18,'虛式「茈」商品對比','purple-compare',`<div class="purple-product"><h2>商品實景</h2><img src="assets/purple-product.jpg" alt="Fantasy Studio 虛式茈商品照"></div>
 <div class="purple-model" data-step="1"><h2>GeoGebra 模型</h2><img src="assets/Hollow-Purple-v3.png" alt="虛式茈數學模型正面"></div>`)
lab(18,'purple','虛式「茈」','正面與側面','Hollow-Purple-v3')
page(18,'我的特效零件','model-photo','<img src="assets/effect.jpg" alt="裝上自製特效零件的模型實景">')
page(18,'自製噴射零件','jet-photo','<h2>自製噴射零件</h2><img src="assets/p9-jet.jpg" alt="四枚帶有白色尾流的自製噴射零件">')
picture(19,'這個也要算？','chip.jpeg','這個也要算？','','<a class="credit" data-ui href="https://commons.wikimedia.org/wiki/File:Pringles_Chip.jpg" target="_blank">Quant · CC BY-SA 3.0</a>')
page(19,'洋芋片的包裝專利','patent',`<h2>把兩片疊起來</h2><p>往兩個方向推推看。${reveal('平片、彎片、馬鞍片<br>哪一疊比較不容易滑動？')}${reveal('那單片掉到地上呢？',2)}</p><a data-ui target="_blank" href="https://patents.google.com/patent/US3498798A/en">US 3,498,798　圖 5–8 ↗</a><img src="assets/patent.png" alt="洋芋片包裝專利圖"></img>`)
lab(19,'saddle','一片洋芋片的數學','朝兩個方向各切一刀。|<b>y = 0　z = x²</b><br><em>x = 0　z = −y²</em>|z = x² − y²','saddle')
lab(20,'factor','把平方差拆開','z = x² − y²|= (x + y)(x − y)|令 <b>u = x + y</b>，<em>v = x − y</em>|x = (u + v)/2<br>y = (u − v)/2　　z = uv','saddle')
lab(21,'ruled','直線能貼住幾個方向？','固定 u = c，讓 v 改變。|<b>(c/2, c/2, 0) + v (½, −½, c)</b>|再交換 u 和 v。|<em>(d/2, −d/2, 0) + u (½, ½, d)</em>','saddle')
picture(22,'杉原厚吉的作品','p26.jpeg','','','<a data-ui class="credit" target="_blank" href="https://www.youtube.com/watch?v=oWfFco7K9v8">杉原厚吉教授 · 影片 ↗</a>')
movie(22,'五角形與星形','star','p27.jpeg')
picture(22,'變身立體','p29.jpeg','這到底是甚麼幻術！？')
picture(23,'不可能的窗戶','p31.jpeg','不可能的窗戶')
lab(23,'ladder','不存在的梯子','','梯子','bp7wxgrv','梯子')
lab(23,'ray','沿視線移動一個點','B 是眼睛，C 是投影。|S(t,p) = (1 − p)B + p C(t)|換個位置，還會重合嗎？','ladder')
lab(24,'cone','一邊是線段，一邊是圓','線段張成平面的一部分。|圓張成錐面。|同時滿足兩個視角的點在哪裡？','','fqyhhk7n','線段與曲線')
lab(25,'cones','兩邊都能變成曲線嗎？','兩隻眼睛，兩個錐面。|等高的眼睛，共用同一投影面。|相同的 p、相同的 y。|只留下交線，換邊看。','','gm7dxw56','曲線與曲線')
picture(26,'作品','p50.jpeg p55.jpeg','作品')
movie(26,'錯視窗','window','p31.jpeg')
lab(26,'view','這就視秘密','先選一個最好看的角度。|這個作品有一個缺點⋯⋯|觀眾不能亂走。','','gm7dxw56','曲線與曲線')
page(27,'中場休息','rest',`<h2>中場休息</h2><div class="clock">05:00</div><div data-ui><button data-jump="21a">馬鞍面 ↗</button>　<button data-jump="25a">變身立體 ↗</button></div>${qr()}<img class="cycle" alt="作品輪播" src="assets/p29.jpeg">`)
lab(28,'coin','一枚硬幣繞著另一枚硬幣','一樣大，沿外側滾一圈。|外面那枚自己轉了幾圈？|圓心走 4πr，自轉兩圈。|硬幣邊上的點，走過哪條路？')
lab(28,'sum','第二支箭頭從哪裡出發？','<b>e(t)</b> + <em>a e(kt)</em>|a 改長度，k 改轉速。|負的 a 相當於多轉半圈。')
lab(29,'cusp','什麼時候會出現尖點？','兩支速度要怎麼互相抵消？|方向相反，長度相等。|∣ak∣ = 1　取 a = 1/k|Cₖ(t) = e(t) + e(kt)/k')
lab(30,'sign','同向與反向','先畫一半，猜猜有幾個尖點。|k > 1　外擺線<br>k < −1　內擺線')
lab(31,'period','好了，畫完了。','k = 5/3|第一支轉一圈，第二支呢？|走完 3 圈，另一支正好走完 5 圈。|k = p/q（既約），T = 2πq')
lab(32,'relative','為何是分子減分母？','C′ₖ(t) = J [e(t) + e(kt)]|反向時　(k − 1)t = (2j + 1)π|相對轉了 p − q 圈。|尖點數　∣p − q∣<br>5/3 → 2　　−5/3 → 8')
lab(33,'inverse','把分數倒過來','k = 5/3　↔　1/k = 3/5|C₁⁄ₖ(kt) = e(kt) + k e(t)|= k Cₖ(t)|交換兩支箭頭，縮放後重合。')
lab(34,'irr','這張等它畫完再下課。','先試 7/5，再換成 √2。|經過同一點，兩支箭頭都歸位了嗎？|若 T = 2πm，kT = 2πn，<br>就會有 k = n/m。')
picture(35,'Batman Curve','p63.png','','Batman Curve')
picture(35,'Iron man curve','p64.png','','Iron man curve')
lab(35,'three','每次都要重想方程式嗎？','三支箭頭，首尾相接。|r e(nt + φ)|長度 r、頻率 n、相位 φ')
lab(36,'portrait','這位是誰？','先看 5 項，再試 20、100 項。|剛才用的方法，以他命名。|傅立葉畫傅立葉')
lab(37,'trace','只留下畫筆的軌跡','c₀ + Σ rₙ e(nt + φₙ)|有限項逼近一條封閉路徑。|再加一些小圓，哪裡變得更像？')
picture(38,'杯中的秘密','s17.jpg')
picture(38,'哪一道光是彎的？','s17.jpg s18.png','有沒有人看到哪一道光是彎的？')
lab(39,'reflect','反射後落在哪裡？','光源 L = e(0)，碰壁點 A = e(t)|半徑 OA 是法線。|等角、等弦、等弧。|下一點 B = e(2t)')
lab(40,'double','新的規律','1 → 2 → 4 → 8 → ⋯⋯|一直乘以 2|16 ≡ 4　(mod 12)|換成 48 或 180 等分。','','hy69dxfn','分點圓')
lab(41,'match','看起來像就算證明了嗎？','從兩倍換成三倍。|把兩支箭頭畫的曲線縮小。|這條弦在哪裡碰到曲線？')
lab(42,'bead','先讓中點跑一次','<b>A = e(t)</b>，<em>B = e(kt)</em>|P = (1 − s) A + s B|固定 s，讓 t 跑一圈。')
lab(43,'velocity','把速度拆成兩支箭頭','A′ = JA　　B′ = k JB|P′ = <b>(1 − s) JA</b> + <em>sk JB</em>|= J [(1 − s) A + sk B]|合成的速度沿著弦嗎？')
lab(44,'balance','哪個比例讓速度沿弦？','(A + B) · (B − A) = 0|P′ 要平行 B − A，<br>旋轉前要平行 A + B。|1 − s = sk　⇒　s = 1/(k + 1)|k = 2　從 A 走 ⅓，AP : PB = 1 : 2')
lab(45,'proof','切到的真是剛才那條曲線嗎？','P = (k A + B) / (k + 1)|= k/(k + 1) [e(t) + e(kt)/k]|= k/(k + 1) Cₖ(t)|P′ = k/(k + 1) J(A + B)')
lab(46,'negative','切點呢？','k = −3|s = 1/(−3 + 1) = −½|從 A 倒退半條弦。|原來是我把線畫太短了。')
lab(47,'clip','替這群直線換一個圓','k = −3　　P = (3A − B)/2|∥P∥ ≤ (3 + 1)/2 = 2|用半徑 2 的圓截取每條直線。|只留下新弦族。')
lab(48,'counter','一個反例','把 s 稍微調離 ⅓。|珠子還在直線上。|速度還沿著直線嗎？')
picture(49,'課程發想','s4.jpeg','從購物網站開始⋯⋯','','<img class="price" src="assets/s5.png" alt="耳環定價">'+reveal('<div class="memePhoto"><img src="assets/choice.jpg" alt="二選一"></div><div class="choices"><p><b>A</b>在購物網站<br>買一副耳環</p><p><b>B</b>自己算出<br>每一條線</p></div>'))
picture(49,'模板與線材','s22.png s24.jpeg','這一次，自己繞。')
picture(49,'學生作品','s6.jpeg research31.png','猜猜看，這是幾倍？')
lab(49,'research','當線開始交錯','改變 k，找出一個自交點。|兩次到達同一點，速度方向一樣嗎？|該保留弦，還是延長它？')
picture(49,'奧秘包絡線','research27.png research32.png','第 64 屆科展　奧秘包絡線')
picture(50,'三個待驗證的問題','research29.png research30.png research32.png','旋輪線　／　雙重包絡？　／　擺線上的弦')
lab(50,'next','下一題誰要接手？','固定什麼？　改變什麼？|兩道邊界，還是取樣的錯覺？|你打算怎麼檢驗相切？')
picture(51,'網路資源．關於鋼普拉','p109.png','網路資源　關於鋼普拉','不要去，很可怕～','<button data-ui class="credit" data-jump="51d">略過音效 ›</button>')
for(const [i,f,t] of [[6,110,'I Am Iron man'],[7,112,'']])picture(51,t||'原音效','p'+f+'.png',t,'',`<audio data-ui controls preload="none" src="assets/end${i}.mp3"></audio>`)
page(51,'保持熱情','finale','<div>保持熱情，<br>持續前進，<br><strong>享受學習。</strong></div><img src="assets/math-robot.png" alt="數學機器人">')
page(52,'你想改哪一條規則？','qa',`<h2>你想改哪一條規則？</h2><div data-ui><button data-jump="28b">兩支箭頭</button><button data-jump="42a">移動的珠子</button><button data-jump="49d">負倍率與自交</button><button data-jump="50a">下一題</button></div><article>${qr()}${qr('gm7dxw56','雙向錯視')}${qr('zeGMQDWr','圓錐截痕')}${qr('hy69dxfn','分點圓')}</article>`)
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.jump});
const zoom=document.createElement('aside');
zoom.id='scan';zoom.hidden=true;zoom.dataset.ui='';
before.before(zoom);
document.querySelectorAll('.qr').forEach(link=>{
 link.onclick=e=>{
  if(e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  zoom.replaceChildren(link.cloneNode(true));
  const hint=document.createElement('p');
  hint.textContent='點圖開啟教材　／　點空白處返回';
  zoom.append(hint);zoom.hidden=false
 }
});
zoom.onclick=()=>zoom.hidden=true;
document.addEventListener('keydown',e=>{
 if(!zoom.hidden){e.stopImmediatePropagation();e.preventDefault();zoom.hidden=true}
});
let clock,active;
function enter(s,n,fresh){
 zoom.hidden=true;
 if(fresh){
  clearInterval(clock);document.querySelectorAll('video,audio').forEach(m=>m.pause());
  if(active)active.dispose();active=null;
  const v=s.querySelector('video');if(v)playLectureVideo(v,s)
  if(s.matches('.rest')){
   const start=Date.now(),files=['p29.jpeg','p55.jpeg','stand.jpg','effect.jpg','s22.png'];
   const tick=()=>{let t=Math.floor((Date.now()-start)/1000),r=Math.max(0,300-t);
    s.querySelector('.clock').textContent=[Math.floor(r/60),r%60].map(x=>String(x).padStart(2,'0')).join(':');
    if(t%6===0)s.querySelector('.cycle').src='assets/'+files[Math.floor(t/6)%files.length]};
   tick();clock=setInterval(tick,1000)
  }
  if(s.dataset.key)active=createLab(s,n);
 }else active?.step(n);
}
return {enter,pause:()=>active?.pause()}
})();
