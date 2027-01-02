"use strict";
// Preserve coefficient controls, reveal steps and Chinese prose while setting variables in math italic.
function typesetVariables(root){
 if(!root||!document.createTreeWalker)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){
  if(/[A-Za-z]{4,}/.test(n.data.replace(/atan2|arcsin/g,""))||n.parentElement.closest('strong,output,.var,.spec-top,i,button,a'))continue;
  const parts=n.data.split(/(atan2|arcsin|cos|sin|mod|[a-zA-Zα-ω]|²|′)/g);
  if(parts.length===1)continue;
  const frag=document.createDocumentFragment();
  for(const part of parts)if(part){
   const power=part==='²'||part==='′';
   if(power||/^[A-Za-zα-ω]$/.test(part)){
    const t=document.createElement(power?'sup':'span');t.className=power?'power':'var';
    t.textContent=part==='²'?'2':part;frag.append(t)
   }else frag.append(part)
  }
  n.replaceWith(frag)
 }
}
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
 page(p,title,'movie',`<video data-ui muted controls playsinline preload="none" poster="assets/${poster}" src="assets/${file}.mp4"></video>`)
}
function lab(p,key,title,lines,model='',link='',label='教材'){
 if(['ellipse','lissa'].includes(key))model='wave';
 if(['factor','ruled'].includes(key))model='ruled';
 if(['sum','cusp','sign','period','relative','inverse','trochoid'].includes(key))model='rotor';
 if(['match','bead','division','partial','rational','negative','clip'].includes(key))model='bead';
 if(model==='rotor'||key==='irr'){link='hcwhgap4';label='圓擺線'}
 if(model==='bead'||key==='next'){link='msmudz3s';label='弦族包絡線'}
 const heading=key==='cones'?title.replace('友情','<s>友情</s>'):title;
 let s=page(p,title,'experiment',`<h2>${heading}</h2><div class="equations">${lines.split('|').map((x,i)=>i?reveal(x,i):'<div>'+x+'</div>').join('')}</div>
 <div class="bench" data-ui></div><div class="figure"><canvas width="1" height="1" aria-label="${title}"></canvas><div class="gg"></div></div>
 <div class="resources" data-ui>${model?`<button class="open">${model==='bead'?'GeoGebra 基礎模型':'GeoGebra'}</button><a href="models/${model}.ggb" download>下載 .ggb</a>`:''}${link?qr(link,label):''}</div>`);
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
lab(11,'twist','Twisted DNA','<strong>沿圓移動座標框架</strong>R = (cos t, sin t, 0)<br>C = 4R，Z = (0, 0, 1)<br><b>P = C + R cos(nt) + Z sin(nt)</b>|<strong>沿新曲線移動座標框架</strong><b>u = P − C</b><br>w = P′ / ‖P′‖<br><b>f = u × w</b>|<strong>把兩條帶子連起來</strong><b>P = C + R cos(nt) + Z sin(nt)</b><br><em>Q = C − R cos(nt) − Z sin(nt)</em><br>連接同一個 t 的 P 和 Q。','Twist DNA-4pi')
const frac=(n,d)=>`<span class="fraction"><span>${n}</span><span>${d}</span></span>`;
lab(12,'tangent','來一點點微積分...',
 '<span class="approach">沿著圓拖曳 <em>Q</em>，讓它和 <b>P</b> 重合。<br>弦愈來愈短，方向呢？</span>'+
 '<span class="contact">沿著圓逆時針走，<br>在 <b>P</b> 點會往哪個方向前進？</span>'+
 '|把切線向量分成兩個方向。<br><em>Δx 向左</em>，<b>Δy 向上</b>。'+
 '|兩組角相等，兩個三角形相似。<br>'+frac('<em>−Δx</em>','<em>y</em>')+' = '+frac('<b>Δy</b>','<b>x</b>')+'<br>切線方向為 (−y, x)。')
lab(13,'frame','沿著路走，哪邊是上方？','<b>T</b>　前進的方向|<em>N</em>　轉彎的方向|B = T × N|讓圓環跟著這組座標走。')
lab(14,'tube','一個參數還是兩個？','t　沿著路走|u　沿著圓環走|X = C(t) + r (N cos u + B sin u)','sweep','cdamygqr','各種曲面')
lab(15,'wizard','Wizard’s hat','How to make it ?',"Wizard's hat",'zdxrbpgn','巫師帽')
lab(15,'sweep','構造曲面的方法','')
lab(16,'lerp','兩點之間的滑桿','中點　(A + B) / 2|P = A + s (B − A)|= (1 − s) <b>A</b> + s <em>B</em>')
picture(17,'光束特效','p83.jpeg','光束特效　Beam Effect')
picture(17,'光束軍刀','p85.webp','光束軍刀　Beam Sabre')
lab(17,'saber','光束軍刀','', 'Beam Sabre Curve')
page(17,'曲線光束','parabola',`<h2>曲線光束<br><span>Parabola</span></h2>
 <img src="assets/p87.jpeg" alt="曲線光束實拍一"><img src="assets/p88.jpeg" alt="曲線光束實拍二">`)
movie(17,'彎曲光束實拍','beam','p87.jpeg')
lab(18,'jet','噴射特效','', 'jet effect','vvbdmbxn','噴射特效')
picture(18,'噴射特效實物','p92.png')
picture(18,'猜招式','p93.png','','橢球核心　＋　弧面外殼　＋　螺旋尾流')
picture(18,'靈丸','p94.png','靈丸　レイガン','',qr('k8rmq78h','靈丸'))
page(18,'暴風與纏繞','effect-pair',`<div><h2>暴風特效</h2><div class="storm"><img src="assets/p96.png" alt="暴風特效模型"><img src="assets/p97.jpeg" alt="暴風實景"></div></div>
 <div><h2>纏繞</h2><img src="assets/p98.webp" alt="纏繞特效"></div>`)
page(18,'虛式「茈」商品對比','purple-compare',`<div class="purple-product"><h2>商品實景</h2><img src="assets/purple-product.jpg" alt="Fantasy Studio 虛式茈商品照"></div>
 <div class="purple-model" data-step="1"><h2>GeoGebra 模型</h2><img src="assets/Hollow-Purple-v3.png" alt="虛式茈數學模型正面"></div>`)
lab(18,'purple','虛式「茈」','正面與側面','Hollow-Purple-v3')
page(18,'我的特效零件','model-photo','<img src="assets/effect.jpg" alt="裝上自製特效零件的模型實景">')
page(18,'自製噴射零件','jet-photo','<h2>自製噴射零件</h2><img src="assets/p9-jet.jpg" alt="四枚帶有白色尾流的自製噴射零件">')
page(18,'列印成品','printed-illusion','<h2>列印成品</h2><img src="assets/purple-printed.webp" alt="虛式「茈」的實體 3D 列印成品">')
const chipCredit='<a class="source" data-ui target="_blank" rel="noopener" href="https://www.scimonth.com.tw/archives/5620">中山大學應用數學系 陳志偉系主任　《科學月刊》第 627 期 ↗</a>';
page(19,'洋芋片的形狀','chip-story',`
 <article>
  <div><h2>這個也要算？</h2><p>袋裝洋芋片靠充氣來緩衝。<br>品客卻一片緊貼著一片。</p><strong>怎麼疊才不容易碎？</strong></div>
  <figure><img src="assets/chip.jpeg" alt="兩端翹起的品客洋芋片"><figcaption><a data-ui href="https://commons.wikimedia.org/wiki/File:Pringles_Chip.jpg" target="_blank" rel="noopener">Quant · CC BY-SA 3.0 ↗</a></figcaption></figure>
 </article>
 <article data-step="1">
  <div><h2>連形狀一起設計</h2><p>每片都做成一樣的馬鞍形，<br>就能一片疊一片，裝進硬筒。</p><strong>一邊往上翹，一邊往下彎。</strong><p>從兩側擠壓時，另一個方向的<br>彎曲也能幫忙支撐。</p></div>
  <figure><svg class="patent" viewBox="108 245 793 810" role="img" aria-label="圓筒包裝專利圖，左圖剖面可見脆片逐層疊放"><image href="assets/patent.png" width="1114" height="1636"/></svg><figcaption>F. J. Baur 等人，美國專利 3,498,798（1970）</figcaption></figure>
 </article>
${chipCredit}`)
lab(20,'saddle','洋芋片到底往哪邊彎？','<b>沿 x 軸切，開口朝上。<br>y = 0，z = x²</b>|<em>沿 y 軸切，開口朝下。<br>x = 0，z = −y²</em>|雙曲拋物面<br>z = x² − y²','saddle')
lab(21,'ruled','直尺能貼平這片洋芋片嗎？','<b>穿過這一點，能放幾把直尺？</b>|<em>還有另一個方向！</em><br>每一點都有兩條直線通過。<br>沿著這兩組直線，就能排出屋頂的骨架。','ruled')
page(21,'把洋芋片放大呢？','arena',`<h2>把洋芋片放大呢？</h2>
 <figure><img src="assets/roof.jpg" alt="卡加利馬鞍體育館兩端上翹的屋頂"><figcaption><a data-ui target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Scotiabank_Saddledome_(Calgary,_AB).jpg">Quintin Soloviev</a>　<a data-ui target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption></figure>
 <div><strong>加拿大卡加利<br>馬鞍體育館</strong><p>屋頂採用雙曲拋物面，<br>鋼纜吊起預鑄混凝土板。</p><p>跨度達 <b>122 公尺</b>，<br>觀眾看球時，視線不會<br>被場內的柱子擋住。</p>
 <a data-ui target="_blank" rel="noopener" href="https://wsmtp.cpci.ca/en/about_us/project_month/january_2013/">加拿大預鑄預力混凝土協會 ↗</a></div>`)
for(const s of document.querySelectorAll('[data-key="saddle"],[data-key="ruled"]'))s.insertAdjacentHTML('beforeend',chipCredit);
page(22,'杉原厚吉的作品','illusion-video',`<div class="player" data-ui><img src="assets/p26.jpeg" alt="杉原厚吉的錯視作品"></div><a data-ui class="credit" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=oWfFco7K9v8">杉原厚吉教授　於 YouTube 開啟 ↗</a>`)
movie(22,'五角形與星形','star-web','p27.jpeg')
picture(22,'變身立體','mirror-objects.jpeg','這到底是甚麼幻術！？')
picture(23,'不可能的窗戶','p31.jpeg','不可能的窗戶')
lab(23,'ladder','不存在的梯子','','梯子','bp7wxgrv','梯子')
lab(23,'ray','錯視的成因：細節不夠，腦補來湊',
 '從 <b>A</b> 看，沿著視線移動 <em>S</em>。<br>能分辨出 S 和 C 的遠近嗎？|換到 <em>B</em> 看，兩點還會重疊嗎？|在同一條視線上的點，<br>都可以被看成同一點。<br>而大腦會用過去的經驗解釋看到的輪廓。')
lab(24,'squareCircle','雙重錯視的作法',
 '<b>從 A 看，是一個圓。</b>'+
 '|把 A 連到圓周上每一點。<br>沿著<b>圓錐面</b>繞一圈，<br>從 A 看，輪廓還是圓。'+
 '|<em>從 B 看，是一個正方形。</em>'+
 '|把 B 連到正方形的四條邊。<br>沿著<em>角錐面</em>繞一圈，<br>從 B 看，輪廓還是正方形。'+
 '|同一條曲線，<br>怎麼讓它從 <b>A 看像圓</b>，<br>從 <em>B 看又像正方形</em>？'+
 '|<strong>化圓為方</strong>拖曳看看，能找出圓和正方形嗎？'+
 '|這條曲線同時在<b>圓錐面</b>和<em>角錐面</em>上。<br>從 A、B 各看一次，驗證你的猜想。')
page(25,'你也可以設計自己的變身立體','printed-illusion','<h2>你也可以設計自己的變身立體</h2><img src="assets/illusion-printed.webp" alt="自製變身立體作品與鏡中的不同輪廓">')
lab(26,'cones','一邊是友情，一邊是愛情','<em>B 看愛心</em>　(f(t), g(t))<br>16 f(t) = −13 cos t + 5 cos 2t<br>　　　　 + 2 cos 3t + cos 4t<br>g(t) = sin³ t|<b>A 看圓</b>　(cos s, sin s)|兩眼等高，交點的 z 相同<br>⇒ 兩條視線用同一個 p。|交線上的點，從兩邊看各在哪裡？')
movie(26,'錯視窗','window-web','p31.jpeg')
page(26,'兩個錐面在哪裡相交？','cone-proof',`<h2>兩個錐面在哪裡相交？</h2>
 <p>視點 A = (−a, 0, na)，B = (a, 0, na)。兩條視線相交時，z 相同，所以共用參數 p。</p>
 <div class="cone-pair">
 <div><strong>圓錐面</strong>　A + p [(cos s, sin s, 0) − A]<br>x = −a(1 − p) + p cos s<br>y = p sin s<br>z = na(1 − p)</div>
 <div><strong>愛心錐面</strong>　B + p [(f(t), g(t), 0) − B]<br>x = a(1 − p) + p f(t)<br>y = p g(t)<br>z = na(1 − p)</div></div>
 <div class="heart-def">16 f(t) = −13 cos t + 5 cos 2t + 2 cos 3t + cos 4t，　g(t) = sin<sup>3</sup> t</div>
 <p data-step="1">令 y 相等，sin s = g(t) = sin<sup>3</sup> t，因此 s<sub>1</sub> = arcsin g(t)，s<sub>2</sub> = π − s<sub>1</sub>。</p>
 <p data-step="2">令 x 相等，−a(1 − p) + p cos s = a(1 − p) + p f(t)。</p>
 <p data-step="3">解得　p = ${frac('2a','2a + cos s − f(t)')}　。將兩組 (s, p) 分別代回圓錐面，就得到兩支交線。</p>`)
page(27,'中場休息','rest',`<h2>中場休息</h2><div class="clock">10:00</div><p>歡迎同學到前面來參觀模型！</p><div data-ui><button data-jump="21a">馬鞍面 ↗</button>　<button data-jump="26a">變身立體 ↗</button></div>${qr()}<img class="cycle" alt="作品輪播" src="assets/p29.jpeg">`)
lab(28,'coin','外面那枚硬幣轉了幾圈？','兩枚半徑都是 r，沿外側滾一圈，不打滑。|圓心走的圓，半徑是 <b>2r</b>。|自轉圈數　'+frac('2π · 2r','2πr')+' = <em>2</em>|在硬幣邊上點一點，它走哪條路？|公轉一圈，自轉 k 圈。這裡 <b>k = 2</b>。')
lab(28,'sum','如果半徑不一樣呢？','圓心走的圓，半徑算作 1。|動圓半徑 a，繞一圈自轉幾圈？|k = '+frac('2π','2πa')+' = '+frac('1','a')+'，　a = '+frac('1','k')+'|C<sub>k</sub>(t) = <b>e(t)</b> + <em>'+frac('1','k')+' e(kt)</em>')
lab(29,'cusp','尖點在哪兒？瓣點呢？','把筆尖離原點最遠、最近的地方找出來。|兩支位置向量<b>同向</b>，到最外圈。<br>兩支位置向量<em>反向</em>，到最內圈。|看它接下來怎麼走。<br><b>平滑通過：瓣點（Vertex）</b><br><em>停下再折回：尖點（Cusp）</em>')
page(29,'公轉前進，自轉後退？','spiro',`<h2>有沒有可能，公轉前進的時候，自轉是後退？</h2>
 <figure data-step="1"><img src="assets/spiro.jpg" alt="萬花尺的小齒輪沿大齒圈內側滾動"><figcaption>萬花尺（AI 生成示意圖）</figcaption></figure>`)
lab(30,'sign','倒著轉，尖點還在裡面嗎？','同樣的兩個圓，這次反向旋轉。|剛才 k &gt; 1，外面是瓣圓。|現在 k &lt; −1 呢？<br><em>外面是尖圓</em>，<b>裡面是瓣圓</b>。|看兩支速度，哪裡會剛好抵消？')
lab(31,'period','好了，畫完了。','k = '+frac('5','3')+'　再轉一圈試試看。|圓心繞 3 圈，筆尖相對圓心轉 5 圈。|k = '+frac('p','q')+'　約成最簡分數，q &gt; 0。|要等到 t = 2πq，兩支箭頭才一起歸位。')
lab(32,'relative','一共幾個尖點？幾個瓣點？','兩支速度箭頭各轉 q 圈、p 圈。|兩支箭頭相差 <b>p − q</b> 圈。|每差一圈，同向一次、反向一次。|尖點和瓣點各有 <b>∣p − q∣</b> 個。')
lab(33,'inverse','能算出它們的位置嗎？','α = t，β = kt，k = p/q<br>Δ = β − α = (k − 1)t。|<div class="inverse-card petal-proof"><b>瓣點（同向）</b><span>Δ = 2dπ</span><span>t = '+frac('2πqd','p − q')+'</span></div>|<div class="inverse-card cusp-proof"><em>尖點（反向）</em><span>Δ = (2d + 1)π</span><span>t = '+frac('(2d + 1)πq','p − q')+'</span></div>|<small>d 為整數，0 ≤ t &lt; 2πq。</small>')
// P14's original graph images: mark the phase-line intersections in image coordinates.
function phasePlot(i,count,k,markStep){
 const [w,h,x0,y0,x1,y1]=i===1?[555,346,29,318,535,14]:[580,347,35,20,560,335];
 const marks=Array.from({length:2*count},(_,j)=>{
  const u=(j+1)/(2*count),x=(x0+(x1-x0)*u)/w*100,y=(y0+(y1-y0)*u)/h*100;
  return `<i class="${j%2?'petal':'cusp'}" style="left:${x}%;top:${y}%"></i>`
 }).join('');
 return `<div class="phase-card"><div class="phase-label">k = ${frac(k,'5')}</div>
 <div class="phase-chart"><img src="assets/phase-count-${i}.png" alt="原研究相位關係圖，斜率 ${k}/5"><div class="phase-marks" aria-hidden="true">${marks}</div></div>
 <div class="phase-result" data-step="${markStep}"><b>${count} 個瓣點</b>　<em>${count} 個尖點</em>　∣${k} − 5∣ = ${count}</div></div>`
}
page(33,'用交點數出尖點與瓣點','phase-count',`<h2>用交點數出尖點與瓣點</h2>
 <div class="phase-legend"><span class="green">直線 β = kα</span><span><i class="phase-blue"></i>瓣點　β = α + 2dπ</span><span><i class="phase-pink"></i>尖點　β = α + (2d + 1)π</span></div>
 <div class="phase-pair">
   ${phasePlot(1,2,'3',1)}
   ${phasePlot(2,8,'−3',2)}
 </div>
 <div class="phase-rule"><span>橫軸 α = t，縱軸 β = kt。取 0 &lt; t ≤ 10π（起點與終點只算一次）。</span><strong data-step="3">k = p/q（最簡，k ≠ 0, ±1）時，尖點、瓣點各 ∣p − q∣ 個。</strong></div>
 <small>圖源：第 64 屆科展《奧秘包絡線》P14（β 為帶號半徑模型的參數角）</small>`)
lab(34,'irr','這張等它畫完再下課。','先試 7/5，再換成 √2。|沿用剛才的圖，兩支箭頭同時歸位，<br>要回到 (2πm, 2πn)。|若 T = 2πm，kT = 2πn，<br>則 k = n/m。√2 沒有這樣的週期。')
function curveQuiz(variant,title,prompt,formula,credit){
 page(35,title,'curve-quiz '+variant,`<h2>${prompt}</h2>
 <div class="quiz-formulas">${formula}</div>
 <div class="quiz-reveal" data-step="1"><img src="assets/${variant==='bat'?'batman':'iron-man'}-curve.svg" alt="${title} 的方程式繪圖"><div class="quiz-name"><strong>${title}</strong>${credit}</div></div>`)
}
curveQuiz('bat','Batman Curve','這一長串，畫出來是什麼？',`
 <div class="quiz-math"><p>f(x) = (h − l)H(x + 1) + (r − h)H(x − 1)</p>
 <p class="indent">+ (l − w)H(x + 3) + (w − r)H(x − 3) + w</p>
 <p class="quiz-gap">w = 3√(1 − (x/7)²)</p>
 <p>l = (x + 3)/2 − 3√10/7 · √(4 − (x + 1)²) + 6√10/7</p>
 <p>h = [3(|x + 1/2| + |x − 1/2| + 6) − 11(|x + 3/4| + |x − 3/4|)]/2</p>
 <p>r = (3 − x)/2 − 3√10/7 · √(4 − (x − 1)²) + 6√10/7</p>
 <p class="quiz-gap">g(x) = |x/2| + √(1 − (||x| − 2| − 1)²) − ${frac('(3√33 − 7)x²','112')} − 3</p>
 <p class="quiz-domain">|x| ≤ 4；外側接 −3√(1 − (x/7)²)。H 為階躍函數，各段依定義域取值。</p></div>`,
 '<a data-ui target="_blank" rel="noopener" href="https://mathworld.wolfram.com/BatmanCurve.html">Wolfram MathWorld ↗</a>')
curveQuiz('iron','Iron Man Curve','那……換一套盔甲呢？',`
 <div class="quiz-math iron-equations">
 <div><p>y = .25(x − 8.3)² + 4 <small>7.1 ≤ x ≤ 9.49</small></p>
 <p>y = −3.8x + 31.2 <small>4.38 ≤ y ≤ 7.4</small></p>
 <p>y = −.05(x − 8)² + 7.09 <small>6.4 ≤ x &lt; 9.45</small></p>
 <p>y = .056(x − 8.2)² + .7 <small>4.25 ≤ x ≤ 12</small></p>
 <p>y = −.075(x − 7)² + 9.1 <small>2.5 &lt; x ≤ 11.3</small></p></div>
 <div><p>x = .066(y − 3.6)² + 1.48 <small>3.1 ≤ y ≤ 7.6</small></p>
 <p>y = −.22(x − 5.7)² + 8.03 <small>3 ≤ x ≤ 5.9</small></p>
 <p>y = −.5x + 3.85 <small>1.4 ≤ x ≤ 1.7</small></p>
 <p>y = .055(x − 8.2)² + .4 <small>4.2 ≤ x ≤ 12.1</small></p>
 <p>⋯⋯</p></div></div>
 <div class="quiz-more">一共 109 條曲線方程式</div>`,
 '<a data-ui target="_blank" rel="noopener" href="https://www.desmos.com/calculator/wj7ckxwoan">Desmos 原始曲線 ↗</a>')
lab(35,'three','如果圓上有圓上有圓...','三支箭頭，首尾相接。|r e(nt + φ)|長度 r、頻率 n、相位 φ')
lab(36,'portrait','行星、衛星、還有衛星的衛星','先看 5 項，再試 20、100 項。|剛才用的方法，以他命名。|傅立葉畫傅立葉')
lab(37,'trace','再疊上一些圓，還能更像','c<sub>0</sub> + Σ r<sub>n</sub> e(nt + φ<sub>n</sub>)|增加旋轉圓的數量，逼近原本的輪廓。')
page(38,'杯中的秘密-當你把杯子朝向燈光','cup cup-start','<h2>杯中的秘密-<br>當你把杯子朝向燈光</h2><img class="cup-light" src="assets/s17.jpg" alt="杯中的亮紋">')
page(38,'光為什麼彎曲了？','cup cup-end','<h2>光為什麼彎曲了？</h2><img class="cup-light" src="assets/s17.jpg" alt="旋轉後的杯中亮紋"><img class="cup-rays" src="assets/s18.webp" alt="杯緣反射線與心臟線">')
lab(39,'reflect','反射後落在哪裡？','光源 L = e(0)，碰壁點 A = e(t)|半徑 OA 是法線。|等角、等弦、等弧。|下一點 B = e(2t)')
lab(40,'double','新的規律','1 → 2 → 4 → 8 → ⋯⋯|一直乘以 2|16 ≡ 4　(mod 12)|換成 48 或 180 等分。','','hy69dxfn','分點圓')
lab(41,'match','這不就是剛才的心臟線嗎？','圓周上，每個編號都連到它的兩倍。|如果改連三倍呢？|挑一條弦，它在哪裡碰到那條曲線？')
lab(42,'bead','切點在弦的哪裡？','從 Q 連到兩倍角的 P。|先試試看，每條弦都取中點。|換成靠近 Q 的三等分點呢？|<b>QX</b> ∶ <em>XP</em> = 1 ∶ 2')
lab(43,'division','連到三倍，就取四等分點？','在瓣圓上取 <b>Q = R e(t)</b>、<em>P = R e(kt)</em>。|R = 1 + '+frac('1','k')+'，　QX ∶ XP = 1 ∶ k|X = '+frac('kQ + P','k + 1')+'|= e(t) + '+frac('1','k')+' e(kt) = C<sub>k</sub>(t)')
lab(44,'velocitySum','還記得尖點是怎麼產生的嗎？',
 'X(t) = <b>e(t)</b> + <em>'+frac('1','k')+' e(kt)</em>'+
 '|速率 = 半徑 × 角速度<br><b>公轉　1 × 1 = 1</b><br><em>自轉　'+frac('1','k')+' × k = 1</em>'+
 '|把兩支速度向量移到 X，<br>用平行四邊形求出<span class="sum-ink">合速度</span>。'+
 '|合速度不為零時，方向沿著切線。')
lab(44,'velocityTurn','把兩支速度向量轉回去，會指向哪裡？',
 '兩支速度向量等長，<br>各自垂直於原來的旋轉半徑。'+
 '|先把它們平移到圓心 O。'+
 '|順時針轉 90°，<br><b>藍色指向 Q</b>，<em>橘色指向 P</em>。'+
 '|再同時放大 R 倍，得到兩支半徑。'+
 '|M 是弦 QP 的中點。<br><span class="sum-ink">兩支半徑的向量和指向 M。</span>')
lab(44,'velocityTangent','為什麼弦 QP 就是切線？',
 'OQ = OP，M 是弦 QP 的中點。'+
 '|等腰三角形的底邊中線垂直底邊。<br><b>OM ⊥ QP</b>'+
 '|把 OM 的方向逆時針轉回 90°，<br><span class="sum-ink">合速度就和 QP 平行。</span>'+
 '|X 在弦上，切線也通過 X。<br><b>弦 QP 在 X 處與曲線相切。</b>'+
 '|讓 X 移動，留下每一條切線。')
lab(45,'partial','連到 2.5 倍，要釘半根釘子嗎？','k = '+frac('5','2')+'　只讓起點走一圈。|第 1 號要連到第 2.5 號？|兩端都走整數格，行不行？')
lab(46,'rational','兩端各走幾格，就能繞完？','先試 <b>2i</b> 連到 <em>5i</em>。|一般來說，k = p/q &gt; 0。<br><b>Q = R e(qt)</b>，<em>P = R e(pt)</em>|QX ∶ XP = q ∶ p|t 走一圈，兩端正好各轉 q、p 圈。')
lab(47,'negative','三尖線，怎麼畫不出來？','k = −2，從第 i 點連到第 −2i 點。|理論上有 ∣−2 − 1∣ = 3 個尖點，<br>為什麼畫不出來？|套用前面的分點公式，發現⋯⋯<br>X = Q + '+frac('1','1 + k')+' (P − Q)|= Q − (P − Q) = <b>2Q − P</b>|從 P 走到 Q，再往前走一樣遠！')
lab(48,'clip','線要繞在哪裡？','總不能把釘子釘在圓外吧？|內擺線最遠也只到<em>尖圓</em>。|把直線延長，找出它和尖圓的兩個交點。|釘在這兩點，中間繞一條線。|這時候，釘點已經不再等距了。<br>得靠程式算出每一根釘子的確切位置。')
page(48,'七尖線纏繞','printed-illusion','<h2>七尖線纏繞</h2><img src="assets/seven-cusp-string.webp" alt="七尖線的釘板纏線成品">')
picture(49,'課程發想','s4.jpeg','從購物網站開始⋯⋯','','<img class="price" src="assets/s5.png" alt="耳環定價">'+reveal('<div class="memePhoto"><img src="assets/choice.jpg" alt="二選一"></div><div class="choices"><p><b>A</b>在購物網站<br>買一副耳環</p><p><b>B</b>自己算出<br>每一條線</p></div>'))
picture(49,'模板與線材','s22.webp s24.jpeg','這一次，自己繞。')
page(49,'String Art','string-art',`<h2>String Art</h2><div class="photos" style="--count:2"><img src="assets/s6.jpeg" alt="學生弦線作品"><img src="assets/research31.png" alt="學生弦線研究作品"></div><div class="caption">猜猜看，這是幾倍？</div>`)
lab(49,'trochoid','筆尖一定要在輪子邊上嗎？','C(t) = <b>e(t)</b> + <em>a e(kt)</em><br>a = '+frac('1','k')+' 時，畫出熟悉的尖瓣線。|把轉速和筆尖距離分開調，<br>原來的尖點會變成什麼？|這一族曲線，叫作<b>旋輪線</b>。')
picture(49,'奧秘包絡線','research27.png research32.png','第 64 屆科展　奧秘包絡線')
page(50,'三個待驗證的問題','research-questions',`<h2>三個待驗證的問題</h2><div class="question-grid">${[['research29.png','旋輪線'],['research30.png','雙重包絡？'],['research32.png','擺線上的弦']].map(([file,label],i)=>`<figure data-step="${i+1}"><img src="assets/${file}" alt="${label}"><figcaption>${label}</figcaption></figure>`).join('')}</div>`)
picture(51,'網路資源．關於鋼普拉','p109.png','網路資源　關於鋼普拉','不要去，很可怕～','<button data-ui class="credit" data-jump="51d">略過音效 ›</button>')
for(const [i,f,t] of [[6,110,'I Am Iron man'],[7,112,'']])picture(51,t||'原音效','p'+f+'.webp',t,'',`<audio data-ui controls preload="none" src="assets/end${i}.mp3"></audio>`)
page(51,'保持熱情','finale','<div>保持熱情，<br>持續前進，<br><strong>享受學習。</strong></div><img src="assets/math-robot.webp" alt="數學機器人">')
page(52,'你想改哪一條規則？','qa',`<h2>你想改哪一條規則？</h2><div data-ui><button data-jump="28b">兩支箭頭</button><button data-jump="42a">弦上的切點</button><button data-jump="49d">旋輪線</button><button data-jump="50a">下一題</button></div><article>${qr()}${qr('gm7dxw56','雙向錯視')}${qr('zeGMQDWr','圓錐截痕')}${qr('hy69dxfn','分點圓')}</article>`)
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
document.querySelectorAll('.equations,.cone-proof,.draft div:not(.spec-top)').forEach(typesetVariables);
let clock,active,player;
function enter(s,n,fresh){
 zoom.hidden=true;
 if(s.dataset.key==='squareCircle')s.querySelector('h2').textContent=n===6?'雙向錯視的作法-找出錐面的交集':s.dataset.name;
 if(fresh){
  if(player){player.remove();player=null}
  if(s.matches('.illusion-video')){
   player=document.createElement('iframe');
   player.title='杉原厚吉的錯視作品';
   player.allow='fullscreen; picture-in-picture; encrypted-media';
   player.allowFullscreen=true;
   player.referrerPolicy='strict-origin-when-cross-origin';
   player.src='https://www.youtube-nocookie.com/embed/oWfFco7K9v8?rel=0&playsinline=1';
   s.querySelector('.player').append(player)
  }
  clearInterval(clock);document.querySelectorAll('video,audio').forEach(m=>m.pause());
  if(active)active.dispose();active=null;
  const v=s.querySelector('video');
  if(v){
   v.currentTime=0;
   v.play().catch(()=>{}); // Native controls remain available when autoplay is blocked.
  }
  if(s.matches('.rest')){
   const start=Date.now(),files=['p29.jpeg','p55.jpeg','stand.jpg','effect.jpg','s22.webp'];
   const tick=()=>{let t=Math.floor((Date.now()-start)/1000),r=Math.max(0,600-t);
    s.querySelector('.clock').textContent=[Math.floor(r/60),r%60].map(x=>String(x).padStart(2,'0')).join(':');
    if(t%6===0)s.querySelector('.cycle').src='assets/'+files[Math.floor(t/6)%files.length]};
   tick();clock=setInterval(tick,1000)
  }
  if(s.dataset.key)active=createLab(s,n,()=>show(index,0));
 }else active?.step(n);
}
return {enter,pause:()=>active?.pause()}
})();
