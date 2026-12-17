import { meanings } from './meanings.js';
import { compose, choose, letters, letterNames } from './dialogue.js';
import { collect, secrets, summarize, renderBook } from './journal.js';
export const themes = [
  { id: 'love', label: '人际关系', hint: '想想最近和某个人相处得怎么样' },
  { id: 'work', label: '工作与选择', hint: '关于正在犹豫的方向和下一步' },
  { id: 'mood', label: '此刻心情', hint: '聊聊今天为什么开心或烦恼' },
  { id: 'future', label: '未来方向', hint: '想想接下来有什么打算' },
  { id: 'open', label: '随便问问', hint: '没想好也可以直接抽牌' }
];

export const moods = ['犹豫', '期待', '疲惫', '失落', '好奇'];

export const followUps = [
  '我真正担心的是什么？',
  '我现在可以做什么？',
  '我忽略了什么？'
];

export const DAILY_JOURNEY = [
  { title: '带着什么进入今天', prompt: '先看见此刻随身而来的东西，不急着改变它。' },
  { title: '什么正在消耗我', prompt: '把注意力放回那些悄悄消耗你的部分。' },
  { title: '什么值得被保护', prompt: '今天，为重要的东西留出一点空间。' },
  { title: '我忽略了什么', prompt: '让被略过的感受，有机会重新浮现。' },
  { title: '什么可以稍微放下', prompt: '不必一次放下全部，只松开一点点。' },
  { title: '我已经走过了什么', prompt: '回头看一眼，你已经走过的路也算数。' },
  { title: '接下来想把什么带走', prompt: '从这一周里，挑一件值得带进下一章的东西。' }
];

function dateValue(date) {
  const value = new Date(`${date}T00:00:00Z`).getTime();
  return Number.isNaN(value) ? 0 : value;
}

export function createJourney(startDate, previousSummary = null) {
  return { startDate, completedDays: [], streak: 0, finished: false, summary: null, previousSummary };
}

export function getJourneyDay(journey, date) {
  const elapsed = Math.max(0, Math.floor((dateValue(date) - dateValue(journey.startDate)) / 86400000));
  const day = Math.min(elapsed + 1, 7);
  return { ...DAILY_JOURNEY[day - 1], day, missedDays: Math.max(0, elapsed - journey.completedDays.length) };
}

export function completeJourneyDay(journey, result) {
  if (journey.finished || journey.completedDays.some(item => item.date === result.date)) return journey;
  const completedDays = [...journey.completedDays, result].slice(0, 7);
  const finished = completedDays.length === 7;
  return {
    ...journey,
    completedDays,
    streak: dateValue(result.date) - dateValue(journey.completedDays.at(-1)?.date || result.date) === 86400000 ? journey.streak + 1 : 1,
    finished,
    summary: finished ? summarize(completedDays) : null
  };
}

export const spreads = [
  { id: 'timeline', label: '过去 · 现在 · 未来', hint: '映出事情留下的痕迹、正在发生的波纹，以及尚未显现的方向。', positions: ['过去', '现在', '未来'] },
  { id: 'guidance', label: '状态 · 阻碍 · 建议', hint: '理解当下的处境，并找到一小步可以行动的方向。', positions: ['状态', '阻碍', '建议'] }
];

