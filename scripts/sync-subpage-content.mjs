// Regenerate marked customer-facing blocks in the static test site.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { courses, priceText } from '../menu/catalog.js';
import { roomPlanSVG } from '../data/room-plan.mjs';
import {
  venue, rooms, connections, roomGuidance, occasions, duration, durationNote,
  optionGuidance, equipment, equipmentNote, foodRequests, service, dishGuides,
} from '../data/subpage-content.mjs';

const check = process.argv.includes('--check');
const outOfDate = [];
const root = new URL('../', import.meta.url);
const allTypes = Object.entries(occasions);
const text = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const link = (href, label, css = 'sd-sub-arrow-link') => `<a class="${css}" href="${text(href)}">${text(label)} <span aria-hidden="true">↗</span></a>`;
const note = value => `<p class="sd-planning-note">${text(value)}</p>`;
const list = items => `<ul class="sd-planning-list">${items.map(item => `<li>${text(item)}</li>`).join('')}</ul>`;
const facts = rows => `<dl class="sd-planning-facts">${rows.map(([label, value]) => `<div><dt>${text(label)}</dt><dd>${text(value)}</dd></div>`).join('')}</dl>`;
const faq = (question, answer) => `<details class="sd-extra-faq"><summary>${text(question)}</summary><p>${text(answer)}</p></details>`;
const durationBlock = (withNote = true) => `<div class="sd-planning-time"><strong>코스 예상 소요시간</strong><span>${duration}</span>${withNote ? note(durationNote) : ''}</div>`;
const roomNames = ids => ids.map(id => rooms[id].name).join(' · ');
const courseNames = ids => ids.map(id => courses[id].name).join(' · ');
const routeType = slug => slug === 'corporate' ? 'vip' : slug;
const roomUrl = (id, prefix) => `${prefix}about/#room-${id}`;
const consultURL = (prefix, query = {}) => `${prefix}reservation/${Object.keys(query).length ? '?' + new URLSearchParams(query) : ''}#consultation`;

function sync(path, slots) {
  if (path === 'index.html') throw new Error('Home is outside of the content update.');
  const file = fileURLToPath(new URL(path, root));
  const previous = readFileSync(file, 'utf8');
  let next = previous;
  for (const [name, value] of Object.entries(slots)) {
    const start = `<!-- subpage:${name} -->`;
    const end = `<!-- /subpage:${name} -->`;
    const first = next.indexOf(start);
    const last = next.indexOf(end, first + start.length);
    if (first < 0 || last < 0 || first !== next.lastIndexOf(start)) {
      throw new Error(`Missing or duplicated content slot ${name} in ${path}`);
    }
    next = next.slice(0, first + start.length) + '\n' + value.trim() + '\n' + next.slice(last);
  }
  if (next !== previous) {
    outOfDate.push(path);
    if (!check) writeFileSync(file, next);
  }
}

function roomPhotos(room) {
  return room.photos?.length
    ? `<div class="sd-room-photos">${room.photos.map(({src, alt}) => `<a href="../${text(src)}" target="_blank" rel="noopener"><img src="../${text(src)}" alt="${text(alt)}" loading="lazy"></a>`).join('')}</div>`
    : '';
}

const roomCount = room => room.count ? `${room.count}실` : `${connections.length}개 연결 구역`;
const roomExpansion = room => room.expansion || '독립형 공간입니다. 세부 이용 조건은 예약 상담에서 확인해 주세요.';

function roomCard(id, room) {
  const purposes = allTypes.filter(([, item]) => [...item.rooms, ...(item.extraRooms || [])].includes(id)).map(([key]) => key);
  return `<article class="sd-room-card" id="room-${id}" data-room-card data-room-max="${room.max}" data-room-purposes="${purposes.join(' ')}">
    <h4>${text(room.title)}</h4>
    <p class="sd-room-capacity">${text(room.capacity)} <span>${text(roomCount(room))}</span></p>
    ${facts([['공간 특징', room.feature], ['추천 모임', room.uses]])}
    <details class="sd-extra-faq sd-room-details"><summary>공간 사진 및 이용 안내</summary>
      ${roomPhotos(room) || '<p class="sd-planning-media">룸 사진 준비 중</p>'}
      ${note(roomExpansion(room))}
    </details>
    ${link(consultURL('../', {room: id}), room.name + ' 상담하기')}
  </article>`;
}

