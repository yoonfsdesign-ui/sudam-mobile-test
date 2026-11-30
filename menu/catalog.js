// Transcribed from the supplied Hanjeongsik course menu. Blank cells are omitted.
export const stages = ['전채 요리', '찬 요리', '따뜻한 요리', '식사', '후식'];
const appetizer = ['죽과 물김치', '샐러드', '해파리냉채'];
const abaloneAppetizer = ['전복죽과 물김치', '샐러드', '해파리냉채'];

export const courses = {
  seonbi: {
    name: '선비상', price: 40000,
    dishes: [
      appetizer,
      ['탕평채', '회무침', '잡채'],
      ['삼색전', '단호박선(홍합선)', '계절탕', '보쌈', '코다리(칠게탕수)', '관자탕수', '불고기'],
      ['식사'],
      ['과일, 매실차'],
    ],
  },
  daegam: {
    name: '대감상', price: 50000,
    dishes: [
      appetizer,
      ['탕평채', '회무침', '활어회(2)'],
      ['삼색전', '단호박선(홍합선)', '새우튀김', '계절탕', '보쌈', '떡갈비', '관자볶음', '대구탕수'],
      ['식사'],
      ['과일, 매실차'],
    ],
  },
  jinyeon: {
    name: '진연상', price: 62000,
    dishes: [
      appetizer,
      ['탕평채', '회무침', '활어회(3)'],
      ['삼색전', '궁중 신선로', '대하선', '보쌈', '갈비찜', '수삼튀김(더덕구이)', '관자볶음', '대구탕수'],
      ['식사'],
      ['과일, 매실차'],
    ],
  },
  sura: {
    name: '수라상', price: 82000,
    dishes: [
      abaloneAppetizer,
      ['탕평채', '활어회(광어, 연어)'],
      ['사색전', '궁중 신선로', '대하선', '활전복구이', '갈비찜', '수삼튀김', '메로구이', '로스편채'],
      ['보리굴비와 식사'],
      ['모둠과일과 매실차'],
    ],
  },
  yongwang: {
    name: '용왕상', price: 120000,
    dishes: [
      abaloneAppetizer,
      ['탕평채', '활어회(광어, 연어)'],
      ['사색전', '궁중 신선로', '대하선', '활전복구이', '랍스터 회, 찜', '배숙갈비찜', '수삼튀김', '메로구이', '로스편채'],
      ['보리굴비와 식사'],
      ['모둠과일과 매실차'],
    ],
  },
  damjeongsik: {
    name: '담정식', price: 29000, condition: '평일 점심',
    dishes: [
      appetizer,
      ['탕평채', '회무침', '잡채'],
      ['계절전', '보쌈', '코다리(칠게탕수)', '불고기'],
      ['식사'],
      ['매실차'],
    ],
  },
};

export const priceText = course => `1인 ${course.price.toLocaleString('ko-KR')}원`;
export const courseLabel = course => course.condition ? `${course.name} (${course.condition})` : course.name;
