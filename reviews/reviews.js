import { courses, priceText, courseLabel } from '../menu/catalog.js?v=20261130-1';
import { stories } from './stories.js?v=20261130-1';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const config = window.SUDAM_CONFIG.urls;
const root = config.nav_reviews;
const imageRoot = document.body.dataset.reviewImageRoot;
const params = new URLSearchParams(location.search);
const occasions = {
  family: '생신 · 가족모임',
  formal: '상견례',
  corporate: '기업모임',
  group: '단체행사',
  baby: '돌잔치 · 백일',
  vip: '비즈니스 · VIP',
  wedding: '하우스웨딩',
};
const courseLinks = new Map(Object.entries(courses).map(([id, course]) => [course.name, {
  course,
  url: `${config.nav_menu}course/${id}/`,
}]));
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const number = value => String(value).padStart(2, '0');

function readFilters() {
  const type = params.get('type');
  const size = params.get('size');
  const course = params.get('course');
  return {
    type: Object.hasOwn(occasions, type) ? type : 'all',
    size: ['2-4', '5-10', '11-20', '21-50', '51+'].includes(size) ? size : 'all',
    course: courseLinks.has(course) ? course : 'all',
  };
}

function filterQuery(filters) {
  return new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== 'all'));
}

function detailUrl(story, filters) {
  const query = filterQuery(filters);
  query.set('id', story.id);
  return `${root}detail/?${query}`;
}