function planRoomPanel(id, room) {
  const expands = room.capacity.startsWith('확장 시 ');
  return `<template data-plan-detail="${id}">
    <article class="sd-plan-detail">
      <header class="sd-plan-detail-head">
        <div><h4>${text(room.title)}</h4><p>${text(room.feature)}</p></div>
        <div class="sd-plan-detail-capacity"><span>${expands ? '확장 시 수용 인원' : '수용 인원'}</span>
          <strong>${text(expands ? room.capacity.slice('확장 시 '.length) : room.capacity)}</strong><span>${text(roomCount(room))}</span></div>
      </header>
      <div class="sd-plan-detail-body">
        <dl class="sd-plan-detail-facts">
          <div><dt>추천 모임</dt><dd>${text(room.uses)}</dd></div>
          <div><dt>룸 연결</dt><dd>${text(roomExpansion(room))}</dd></div>
        </dl>
        <div class="sd-plan-detail-media">${roomPhotos(room) || `<p>룸 사진 준비 중</p>${link('#space-gallery', '매장 공간 사진 보기')}`}</div>
        ${link(consultURL('../', {room: id}), room.name + ' 예약 상담', 'sd-sub-button')}
      </div>
    </article>
  </template>`;
}

const plan = `<section class="sd-room-plan" id="room-plan" aria-labelledby="sdRoomPlanHeading">
      <div class="sd-plan-head">
        <h3 class="sd-sub-h3" id="sdRoomPlanHeading">룸 배치 안내도</h3>
        <p class="sd-plan-intro">지도나 아래 룸 이름을 눌러 공간을 살펴보세요.</p>
      </div>
      <div class="sd-plan-sheet">
        <div class="sd-plan-toolbar">
          <span class="sd-plan-wall-tag"><i aria-hidden="true"></i>가변 칸막이</span>
          <div class="sd-plan-zoom" role="group" aria-label="룸 배치도 확대" data-plan-zoom-controls hidden>
            <button type="button" data-plan-zoom="1" aria-pressed="true">전체</button>
            <button type="button" data-plan-zoom="1.6" aria-pressed="false">1.6배</button>
            <button type="button" data-plan-zoom="2.4" aria-pressed="false">2.4배</button>
          </div>
        </div>
        <div class="sd-plan-viewport" data-plan-viewport tabindex="0" role="region" aria-label="룸 배치도">
          ${roomPlanSVG()}
        </div>
        <p class="sd-plan-zoom-hint">좌우로 움직여 다른 구역을 볼 수 있습니다.</p>
      </div>
      <div class="sd-plan-legend" role="group" aria-label="룸 유형 선택 및 범례">
        ${['masil', 'hongsil', 'linked', 'vip', 'cheong', 'hyang'].map(id => {
          const room = rooms[id];
          const name = id === 'linked' ? '연결형' : room.title;
          const capacity = id === 'hyang' ? `확장 최대 ${room.max}명` : id === 'linked' || id === 'cheong' ? room.capacity : `각 ${room.capacity}`;
          return `<a href="#room-${id}" class="sd-plan-key sd-plan-key--${id}" data-plan-room="${id}"><i aria-hidden="true"></i><span>${text(name)}<small>${text(capacity)}</small></span></a>`;
        }).join('')}
      </div>
      <p class="sd-room-status" data-plan-status role="status"></p>
      <div class="sd-plan-selection" id="sdPlanSelection" data-plan-selection hidden></div>
      <details class="sd-extra-faq sd-plan-connection-guide">
        <summary>룸 연결·확장 안내</summary>
        ${list([...connections.map(pair => `${pair} · 최대 ${rooms.linked.max}석`), `${rooms.hyang.title} · 벽면 개폐 시 최대 ${rooms.hyang.max}명`])}
        ${note('개별 호수의 위치와 향연의 연결 단계별 정원은 상담 시 확인해 주세요.')}
      </details>
      ${Object.entries(rooms).map(([id, room]) => planRoomPanel(id, room)).join('\n')}
    </section>`;

