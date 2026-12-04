import { rooms } from './subpage-content.mjs';

// Coordinates were traced from the reference as schematic blocks, not construction
// dimensions. The source identifies room groups by counts/layout, not individual IDs.
const smallRoomDividers = [795, 933, 1072, 1218, 1344, 1480];
const vipDividers = [697, 824, 951, 1074];
const linkedWallSegments = [[1235, 1320], [1367, 1456], [1503, 1581]];

function label(x, y, name, detail) {
  return `<text class="sd-plan-label" x="${x}" y="${y}">${name}${detail
    ? `<tspan class="sd-plan-label-note" x="${x}" dy="33">${detail}</tspan>` : ''}</text>`;
}

function zone(key, shape, x, y) {
  const room = rooms[key];
  return `<a class="sd-plan-zone sd-plan-zone--${key}" href="#room-${key}" data-plan-room="${key}" aria-label="${room.title}, ${room.capacity}">
      ${shape}
      ${label(x, y, room.name, key === 'masil' || key === 'hongsil' || key === 'vip' ? `각 ${room.capacity}` : room.capacity)}
    </a>`;
}

// The plan marks the three visible movable partitions where they are drawn.
// It does not assign individual numbers or map intermediate Hyangyeon configurations.
export function roomPlanSVG() {
  return `<svg class="sd-plan-map" viewBox="45 36 1956 936" xmlns="http://www.w3.org/2000/svg" role="group" aria-labelledby="sdPlanTitle sdPlanDescription">
    <title id="sdPlanTitle">수담한정식 고객용 룸 배치도</title>
    <desc id="sdPlanDescription">정문은 왼쪽 아래, 로비는 왼쪽, 화장실은 왼쪽 위입니다. 가운데 두 줄은 위쪽 마실과 아래쪽 홍실, 아래쪽 다섯 구획은 귀빈입니다. 로비 옆에 청실, 위쪽 무대 옆에 향연이 있습니다. 가운데 오른쪽 세 구획의 점선은 가변 칸막이입니다. 개별 호수 위치는 표시하지 않았습니다.</desc>
    <rect class="sd-plan-outline" x="145" y="73" width="1827" height="866" rx="3"/>
    <path class="sd-plan-muted" d="M1677 73H1972V939H1478V652H1663V383H1677ZM145 73H398V250H250V338H145ZM145 720H369V939H145ZM1193 651H1478V939H1193Z"/>
    <path class="sd-plan-facility" d="M398 73H490V250H398ZM490 73H669V314H568V251H490Z"/>
    <path class="sd-plan-muted" d="M286 252H347V280H406V316H286Z"/>
    <g aria-hidden="true">
      ${label(443, 150, '남자', '화장실')}
      ${label(579, 153, '여자', '화장실')}
      ${label(338, 361, '카운터')}
      ${label(281, 524, '로비')}
      ${label(1825, 466, '관계자 구역')}
      ${label(1110, 354, '복도')}
      ${label(961, 621, '복도')}
      ${label(1332, 783, '계단')}
    </g>
    ${zone('hyang', '<rect class="sd-plan-shape" x="669" y="73" width="927" height="241"/>', 1142, 174)}
    <rect class="sd-plan-stage" x="677" y="82" width="51" height="222" aria-hidden="true"/>
    <text class="sd-plan-stage-word" x="704" y="181" aria-hidden="true"><tspan x="704">무</tspan><tspan x="704" dy="31">대</tspan></text>
    ${zone('cheong', '<rect class="sd-plan-shape" x="416" y="408" width="189" height="378"/>', 510, 567)}
    ${zone('vip', '<path class="sd-plan-shape" d="M605 651H1193V939H584V786H605Z"/>', 898, 804)}
    <path class="sd-plan-dividers" d="${vipDividers.map(x => `M${x} 651V939`).join('')}" aria-hidden="true"/>
    ${zone('masil', '<rect class="sd-plan-shape sd-plan-shape--open-edge" x="670" y="378" width="932" height="80"/>', 934, 414)}
    ${zone('hongsil', '<rect class="sd-plan-shape sd-plan-shape--open-edge" x="670" y="458" width="932" height="108"/>', 934, 508)}
    <path class="sd-plan-dividers" d="M670 378H1602V566H670ZM670 458H1235M1320 458H1367M1456 458H1503M1581 458H1602 ${smallRoomDividers
      .map(x => `M${x} 378V566`).join('')}" aria-hidden="true"/>
    <a class="sd-plan-zone sd-plan-zone--linked" href="#room-linked" data-plan-room="linked" aria-label="${rooms.linked.name}, ${rooms.linked.capacity}">
      ${linkedWallSegments.map(([from, to]) => `<path class="sd-plan-link-hit" d="M${from} 458H${to}"/><path class="sd-plan-link-wall" d="M${from} 458H${to}"/>`).join('')}
    </a>
    <g class="sd-plan-entrance" aria-hidden="true">
      <path d="M77 885h75m-20-16 20 16-20 16"/>
      <text class="sd-plan-label" x="217" y="899">정문</text>
    </g>
  </svg>`;
}
