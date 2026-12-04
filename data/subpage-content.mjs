// Confirmed customer-facing planning information for the test subpages.
export const venue = { rooms: 27, seats: 350, maxGuests: 100 };
export const roomGuidance = '모임의 목적과 인원, 행사 구성에 따라 적합한 공간을 안내해 드립니다. 룸 배정 및 세부 이용 조건은 예약 상담 시 확인해 주세요.';
export const duration = '약 1시간 30분~2시간';
export const durationNote = '고객의 식사 속도와 모임의 흐름에 맞춰 코스를 진행합니다. 모임의 성격과 행사 구성에 따라 소요시간은 달라질 수 있습니다.';
export const optionGuidance = '수담한정식은 각종 행사에 필요한 장비와 세팅을 모임의 규모와 목적에 맞춰 준비해 드립니다. 세부 구성은 사전 상담을 통해 협의하실 수 있습니다.';
export const foodRequests = '알레르기, 못 드시는 음식, 간이나 맵기 조정 요청은 예약 상담 때 알려 주세요. 요청별 조정 가능 여부를 확인해 드립니다.';
export const equipment = ['빔프로젝터 및 스크린', '무선 마이크', '단상(연단)', '접수 테이블', '답례품 테이블', '행사용 명패', '현수막 설치'];
export const equipmentNote = '빔프로젝터 이용 시 노트북은 고객이 개별 준비해 주세요. 행사용 명패와 현수막은 담당 직원이 설치합니다. 이용 가능 여부와 비용은 행사 규모 및 룸 구조에 따라 상담 시 안내합니다.';
export const connections = [5, 6, 7].map(n => `마실${n} + 홍실${n}`);
export const floorPlan = null; // Set to { src, alt } with the verified floor plan, using a site-relative path.
export const rooms = {
  masil:   { name: '마실', title: '마실 1~7', count: 7, max: 4, capacity: '4석', feature: '소형 프라이빗 룸', uses: '가족식사, 소규모 모임', expansion: '마실 5·6·7번은 같은 번호의 홍실과 연결할 수 있습니다.' },
  hongsil: { name: '홍실', title: '홍실 1~7', count: 7, max: 6, capacity: '6석', feature: '소형 프라이빗 룸', uses: '소규모 회식, 점심모임', expansion: '홍실 5·6·7번은 같은 번호의 마실과 연결할 수 있습니다.' },
  linked:  { name: '마실·홍실 연결형', title: '마실·홍실 연결형', max: 10, capacity: '최대 10석', feature: '가변형 프라이빗 공간', uses: '가족모임, 상견례', expansion: '가운데 벽면을 열어 같은 번호의 마실과 홍실을 연결합니다.' },
  vip:     { name: '귀빈', title: '귀빈 1~5', count: 5, max: 12, capacity: '12석', feature: '격식 있는 독립 공간', uses: '임원 미팅, 상견례, VIP 가족행사' },
  cheong:  { name: '청실', title: '청실', count: 1, max: 48, capacity: '최대 48명', feature: '독립 연회 공간', uses: '중규모 가족행사, 단체행사' },
  hyang:   { name: '향연', title: '향연 1~7', count: 7, max: venue.maxGuests, capacity: `확장 시 최대 ${venue.maxGuests}명`, feature: '가변형 대형 연회 공간', uses: '생신잔치, 돌잔치, 웨딩, 단체행사', expansion: '룸 벽면을 열어 모임 규모에 맞게 확장할 수 있습니다.' },
};