sync('about/index.html', {
  service: `<div class="sd-sub-rule"></div>
    <div id="service" class="sd-planning-service">
      <span class="sd-sub-eyebrow">SUDAM SERVICE</span>
      <h3 class="sd-sub-h3">정성은 조리에서 시작되고, 품격은 설명에서 완성됩니다.</h3>
      <p class="sd-sub-copy">음식의 맛을 넘어 대접받는 경험까지.</p>
      <dl class="sd-service-list">${service.map(([title, copy]) => `<div><dt>${text(title)}</dt><dd>${text(copy)}</dd></div>`).join('')}</dl>
      ${link('../menu/#course-service', '코스 이용 안내 보기')}
    </div>`,
  rooms: `<div id="room-guide" class="sd-room-guide">
      <div class="sd-room-stats"><div><strong>${venue.rooms}실</strong><span>프라이빗 룸</span></div><div><strong>${venue.seats}석</strong><span>전체 좌석</span></div></div>
      <p class="sd-sub-copy">소규모 가족식사부터 최대 ${venue.maxGuests}인 규모의 단체행사까지, 모임 목적과 인원에 맞춰 공간을 안내합니다. 일부 공간은 가변형 벽면을 열어 확장할 수 있습니다.</p>
      <h3 class="sd-sub-h3 sd-room-guide-title" id="room-filter-title">인원과 목적에 맞는 룸 찾기</h3>
      <form class="sd-room-filter" data-room-filter aria-labelledby="room-filter-title" hidden>
        <label for="room-guests">예상 인원<input id="room-guests" name="people" type="number" min="1" step="1" inputmode="numeric" placeholder="예: 12"></label>
        <label for="room-purpose">모임 목적<select id="room-purpose" name="purpose"><option value="">전체 모임</option>${allTypes.map(([key, item]) => `<option value="${key}">${item.name}</option>`).join('')}</select></label>
        <div class="sd-room-filter-actions"><button class="sd-sub-button" type="submit">룸 후보 보기</button><button class="sd-sub-button sd-sub-button--line" type="reset">초기화</button></div>
      </form>
      ${note('추천 결과는 인원 수용 범위와 모임 목적을 기준으로 한 안내입니다. 날짜별 예약 가능 여부와 실제 룸 배정은 상담 시 확인합니다.')}
      <p class="sd-room-status" data-room-status role="status" aria-live="polite"></p>
      ${plan}
      <h3 class="sd-sub-h3 sd-room-guide-title" id="room-list">룸 유형별 상세 안내</h3>
      ${note(roomGuidance)}
      <div class="sd-room-grid">${Object.entries(rooms).map(([id, item]) => roomCard(id, item)).join('\n')}</div>
      <div data-room-empty hidden>${link(consultURL('../'), '가능한 공간 상담하기')}</div>
    </div>
    <h3 class="sd-sub-h3 sd-room-gallery-title" id="space-gallery">매장 공간 둘러보기</h3>
    ${note('아래 사진은 공간의 분위기를 살펴보는 참고 이미지입니다. 룸 유형별 사진은 확인 후 반영합니다.')}`,
});

function hubSummary(id) {
  const item = occasions[id];
  const roomSummary = id === 'family' ? '인원별 전체 룸 유형'
    : id === 'group' ? `${roomNames(item.rooms)} · 소규모 회식은 ${roomNames(item.extraRooms)}`
    : roomNames(item.rooms);
  return facts([['대표 인원', item.guests], ['공간 후보', roomSummary],
    ['추천 코스', courseNames(item.courses)], ['서비스', item.highlight]]);
}

