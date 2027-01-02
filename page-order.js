"use strict";
// The array position is the public topic number. Entries are stable source
// IDs, assigned from each original data-page before the DOM is reordered.
// Keep teaching notes and CSS selectors attached to those source IDs.
const pageGroups=[
 "01a 01b",                         // 01 開場與自我介紹
 "02a 03b",                         // 02 興趣
 "02b 03a 03c 18h",                 // 03 特效零件與選擇
 "04a 04b",                         // 04 GeoGebra
 "05a 05b 05c 05d",                 // 05 解析幾何
 "06a 06b",                         // 06 圓與橢圓
 "07a 06c",                         // 07 參數與頻率
 "08a 08b",                         // 08 速度與時間
 "09a",                            // 09 參數曲線
 "10a",                            // 10 螺旋
 "11a",                            // 11 DNA
 "15b",                            // 12 曲面構造
 "16a",                            // 13 分點
 "15a",                            // 14 巫師帽
 "17a 17b 17c 17d 17e",             // 15 光束特效
 "18b 18a 18i",                     // 16 噴射特效
 "18c 18d 18e",                     // 17 靈丸、暴風與纏繞
 "18f 18g 18j",                     // 18 虛式「茈」
 "19a",                            // 19 洋芋片
 "20a",                            // 20 馬鞍面
 "21a 21b",                         // 21 直紋與屋頂
 "12a 13a 14a 11b",                 // 22 切線、移動框架與 Twisted DNA
 "22a 22b 22c 23a 26b 23b 23c",    // 23 錯視作品與成因
 "24a",                            // 24 方圓錯視
 "26a 26c",                         // 25 愛心與圓的交線
 "25a",                            // 26 自製錯視模型
 "27a",                            // 27 中場休息
 "28a 28b",
 "29a 29b",
 "30a",
 "31a",
 "32a",
 "33a 33b",
 "34a",
 "35a 35b 35c",
 "36a",
 "37a",
 "38a 38b",
 "39a",
 "40a",
 "41a",
 "42a",
 "43a",
 "44a 44b 44c",
 "45a",
 "46a",
 "47a",
 "48a 48b",
 "49a 49b 49c 49d 49e",
 "50a",
 "51a 51b 51c 51d",
 "52a"
];

function buildPagePlan(source){
 const counts=new Map(),byLegacy=new Map();
 for(const slide of source){
  const page=String(slide.dataset.page).padStart(2,"0");
  const suffix=counts.get(page)||0;
  counts.set(page,suffix+1);
  byLegacy.set(page+String.fromCharCode(97+suffix),slide);
 }
 const slides=[],ids=[],legacyIds=[],used=new Set();
 for(const [group,list] of pageGroups.entries()){
  const page=String(group+1).padStart(2,"0");
  const members=list.split(" ");
  for(const [i,legacy] of members.entries()){
   if(used.has(legacy)||!byLegacy.has(legacy))throw Error("Invalid page-order entry: "+legacy);
   used.add(legacy);
   slides.push(byLegacy.get(legacy));
   ids.push(page+String.fromCharCode(97+i));
   legacyIds.push(legacy);
  }
 }
 if(used.size!==source.length)throw Error("Page-order entries missing: "+[...byLegacy.keys()].filter(id=>!used.has(id)).join(", "));
 return {slides,ids,legacyIds};
}

// Canonical links use #pXXa so that every old unprefixed link still works,
// even when the public and former codes refer to different slides.
function pageHash(id,step=0){return "#p"+id+(step?"-"+step:"")}
function resolvePageHash(plan,hash){
 const m=/^#?(p?)(\d{2}[a-z])(?:-(\d+))?$/i.exec(hash);
 if(!m)return {index:0,step:0};
 let id=m[2].toLowerCase();
 // The removed 50B used to follow the three research examples.
 if(id==="50b")return {index:plan.ids.indexOf("50a"),step:3};
 if(!m[1]&&(id==="19b"||id==="19c"))id="20a";
 const index=(m[1]?plan.ids:plan.legacyIds).indexOf(id);
 return {index:Math.max(0,index),step:index<0?0:Number(m[3])||0};
}

if(typeof module!=="undefined")module.exports={pageGroups,buildPagePlan,pageHash,resolvePageHash};
