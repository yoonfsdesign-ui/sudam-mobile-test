import { rooms } from './subpage-content.mjs';

// The traced positions are shared with the previous plan. The room boundaries
// retain their positions; the drawing simplifies their visual weight.
const smallRoomDividers = [795, 933, 1072, 1218, 1344, 1480];
const vipDividers = [697, 824, 951, 1074];
const linkedWallSegments = [[1235, 1320], [1367, 1456], [1503, 1581]];

function label(x, y, name, style = '') {
  return `<text class="sd-plan-label ${style}" x="${x}" y="${y}">${name}</text>`;
}

function zone(key, shape, x, y, extra = '') {
  const room = rooms[key];
  return `<a class="sd-plan-zone sd-plan-zone--${key}" href="#room-${key}" data-plan-room="${key}" aria-label="${room.title}, ${room.capacity}">
      ${shape}
      ${label(x, y, room.name, 'sd-plan-room-name')}${extra}
    </a>`;
}

export function roomPlanSVG() {
  const vipLines = vipDividers.map(x => `M${x} 662V928`).join('');
  const masilLines = smallRoomDividers.map(x => `M${x} 386V449`).join('');
  const hongsilLines = smallRoomDividers.map(x => `M${x} 467V558`).join('');
  return `<svg class="sd-plan-map" viewBox="66 37 1941 938" xmlns="http://www.w3.org/2000/svg" role="group" aria-labelledby="sdPlanTitle sdPlanDescription">
    <title id="sdPlanTitle">수담한정식 고객용 룸 배치도</title>
    <desc id="sdPlanDescription">정문은 왼쪽 아래, 로비는 왼쪽, 화장실은 왼쪽 위입니다. 가운데 두 줄은 위쪽 마실과 아래쪽 홍실, 아래쪽 다섯 구획은 귀빈입니다. 로비 옆에 청실, 위쪽 무대 옆에 향연이 있습니다. 가운데 오른쪽 세 구획의 점선은 가변 칸막이입니다. 개별 호수 위치는 표시하지 않았습니다.</desc>
    <rect class="sd-plan-outline" x="145" y="73" width="1827" height="866" rx="16"/>
    <g class="sd-plan-landmarks" aria-hidden="true">
      <path class="sd-plan-muted" d="M1677 73H1972V939H1478V652H1663V383H1677ZM145 73H398V250H250V338H145ZM145 720H369V939H145ZM1193 651H1478V939H1193Z"/>
      <path class="sd-plan-facility" d="M398 73H490V250H398ZM490 73H669V314H568V251H490Z"/>
      <path class="sd-plan-muted" d="M286 252H347V280H406V316H286Z"/>
      ${label(527, 143, '화장실', 'sd-plan-place-name')}
      ${label(527, 202, '남 · 여', 'sd-plan-secondary-label')}
      ${label(346, 294, '카운터', 'sd-plan-secondary-label')}
      ${label(275, 539, '로비', 'sd-plan-place-name')}
      ${label(1822, 481, '관계자', 'sd-plan-private-label')}
      ${label(1822, 538, '구역', 'sd-plan-private-label')}
      ${label(1136, 605, '복도', 'sd-plan-place-name')}
      ${label(1328, 791, '계단', 'sd-plan-secondary-label')}
    </g>
    ${zone('hyang', '<rect class="sd-plan-shape" x="669" y="73" width="927" height="241" rx="12"/>', 1142, 170,
      `<path class="sd-plan-expand-mark" d="M1024 242h235m-205-22-30 22 30 22m175-44 30 22-30 22" aria-hidden="true"/>`)}
    <rect class="sd-plan-stage" x="677" y="82" width="51" height="222" rx="7" aria-hidden="true"/>
    ${label(701, 193, '무대', 'sd-plan-stage-word')}
    ${zone('cheong', '<rect class="sd-plan-shape" x="416" y="408" width="189" height="378" rx="12"/>', 510, 593)}
    ${zone('vip', `<path class="sd-plan-shape" d="M605 651H1193V939H584V786H605Z"/><path class="sd-plan-dividers" d="${vipLines}" aria-hidden="true"/>`, 898, 795)}
    ${zone('masil', `<rect class="sd-plan-shape" x="670" y="378" width="932" height="80" rx="9"/><path class="sd-plan-dividers" d="${masilLines}" aria-hidden="true"/>`, 935, 417)}
    ${zone('hongsil', `<rect class="sd-plan-shape" x="670" y="458" width="932" height="108" rx="9"/><path class="sd-plan-dividers" d="${hongsilLines}" aria-hidden="true"/>`, 935, 512)}
    <a class="sd-plan-zone sd-plan-zone--linked" href="#room-linked" data-plan-room="linked" aria-label="${rooms.linked.title}, ${rooms.linked.capacity}">
      ${linkedWallSegments.map(([from, to]) => `<path class="sd-plan-link-hit" d="M${from} 458H${to}"/><path class="sd-plan-link-wall" d="M${from} 458H${to}"/>`).join('')}
    </a>
    <g class="sd-plan-entrance" aria-hidden="true">
      <rect x="166" y="838" width="169" height="91" rx="44"/>
      <path d="M93 885h51m-18-13 18 13-18 13"/>
      ${label(251, 883, '정문', 'sd-plan-entry-name')}
    </g>
  </svg>`;
}