export const cards = [
  { id: 'fool', name: '愚者', number: '0', symbol: '0', keywords: '起点 · 信任 · 自由', upright: '想试一件新事，可以先做个小样，看看自己喜不喜欢。', reversed: '如果今天就答应，明天得为它腾出多少时间？', annotation: '旅人正要迈步，身旁的小狗也跟着出发了。' },
  { id: 'magician', name: '魔术师', number: 'I', symbol: 'I', keywords: '行动 · 资源 · 创造', upright: '你已经有一些能用上的经验。想想上一次遇到类似的事，你是怎么开始的。', reversed: '同时学好几种方法，很容易忘了原本想解决什么。', annotation: '魔术师举起手杖，另一只手指向地面。' },
  { id: 'high-priestess', name: '女祭司', number: 'II', symbol: 'II', keywords: '直觉 · 静默 · 内在知识', upright: '有些细节你已经注意到了，只是还没想好怎么说。', reversed: '感觉不对劲时，找一个具体例子，看看是哪儿让你不舒服。', annotation: '女祭司手里摊着书，头顶是一弯新月。' },
  { id: 'empress', name: '皇后', number: 'III', symbol: 'III', keywords: '滋养 · 丰盛 · 感受', upright: '花时间照料一件自己喜欢的事，哪怕今天只多做一点。', reversed: '最近忙着照顾别人，自己的哪件事一拖再拖？', annotation: '皇后坐在花丛中，远处能看到城堡。' },
  { id: 'emperor', name: '皇帝', number: 'IV', symbol: 'IV', keywords: '边界 · 结构 · 稳定', upright: '先定好时间和分工，后面就不用每件事都临时商量。', reversed: '给计划留一点余地，临时有变也好调整。', annotation: '皇帝坐在高背椅上，身后是石墙和山峰。' },
  { id: 'hierophant', name: '教皇', number: 'V', symbol: 'V', keywords: '传统 · 学习 · 指引', upright: '有人已经做过类似的事，可以问问他当初最容易在哪一步出错。', reversed: '大家一直这样做，今天还有同样的理由吗？', annotation: '教皇手握权杖，身上穿着正式的礼服。' },
  { id: 'lovers', name: '恋人', number: 'VI', symbol: 'VI', keywords: '选择 · 联结 · 价值', upright: '做选择时，想想哪一种结果更符合你平时看重的东西。', reversed: '嘴上答应得很快，心里却还有顾虑。那部分也值得讲出来。', annotation: '两个人面对面站着，双手握在一起。' },
  { id: 'chariot', name: '战车', number: 'VII', symbol: 'VII', keywords: '意志 · 前进 · 方向', upright: '把今天最想完成的那件事排在前面，其他事会更好安排。', reversed: '越赶越乱时，停下来确认一下目的地。', annotation: '车夫要让两匹马朝同一个方向前进。' },
  { id: 'strength', name: '力量', number: 'VIII', symbol: 'VIII', keywords: '勇气 · 温柔 · 驯服', upright: '遇到难谈的事，可以放慢语速，把自己的想法说完整。', reversed: '一直忍着也会累。发现自己快没耐心时，可以约个时间再谈。', annotation: '画里的女子靠近狮子，手轻轻放在它身上。' },
  { id: 'hermit', name: '隐者', number: 'IX', symbol: 'IX', keywords: '独处 · 寻找 · 真理', upright: '暂时不听别人的意见，试试独自想十分钟。', reversed: '想了几天还在原地打转，可以找个愿意听你说完的人聊聊。', annotation: '隐者独自提着灯，灯光只照亮身前一小段路。' },
  { id: 'wheel', name: '命运之轮', number: 'X', symbol: 'X', keywords: '变化 · 周期 · 转机', upright: '情况有变时，看看原计划里有哪些部分还能用。', reversed: '同样的麻烦又出现了。回想上一次，它是从哪一步开始的？', annotation: '轮子转起来，原本在下面的位置也会转到上面。' },
  { id: 'justice', name: '正义', number: 'XI', symbol: 'XI', keywords: '诚实 · 平衡 · 结果', upright: '做决定前，给每个选项用同一套标准打分。', reversed: '如果这件事发生在朋友身上，你也会这么严格吗？', annotation: '正义一手举剑，一手托着天平。' },
  { id: 'hanged-man', name: '倒吊人', number: 'XII', symbol: 'XII', keywords: '暂停 · 换位 · 放下', upright: '如果一直没进展，试着从另一个人的角度描述这件事。', reversed: '等多久才算等够了？给自己定个重新考虑的日期。', annotation: '倒吊人的视线和站在地上的人正好相反。' },
  { id: 'death', name: '死神', number: 'XIII', symbol: 'XIII', keywords: '结束 · 转化 · 重生', upright: '有件事可能已经告一段落。想想哪些东西值得留下，哪些可以收尾。', reversed: '习惯了原来的安排，舍不得改也很正常。可以一次只改一处。', annotation: '画中的白花让人联想到告别之后的新生活。' },
  { id: 'temperance', name: '节制', number: 'XIV', symbol: 'XIV', keywords: '调和 · 平衡 · 流动', upright: '两种做法都各有好处，可以各取一部分试几天。', reversed: '时间被一件事占满时，哪件事最先被挤掉？', annotation: '天使把水从一个杯子倒进另一个杯子。' },
  { id: 'devil', name: '恶魔', number: 'XV', symbol: 'XV', keywords: '欲望 · 束缚 · 阴影', upright: '留意那些当下很过瘾、过后却总让你后悔的习惯。', reversed: '你已经能认出自己什么时候最容易心软，下次可以提前做点准备。', annotation: '画里的锁链让人想到难以摆脱的习惯。' },
  { id: 'tower', name: '高塔', number: 'XVI', symbol: 'XVI', keywords: '震动 · 真相 · 重建', upright: '计划被打乱时，先看看今天还有哪些事情能照常进行。', reversed: '如果一直担心某个环节出问题，今天就检查那一处。', annotation: '闪电击中了塔顶，下面的石墙仍然可见。' },
  { id: 'star', name: '星星', number: 'XVII', symbol: 'XVII', keywords: '希望 · 疗愈 · 信任', upright: '最近哪件小事让你觉得日子有了点盼头？', reversed: '进展不明显时，拿今天和一个月前比一比。', annotation: '星光下，一个人俯身在水边倒水。' },
  { id: 'moon', name: '月亮', number: 'XVIII', symbol: 'XVIII', keywords: '梦境 · 迷雾 · 直觉', upright: '信息还不够时，可以先保留几种解释。', reversed: '之前担心的事，有哪些已经能查清楚了？', annotation: '月光照着两座塔，水边的小路通向远处。' },
  { id: 'sun', name: '太阳', number: 'XIX', symbol: 'XIX', keywords: '清晰 · 喜悦 · 活力', upright: '有件事做得不错，值得跟在乎你的人分享。', reversed: '即使结果还有瑕疵，也可以为做好的部分高兴一下。', annotation: '太阳照着一整片向日葵，画面里几乎没有阴影。' },
  { id: 'judgement', name: '审判', number: 'XX', symbol: 'XX', keywords: '觉醒 · 回应 · 重生', upright: '回头看一次以前的决定，你现在多知道了什么？', reversed: '反复责怪自己很累。想想当时你能得到的信息有多少。', annotation: '天使吹响号角，画面下方的人抬头望向天空。' },
  { id: 'world', name: '世界', number: 'XXI', symbol: 'XXI', keywords: '完成 · 圆满 · 新循环', upright: '一件事快做完了，把最后要交代的几项列出来就好。', reversed: '如果总觉得还差一点，先写清楚做到什么程度就能结束。', annotation: '花环围成一个完整的圈，中间的人正在跳舞。' }
];
cards.forEach(card => { card.arcana = 'major'; });

