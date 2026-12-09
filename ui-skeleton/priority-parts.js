(()=>{'use strict';
const rows=document.querySelector('.rows');
const top=rows?.querySelector('.stock-part-container:not(.extra-stock-container)');
const extra=rows?.querySelector('.extra-stock-container');
if(!rows||!top||!extra)return;
const iconTool='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 7.2a5.3 5.3 0 0 1-7 6.8l-7.3 7.3-3.5-3.5 7.3-7.3a5.3 5.3 0 0 1 6.8-7l-3.3 3.3 3.7 3.7z"/></svg>';
function add(id,label,interval){
 const row=document.createElement('article');row.className='part stock-part';row.dataset.partId=id;row.dataset.interval=String(interval||0);
 const picture=document.createElement('div');picture.className='part-img stock-picture';
 const image=document.createElement('img');image.className='stock-part-center';image.src='./part-icons/'+id+'.png?v=180';image.alt=label;
 picture.appendChild(image);
 const body=document.createElement('div');body.className='part-body';
 const titleLine=document.createElement('div');titleLine.className='part-line';
 const title=document.createElement('strong');title.textContent=label;
 const text=document.createElement('span');text.textContent='기록 없음';
 titleLine.append(title,text);
 const gauge=document.createElement('div');gauge.className='gauge';
 const fill=document.createElement('div');fill.className='gauge-fill blue';fill.style.width='0%';gauge.appendChild(fill);
 body.append(titleLine,gauge);
 const button=document.createElement('div');button.className='service blue';button.innerHTML=iconTool;
 row.append(picture,body,button);top.appendChild(row);return row;
}
const existing=()=>[...rows.querySelectorAll('.part:not(.part-add-card)')];
const byId=id=>existing().find(el=>el.dataset.partId===id);
function label(id,name){const row=byId(id);if(row)row.querySelector('.part-line strong').textContent=name}
add('oil-filter','오일필터',0);
add('rear-tire','뒷타이어',10000);
add('front-tire','앞타이어',10000);
add('drive-system-service','구동계(벨트,무브볼)',0);
add('chain-sprockets','체인 및 대소기어',0);
add('fuel-filter','연료필터',0);
label('gear-oil','구동계오일(미션오일)');
label('spark-plug','스파크 플러그');
label('brake-fluid','브레이크 오일');
label('tire','타이어 (기존 통합 기록)');
const priority=['oil','oil-filter','filter','brake','gear-oil','rear-tire','front-tire','drive-system-service','coolant','chain-sprockets','spark-plug','fuel-filter','brake-fluid'];
const prioritySet=new Set(priority),customRoot=extra.querySelector('.custom-part-container');
for(const id of priority){const el=byId(id);if(el)top.appendChild(el)}
for(const row of existing()){if(prioritySet.has(row.dataset.partId))continue;if(!extra.contains(row))extra.insertBefore(row,customRoot||null)}
const key='motorcycle-skeleton-part-order-v1',migration='motorcycle-skeleton-priority-layout-v1';
try{
 const raw=localStorage.getItem(key),orders=raw?JSON.parse(raw):{},migrated=JSON.parse(localStorage.getItem(migration)||'{}');
 const bikes=new Set(['pcx125','sample-b',...Object.keys(orders)]);
 let dirty=false;
 for(const bike of bikes){
  if(migrated[bike])continue;
  const saved=orders[bike]||{};
  const oldOrder=[...(saved.top||saved.base||[]),...(saved.standard||[]),...(saved.extra||[]),...(saved.custom||[])];
  const currentExtras=existing().filter(row=>!prioritySet.has(row.dataset.partId)).map(row=>row.dataset.partId);
  const extraIds=[...new Set([...oldOrder,...currentExtras])].filter(id=>!prioritySet.has(id));
  orders[bike]={top:[...priority],extra:extraIds};
  migrated[bike]=true;dirty=true;
 }
 if(dirty){localStorage.setItem(key,JSON.stringify(orders));localStorage.setItem(migration,JSON.stringify(migrated))}
}catch(err){console.warn('기본 정비 카드 순서 저장 실패',err)}
document.dispatchEvent(new CustomEvent('motorcycle:custom-parts-change'));
})();