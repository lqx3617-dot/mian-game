// 六位常客，每人三段，挂在等级门槛上
// 对白里提到的菜必须是游戏里真实存在的菜谱，不能凭空发明
const CUSTOMERS = [
  {
    id: "nurse",
     unlock: 3, fav: "清汤面" ,
    name: "夜班护士",
    tag: "护",
    color: "#7A9BB8",
    lines: [
      { lv: 3, text: [
        "清汤面。",
        "少放点盐就行。",
        "（她把手套摘下来，指节上有一圈压痕）",
      ]},
      { lv: 6, text: [
        "今天连着两个。",
        "有一个没救回来。",
        "……还是清汤面。",
        "你这儿几点收摊？我下夜班路过。",
      ]},
      { lv: 12, text: [
        "换白班了。",
        "以后可能来不了这么晚。",
        "今天想吃点不一样的。",
        "有味道的都行。",
      ]},
    ],
  },
  {
    id: "mechanic",
     unlock: 3, fav: "双拼面" ,
    name: "修车的小伙",
    tag: "修",
    color: "#8A7A66",
    lines: [
      { lv: 3, text: [
        "双拼面。",
        "随便哪两样都行。",
        "……我家没人做饭。",
        "习惯了。",
      ]},
      { lv: 8, text: [
        "今天修了辆老车。",
        "车主是个老头，说这车他开了三十年。",
        "我想我以后也会有辆开三十年的车。",
        "就是不知道那时候谁给我做饭。",
      ]},
      { lv: 14, text: [
        "我租了个能做饭的房子。",
        "昨天第一次自己煮面。",
        "……没你这儿好吃。",
        "但我还是想学。",
      ]},
    ],
  },
  {
    id: "wednesday",
     unlock: 4, fav: "麻辣烫" ,
    name: "每周三的中年人",
    tag: "三",
    color: "#9B7A8A",
    lines: [
      { lv: 4, text: [
        "麻辣烫。",
        "加双份料。",
        "（他吃得很快，像在赶时间）",
      ]},
      { lv: 9, text: [
        "每周三我都来。",
        "我女儿周三有补习班。",
        "等她下课，我在这儿坐着。",
        "……再来一碗。",
      ]},
      { lv: 16, text: [
        "她考上大学了。",
        "九月就走。",
        "以后周三我可能不来了。",
        "今天多点一份，带给她。",
      ]},
    ],
  },
  {
    id: "student",
     unlock: 2, fav: "素三样" ,
    name: "补习班学生",
    tag: "生",
    color: "#6E9B8A",
    lines: [
      { lv: 2, text: [
        "快点快点。",
        "五分钟能好吗。",
        "（书包还挂在肩膀上没放下）",
      ]},
      { lv: 7, text: [
        "模拟考砸了。",
        "我妈说再这样就不让我补了。",
        "……那我就能天天来吃面了。",
        "开玩笑的。",
      ]},
      { lv: 15, text: [
        "考上了。",
        "第一志愿。",
        "今天我想吃全家福。",
        "我请自己。",
      ]},
    ],
  },
  {
    id: "driver",
     unlock: 3, fav: "清汤面" ,
    name: "出租车司机",
    tag: "车",
    color: "#8A8A5E",
    lines: [
      { lv: 3, text: [
        "车停巷口了，别贴条啊。",
        "一碗面，快点。",
        "（他一直在看窗外）",
      ]},
      { lv: 10, text: [
        "今天拉了十七个。",
        "有一个乘客哭了一路。",
        "我没敢问。",
        "下车多给了他十块。",
      ]},
      { lv: 18, text: [
        "不开了。",
        "腰不行。",
        "以后白天来，能坐会儿。",
        "……你这面，我吃了三年。",
      ]},
    ],
  },
  {
    id: "recycler",
     unlock: 5, fav: "素三样" ,
    name: "收废品的老人",
    tag: "收",
    color: "#8A7050",
    lines: [
      { lv: 5, text: [
        "还有吗？",
        "卖不完的也行。",
        "（他把蛇皮袋放在脚边，怕弄脏地）",
      ]},
      { lv: 11, text: [
        "今天收了不少纸壳。",
        "卖了一百二。",
        "（他从口袋里数出一把零钱）",
        "够了。",
      ]},
      { lv: 19, text: [
        "我孙子考上大学了。",
        "学费我出得起。",
        "今天吃碗贵的。",
        "……你别嫌我脏。",
      ]},
    ],
  },
];

function allBeats() {
  const out = [];
  for (let i = 0; i < CUSTOMERS.length; i++) {
    const c = CUSTOMERS[i];
    for (let k = 0; k < c.lines.length; k++) {
      out.push({
        key: c.id + "_" + k,
        customer: c,
        seg: k + 1,
        lv: c.lines[k].lv,
        text: c.lines[k].text,
      });
    }
  }
  out.sort(function (a, b) { return a.lv - b.lv; });
  return out;
}

function pendingBeat(level, seen) {
  const beats = allBeats();
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (b.lv <= level && !seen[b.key]) return b;
  }
  return null;
}

// 当前等级已解锁的常客
function unlockedCustomers(level) {
  return CUSTOMERS.filter(function (c) { return c.unlock <= level; });
}

// 取这位常客当前等级对应的那段话（没到就取最早一段）
function beatFor(customer, level) {
  let best = customer.lines[0];
  for (let i = 0; i < customer.lines.length; i++) {
    if (customer.lines[i].lv <= level) best = customer.lines[i];
    else break;
  }
  return best;
}

// 单局里抽一位常客；30% 概率出现
function pickRegular(level, chance) {
  const pool = unlockedCustomers(level);
  if (!pool.length) return null;
  if (Math.random() > (chance === undefined ? 0.30 : chance)) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

module.exports = { CUSTOMERS, allBeats, pendingBeat, unlockedCustomers, beatFor, pickRegular };