function renderPhoto(photo, eager = false) {
  return `<img src="${escape(imageRoot + photo.file + '.webp')}" alt="${escape(photo.alt)}" width="1122" height="1402"
    style="--review-photo-focus: ${photo.focus ?? 53}%" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

function renderCard(story, filters, featured = false) {
  return `<article class="sd-review-story${featured ? ' sd-review-story--lead' : ''}">
    <a href="${escape(detailUrl(story, filters))}" class="sd-review-story-link" aria-label="${escape(story.title)} 자세히 보기">
      <div class="sd-review-story-photo">${renderPhoto(story.photos[0])}</div>
      <div class="sd-review-story-text">
        <span>${occasions[story.occasion]}</span>
        <h3>${escape(story.title)}</h3>
        <p>${escape(story.summary)}</p>
        <small>후기 자세히 보기 <span aria-hidden="true">↗</span></small>
      </div>
    </a>
  </article>`;
}

function setupList(results) {
  const filters = readFilters();
  const typeGroup = $('[data-review-types]');
  const selects = $$('[data-review-filter]');
  const reset = $('[data-reset-reviews]');
  const more = $('[data-review-more]');
  $('[data-review-disclosure]').hidden = !stories.some(story => story.status === 'fictional');
  const step = 6;
  let limit = step;

  typeGroup.innerHTML = Object.entries({ all: '전체', ...occasions })
    .map(([type, label]) => `<button type="button" data-review-type="${type}" aria-pressed="false">${label}</button>`).join('');
  const choices = $$('button', typeGroup);
  selects.forEach(select => { select.value = filters[select.dataset.reviewFilter]; });
  if (filters.size !== 'all' || filters.course !== 'all') $('.sd-review-options').open = true;

  function update() {
    const [min, max = Infinity] = filters.size.split(/[-+]/).filter(Boolean).map(Number);
    const matches = stories.filter(story =>
      (filters.type === 'all' || story.occasion === filters.type) &&
      (filters.size === 'all' || (story.size >= min && story.size <= max)) &&
      (filters.course === 'all' || story.relatedCourse === filters.course)
    );
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.reviewType === filters.type)));
    reset.hidden = !filterQuery(filters).size;
    $('[data-review-count]').textContent = `${matches.length}개의 이야기`;
    results.innerHTML = matches.length
      ? matches.slice(0, limit).map((story, index) => renderCard(story, filters, index === 0)).join('')
      : '<p class="sd-review-empty">선택한 조건에 맞는 후기가 없습니다. 인원이나 코스 조건을 바꿔 보세요.</p>';
    more.hidden = matches.length <= limit;
  }

  function applyFilters() {
    limit = step;
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(filters)) {
      if (value === 'all') url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    history.replaceState(null, '', url);
    update();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      results.animate([{ opacity: .78 }, { opacity: 1 }], { duration: 170, easing: 'ease-out' });
    }
  }

  choices.forEach(button => button.addEventListener('click', () => {
    filters.type = button.dataset.reviewType;
    applyFilters();
  }));
  selects.forEach(select => select.addEventListener('change', () => {
    filters[select.dataset.reviewFilter] = select.value;
    applyFilters();
  }));
  reset.addEventListener('click', () => {
    Object.assign(filters, { type: 'all', size: 'all', course: 'all' });
    selects.forEach(select => { select.value = 'all'; });
    choices[0].focus({ preventScroll: true });
    applyFilters();
  });
  more.addEventListener('click', () => {
    const previousLimit = limit;
    limit += step;
    update();
    $$('.sd-review-story-link', results)[previousLimit]?.focus();
  });
  update();
}

function renderGallery(story) {
  const total = story.photos.length;
  const multiple = total > 1;
  return `<div class="sd-review-detail-gallery">
    <div class="sd-review-photo-rail" ${multiple ? 'tabindex="0" role="region" aria-label="후기 사진, 좌우로 넘기기"' : ''}>
      ${story.photos.map((photo, index) => renderPhoto(photo, index === 0)).join('')}
    </div>
    ${multiple ? `<div class="sd-review-photo-controls">
      <button type="button" data-photo-step="-1" aria-label="이전 사진" aria-disabled="true">‹</button>
      <button type="button" data-photo-step="1" aria-label="다음 사진" aria-disabled="false">›</button>
      <span class="sd-review-photo-count" aria-live="polite">사진 01 / ${number(total)}</span>
    </div>` : ''}
  </div>`;
}

function bindGallery(gallery, length) {
  if (length < 2) return;
  const rail = $('.sd-review-photo-rail', gallery);
  const [previous, next] = $$('[data-photo-step]', gallery);
  const count = $('.sd-review-photo-count', gallery);
  let current = 0;

  function update() {
    if (!rail.clientWidth) return;
    const index = Math.max(0, Math.min(length - 1, Math.round(rail.scrollLeft / rail.clientWidth)));
    if (index === current) return;
    current = index;
    previous.setAttribute('aria-disabled', String(current === 0));
    next.setAttribute('aria-disabled', String(current === length - 1));
    count.textContent = `사진 ${number(current + 1)} / ${number(length)}`;
  }

  function move(step) {
    const target = current + step;
    if (target < 0 || target >= length) return;
    rail.scrollTo({ left: target * rail.clientWidth });
  }

  rail.addEventListener('scroll', update, { passive: true });
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
}

function setupDetail(detail) {
  const story = stories.find(entry => entry.id === params.get('id'));
  const filters = readFilters();
  const query = filterQuery(filters);
  const back = root + (query.size ? '?' + query : '') + '#all-reviews';

  if (!story) {
    detail.innerHTML = `<div class="sd-review-detail-header sd-review-empty-state">
      <span class="sd-sub-eyebrow">이용 후기</span>
      <h1>후기를 찾을 수 없습니다.</h1>
      <p>이용 후기 목록에서 모임에 맞는 이야기를 찾아보세요.</p>
      <div><a class="sd-sub-button" href="${escape(back)}">이용 후기 목록으로</a>
        <a class="sd-review-back" href="${escape(config.nav_meeting)}">모임별 공간과 코스 보기 <span aria-hidden="true">→</span></a></div>
    </div>`;
    return;
  }
  document.title = `${story.title} | 수담한정식`;
  const occasion = occasions[story.occasion];
  const occasionLink = config['meeting_' + story.occasion];
  const courseLink = courseLinks.get(story.relatedCourse);
  const roomPurpose = story.occasion === 'corporate' ? 'vip' : story.occasion;
  const roomLink = config.nav_sudam + '?purpose=' + encodeURIComponent(roomPurpose) + '#room-guide';
  const reservation = config.nav_reservation;
  const related = stories.filter(entry => entry.id !== story.id && entry.occasion === story.occasion);
  const browseSimilar = `${root}?type=${story.occasion}#all-reviews`;

  detail.innerHTML = `<article class="sd-review-detail-story">
    <header class="sd-review-detail-header">
      <a class="sd-review-back" href="${escape(back)}">‹ 이용 후기</a>
      <span class="sd-sub-eyebrow">${occasion}</span>
      <h1>${escape(story.title)}</h1>
      ${story.status === 'fictional' ? '<p class="sd-review-disclosure">디자인 검토를 위해 구성한 가상의 방문 이야기입니다.</p>' : ''}
    </header>
    ${renderGallery(story)}
    <div class="sd-review-detail-copy">
      <p class="sd-review-pull">${escape(story.summary)}</p>
      <p>${escape(story.body)}</p>
    </div>
    <section class="sd-review-planning" aria-labelledby="sdPlanHeading">
      <h2 id="sdPlanHeading">비슷한 자리를 준비하신다면</h2>
      ${occasionLink ? `<a href="${escape(occasionLink)}"><span>모임 안내<strong>${occasion}</strong></span><span aria-hidden="true">↗</span></a>` : ''}
      <a href="${escape(roomLink)}"><span>공간 안내<strong>비슷한 모임에 맞는 룸 찾기</strong></span><span aria-hidden="true">↗</span></a>
      ${courseLink ? `<a href="${escape(courseLink.url)}"><span>함께 볼 코스<strong>${escape(courseLabel(courseLink.course))}</strong><small>${priceText(courseLink.course)}</small></span><span aria-hidden="true">↗</span></a>` : ''}
    </section>
    <section class="sd-review-detail-booking" aria-label="예약 및 문의">
      <h2>수담에서의 모임을 준비하세요</h2>
      <div>
        <a class="sd-sub-button" href="${escape(reservation)}">예약 안내</a>
        <a class="sd-sub-button sd-sub-button--line" href="${escape(reservation + '?type=' + story.occasion + '#consultation')}">모임 상담</a>
      </div>
      <a class="sd-review-phone" href="tel:025584900">전화 문의 · 02-558-4900</a>
    </section>
    ${related.length ? `<section class="sd-review-related" aria-labelledby="sdRelatedHeading">
      <h2 id="sdRelatedHeading">이용 후기 더 보기</h2>
      ${related.map(entry => renderCard(entry, { type: story.occasion, size: 'all', course: 'all' })).join('')}
      <a class="sd-review-back" href="${escape(browseSimilar)}">${occasion} 후기 보기 <span aria-hidden="true">→</span></a>
    </section>` : `<div class="sd-review-related sd-review-related--link">
      <a class="sd-review-back" href="${escape(back)}">이용 후기 목록으로 <span aria-hidden="true">→</span></a>
    </div>`}
  </article>`;
  bindGallery($('.sd-review-detail-gallery', detail), story.photos.length);
}

const list = $('[data-review-results]');
const detail = $('[data-review-detail]');
if (list) setupList(list);
if (detail) setupDetail(detail);