const suitDefinitions = [
  { suit:'权杖', element:'火', symbol:'♣', scenes:[
    '木杖顶端长出一簇新叶','披着红斗篷的人手里托着地球仪','岸边的人望着海上的帆船','花环挂在四根木杖之间','几个人手里的木杖交错在一起','骑马的人举着胜利的花环','山顶的人独自握着木杖',
    '几根木杖划过橙色的天空','额头缠着绷带的人还握着木杖','一个人抱着一大捆木杖走路','年轻人抬头看着手里的木杖','骑士骑着马穿过火光','王后手里拿着向日葵','国王握着权杖坐在火光中'
  ]},
  { suit:'圣杯', element:'水', symbol:'♡', scenes:[
    '金杯里的水流向四周','两个人面对面举起杯子','三位朋友一起举杯庆祝','树下的人没有接过身旁递来的杯子','披斗篷的人低头看着倒下的杯子','孩子们身边的杯子里开满鲜花','云里每只杯子都装着不同的东西',
    '远行的人把杯子留在身后','坐着的人面带笑容，身后摆满金杯','一家人抬头看着天边的彩虹','一条鱼从年轻人手里的杯子探出头','骑士在马上端着金杯','王后坐在海边端详杯子','国王身边的海水翻起浪花'
  ]},
  { suit:'宝剑', element:'风', symbol:'⚔', scenes:[
    '剑尖穿过金色的王冠','蒙着眼睛的人交叉握着两把剑','三把剑穿过一颗红心','骑士闭着眼睛躺下休息','一个人在草地上捡起宝剑','船夫载着乘客离开岸边','一个人抱着几把剑回头张望',
    '蒙着眼睛的人站在一圈剑中间','一个人坐在床边，双手捂着脸','天边已经亮了，地上的人还没起身','年轻人双手握剑，看向远处','骑士高举宝剑向前冲','王后坐在白云之间，手中的剑竖得笔直','国王端坐着，手里握着一把剑'
  ]},
  { suit:'星币', element:'土', symbol:'◇', scenes:[
    '一枚金色星币出现在花园里','两枚星币在一个人手中上下翻飞','工匠在石柱上雕刻花纹','坐着的人紧紧抱着星币','两个人坐在彩色玻璃窗外','站着的人把钱分给身边的人','园丁靠着工具打量枝头的星币',
    '工匠正用锤子敲打星币','花园里的人手上停着一只鸟','老人坐在家人和小狗中间','年轻人把星币举到眼前','骑士在马上稳稳托着星币','王后把星币放在膝上','国王坐在丰收的花园里'
  ]}
];
function createMinorArcana() {
  const ranks = ['王牌','二','三','四','五','六','七','八','九','十','侍者','骑士','王后','国王'];
  return suitDefinitions.flatMap(({suit, element, symbol, scenes}) =>
    meanings[suit].map(([keywords, upright, reversed], index) => {
      const rank = ranks[index];
      const court = index >= 10;
      return {
        id: suit + '-' + (court ? rank : index + 1),
        name: suit + rank, number: court ? ['P','K','Q','R'][index-10] : index ? String(index+1) : 'A',
        symbol, suit, element, rank, rankType: court ? 'court' : 'number', arcana: 'minor',
        keywords: keywords + ' · ' + element, upright, reversed,
        annotation: scenes[index] + '。这张牌的关键词是「' + keywords.replace(' · ','」和「') + '」。'
      };
    })
  );
}

