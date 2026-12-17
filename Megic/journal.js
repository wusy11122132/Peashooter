const pairs = [
  ['star', 'moon', '星月相照', '你集齐了星星与月亮。最近有什么事，让你既期待又有点没底？'],
  ['fool', 'world', '首尾相逢', '愚者和世界分别代表一段旅程的起点和终点。你最近在开头，还是在收尾？'],
  ['death', 'sun', '破晓', '你抽到了死神和太阳。有没有哪件事结束后，你反而松了口气？']
];

export const secrets = pairs.map(([a,b,name,message]) => ({
  name, message, hint: '让两张相关的大牌在最近八张牌里相遇',
  matches: cards => [a,b].every(id => cards.some(c => c.id === id))
})).concat([
  {name:'三重回响', hint:'连续遇见三张大阿卡纳', message:'三道象征交汇，试着用一个词串起它们。', matches: cards => cards.length >= 3 && cards.slice(-3).every(c => c.arcana === 'major')},
  {name:'同源之流', hint:'连续遇见三张同花色的小牌', message:'同一花色反复出现，最近什么事一直在向你招手？', matches: cards => cards.length >= 3 && cards.at(-1).suit && cards.slice(-3).every(c => c.suit === cards.at(-1).suit)},
  {name:'四方来信', hint:'连续四张小牌集齐四种花色', message:'火、水、风、土都已到场。今天最需要哪一种力量？', matches: cards => new Set(cards.slice(-4).map(c => c.suit).filter(Boolean)).size === 4}
]);

export function collect(deck, saved, recent, additions) {
  const known = new Map(deck.map(c => [c.id,c]));
  const ids = new Set([...saved.ids, ...recent].filter(id => known.has(id)));
  const badges = new Set(saved.badges);
  const window = recent.map(id => known.get(id)).filter(Boolean).slice(-8);
  const found = [];
  for (const id of additions) {
    if (!known.has(id)) continue;
    ids.add(id);
    window.push(known.get(id));
    if (window.length > 8) window.shift();
    for (const secret of secrets) {
      if (!badges.has(secret.name) && secret.matches(window)) {
        badges.add(secret.name);
        found.push(secret);
      }
    }
  }
  return {album:{ids:[...ids], badges:[...badges]}, found};
}

export function summarize(days) {
  return {
    days, cards:days.map(d => d.card),
    completedActions:days.filter(d => d.actionCompleted).length,
    reversed:days.filter(d => d.orientation === '逆位').length
  };
}

export function renderBook(tab, deck, album, journey, artwork) {
  const panel = document.querySelector('#book-content');
  panel.replaceChildren();
  function add(tag, text, parent = panel) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  if (tab === 'album') {
    add('h2', '心象图鉴 · ' + album.ids.length + ' / ' + deck.length);
    add('p','点开已点亮的牌，重读正逆位牌义。');
    for (const suit of ['大阿卡纳','权杖','圣杯','宝剑','星币']) {
      const group = deck.filter(c => (c.arcana === 'major' ? '大阿卡纳' : c.suit) === suit);
      const seen = group.filter(c => album.ids.includes(c.id));
      const section = add('details','');
      section.open = seen.length > 0;
      add('summary',suit + ' · ' + seen.length + ' / ' + group.length,section);
      const grid = add('div','',section);
      grid.className = 'album-grid';
      const detail = add('div','',section);
      detail.setAttribute('aria-live','polite');
      for (const card of group) {
        const button = add('button',seen.includes(card) ? card.name : '✧',grid);
        button.disabled = !seen.includes(card);
        button.insertAdjacentHTML('afterbegin', artwork(button.disabled ? -1 : deck.indexOf(card)));
        button.onclick = () => {
          detail.replaceChildren();
          add('h3',card.name + ' · ' + card.keywords,detail);
          add('p','正位　' + card.upright,detail);
          add('p','逆位　' + card.reversed,detail);
        };
      }
    }
  } else if (tab === 'secrets') {
    add('h2','隐藏星章 · ' + album.badges.length + ' / ' + secrets.length);
    for (const secret of secrets) {
      const unlocked = album.badges.includes(secret.name);
      add('h3',unlocked ? '✦ ' + secret.name : '✧ 未点亮');
      add('p',unlocked ? secret.message : secret.hint);
    }
  } else {
    function report(title, data) {
      add('h2', title + ' · ' + data.cards.length + ' / 7 天');
      add('p','完成 ' + data.completedActions + ' 件小事　正位 ' + (data.cards.length-data.reversed) + ' 张　逆位 ' + data.reversed + ' 张');
      if (!data.days) return add('p',data.cards.map(c => c.name).join(' · '));
      if (!data.days.length) return add('p','抽一张每日牌，留下本周的第一笔。');
      for (const d of data.days) {
        add('div',[d.date.slice(5),d.card.name,d.orientation,d.mood,d.actionCompleted ? '✓' : ''].join('　'));
      }
      const moods = [...new Set(data.days.map(d => d.mood))];
      add('p',moods.length > 1 ? '从「' + moods[0] + '」到「' + data.days.at(-1).mood + '」，哪一刻让你感到变化？' : '带着「' + moods[0] + '」的心情时，什么给了你支持？');
    }
    report('本期心象',summarize(journey.completedDays));
    if (journey.previousSummary) report('上期回顾',journey.previousSummary);
  }
}
