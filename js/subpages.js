/* About & Menu pages: progressive enhancement on top of the v4.3 shared UI. */
(function(){
 'use strict';
 const $=(s,c=document)=>c.querySelector(s);
 const $$=(s,c=document)=>Array.from(c.querySelectorAll(s));
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const configuredActions=$$('[data-configured-action]');
 configuredActions.forEach(link=>{
   link.hidden=!window.SUDAM_CONFIG?.urls?.[link.dataset.urlKey];
 });
 const contactChannels=$('[data-reservation-channels]');
 if(contactChannels && $('[data-configured-action]:not([hidden])',contactChannels)){
   $('[data-reservation-unavailable]',contactChannels).hidden=true;
 }

 function openLinkedDetails(){
   const target=document.getElementById(location.hash.slice(1));
   if(target?.matches('main details')) target.open=true;
 }
 openLinkedDetails();
 window.addEventListener('hashchange',openLinkedDetails);

 // Use measured sticky heights for both scrolling and section tracking.
 const anchorNav=$('.sd-subanchors');
 if(anchorNav){
   const header=$('.sd-header-wrap');
   const sections=$$('a[href^="#"]',anchorNav).map(link=>({
     link, section:document.getElementById(link.hash.slice(1))
   })).filter(entry=>entry.section);
   let headerHeight=0, navHeight=0, scheduled=false;
   function updateSection(){
     scheduled=false;
     const line=headerHeight+navHeight+18;
     let active=sections[0];
     for(const entry of sections){
       if(entry.section.getBoundingClientRect().top<=line) active=entry;
     }
     sections.forEach(entry=>{
       const current=entry===active;
       entry.link.classList.toggle('is-active',current);
       if(current) entry.link.setAttribute('aria-current','location');
       else entry.link.removeAttribute('aria-current');
     });
   }
   function measure(){
     headerHeight=header?.offsetHeight||0;
     navHeight=anchorNav.offsetHeight;
     document.body.style.setProperty('--sd-sub-header-height',headerHeight+'px');
     document.body.style.setProperty('--sd-sub-anchor-offset',headerHeight+navHeight+12+'px');
     updateSection();
   }
   measure();
   if('ResizeObserver' in window){
     const resize=new ResizeObserver(measure);
     if(header) resize.observe(header);
     resize.observe(anchorNav);
   }
   window.addEventListener('scroll',()=>{
     if(scheduled)return;
     scheduled=true;
     requestAnimationFrame(updateSection);
   },{passive:true});
   // A deep link may be resolved before the first header measurement.
   window.addEventListener('pageshow',event=>{
     if(event.persisted)return;
     const section=document.getElementById(location.hash.slice(1));
     if(section?.closest('#sdMain')) section.scrollIntoView();
   });
 }

 const revealSections=$$('[data-sub-reveal]');
 if(revealSections.length && 'IntersectionObserver' in window && !motion.matches){
   const observer=new IntersectionObserver(entries=>{
     for(const entry of entries){
       if(!entry.isIntersecting)continue;
       if(!motion.matches) entry.target.animate([
         {transform:'translateY(5px)',opacity:.82}, {transform:'none',opacity:1}
       ],{duration:230,easing:'ease-out'});
       observer.unobserve(entry.target);
     }
   },{threshold:.25});
   revealSections.forEach(section=>observer.observe(section));
 }

 // Accessible photo dialog.
 const overlay=$('[data-sub-overlay]');
 const modalTitle=$('[data-sub-modal-title]');
 const modalBody=$('[data-sub-modal-body]');
 let previousFocus=null;
 function openModal(title,html,photo=false){
   if(!overlay)return;
   previousFocus=document.activeElement;
   if(modalTitle)modalTitle.textContent=title;
   if(modalBody)modalBody.innerHTML=html;
   overlay.classList.toggle('sd-sub-overlay--photo',photo);
   overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');
   document.body.classList.add('sd-lock');
   $('[data-sub-modal-close]',overlay)?.focus();
 }
 function closeModal(){
   if(!overlay)return;
   overlay.classList.remove('is-open');overlay.classList.remove('sd-sub-overlay--photo');
   overlay.setAttribute('aria-hidden','true');document.body.classList.remove('sd-lock');
   if(modalBody)modalBody.textContent='';previousFocus?.focus?.();
 }
 $('[data-sub-modal-close]')?.addEventListener('click',closeModal);
 overlay?.addEventListener('click',e=>{if(e.target===overlay)closeModal()});
 document.addEventListener('keydown',e=>{
   if(!overlay?.classList.contains('is-open'))return;
   if(e.key==='Escape')closeModal();
   if(e.key==='Tab'){
     const focusable=$$('button:not([disabled]),a[href],input,select',overlay).filter(x=>x.offsetParent!==null);
     if(!focusable.length)return;
     const first=focusable[0],last=focusable[focusable.length-1];
     if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
     else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
   }
 });

 // Gallery: filter categories, left/right navigation, swipe, full-image dialog.
 const gallery=$('[data-gallery]');
 if(gallery){
   const assetsPrefix=gallery.dataset.assetPrefix||'../images/';
   const rooms=[
     {category:'외관',title:'수담한정식 외관',desc:'매장이 있는 조양빌딩 외관입니다.',file:'valet-building.jpg'},
     {category:'로비',title:'로비 및 입구',desc:'방문 고객을 맞이하는 매장 공간을 살펴보세요.',file:'strength-01-room.jpg'},
     {category:'프라이빗룸',title:'프라이빗룸',desc:'소중한 모임을 위한 독립된 공간입니다.',file:'space-01.jpg'},
     {category:'행사 공간',title:'행사 공간',desc:'기업 및 단체 모임에 활용되는 공간입니다.',file:'space-02.jpg'},
     {category:'프라이빗룸',title:'다양한 공간 구성',desc:'모임 규모에 따라 이용 가능한 공간은 예약 상담에서 확인해 주세요.',file:'space-03.jpg'}
   ];
   const filters=$$('[data-gallery-filter]');
   const view=$('[data-gallery-zoom]',gallery);
   const photo=$('[data-gallery-photo]',gallery);
   const placeholder=$('[data-gallery-placeholder]',gallery);
   const previous=$('[data-gallery-prev]',gallery);
   const next=$('[data-gallery-next]',gallery);
   let category='전체',position=0;
   const visible=()=>rooms.filter(s=>category==='전체'||s.category===category);
   function render(){
     const list=visible(); if(!list.length)return;
     position=(position+list.length)%list.length;
     const item=list[position];
     photo.hidden=!item.file;
     placeholder.hidden=!!item.file;
     view.classList.toggle('has-placeholder',!item.file);
     view.setAttribute('aria-disabled',String(!item.file));
     view.setAttribute('aria-label',item.file ? item.title+' 이미지 크게 보기' : item.title+' 이미지 영역');
     if(item.file){
       const source=assetsPrefix+item.file;
       if(photo.getAttribute('src')!==source){
         photo.src=source;
         if(!motion.matches) photo.animate([{opacity:.77},{opacity:1}],{duration:180});
       }
       photo.alt=item.title;
     }
     $('[data-gallery-title]',gallery).textContent=item.title;
     $('[data-gallery-desc]',gallery).textContent=item.desc;
     $('[data-gallery-count]',gallery).textContent=`${String(position+1).padStart(2,'0')} / ${String(list.length).padStart(2,'0')}`;
     previous.disabled=next.disabled=list.length<2;
     $('[data-gallery-dots]',gallery).innerHTML=list.map((s,i)=>`<span class="${i===position?'on':''}"></span>`).join('');
     filters.forEach(f=>{const active=f.dataset.galleryFilter===category;f.classList.toggle('is-active',active);f.setAttribute('aria-pressed',String(active))});
   }
   filters.forEach(f=>f.addEventListener('click',()=>{category=f.dataset.galleryFilter;position=0;render()}));
   function move(step){
     if(visible().length<2)return;
     position+=step;
     render();
   }
   previous.addEventListener('click',()=>move(-1));
   next.addEventListener('click',()=>move(1));
   gallery.addEventListener('keydown',event=>{
     if(![view,previous,next].includes(event.target) || visible().length<2)return;
     if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return;
     event.preventDefault();
     move(event.key==='ArrowLeft'?-1:1);
   });
   view.addEventListener('click',()=>{
     const item=visible()[position];
     if(item.file)openModal(item.title,`<img src="${assetsPrefix+item.file}" alt="${item.title}" /><p>${item.title}</p>`,true);
   });
   let touchStart;
   view.addEventListener('touchstart',event=>{
     touchStart=event.touches.length===1?event.touches[0]:null;
   },{passive:true});
   view.addEventListener('touchcancel',()=>{touchStart=null});
   view.addEventListener('touchend',event=>{
     const end=event.changedTouches[0];
     if(touchStart && end && visible().length>1){
       const dx=end.clientX-touchStart.clientX;
       const dy=end.clientY-touchStart.clientY;
       if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.3){
         event.preventDefault();
         move(dx<0?1:-1);
       }
     }
     touchStart=null;
   },{passive:false});
   render();
 }


})();
