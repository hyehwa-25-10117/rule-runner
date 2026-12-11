const SLOTS = [
  { id: "hat", name: "모자" },
  { id: "top", name: "상의" },
  { id: "bottom", name: "하의" },
  { id: "shoes", name: "신발" }
];

const ITEMS = [
  { id: "shirt", art: "shirt", slot: "top", legal: true, name: "교복 셔츠", rule: "제6조 ① 학교에서 지정한 디자인 및 색상의 교복을 착용한다." },
  { id: "polar", art: "polar", slot: "top", legal: true, name: "폴라 티", variants: 3, rule: "제6조 [허용] 동복 착용 시 검은색, 흰색, 회색 폴라 티를 교복 셔츠 대용으로 착용할 수 있습니다." },
  { id: "jacket", art: "jacket", slot: "top", legal: true, name: "활동복", rule: "제6조 [허용] 등하교 시 교복과 공동구매한 활동복을 착용할 수 있습니다." },
  { id: "summer", art: "summer", slot: "top", legal: true, name: "생활복", rule: "제6조 ④ 하복은 지정된 생활복을 착용한다." },
  { id: "pants", art: "pants", slot: "bottom", legal: true, name: "교복 하의", rule: "제6조 ① 학교에서 지정한 디자인 및 색상의 교복을 착용한다." },
  { id: "sneakers", art: "sneakers", slot: "shoes", legal: true, name: "운동화", rule: "제8조 ① 신발은 운동화나 학생 신분에 맞는 신발을 착용한다." },
  { id: "crocs", art: "crocs", slot: "shoes", legal: true, name: "크록스", rule: "제8조 [허용] 크록스를 착용할 경우에는 반드시 뒷축을 올려 안전하게 착용합니다." },
  { id: "cap", art: "cap", slot: "hat", legal: false, name: "모자", rule: "제6조 [허용] 모자 착용은 허용하지 않습니다." },
  { id: "crop", art: "crop", slot: "top", legal: false, name: "줄인 상의", rule: "제6조 ⑤ 교복은 단정히 입되, 모양의 변형은 안 된다." },
  { id: "shorts", art: "shorts", slot: "bottom", legal: false, name: "줄인 하의", rule: "제6조 ⑤ [구체화] 교복 상·하의 길이 줄이기, 하의 주름 변형, 폭 줄이기 등 모양을 변형하여 착용하면 안 됩니다." },
  { id: "slipper", art: "slipper", slot: "shoes", legal: false, name: "슬리퍼", rule: "제8조 ② 안전을 위하여 슬리퍼를 신고 등하교하지 않는다." },
  { id: "heel", art: "heel", slot: "shoes", legal: false, name: "굽 높은 구두", rule: "제8조 ① [구체화] 굽이 높은 구두, 롱부츠, 샌들 등은 착용하지 않습니다." },
  { id: "boot", art: "boot", slot: "shoes", legal: false, name: "롱부츠", rule: "제8조 ① [구체화] 굽이 높은 구두, 롱부츠, 샌들 등은 착용하지 않습니다." },
  { id: "sandal", art: "sandal", slot: "shoes", legal: false, name: "샌들", rule: "제8조 ① [구체화] 굽이 높은 구두, 롱부츠, 샌들 등은 착용하지 않습니다." }
];

const MISSING_RULE = {
  top: "제6조 ① 학교에서 지정한 디자인 및 색상의 교복을 착용한다.",
  bottom: "제6조 ① 학교에서 지정한 디자인 및 색상의 교복을 착용한다.",
  shoes: "제8조 ① 신발은 운동화나 학생 신분에 맞는 신발을 착용한다."
};

const LEGAL_ITEMS = ITEMS.filter((i) => i.legal);
const ILLEGAL_ITEMS = ITEMS.filter((i) => !i.legal);
const ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

const STAGES = [
  { len: 6800, speed: 340 },
  { len: 8800, speed: 440 },
  { len: 11200, speed: 560 }
];
const TOTAL_DIST = STAGES.reduce((s, v) => s + v.len, 0);
const TIME_LIMIT = 70;
const HEARTS = 5;
const STOP_TIME = 2;
const CRACKDOWN_TIME = 5;
const BONUS_TIME = 4;
const SCORE = { legal: 100, illegal: -50, pass: 1000 };

const CHUNKS = {
  one: { w: 60, e: [["L", "g", 0]] },
  air: { w: 60, e: [["L", "a", 0]] },
  high: { w: 60, e: [["L", "h", 0]] },
  stairs: { w: 260, e: [["L", "g", 0], ["L", "a", 100], ["L", "h", 200]] },
  row: { w: 200, e: [["L", "g", 0], ["L", "g", 70], ["L", "g", 140]] },
  arc: { w: 240, e: [["L", "a", 0], ["L", "h", 90], ["L", "a", 180]] },
  sundo: { w: 80, e: [["S", "g", 0]] },
  sundoItem: { w: 80, e: [["S", "g", 0], ["L", "a", 10]] },
  sundo2: { w: 500, e: [["S", "g", 0], ["S", "g", 440]] },
  tempt: { w: 60, e: [["I", "g", 0], ["L", "a", 0]] },
  choice: { w: 60, e: [["L", "g", 0], ["I", "b", 0]] },
  bad: { w: 60, e: [["I", "g", 0]] },
  badAir: { w: 60, e: [["I", "b", 0]] }
};

const POOLS = {
  stage1: { one: 3, air: 3, high: 2, stairs: 2, row: 2, sundo: 2 },
  stage2: { one: 2, air: 2, high: 2, stairs: 2, sundo: 3, sundoItem: 2, tempt: 3, choice: 3, bad: 2, badAir: 1 },
  stage3: { one: 1, air: 1, high: 2, stairs: 2, arc: 1, sundo: 3, sundoItem: 2, sundo2: 2, tempt: 3, choice: 3, bad: 2, badAir: 2 },
  crackdown: { sundo: 2, sundo2: 1 },
  bonus: { row: 3, stairs: 2, arc: 2, air: 1 }
};

const GAPS = {
  stage1: [380, 560],
  stage2: [360, 520],
  stage3: [380, 560],
  crackdown: [260, 360],
  bonus: [80, 160]
};