cards.push(...createMinorArcana());

export function createSeededRandom(seed = Date.now()) {
  let value = Math.abs(Number(seed)) || 1;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

export function drawCard(deck, random = Math.random, excludedIds = []) {
  const available = deck.filter(card => !excludedIds.includes(card.id));
  const card = available[Math.floor(random() * available.length)];
  const orientation = random() > 0.72 ? '逆位' : '正位';
  return { card, orientation };
}

export function drawSpread(deck, spread, random = Math.random, excludedIds = []) {
  const cardsInSpread = [];
  const usedIds = [...excludedIds];
  for (const position of spread.positions) {
    const drawn = drawCard(deck, random, usedIds);
    cardsInSpread.push({ ...drawn, position });
    usedIds.push(drawn.card.id);
  }
  return { spread, positions: spread.positions, cards: cardsInSpread };
}

export function getEasterEgg(cardIds = []) {
  const sequence = cardIds.map(id => cards.find(c => c.id === id)).filter(Boolean);
  const match = secrets.find(secret => secret.matches(sequence));
  if (match?.name === '三重回响') {
    const variants = [
      '连续抽到了三张大牌。哪一张最像今天的你？',
      '三张都是大牌。看看它们的关键词有没有共同点。',
      '连续三张大牌里，你最想和哪个角色聊一聊？',
      '这三张大牌放在一起，你最先注意到哪张？'
    ];
    const index = cardIds.join('').split('').reduce((total, char) => total + char.charCodeAt(0), 0) % variants.length;
    return variants[index];
  }
  return match?.message || '';
}

const overlookedReplies = [
  '回头看一眼，谁在默默替你省力？',
  '试着找一条和第一印象相反的线索。',
  '想想那句说到一半又咽回去的话。',
  '留意一下，哪些事只有在赶时间时才显得特别重要。',
  '还有一个容易漏掉的选项，维持现状一周再看。',
  '把别人的期待暂时拿开，看看清单上还剩什么。',
  '回忆最近的一次例外。那天有什么不同？',
  '有一项成本容易漏算，就是做完这件事后还要多久才能恢复精力。'
];

const actionPairs = [
  ["想试试新做法，可以先安排十分钟。","给想做的事定个十分钟的计时器，响了就停。"],
  ["今天可以从最容易核实的地方开始。","写下一个还没弄清的问题，找出能回答它的人。"],
  ["有时需要把顾虑说得更具体。","补完这句话「我最担心的是……」。"],
  ["遇到两个都想选的方案，可以先看代价。","给每个选项写一条你愿意承担的代价。"],
  ["如果事情太多，先划掉一项也行。","找出今天可以不做的一件事，把它移出清单。"],
  ["给自己留个改变主意的机会。","在日历上标一天，到时再看看要不要继续。"],
  ["有个例子，别人会更容易听懂。","想好一句「比如上次……」，下次聊天时用得上。"],
  ["可以先看看自己手头有什么。","列出两样现成能用的东西，挑一样试试。"],
  ["挑个不赶时间的时候谈，彼此更容易听进去。","写一句邀请，比如「晚饭后能聊十分钟吗？」。"],
  ["有些事写下来就比较好判断。","把已知的事实和自己的猜测分成两栏。"],
  ["留点时间给那些一直排在最后的事。","在今天的日程里给自己空出十五分钟。"],
  ["比起一次想清楚，有时候做个小实验更快。","选一个明天就能撤销的小改动，试一天。"],
  ["如果你已经很累，先减轻一点负担。","把明天要用的东西放到出门能看见的地方。"],
  ["别急着答应，先看自己的时间够不够。","翻一下这周的日程，找出最忙的一天。"],
  ["可以从最近一次顺利的经历里找办法。","记下上次做对的一步，今天照着再试一次。"],
  ["你也可以先问问有经验的人。","写下你最想请教的一个问题，尽量只用一句话。"],
  ["先把你希望得到的帮助说清楚。","把「帮帮我」改成一个具体请求，比如「能帮我看一下第一段吗？」。"],
  ["想休息的时候，短短几分钟也算数。","离开屏幕两分钟，看看窗外最远的地方。"],
  ["先找一个能独立完成的步骤。","把今天不用等别人回复就能做的事圈出来。"],
  ["可以先写个草稿，明天再决定要不要发。","把想说的话写进备忘录，读一遍，删掉最绕口的那句。"],
  ["如果结果很难预测，就提前想好备用办法。","写一句「如果计划临时取消，我就……」。"],
  ["有时候先说清喜好，商量起来更容易。","给下次见面想一个你真心喜欢的地点。"],
  ["今天做过的小事也值得算进去。","列出今天已经完成的三件事，哪怕只是洗好衣服。"],
  ["给一天定个结束时间。","设一个提醒，到了时间就收起手头的东西。"],
  ["先挑一个能看出效果的地方。","整理一小块桌面，只留下接下来要用的东西。"],
  ["换个说法，也许会更容易开口。","把「你总是」改成「上次那件事让我觉得」，再读一次。"],
  ["找一个自己真的在意的标准。","写下你最看重的一项，比如时间、收入或相处是否轻松。"],
  ["你可以先弄清楚自己的底线。","写下一件这次不愿意让步的事。"],
  ["想不清楚时，先把经过讲一遍。","用三句话写完事情的起因、经过和结果。"],
  ["从最常被打断的地方改起。","把手机调成静音五分钟，专心做完一件小事。"]
];

export function buildReading(card, themeId, mood, followUp, orientation, usedReplies, usedActions, recent, position) {
  const baseText = orientation === '逆位' ? card.reversed : card.upright;
  const actionFollowUp = !position && followUp.includes('做什么');
  const start = hashText([card.id,themeId,mood,orientation].join('|')) % actionPairs.length;
  const recentSets = [usedActions, actionFollowUp && usedReplies].filter(Boolean);
  for (const used of recentSets) if (used.size >= actionPairs.length) used.clear();
  const order = actionPairs.map((_,i) => (start+i)%actionPairs.length);
  const index = order.find(i => recentSets.every(used => !used.has(i)))
    ?? order.find(i => !usedActions?.has(i)) ?? start;
  recentSets.forEach(used => used.add(index));
  const [reply, action] = actionPairs[index];
  const seed = hashText([card.id,themeId,mood,followUp,orientation,position].join('|'));
  const closing = position ? choose(positionPrompts[position],seed,recent)
    : actionFollowUp ? reply
    : followUp.includes('担心') ? '' : choose(overlookedReplies, seed, recent);
  const body = compose({card, theme: themes.some(t => t.id === themeId) ? themeId : 'open',
    mood, base:baseText, worry:followUp.includes('担心'), closing, seed, recent});
  return {
    title: `${card.name} · ${orientation}`,
    body,
    action,
    keywords: card.keywords,
    annotation: card.annotation,
    actionReplyIndex: actionFollowUp ? index : undefined
  };
}

function hashText(value) {
  return [...value].reduce((total, character) => ((total * 31) + character.charCodeAt(0)) >>> 0, 7);
}

const state = { theme: 'open', mood: '好奇', spread: null, drawn: null, history: loadHistory(), usedActionReplies: new Set(), usedActionAdvice: new Set() };

function loadRecent(key) {
  try {
    const lines = JSON.parse(localStorage.getItem('today-heart-' + key));
    if (Array.isArray(lines)) return lines.slice(-64);
  } catch {}
  return [];
}
state.lines = loadRecent('lines');

function today() { return new Date().toLocaleDateString('sv-SE'); }

function loadJourney() {
  try {
    const saved = JSON.parse(localStorage.getItem('today-heart-journey') || 'null');
    if (saved && saved.startDate && Array.isArray(saved.completedDays)) {
      const elapsed = Math.floor((dateValue(today()) - dateValue(saved.startDate)) / 86400000);
      if (elapsed >= 7) {
        const next = createJourney(today(), summarize(saved.completedDays));
        persist('journey', next);
        return next;
      }
      return saved;
    }
  } catch { /* use a fresh journey */ }
  return createJourney(today());
}

state.journey = loadJourney();

function loadAlbum() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem('today-heart-album')); } catch {}
  const journeyCards = [...(state.journey.previousSummary?.cards || []), ...state.journey.completedDays.map(d => d.card)];
  const ids = [...(Array.isArray(saved?.ids) ? saved.ids : []), ...journeyCards.map(c => c.id)];
  const badges = Array.isArray(saved?.badges) ? saved.badges : [];
  return collect(cards, {ids,badges}, [], state.history.map(h => h.id).reverse()).album;
}

