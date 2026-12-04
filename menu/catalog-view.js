import { courses, stages, priceText, courseLabel } from './catalog.js?v=20261130-1';

const list = dishes => `<ul>${dishes.map(dish => `<li>${dish}</li>`).join('')}</ul>`;

const detail = document.querySelector('[data-course-dishes]');
if (detail) {
  const course = courses[detail.dataset.courseDishes];
  detail.innerHTML = stages.map((stage, index) => `
    <section class="sd-course-stage">
      <h3><span aria-hidden="true">0${index + 1}</span> ${stage}</h3>
      ${list(course.dishes[index])}
    </section>`).join('');
}

const comparison = document.querySelector('[data-compare-grid]');
if (comparison) {
  const left = document.querySelector('[data-compare-left]');
  const right = document.querySelector('[data-compare-right]');
  const alert = document.querySelector('[data-compare-alert]');
  const requested = new URLSearchParams(location.search).get('course');
  if (Object.hasOwn(courses, requested)) {
    left.value = requested;
    if (right.value === requested) right.value = requested === 'jinyeon' ? 'sura' : 'jinyeon';
  }

  function draw() {
    const a = courses[left.value];
    const b = courses[right.value];
    const open = new Set([...comparison.querySelectorAll('details[open]')].map(stage => stage.dataset.stage));
    const firstRender = !comparison.firstElementChild;
    alert.hidden = left.value !== right.value;
    comparison.innerHTML = `<div class="sd-course-pair sd-course-pair-header">
      ${[a, b].map(course => `<div><strong>${courseLabel(course)}</strong><span>${priceText(course)}</span></div>`).join('')}
    </div>` + stages.map((stage, index) => `
      <details data-stage="${index}" ${open.has(String(index)) || (firstRender && index === 2) ? 'open' : ''}>
        <summary>${stage}</summary>
        <div class="sd-course-pair">${[a, b].map(course =>
          `<div aria-label="${course.name} ${stage}">${list(course.dishes[index])}</div>`).join('')}</div>
      </details>`).join('');
  }
  [left, right].forEach(select => select.addEventListener('change', draw));
  draw();
}