const occasionSlugs = ['family', 'formal', 'baby', 'vip', 'corporate', 'group', 'wedding'];
sync('occasions/index.html', {
  ...Object.fromEntries(occasionSlugs.map(id => [`hub-${id}`, hubSummary(routeType(id))])),
  'hub-birthday': `<div class="sd-hub-birthday"><h4>생신잔치</h4>${hubSummary('birthday')}
    ${link('./family/#birthday', '생신잔치 자세히 보기')}
    ${link(consultURL('../', {type: 'birthday'}), '생신잔치 상담하기')}
  </div>`,
  'hub-equipment': `<details class="sd-extra-faq" id="event-equipment">
    <summary>공통 행사 장비와 세팅</summary>
    <p>${optionGuidance}</p>${list(equipment)}${note(equipmentNote)}
  </details>`,
});

function roomSuggestions(item) {
  const entries = [...item.rooms, ...(item.extraRooms || [])];
  return `<ul class="sd-planning-rooms">${entries.map(id => `<li>
    ${link(roomUrl(id, '../../'), rooms[id].name)}<span>${text(rooms[id].capacity)}${item.extraRooms?.includes(id) ? ' · 소규모 회식' : ''}</span>
  </li>`).join('')}</ul>`;
}

function courseSuggestions(ids) {
  return `<ul class="sd-planning-courses">${ids.map(id => `<li><a href="../../menu/course/${id}/">
    <strong>${courses[id].name}</strong><span>${priceText(courses[id])}</span><span class="sd-sub-arrow-link">코스 구성 보기 ↗</span>
  </a></li>`).join('')}</ul>`;
}

function eventOptions(item) {
  return `<h3 class="sd-sub-h3">모임에 맞춘 서비스</h3><p class="sd-sub-copy">${text(item.service)}</p>
     <h3 class="sd-sub-h3">상담 가능한 행사 옵션</h3>${list(item.options)}
     ${note(item.note || '제공 가능 여부와 세부 조건·비용은 예약 상담 시 확인해 주세요.')}
     ${link('../#event-equipment', '공통 행사 장비 및 준비 사항')}`;
}

const birthday = occasions.birthday;
for (const slug of occasionSlugs) {
  const item = occasions[routeType(slug)];
  const first = courses[item.courses[0]];
  // Existing calculator stays tied to the first listed course.
  sync(`occasions/${slug}/index.html`, {
    'occasion-overview': `<div class="sd-occasion-overview">
      <div><span>대표 인원</span><strong>${text(item.guests)}</strong></div>
      ${link(consultURL('../../', {type: slug}), '이 모임 상담하기')}
    </div>`,
    'occasion-rooms': `<div class="sd-planning-block">
      ${facts([['추천 대상', item.audience]])}
      <h3 class="sd-sub-h3">추천 룸 후보</h3>${roomSuggestions(item)}
      ${note('대표 인원은 모임 준비를 위한 참고 기준입니다. 실제 배정과 이용 조건은 예약 상담에서 확인해 주세요.')}${slug === 'corporate' ? '\n      ' + link('../group/', '더 큰 규모의 행사는 단체행사 안내 보기') : ''}
    </div>`,
    'occasion-courses': `<div class="sd-planning-block">
      ${courseSuggestions(item.courses)}${durationBlock()}
    </div>`,
    'budget-course': `<p class="sd-budget-basis" data-budget-unit="${first.price}">${first.name} · ${priceText(first)} 기준</p>`,
    'budget-result': `<div class="sd-extra-budget-result" data-budget-result aria-live="polite">약 ${(first.price * 10).toLocaleString('ko-KR')}원</div>`,
    'occasion-options': eventOptions(item),
    ...(slug === 'family' ? {
      birthday: `<details class="sd-birthday-guide" id="birthday">
        <summary><span>부모님의 생신을 축하하는 자리</span><small>${text(birthday.guests)} · 생신잔치 안내</small></summary>
        <div class="sd-birthday-content">
        ${facts([['생신잔치 대표 인원', birthday.guests], ['추천 대상', birthday.audience]])}
        ${roomSuggestions(birthday)}
        ${courseSuggestions(birthday.courses)}
        ${eventOptions(birthday)}
        ${link(consultURL('../../', {type: 'birthday'}), '생신잔치 상담하기', 'sd-sub-button sd-sub-button--line')}
        </div>
      </details>`,
    } : {}),
  });
}