state.album = loadAlbum();

function recordCards(draws, theme) {
  persist('lines',state.lines);
  $('#letters').hidden = false;
  $('#message').textContent = '选一个你感兴趣的，每局可以选一次。';
  const recent = state.history.map(h => h.id).reverse();
  const {album, found} = collect(cards, state.album, recent, draws.map(d => d.card.id));
  const count = album.ids.length - state.album.ids.length;
  state.album = album;
  const messages = found.map(secret => '✦ 新星章 · ' + secret.name + '　' + secret.message);
  if (count) messages.unshift('图鉴新点亮 ' + count + ' 张牌');
  $('#reading-easter-egg').textContent = messages.join('　');
  $('#reading-easter-egg').hidden = !messages.length;
  draws.forEach(({card,orientation}) => saveHistory({id:card.id,card:card.name,orientation,theme,date:new Date().toISOString()}));
  renderHistory();
}

function persist(key, value) {
  try { localStorage.setItem('today-heart-' + key, JSON.stringify(value)); }
  catch {
    $('.save-note').textContent = '设备未能保存，本次进度仅在当前页面有效';
    $('.history-panel .panel-heading span:last-child').textContent = '仅当前页面';
  }
}

function saveJourney() { persist('journey', state.journey); }

function renderJourney() {
  const current = getJourneyDay(state.journey, today());
  $('#journey-day').textContent = `7日心象旅程 · 第 ${current.day} 天`;
  $('#journey-streak').textContent = `连续 ${state.journey.streak} 天`;
  const done = state.journey.completedDays.some(item => item.date === today());
  $('#draw-button').disabled = done && !state.spread;
  $('#draw-button span').textContent = state.spread ? '洗牌并选三张' : done ? '今日已完成，可选三牌阵' : '开始洗牌';
  $('#modes').innerHTML = [{ id: 'single', label: '每日一张', note: done ? '今日已完成' : '七日旅程' }, ...spreads].map(mode => {
    const active = mode.id === (state.spread?.id || 'single');
    return `<button class="spread-choice ${active ? 'selected' : ''}" aria-pressed="${active}" data-spread="${mode.id}"><strong>${mode.label}</strong><span>${mode.note || '五选三 · 自由探索'}</span></button>`;
  }).join('');
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem('today-heart-history') || '[]'); } catch { return []; }
}