export const occasions = {
  birthday: {
    name: '생신잔치', guests: '20~100인', rooms: ['cheong', 'hyang'], courses: ['sura', 'jinyeon'],
    audience: '환갑, 칠순, 팔순, 구순, 부모님 생신', highlight: '현수막·생신상 상담',
    service: '어르신의 식사 속도와 기호를 살피며 코스를 진행합니다.',
    options: ['전용 룸 상담', '기본 현수막 무료 제공 및 문구 변경', '생신상(떡케이크, 과일, 떡 등)', '포토테이블', '빔프로젝터 및 음향장비'],
    note: '생신상, 포토테이블, 행사 장비의 세부 구성은 사전에 협의합니다.',
  },
  baby: {
    name: '돌잔치', guests: '20~100인', rooms: ['cheong', 'hyang'], courses: ['daegam', 'jinyeon'],
    audience: '가족 중심 돌잔치, 일반 돌잔치', highlight: '돌상·촬영 연계',
    service: '돌잡이 등 행사 순서와 가족의 식사 흐름을 함께 고려합니다.',
    options: ['돌상 및 돌잡이 용품', '포토테이블', '답례품 테이블', '전문 또는 연예인 사회자 섭외', '마이크', '빔프로젝터 및 스크린', '사진·동영상 촬영 협력업체 연계'],
    note: '계절에 따른 과일 변경 등 돌상 세부 구성과 비용은 상담 시 확인해 주세요.',
  },
  formal: {
    name: '상견례', guests: '4~12인', rooms: ['masil', 'hongsil', 'linked', 'vip'], courses: ['jinyeon', 'sura'],
    audience: '양가 가족 상견례', highlight: '상견례상 소품·대화 흐름을 살피는 응대',
    service: '양가의 대화 흐름을 살피며 격식 있고 세심하게 코스를 진행합니다.',
    options: ['상견례상 소품 장식', '프라이빗 룸'],
  },
  family: {
    name: '가족모임', guests: `4~${venue.maxGuests}인`, rooms: Object.keys(rooms), courses: ['jinyeon', 'sura'],
    audience: '소규모 가족식사, 부모님과의 식사, 가족외식, 가족 기념일, 명절, 친인척, 대가족 모임', highlight: '인원별 공간·연령대에 맞춘 진행',
    service: '가족의 다양한 연령대와 식사 속도를 살피며 편안하게 코스를 진행합니다.',
    options: ['인원에 맞는 프라이빗 룸', '가변형 룸을 활용한 맞춤 공간', '필요한 행사 구성 및 옵션 상담'],
  },
  group: {
    name: '단체행사·회식', guests: '20~100인', rooms: ['cheong', 'hyang'], extraRooms: ['hongsil'], courses: ['daegam', 'jinyeon'],
    audience: '송년회, 신년회, 동창회, 친목모임, 회식, 정기총회', highlight: '행사 진행 장비·일정 조율',
    service: '행사 순서와 식사 제공 시점을 함께 조율할 수 있도록 상담합니다.',
    options: ['무선 마이크', '빔프로젝터 및 스크린', '단상', '현수막 제작 및 설치', '답례품 테이블'],
  },
  vip: {
    name: '기업 비즈니스', guests: '4~12인', rooms: ['vip', 'masil', 'hongsil', 'linked'], courses: ['jinyeon', 'sura'],
    audience: 'VIP 접대, 임원 미팅, 기업 연회, 세미나', highlight: '미팅 장비·격식 있는 응대',
    service: '중요한 대화와 미팅의 흐름을 살피며 격식 있게 응대합니다.',
    options: ['프라이빗 룸', '빔프로젝터 및 스크린', '미팅 흐름에 맞춘 코스 진행 상담'],
  },
  wedding: {
    name: '하우스웨딩', guests: '20~100인', rooms: ['hyang'], courses: ['jinyeon', 'sura'],
    audience: '스몰웨딩, 가족 중심 결혼식, 결혼 피로연', highlight: '포토테이블·행사 장비 상담',
    service: '예식과 식사 순서에 어울리도록 코스 진행을 상담해 드립니다.',
    options: ['포토테이블', '빔프로젝터 및 스크린', '답례품 테이블', '현수막', '마이크', '단상'],
  },
};

export const service = [
  ['가장 맛있는 순간', '요리마다 적정 온도와 제공 타이밍을 고려하여 음식 본연의 맛을 전합니다.'],
  ['설명까지 맛있는 한정식', '요리에 담긴 이야기와 특징, 맛있게 즐기는 방법을 함께 안내합니다.'],
  ['모임에 맞춘 식사의 흐름', '고객의 식사 속도와 대화의 흐름을 살피며 코스를 진행합니다.'],
  ['한발 앞선 세심한 배려', '고객의 취향과 작은 필요를 살피며 편안한 식사를 위한 서비스를 제공합니다.'],
  ['처음부터 마지막까지 정갈한 상차림', '코스 진행에 맞춰 테이블을 정돈하고 다음 요리를 준비합니다.'],
];

export const dishGuides = {
  '탕평채': ['화합을 상징하는 요리로, 청포묵에 오방색 고명을 곁들입니다.', '청포묵과 고명을 함께 드셔 보세요.'],
  '오색대하찜': ['대하와 채소의 자연스러운 단맛과 식감이 어우러집니다.', '대하와 채소를 한입에 즐겨 보세요.'],
  '궁중 신선로': ['따뜻한 육수와 여러 재료를 함께 즐기는 궁중요리입니다.', '맑은 육수부터 한 숟갈 맛보세요.'],
  '된장찌개': ['직접 담근 된장의 깊은 맛을 느낄 수 있습니다.', '따뜻한 밥과 정갈한 반찬을 함께 즐겨 보세요.'],
  '모둠과일과 매실차': ['모둠과일과 매실차로 식사를 마무리합니다.', '과일을 드신 뒤 매실차로 입안을 산뜻하게 정리해 보세요.'],
};
