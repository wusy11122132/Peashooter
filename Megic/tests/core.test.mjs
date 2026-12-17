import test from 'node:test';
import assert from 'node:assert/strict';
import { cards, drawCard, drawSpread, spreads, buildReading, createSeededRandom, getEasterEgg, DAILY_JOURNEY, createJourney, completeJourneyDay, getJourneyDay } from '../app.js';

test('七日旅程从指定日期开始并提供固定的每日内容', () => {
  const journey = createJourney('2026-08-27');
  assert.equal(journey.startDate, '2026-08-27');
  assert.equal(getJourneyDay(journey, '2026-08-27').day, 1);
  assert.equal(DAILY_JOURNEY.length, 7);
  assert.equal(DAILY_JOURNEY[0].title, '带着什么进入今天');
});

test('错过的日期不会补回，下一次打开直接进入对应日期', () => {
  const journey = createJourney('2026-08-27');
  assert.equal(getJourneyDay(journey, '2026-08-29').day, 3);
  assert.equal(getJourneyDay(journey, '2026-08-29').missedDays, 2);
});

test('每日完成后锁定结果，完成第七天后生成周总结并开启新旅程', () => {
  let journey = createJourney('2026-08-27');
  for (let index = 0; index < 7; index += 1) {
    journey = completeJourneyDay(journey, {
      date: ['2026-08-27', '2026-08-28', '2026-08-29', '2026-08-30', '2026-08-31', '2026-09-01', '2026-09-02'][index],
      card: { id: `card-${index}`, name: `牌${index}`, element: '火' },
      orientation: index === 0 ? '逆位' : '正位',
      mood: '好奇',
      actionCompleted: index < 3
    });
  }
  assert.equal(journey.completedDays.length, 7);
  assert.equal(journey.summary.completedActions, 3);
  assert.equal(journey.completedDays[0].date, '2026-08-27');
  assert.equal(journey.streak, 7);
  assert.equal(journey.finished, true);
});

test('牌库包含完整二十二张大阿卡纳牌', () => {
  assert.equal(cards.filter(card => card.arcana === 'major').length, 22);
  assert.equal(cards[0].name, '愚者');
});

test('牌库包含完整七十八张塔罗牌和四种元素', () => {
  assert.equal(cards.length, 78);
  assert.deepEqual(new Set(cards.filter(card => card.arcana === 'minor').map(card => card.element)), new Set(['火', '水', '风', '土']));
  assert.equal(cards.filter(card => card.arcana === 'minor').length, 56);
});

test('四个牌组各有十张数字牌和四张宫廷牌', () => {
  for (const suit of ['权杖', '圣杯', '宝剑', '星币']) {
    const suitCards = cards.filter(card => card.suit === suit);
    assert.equal(suitCards.length, 14);
    assert.equal(suitCards.filter(card => card.rankType === 'number').length, 10);
    assert.deepEqual(suitCards.filter(card => card.rankType === 'court').map(card => card.rank), ['侍者', '骑士', '王后', '国王']);
  }
});

test('同一个随机种子会产生稳定的牌面和正逆位', () => {
  const first = drawCard(cards, createSeededRandom(42));
  const second = drawCard(cards, createSeededRandom(42));
  assert.deepEqual(first, second);
  assert.ok(first.card.name);
  assert.ok(['正位', '逆位'].includes(first.orientation));
});

test('抽牌可以排除已经出现过的牌', () => {
  const first = drawCard(cards, createSeededRandom(4));
  const second = drawCard(cards, createSeededRandom(4), [first.card.id]);
  assert.notEqual(first.card.id, second.card.id);
});

test('三牌阵提供两种真实牌位并抽出三张不重复的牌', () => {
  assert.deepEqual(spreads.map(spread => spread.id), ['timeline', 'guidance']);
  const result = drawSpread(cards, spreads[0], createSeededRandom(7));
  assert.equal(result.cards.length, 3);
  assert.equal(new Set(result.cards.map(item => item.card.id)).size, 3);
  assert.deepEqual(result.positions, ['过去', '现在', '未来']);
});

test('解读会根据主题、状态、牌面和追问变化', () => {
  const reading = buildReading(cards[0], 'work', '犹豫', '我现在可以做什么？', '正位');
  assert.match(reading.title, /愚者/);
  assert.match(reading.body, /工作|开始|迈出/);
  assert.ok(reading.action.length > 8);
});

test('解读会组合不同的神秘开场与心情回应', () => {
  const first = buildReading(cards[0], 'work', '犹豫', '我忽略了什么？', '正位').body;
  const second = buildReading(cards[0], 'mood', '疲惫', '我忽略了什么？', '正位').body;
  assert.notEqual(first, second);
  assert.ok(first.split(' ').length >= 3);
});

test('行动追问的收束文案会随上下文变化且保持稳定', () => {
  const first = buildReading(cards[0], 'work', '犹豫', '我现在可以做什么？', '正位').body;
  const same = buildReading(cards[0], 'work', '犹豫', '我现在可以做什么？', '正位').body;
  const different = buildReading(cards[1], 'love', '期待', '我现在可以做什么？', '逆位').body;
  assert.equal(first, same);
  assert.notEqual(first, different);
});