sync('menu/index.html', {
  'meal-service': `<div class="sd-planning-block" id="course-service">
      ${durationBlock()}
      <p class="sd-sub-copy">요리의 특징과 맛있게 즐기는 방법을 안내하고, 가장 맛있게 드실 수 있도록 온도와 제공 시점을 살핍니다.</p>
      ${link('../about/#service', '수담의 서비스 철학 보기')}
    </div>`,
});

for (const [id, course] of Object.entries(courses)) {
  const matches = course.dishes.flat().filter(dish => Object.hasOwn(dishGuides, dish));
  sync(`menu/course/${id}/index.html`, {
    'course-time': durationBlock(false),
    'dish-guide': matches.length ? `<div class="sd-planning-block">
      <h2 class="sd-sub-h3">대표 요리 이야기</h2>
      ${matches.map(dish => {
        const [story, taste] = dishGuides[dish];
        return faq(dish, story + ' ' + taste);
      }).join('\n')}
    </div>` : '',
  });
}

sync('reservation/index.html', {
  'reservation-planning': `<nav class="sd-local-links" aria-label="문의 전 참고">
    <a href="../about/#room-guide">인원에 맞는 룸</a>
    <a href="#faq-dining">코스 시간 · 식사 요청</a>
  </nav>`,
  'reservation-rooms': Object.entries(rooms).map(([id, room]) => `<option value="${id}">${text(room.name)}</option>`).join(''),
  'reservation-space-faq': [
    faq('모임 인원에 맞는 룸을 추천받을 수 있나요?', roomGuidance),
    faq('원하는 룸을 지정할 수 있나요?', '희망하는 룸을 상담에서 알려 주세요. 실제 배정은 예약 상황과 모임의 규모에 따라 안내합니다.'),
    faq('모임은 최대 몇 명까지 가능한가요?', `가변형 향연을 확장하면 최대 ${venue.maxGuests}명까지 이용할 수 있습니다. 실제 가능 인원은 행사 구성과 예약 상황에 따라 확인해 주세요.`),
    faq('룸을 연결하여 사용할 수 있나요?', `${connections.join(' · ')}는 각각 최대 ${rooms.linked.max}석으로 연결할 수 있습니다. 향연은 벽면을 열어 확장할 수 있습니다.`),
    faq('대규모 가족모임도 가능한가요?', `${occasions.family.guests} 규모의 가족모임을 안내합니다. 명절 친인척 모임부터 대가족 식사까지 날짜와 인원에 맞는 룸을 상담해 주세요.`),
  ].join('\n'),
  'reservation-dining-faq': [
    faq('한정식 코스는 얼마나 걸리나요?', `${duration}을 예상해 주세요. ${durationNote}`),
    faq('알레르기나 못 먹는 음식이 있는 경우 어떻게 하나요?', foodRequests),
    faq('어르신과 함께 방문할 경우 식사 진행을 조절할 수 있나요?', '예약 상담에 어르신 동반 여부와 요청 사항을 남겨 주세요. 함께하시는 분들의 식사 속도를 살피며 코스를 진행합니다.'),
  ].join('\n'),
  'reservation-events-faq': [
    faq('행사 장비나 부대옵션을 이용할 수 있나요?', optionGuidance + ' ' + equipmentNote),
    faq('현수막이나 행사 세팅을 요청할 수 있나요?', '행사 목적과 인원을 알려 주시면 세팅과 현수막을 상담해 드립니다. 생신잔치 기본 현수막은 무료이며 문구를 변경할 수 있습니다.'),
  ].join('\n'),
});

if (check && outOfDate.length) {
  console.error('Regenerate subpage content:', outOfDate.join(', '));
  process.exitCode = 1;
}
