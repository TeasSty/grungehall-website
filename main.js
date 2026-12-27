'use strict';
const form=document.querySelector('#request-form');
const result=document.querySelector('#result-message');
const copyState=document.querySelector('#copy-state');
const guestField=document.querySelector('#guest-field');
const dateField=document.querySelector('#date');
const guests=document.querySelector('#guests');
const nav=document.querySelector('#nav');
const menu=document.querySelector('.menu-toggle');
const galleries={
  light:[{src:'light.webp',alt:'Пример светлого лофта с большими окнами',caption:'Лайт: иллюстрация светлой атмосферы. Не фото студии.'},{src:'light-detail.webp',alt:'Светлое помещение с окнами высоко у потолка',caption:'Лайт: иллюстрация естественного света. Не фото студии.'}],
  grunge:[{src:'grunge.webp',alt:'Пример индустриального интерьера с арочными окнами',caption:'Гранж: иллюстрация лофт-характера. Не фото студии.'},{src:'loft.webp',alt:'Арочное окно в кирпичной стене',caption:'Гранж: иллюстрация архитектурной фактуры. Не фото студии.'}],
  winter:[{src:'winter.webp',alt:'Еловые ветви с ёлочными украшениями',caption:'Иллюстрация новогоднего декора. Не фото студии.'}]
};
const dialog=document.querySelector('#photo-dialog');
let activeGallery=[], galleryIndex=0,lastOpener=null;
function setMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
document.addEventListener('click',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!menu.contains(e.target)&&!nav.contains(e.target))setMenu(false);});
window.matchMedia('(min-width:801px)').addEventListener('change',()=>setMenu(false));
function displayGallery(){
  const item=activeGallery[galleryIndex];
  const image=document.querySelector('#dialog-image');
  image.src=item.src;image.alt=item.alt;
  document.querySelector('#dialog-caption').textContent=item.caption;
  document.querySelector('#dialog-counter').textContent=`${galleryIndex+1} / ${activeGallery.length}`;
  document.querySelector('.dialog-controls').hidden=activeGallery.length<2;
}
document.querySelectorAll('[data-gallery]').forEach(button=>button.addEventListener('click',()=>{
  lastOpener=button;activeGallery=galleries[button.dataset.gallery]||[];galleryIndex=Math.min(Number(button.dataset.galleryIndex)||0,Math.max(0,activeGallery.length-1));
  if(!activeGallery.length)return;
  displayGallery();dialog.showModal();
  document.querySelector('.dialog-close').focus();
}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>lastOpener?.focus());
function advance(step){galleryIndex=(galleryIndex+step+activeGallery.length)%activeGallery.length;displayGallery();}
document.querySelector('#dialog-next').addEventListener('click',()=>advance(1));
document.querySelector('#dialog-prev').addEventListener('click',()=>advance(-1));
dialog.addEventListener('keydown',e=>{if(activeGallery.length<2)return;if(e.key==='ArrowRight')advance(1);if(e.key==='ArrowLeft')advance(-1);});
form.addEventListener('submit',e=>e.preventDefault());
function chosen(name){return form.elements[name].value;}
function updateRequest(){
  const purpose=chosen('purpose'), hall=chosen('hall');
  const event=purpose==='Мероприятие';
  guestField.hidden=!event;
  guests.disabled=!event;
  let message='Здравствуйте! ';
  message+=purpose==='Аренда зала'?'Хочу узнать условия аренды зала в «Гранж Холл».':purpose==='Фотосессия под ключ'?'Интересует фотосессия под ключ в «Гранж Холл».':'Хотелось бы обсудить проведение мероприятия в «Гранж Холл».';
  if(hall!=='Пока не выбрал')message+=' Интересует зал «'+hall+'».';
  if(dateField.value&&dateField.validity.valid){
    const value=dateField.value.split('-');message+=' Желаемая дата: '+value[2]+'.'+value[1]+'.'+value[0]+'.';
  }
  if(form.duration.value)message+=' Продолжительность: '+form.duration.value+'.';
  if(event&&guests.value&&guests.validity.valid)message+=' Число гостей: '+guests.value+'.';
  const extra=form.extra.value.trim();
  if(extra)message+=' Комментарий: '+extra;
  message+=' Подскажите, пожалуйста, свободное время и актуальную стоимость.';
  result.value=message;copyState.textContent='';
}
function localISO(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
dateField.min=localISO(new Date());
form.addEventListener('change',updateRequest);
form.addEventListener('input',updateRequest);
function setRadio(name,value){[...form.querySelectorAll('input[name="'+name+'"]')].forEach(input=>input.checked=input.value===value);}
function gotoInquiry(){document.querySelector('#inquiry').scrollIntoView({block:'start'});setTimeout(()=>{form.querySelector('input:checked')?.focus({preventScroll:true});},200);}
document.querySelectorAll('[data-choose]').forEach(button=>button.addEventListener('click',()=>{setRadio('hall',button.dataset.choose);updateRequest();gotoInquiry();}));
document.querySelectorAll('[data-purpose]').forEach(button=>button.addEventListener('click',()=>{setRadio('purpose',button.dataset.purpose);updateRequest();gotoInquiry();}));
document.querySelector('#copy').addEventListener('click',async ()=>{
  if(!form.reportValidity())return;
  try{
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(result.value);copyState.textContent='Готово. Запрос скопирован — откройте сообщество ВК.';return;}
  }catch{}
  result.focus();result.select();result.setSelectionRange(0,result.value.length);
  try{if(document.execCommand('copy')){copyState.textContent='Готово. Запрос скопирован — откройте сообщество ВК.';return;}}catch{}
  copyState.textContent='Текст выделен. Скопируйте его вручную и откройте ВКонтакте.';
});
updateRequest();