test('行动追问在三十次连续使用中不会重复收束文案', () => {
  const used = new Set();
  const replies = new Set();
  for (let index = 0; index < 30; index += 1) {
    const reading = buildReading(cards[index % cards.length], 'work', ['犹豫', '期待', '疲惫', '失落', '好奇'][index % 5], '我现在可以做什么？', index % 2 ? '逆位' : '正位', used);
    replies.add(reading.body);
  }
  assert.equal(replies.size, 30);
});

test('行动建议在三十次连续使用中不会重复', () => {
  const used = new Set();
  const advice = new Set();
  for (let index = 0; index < 30; index += 1) {
    const reading = buildReading(cards[index % cards.length], 'work', '好奇', '我现在可以做什么？', '正位', new Set(), used);
    advice.add(reading.action);
  }
  assert.equal(advice.size, 30);
});

test('每张牌都提供牌面注释', () => {
  assert.ok(cards.every(card => card.annotation && card.annotation.length > 10));
});

test('特殊牌面组合会触发彩蛋', () => {
  assert.match(getEasterEgg(['star', 'moon']), /星星与月亮/);
  assert.match(getEasterEgg(['fool', 'world']), /旅程/);
});

test('连续大阿卡纳彩蛋会随牌面组合变化', () => {
  const messages = new Set([
    getEasterEgg(['fool', 'magician', 'empress']),
    getEasterEgg(['emperor', 'lovers', 'chariot']),
    getEasterEgg(['strength', 'hermit', 'wheel'])
  ]);
  assert.ok(messages.size > 1);
});

test('五选三的暗牌不重复，排除最近牌迹且洗牌结果可复现', async () => {
  const { dealChoices } = await import('../app.js');
  const recent = cards.slice(0, 8).map(card => card.id);
  const deal = () => dealChoices(cards, createSeededRandom(21), recent);
  const pool = deal();
  assert.equal(pool.length, 5);
  assert.equal(new Set(pool.map(item => item.card.id)).size, 5);
  assert.ok(pool.every(item => !recent.includes(item.card.id)));
  assert.deepEqual(pool, deal());
});

import { collect, summarize } from '../journal.js';

test('图鉴跨局累计，星章只弹一次，四花色按顺序判定', () => {
  const first = collect(cards,{ids:[],badges:[]},['moon'],['star','权杖-1','圣杯-1']);
  assert.deepEqual(first.album.badges,['星月相照']);
  const next = collect(cards,first.album,['moon','star','权杖-1','圣杯-1'],['宝剑-1','星币-1']);
  assert.deepEqual(next.found.map(s=>s.name),['四方来信']);
  assert.equal(next.album.ids.length,6);
  assert.equal(getEasterEgg(['权杖-1','圣杯-1','宝剑-1']),'');
  assert.match(getEasterEgg(['权杖-1','权杖-2','权杖-3']),/花色/);
});

test('相隔超过八张不触发双牌彩蛋', () => {
  const recent = ['moon',...cards.slice(22,29).map(c=>c.id)];
  assert.ok(!collect(cards,{ids:[],badges:[]},recent,['star']).album.badges.includes('星月相照'));
});

test('断签重计连续天数，周报按实际打卡统计', () => {
  let journey = createJourney('2026-12-01');
  for (const date of ['2026-12-01','2026-12-03']) {
    journey = completeJourneyDay(journey,{date,card:cards[0],orientation:'逆位',actionCompleted:false});
  }
  journey.completedDays[1].actionCompleted=true;
  assert.equal(journey.streak,1);
  assert.equal(summarize(journey.completedDays).completedActions,1);
  assert.equal(summarize(journey.completedDays).reversed,2);
});

import { choose, letters } from '../dialogue.js';
import { themes, followUps, moods } from '../app.js';

test('56 张小牌各有正逆位，逆位正文和注释不重复正位原句', () => {
  const minor = cards.filter(c => c.arcana === 'minor');
  assert.equal(new Set(minor.flatMap(c => [c.upright,c.reversed])).size,112);
  for (const c of minor) {
    const r = buildReading(c,'open','好奇',followUps[1],'逆位');
    assert.ok(r.body.includes(c.reversed));
    assert.ok(!(r.body+r.annotation).includes(c.upright));
  }
});

test('全牌库主题追问组合无缺词，每段至多一个问号', () => {
  for (const card of cards) for (const theme of themes) for (const mood of moods)
    for (const follow of followUps) for (const orientation of ['正位','逆位']) {
      const {body} = buildReading(card,theme.id,mood,follow,orientation);
      assert.doesNotMatch(body,/undefined|null/);
      assert.ok(body.split('？').length <= 2,body);
    }
});

test('同类信件在读完一轮前不重复，读完后不连着收到同一封', () => {
  for (const lines of Object.values(letters)) {
    const recent = [];
    const first = lines.map(() => choose(lines,0,recent));
    assert.equal(new Set(first).size,8);
    assert.notEqual(choose(lines,7,recent),first.at(-1));
  }
});