function saveHistory(item) {
  state.history = [item, ...state.history].slice(0, 8);
  persist('history', state.history);
}

function $(selector) { return document.querySelector(selector); }

function renderThemeOptions() {
  $('#theme-options').innerHTML = themes.map(theme => `<button class="choice ${theme.id === state.theme ? 'selected' : ''}" data-theme="${theme.id}"><strong>${theme.label}</strong><span>${theme.hint}</span></button>`).join('');
  $('#mood-options').innerHTML = moods.map(mood => `<button class="mood ${mood === state.mood ? 'selected' : ''}" data-mood="${mood}">${mood}</button>`).join('');
}

function renderHistory() {
  persist('album', state.album);
  $('[data-book="album"]').textContent = '图鉴 ' + state.album.ids.length + '/78';
  $('[data-book="secrets"]').textContent = '星章 ' + state.album.badges.length + '/' + secrets.length;
  const history = $('#history');
  history.innerHTML = state.history.length ? state.history.map(item => `<li><span>${item.card}</span><small>${item.orientation} · ${item.theme}</small></li>`).join('') : '<li class="empty">抽过的牌会显示在这里</li>';
}

function setPhase(phase) {
  document.body.dataset.phase = phase;
  document.querySelectorAll('[data-phase]').forEach(el => el.hidden = el.dataset.phase !== phase);
}

export function dealChoices(deck, random = Math.random, excluded = []) {
  return drawSpread(deck, { positions: [1, 2, 3, 4, 5] }, random, excluded).cards;
}

function pick(button) {
  if (button.disabled || state.drawn.cards.length >= 3) return;
  const positions = state.spread.positions;
  const chosen = state.drawn.cards;
  const position = positions[chosen.length];
  chosen.push({ ...state.pool[button.dataset.pick], position });
  button.disabled = true;
  button.textContent = position;
  if (chosen.length === positions.length) return drawSpreadView();
  $('#pick-status').textContent = '下一张 · ' + positions[chosen.length];
}

// The illustrated sheets have hand-drawn, slightly uneven borders.
const sheets = [
  {file:'major', x:[0,194,379,564,750,934,1122], y:[0,279,559,838,1089,1402]},
  {file:'minor', x:[0,150,300,450,599,749,899,1049], y:[0,188,375,562,748,912,1081,1274,1499]}
];

