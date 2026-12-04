(() => {
  const guide = document.querySelector('#room-guide');
  if (!guide) return;
  const form = guide.querySelector('[data-room-filter]');
  const status = guide.querySelector('[data-room-status]');
  const empty = guide.querySelector('[data-room-empty]');
  const cards = [...guide.querySelectorAll('[data-room-card]')];
  const planLinks = [...guide.querySelectorAll('[data-plan-room]')];
  const planDetails = new Map([...guide.querySelectorAll('[data-plan-detail]')].map(template => [template.dataset.planDetail, template]));
  const planSelection = guide.querySelector('[data-plan-selection]');
  const planStatus = guide.querySelector('[data-plan-status]');
  const viewport = guide.querySelector('[data-plan-viewport]');
  const zoomControls = guide.querySelector('[data-plan-zoom-controls]');
  const zoomButtons = [...zoomControls.querySelectorAll('button')];
  const guests = form.elements.people;
  const purpose = form.elements.purpose;
  const params = new URLSearchParams(location.search);
  let selectedCard;

  function update() {
    const count = Number(guests.value);
    const kind = purpose.value;
    const active = Boolean(count || kind);
    const matches = cards.filter(card => {
      const fits = !count || count <= Number(card.dataset.roomMax);
      const fitsPurpose = !kind || card.dataset.roomPurposes.split(' ').includes(kind);
      card.hidden = !(fits && fitsPurpose);
      return !card.hidden;
    });
    status.textContent = !active ? '' : matches.length
      ? `조건에 맞는 공간 후보 ${matches.length}개를 찾았습니다.`
      : '두 조건에 모두 맞는 공간 후보가 없습니다. 인원 또는 목적을 바꾸거나 가능한 공간을 상담해 주세요.';
    empty.hidden = matches.length > 0;

    const matchingIds = new Set(matches.map(card => card.id));
    for (const link of planLinks) {
      const id = `room-${link.dataset.planRoom}`;
      const matchesFilter = matchingIds.has(id);
      link.classList.toggle('is-plan-match', active && matchesFilter);
      link.classList.toggle('is-outside-filter', active && !matchesFilter);
      if (id === selectedCard?.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    if (selectedCard) {
      const title = selectedCard.querySelector('h4').textContent;
      const matchesFilter = matchingIds.has(selectedCard.id);
      planStatus.classList.toggle('sd-plan-status--announcement', matchesFilter);
      planStatus.textContent = matchesFilter
        ? `${title} 공간 정보를 표시했습니다.`
        : `${title}은 현재 추천 조건에 포함되지 않습니다.`;
    }

    for (const link of guide.querySelectorAll('a[href*="reservation/"]')) {
      const url = new URL(link.href);
      if (kind) url.searchParams.set('type', kind);
      else url.searchParams.delete('type');
      if (count >= 1 && count <= 999) url.searchParams.set('people', count);
      else url.searchParams.delete('people');
      link.href = url.href;
    }
  }

  for (const link of planLinks) {
    link.setAttribute('aria-controls', planSelection.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const card = cards.find(item => item.id === `room-${link.dataset.planRoom}`);
      const template = planDetails.get(link.dataset.planRoom);
      if (!card || !template) return;
      event.preventDefault();
      selectedCard = card;
      planSelection.replaceChildren(template.content.cloneNode(true));
      planSelection.hidden = false;
      update();
      if (planSelection.getBoundingClientRect().top > window.innerHeight - 180) {
        planSelection.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
  }

  for (const button of zoomButtons) {
    button.addEventListener('click', () => {
      const centre = (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
      viewport.style.setProperty('--sd-plan-scale', button.dataset.planZoom);
      viewport.classList.toggle('is-zoomed', button.dataset.planZoom !== '1');
      viewport.scrollLeft = centre * viewport.scrollWidth - viewport.clientWidth / 2;
      for (const control of zoomButtons) control.setAttribute('aria-pressed', String(control === button));
    });
  }

  const initial = params.get('purpose');
  if ([...purpose.options].some(option => option.value === initial)) purpose.value = initial;
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  form.addEventListener('reset', () => requestAnimationFrame(update));
  form.hidden = false;
  zoomControls.hidden = false;
  update();
})();
