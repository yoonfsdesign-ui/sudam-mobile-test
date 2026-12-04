/* v4.3 additional subpage prototypes. No backend or customer data collection. */
(function(){
 'use strict';
 const $=(s,root=document)=>root.querySelector(s);
 const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
 const cfg=window.SUDAM_CONFIG?.urls||{};
 const msgEl=$('.sd-toast');let msgTimer;
 const msg=(s)=>{if(msgEl){msgEl.textContent=s;msgEl.classList.add('is-show');clearTimeout(msgTimer);msgTimer=setTimeout(()=>msgEl.classList.remove('is-show'),3400)}};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const num=v=>new Intl.NumberFormat('ko-KR').format(v);
 const eventTypes={birthday:'생신잔치',family:'생신 · 가족모임',formal:'상견례',baby:'돌잔치 · 백일',vip:'비즈니스 · VIP',corporate:'학회 · 협회 · 기업',group:'단체행사',wedding:'하우스웨딩'};
 const copy=async value=>{
   try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);return true}}
   catch(_e){}
   const input=document.createElement('textarea');input.value=value;input.style.cssText='position:fixed;left:-9999px;top:0;';document.body.appendChild(input);input.select();
   let done=false;try{done=document.execCommand('copy')}catch(_e){}input.remove();return done;
 };
 // Budget estimation based on visible, provisional course price in prototype.
 $$('[data-budget]').forEach(box=>{
   const input=$('[data-budget-people]',box),out=$('[data-budget-result]',box),unit=Number($('[data-budget-unit]',box)?.dataset.budgetUnit||box.dataset.unit);
   if(!input||!out)return;
   const update=()=>{const n=Math.floor(Number(input.value));out.textContent=unit&&n>=1&&n<=999?'약 '+num(unit*n)+'원':unit?'1~999명 범위로 입력해 주세요':'코스 가격 확인 후 계산 가능'};
   input.addEventListener('input',update);update();
 });

 // Consultation: static hosting does not receive/store enquiries. Opens user's email program only.
 const consult=$('#sdConsultForm');
 if(consult){
   const fields=new URLSearchParams(location.search);const given=fields.get('type');
   const type=$('#sdConsultType');if(type&&eventTypes[given])type.value=given;
   const course=consult.elements.namedItem('course');
   if(course&&Array.from(course.options).some(option=>option.value===fields.get('course')))course.value=fields.get('course');
   const room=consult.elements.room;
   if(room&&Array.from(room.options).some(option=>option.value===fields.get('room')))room.value=fields.get('room');
   const people=Number(fields.get('people'));
   if(Number.isInteger(people)&&people>=1&&people<=999)consult.elements.people.value=people;
   const date=$('#sdConsultDate');if(date){const now=new Date();const local=new Date(now.getTime()-now.getTimezoneOffset()*60000);date.min=local.toISOString().slice(0,10)}
   const status=$('#sdConsultStatus');
   const createDraft=()=>{
     if(!consult.reportValidity())return null;
     const data=new FormData(consult);const typeName=eventTypes[data.get('type')]||({'general':'일반 식사 / 기타','partner':'기업 제휴 문의'}[data.get('type')]||data.get('type'));
     const roomName=room?.selectedOptions[0]?.textContent||'미정';
     const title=`[수담한정식 상담 문의] ${data.get('name')} · ${typeName}`;
     const body=`안녕하세요. 수담한정식 예약 및 모임 상담을 요청합니다.\n\n성함: ${data.get('name')}\n연락처: ${data.get('phone')}\n모임 유형: ${typeName}\n희망 날짜: ${data.get('date')}\n희망 시간: ${data.get('time')}\n예상 인원: ${data.get('people')}명\n관심 코스: ${data.get('course')}\n관심 공간: ${roomName}\n문의 내용: ${data.get('message')||'별도 요청 없음'}\n\n※ 상담 요청 메일이며, 예약 확정이 아닙니다.`;
     return {title,body};
   };
   consult.addEventListener('submit',e=>{
     e.preventDefault();const d=createDraft();if(!d)return;
     status.textContent='이메일 프로그램에서 보내기를 눌러야 실제 문의가 전달됩니다. 예약은 확정되지 않았습니다.';
     location.href='mailto:koreasudam@naver.com?subject='+encodeURIComponent(d.title)+'&body='+encodeURIComponent(d.body);
   });
   $('[data-consult-copy]')?.addEventListener('click',async()=>{
     const d=createDraft();if(!d)return;
     if(await copy(d.title+'\n\n'+d.body)){msg('문의 내용을 복사했습니다. 직접 이메일 또는 상담 채널로 전달해 주세요.');status.textContent='복사 완료. 아직 문의가 전송되지 않았습니다.'}
     else{status.textContent='자동 복사를 지원하지 않는 브라우저입니다. 작성 내용을 직접 복사해 주세요.'}
   });
 }
 // Invitation editor: high-res PNG export and shareable query-string link. No storage.
 const invite=$('#sdInvitationForm');
 if(invite){
   const preview=$('[data-invite-preview]');const status=$('#sdInviteStatus');
   const fields=name=>invite.elements.namedItem(name);
   const presets={family:'소중한 날, 함께해 주세요',formal:'뜻깊은 만남에 초대합니다',baby:'아이의 특별한 날에 초대합니다',vip:'귀한 자리에 정중히 초대합니다',corporate:'함께하는 만남에 초대합니다',group:'즐거운 모임에 초대합니다',wedding:'저희의 특별한 날에 초대합니다',custom:'소중한 날, 함께해 주세요'};
   const params=new URLSearchParams(location.search);let isShared=false;
   for(const key of ['template','kind','title','message','date','time','host']){
     const v=params.get(key);const f=fields(key);if(!v||!f)continue;
     if(f instanceof RadioNodeList){if(Array.from(f).some(x=>x.value===v))f.value=v}
     else if(f.tagName==='SELECT'){if(Array.from(f.options).some(x=>x.value===v))f.value=v}
     else f.value=v;
     isShared=true;
   }
   const current=()=>({template:fields('template').value,kind:fields('kind').value,title:fields('title').value.trim()||'소중한 날, 함께해 주세요',message:fields('message').value.trim()||'함께하는 자리에서 따뜻한 시간을 나누고 싶습니다.',date:fields('date').value,time:fields('time').value,host:fields('host').value.trim()});
   const prettyDate=txt=>{
     if(!txt)return '모임 날짜';
     const [y,m,d]=txt.split('-');return `${y}년 ${Number(m)}월 ${Number(d)}일`;
   };
   const prettifyTime=txt=>txt?txt+' 시작':'모임 시간';
   const render=()=>{
     const d=current();preview.dataset.template=d.template;
     $('[data-invite-preview-title]').textContent=d.title;
     $('[data-invite-preview-desc]').textContent=d.message;
     $('[data-invite-preview-date]').textContent=prettyDate(d.date);
     $('[data-invite-preview-time]').textContent=prettifyTime(d.time);
     $('[data-invite-preview-location]')?.removeAttribute('hidden');
     const host=$('[data-invite-preview-host]');if(host)host.textContent=d.host?'초대: '+d.host:'';
   };
   fields('kind').addEventListener('change',()=>{fields('title').value=presets[fields('kind').value]||presets.custom;render()});
   invite.addEventListener('input',render);invite.addEventListener('change',render);
   invite.addEventListener('reset',()=>{setTimeout(()=>{render();status.textContent='초대장 내용을 초기화했습니다.'},0)});
   // Draw the entire invite as pixels: no third-party screenshot library, 1080 x 1440 PNG.
   const palettes={warm:{bg:'#e9ddd0',ink:'#473625',accent:'#9c805b',border:'#b7a083'},dark:{bg:'#35291f',ink:'#f3e3ce',accent:'#c3a47c',border:'#a58b68'},sage:{bg:'#e4e7dc',ink:'#3e4b3f',accent:'#84927c',border:'#a6b19f'}};
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
   const fontSerif='"Noto Serif KR", Georgia, serif',fontSans='"Pretendard Variable", Arial, sans-serif';
   function breakText(ctx,text,maxWidth,maxLines){
     const result=[];for(const paragraph of String(text).split('\n')){
       let line='';for(const c of paragraph){if(ctx.measureText(line+c).width>maxWidth&&line){result.push(line);line=c}else line+=c}
       result.push(line);
     }return result.slice(0,maxLines);
   }
   function textBlock(ctx,lines,y,lineHeight){lines.forEach((line,i)=>ctx.fillText(line,540,y+i*lineHeight));return y+(Math.max(0,lines.length-1))*lineHeight}
   function savePng(){
     const d=current();const pal=palettes[d.template]||palettes.warm;const ctx=canvas.getContext('2d');
     ctx.fillStyle=pal.bg;ctx.fillRect(0,0,1080,1440);ctx.strokeStyle=pal.border;ctx.lineWidth=2;ctx.strokeRect(42,42,996,1356);ctx.strokeRect(57,57,966,1326);
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=pal.accent;ctx.font='44px '+fontSerif;ctx.fillText('✦',540,180);
     ctx.font='23px '+fontSans;ctx.fillText('YOU ARE INVITED',540,272);
     ctx.fillStyle=pal.ink;ctx.font='62px '+fontSerif;
     const titleLines=breakText(ctx,d.title,810,4);textBlock(ctx,titleLines,407,91);
     ctx.strokeStyle=pal.accent;ctx.beginPath();ctx.moveTo(478,720);ctx.lineTo(602,720);ctx.stroke();
     ctx.fillStyle=pal.ink;ctx.font='31px '+fontSans;const descLines=breakText(ctx,d.message,800,4);textBlock(ctx,descLines,798,48);
     ctx.font='bold 35px '+fontSans;ctx.fillText(prettyDate(d.date),540,1060);
     ctx.font='31px '+fontSans;ctx.fillText(prettifyTime(d.time),540,1110);
     ctx.fillStyle=pal.accent;ctx.font='34px '+fontSerif;ctx.fillText('수담한정식',540,1222);
     ctx.font='23px '+fontSans;ctx.fillText('서울 강남구 봉은사로 418 조양빌딩 B1',540,1280);
     if(d.host){ctx.font='24px '+fontSans;ctx.fillText('초대: '+d.host.slice(0,30),540,1342)}
     const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='수담한정식_모바일초대장.png';document.body.appendChild(a);a.click();a.remove();
     status.textContent='1080 × 1440 PNG 이미지 저장을 요청했습니다.';
   }
   $('#sdInviteSave')?.addEventListener('click',()=>{document.fonts?.ready.then(savePng).catch(savePng)||savePng()});
   $('#sdInviteShare')?.addEventListener('click',async()=>{
     const d=current();const shared=new URL(location.href);shared.search='';for(const [k,v] of Object.entries(d)){if(v)shared.searchParams.set(k,v)}
     if(await copy(shared.href)){msg('초대장 링크가 복사되었습니다.');status.textContent='링크 복사 완료. 공유한 사람은 입력한 제목·문구·일시를 볼 수 있습니다.'}
     else{status.textContent='자동 복사에 실패했습니다. 주소창의 URL을 복사해 주세요.';history.replaceState(null,'',shared.href)}
   });
   if(isShared)status.textContent='공유받은 초대장을 불러왔습니다. 내용을 수정하거나 이미지로 저장할 수 있습니다.';
   render();
 }
})();
