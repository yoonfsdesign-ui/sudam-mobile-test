(() => {
  const guide = document.querySelector('#room-guide');
  if (!guide) return;
  const form = guide.querySelector('[data-room-filter]');
  const status = guide.querySelector('[data-room-status]');
  const empty = guide.querySelector('[data-room-empty]');
  const cards = [...guide.querySelectorAll('[data-room-card]')];
  const guests = form.elements.people;
  const purpose = form.elements.purpose;
  const params = new URLSearchParams(location.search);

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

    for (const link of guide.querySelectorAll('a[href*="reservation/"]')) {
      const url = new URL(link.href);
      if (kind) url.searchParams.set('type', kind);
      else url.searchParams.delete('type');
      if (count >= 1 && count <= 999) url.searchParams.set('people', count);
      else url.searchParams.delete('people');
      link.href = url.href;
    }
  }

  const initial = params.get('purpose');
  if ([...purpose.options].some(option => option.value === initial)) purpose.value = initial;
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  form.addEventListener('reset', () => requestAnimationFrame(update));
  form.hidden = false;
  update();
})();