export function artwork(index, reversed = false) {
  const sheet = sheets[index >= 22 ? 1 : 0];
  const slot = index < 0 ? 29 : index >= 22 ? index - 22 : index;
  function axis(edges, i) {
    const total = edges.at(-1);
    const size = edges[i+1] - edges[i] - 4;
    return [100*total/size + '%',100*(edges[i]+2)/(total-size) + '%', size];
  }
  const cols = sheet.x.length - 1;
  const [w,x,width] = axis(sheet.x,slot%cols);
  const [h,y,height] = axis(sheet.y,Math.floor(slot/cols));
  return `<span aria-hidden="true" class="painting ${reversed ? 'inverted' : ''}" style="--ratio:${width/height};background-image:url(assets/${sheet.file}.png);background-size:${w} ${h};background-position:${x} ${y}"></span>`;
}

function gallery(draws, focus = -1, reveal = false) {
  return draws.map(({card,position,orientation}, i) => {
    const selected = focus === i;
    const art = artwork(cards.indexOf(card),orientation === '逆位');
    return `<figure class="portrait ${selected ? 'chosen' : ''}" style="--order:${i}">
      <span>${selected ? '✦ ' : ''}${position || '今日一张'}</span>
      <div class="frame">${reveal ? artwork(-1) : ''}${art}</div>
      <figcaption>${card.name}<small>${orientation}</small></figcaption>
    </figure>`;
  }).join('');
}

function restoreSpread() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem('today-heart-spread')); } catch { return; }
  const spread = spreads.find(s => s.id === saved?.id);
  if (!spread || !Array.isArray(saved.draws) || saved.draws.length !== 3) return;
  const draws = saved.draws.map((d,i) => ({
    card:cards.find(c => c.id === d?.id), position:spread.positions[i],
    orientation:d?.orientation === '逆位' ? '逆位' : '正位'
  }));
  if (draws.some(d => !d.card)) return;
  $('#last-spread').innerHTML = gallery(draws,saved.focus);
  $('#last-spread').hidden = false;
}

function draw() {
  $('#followup-options').replaceChildren();
  $('#card-status').textContent = '洗牌中';
  $('.followup-wrap .section-label').textContent = state.spread ? '选一张你最想了解的牌。' : '你想接着聊什么？';
  const excluded = state.history.map(item => item.id);
  if (state.spread) {
    state.pool = dealChoices(cards, Math.random, excluded);
    state.drawn = { type: 'spread', cards: [] };
    $('#pool').innerHTML = state.pool.map((_, i) => `<button data-pick="${i}" aria-label="第 ${i + 1} 张暗牌">${artwork(-1)}</button>`).join('');
    $('#pick-status').textContent = '第一张 · ' + state.spread.positions[0];
    return setPhase('pick');
  }
  state.drawn = { type: 'single', ...drawCard(cards, Math.random, excluded) };
  const { card, orientation } = state.drawn;
  $('.card-stage').innerHTML = gallery([state.drawn], -1, true);
  $('#draw-button').disabled = true;
  setPhase('reveal');
  setTimeout(() => { $('#card-status').textContent = `${card.name} · ${orientation}`; $('#followup-options').innerHTML = followUps.map(text => `<button class="followup" data-followup="${text}">${text}<span>↗</span></button>`).join(''); }, 900);
}

function drawSpreadView() {
  const stage = $('.card-stage');
  stage.innerHTML = gallery(state.drawn.cards, -1, true);
  $('#draw-button').disabled = true;
  setPhase('reveal');
  setTimeout(() => { $('#card-status').textContent = state.spread.label; $('#followup-options').innerHTML = state.drawn.cards.map(({position, card}, i) => `<button class="followup" data-followup="${i}">${position} · ${card.name}<span>↗</span></button>`).join(''); }, 1000);
}

function showReading(followUp) {
  $('[data-action="complete-action"]').hidden = !!state.spread;
  if (state.drawn.type === 'spread') return showSpreadReading(Number(followUp));
  const { card, orientation } = state.drawn;
  const theme = themes.find(item => item.id === state.theme);
  const reading = buildReading(card, state.theme, state.mood, followUp, orientation, state.usedActionReplies, state.usedActionAdvice, state.lines);
  $('#reading-gallery').innerHTML = gallery([state.drawn]);
  $('#reading-title').textContent = reading.title;
  $('#reading-keywords').textContent = reading.keywords;
  $('#reading-body').textContent = reading.body;
  $('#reading-action').textContent = reading.action;
  $('#reading-annotation').textContent = reading.annotation;
  $('#reading-theme').textContent = `${theme.label} · ${state.mood}`;
  const date = today();
  const alreadyDone = state.journey.completedDays.some(item => item.date === date);
  if (!alreadyDone) {
    state.journey = completeJourneyDay(state.journey, { date, card: { id: card.id, name: card.name, element: card.element }, orientation, mood: state.mood, theme: theme.label, followUp, actionCompleted: false });
    saveJourney();
  }
  recordCards([state.drawn], theme.label);
  renderJourney();
  if (state.journey.finished) $('#reading-body').textContent += ' 七日旅程已完成，打开七日周报回顾这一周。';
  setPhase('reading');
}

const positionPrompts = {
  过去: ['回忆第一次遇到类似情形时，你是怎么过来的？','那时的你，给今天留下了什么本领？','曾经管用的办法，今天还合适吗？'],
  现在: ['今天你能决定的部分有多大？','眼前什么事值得你专门空出半小时？','如果只看事实，你现在站在哪一步？'],
  未来: ['你希望一个月后出现什么小变化？','有什么迹象能让你知道自己走对了方向？','哪一步最适合先试走一段再决定？'],
  状态: ['此刻你更需要有人陪，还是独处？','今天哪件事最占心思？','你现在还有几分力气可以自由支配？'],
  阻碍: ['哪条自己定下的规则可以松一松？','最难的一步，有谁曾经走过？','你在等什么条件凑齐才肯开始？'],
  建议: ['怎样把这份提醒变成十分钟内能做的事？','哪一个小调整会让明天轻松些？','从哪里开始，试错的成本最低？']
};

function showSpreadReading(index) {
  const theme = themes.find(item => item.id === state.theme);
  const { card, orientation, position } = state.drawn.cards[index];
  const reading = buildReading(card, state.theme, state.mood, followUps[1], orientation, state.usedActionReplies, state.usedActionAdvice, state.lines, position);
  $('#reading-theme').textContent = `${theme.label} · ${state.mood}`;
  $('#reading-title').textContent = position + ' · ' + card.name;
  $('#reading-keywords').textContent = state.spread.label;
  $('#reading-body').textContent = reading.body;
  $('#reading-annotation').innerHTML = state.drawn.cards.map(({card, orientation, position}, i) =>
    `<article class="spread-reading-item"><span>${position}${i === index ? ' ✦ 重点' : ''}</span><h3>${card.name} · ${orientation}</h3><p>${i === index ? card.annotation : orientation === '逆位' ? card.reversed : card.upright}</p></article>`
  ).join('');
  $('#reading-action').textContent = reading.action;
  const markup = gallery(state.drawn.cards, index);
  $('#reading-gallery').innerHTML = markup;
  $('#last-spread').innerHTML = markup;
  $('#last-spread').hidden = false;
  persist('spread', {id:state.spread.id,focus:index,draws:state.drawn.cards.map(({card,orientation}) => ({id:card.id,orientation}))});
  recordCards(state.drawn.cards, theme.label);
  setPhase('reading');
}

function reset() { state.drawn = null; $('.card-stage').replaceChildren(); renderThemeOptions(); renderJourney(); setPhase('setup'); $('#card-status').textContent = '尚未抽牌'; }

if (typeof document !== 'undefined') {
  restoreSpread(); renderThemeOptions(); renderHistory(); renderJourney(); setPhase('setup');
  $('#letters').addEventListener('click', event => {
    const button = event.target.closest('[data-letter]');
    if (!button || $('#letters').hidden) return;
    const key = button.dataset.letter;
    const options = letters[key];
    const storageKey = 'letter-' + key;
    const recent = loadRecent(storageKey);
    const line = choose(options,Math.floor(Math.random()*options.length),recent);
    $('#message').textContent = letterNames[key] + ' · ' + line;
    $('#letters').hidden = true;
    persist(storageKey,recent);
  });
  $('#pool').addEventListener('click', event => {
    const button = event.target.closest('[data-pick]');
    if (button) pick(button);
  });
  document.addEventListener('click', event => {
    const book = event.target.closest('[data-book]');
    if (book) {
      renderBook(book.dataset.book, cards, state.album, state.journey, artwork);
      $('#book').showModal();
      $('#book').scrollTop = 0;
      return;
    }
    const target = event.target.closest('[data-theme], [data-mood], [data-spread], [data-action], [data-followup]');
    if (!target) return;
    if (target.dataset.theme) { state.theme = target.dataset.theme; renderThemeOptions(); }
    if (target.dataset.mood) { state.mood = target.dataset.mood; renderThemeOptions(); }
    if (target.dataset.spread) { state.spread = target.dataset.spread === 'single' ? null : spreads.find(spread => spread.id === target.dataset.spread); renderJourney(); }
    if (target.dataset.action === 'draw') draw();
    if (target.dataset.action === 'reset') reset();
    if (target.dataset.action === 'complete-action') {
      const item = state.journey.completedDays.find(entry => entry.date === today());
      if (item) { item.actionCompleted = true; if (state.journey.finished) state.journey.summary = summarize(state.journey.completedDays); saveJourney(); target.textContent = '已完成这件小事'; target.disabled = true; }
    }
    if (target.dataset.followup) showReading(target.dataset.followup);
  });
}
