const groups = {
  place: ['地点', '褐', '楼层、房间、桌位等可以指认的位置。'],
  person: ['人物', '蓝', '姓名或已见过的称呼，未查明的名字不提前出现。'],
  item: ['物品', '绿', '能拿取或查看的东西，如啤酒、托盘。'],
  action: ['行为', '红', '有对象和结果的动作，如灌醉。进入、退出、上楼不算。'],
  job: ['职业', '黄', '身份与职业，如战士、盾卫。'],
  group: ['组织', '紫', '队伍、王室等有名称的团体。'],
  other: ['其他', '白', '在正文中点白词，可填任意格。不设白格，仍须符合证据。']
}

const vocabulary = {
  place: ['酒馆', '前桌', '二楼'],
  person: ['艾尔', '克里斯汀', '壮汉', '海因茨', '瘦个子', '红胡子矮人', '黑发青年', '金发少年', '长发精灵', '崔斯特', '乔瑟夫', '金利', '乔斯达'],
  item: ['啤酒', '托盘', '酒杯', '药水瓶', '信件', '药水', '腰包', '缩小药水', '盔甲'],
  action: ['灌醉', '杀死', '偷窃'],
  job: ['寻林客', '战士', '盾卫', '神官', '魔法师'],
  group: ['闪光小队', '王室'],
  other: ['扳手腕', '金发', '矮人', '紫眸']
}
const wordGroup = new Map(Object.entries(vocabulary).flatMap(([group, words]) => words.map(word => [word, group])))

const sources = {
  hall: { who: '大厅', art: 'tavern', line: '[酒馆]里，庆功的酒客还在欢呼。' },
  serve: { who: '邻桌的酒客', art: 'hall', time: [8.15, 10.48], line: '“[艾尔]小姐，来对这边笑一个！”' },
  mug: { who: '端着托盘的侍女', art: 'hall', time: [10.55, 11.68], line: '“您的[啤酒]。”' },
  call: { who: '另一位酒客', art: 'hall', time: [11.70, 14.25], line: '“你给我闪开，挡着我看[艾尔]了！”' },
  cheer: { who: '起哄的酒客', art: 'elf', time: [15.94, 18.62], line: '“再来一个，变[金发]试试！”' },
  hair: { who: '长发精灵', art: 'elf', time: [19.08, 25.16], line: '“我就知道你们喜欢[克里斯汀]的发色，金色可不适合[寻林客]在野外隐蔽啊。”', action: '[长发精灵]微笑着望向起哄的酒客。' },
  dare: { who: '醉醺醺的壮汉', art: 'duel', time: [28.22, 34.65], tag: '壮汉', line: '“[海因茨]呢？我要和他比[扳手腕]，他怎么就跑了！真是一点[战士]的荣耀都没有的家伙！”', action: '醉醺醺的[壮汉]拍着桌子朝前桌大喊。' },
  loss: { who: '邻桌的瘦个子', art: 'reply', time: [34.66, 36.36], tag: '瘦个子', line: '“你早就输给[海因茨]了……”', action: '[瘦个子]转向[壮汉]，笑着答道。' },
  boast: { who: '红胡子矮人', art: 'toast', time: [41.62, 45.04], tag: '红胡子矮人', line: '“还有谁！这次的[扳手腕]冠军是我的了！”', action: '[红胡子矮人]举起[酒杯]，朝大厅里的酒客喊话。' },
  point: { who: '邻桌的瘦个子', art: 'point', time: [36.36, 39.55], tag: '瘦个子', line: '“……他都被他们小队的[盾卫][灌醉|灌趴下]，去[二楼]休息了。”', action: '[瘦个子]伸出手臂，指向画面右侧的楼梯。' },
  poster: { who: '庆功告示', line: '庆祝[闪光小队]的成立，[酒馆]全场[啤酒] 88 折。', pos: [9, 13] },
  maid: { who: '送酒的侍女', line: '酒客们朝端[托盘]的姑娘喊“[艾尔]小姐”。她放下两杯[啤酒]就走了。', pos: [15, 41] },
  dark: { who: '黑发青年', tag: '黑发青年', line: '“[海因茨]刚才还坐在这儿。你听见邻桌在吵什么了吗？”', action: '[黑发青年]朝[前桌]的空座努了努嘴。', pos: [29, 70] },
  elf: { who: '长发精灵', tag: '长发精灵', line: '[长发精灵]坐在[前桌]，握着一杯[啤酒]。刚才她打了两次响指，长发变成了[金发|金色]。', pos: [45, 62] },
  dwarf: { who: '红胡子矮人', tag: '红胡子矮人', line: '[红胡子矮人]高举[酒杯]：“还有谁！这次的[扳手腕]冠军是我的了！”', pos: [68, 44] },
  fair: { who: '金发少年', tag: '金发少年', line: '“谁敢跟他们队的[盾卫]拼酒？连老板都劝他慢点喝。”', action: '[金发少年]坐在[前桌]，捧着[酒杯]笑了。', pos: [86, 71] },
  door: { who: '木门', line: '门紧闭着。大厅的喧闹声盖过了别的动静。', pos: [84, 19] },
  quiver: { who: '森林箭袋', floor: 2, line: '翻倒的矮凳旁斜靠着一只藤叶纹皮箭袋，里面插着墨绿箭羽。', pos: [20, 48] },
  bottles: { who: '两只药水瓶', floor: 2, line: '地板上放着两只完整的[药水瓶]，瓶塞都已打开；其中一只已经喝光，另一只还剩少许绿色液体，正从瓶口淌出。', pos: [22, 76] },
  armor: { who: '散落的盔甲', floor: 2, line: '凌乱的房间内，至少两套拆散的[盔甲]散落一地：一组特别粗短宽厚，另一组明显细长狭窄。', pos: [93, 49] },
  cord: { who: '细绳与金属握柄', floor: 2, line: '他手中的绳子极细，像是某种弓弦，却异常坚韧；男子只敢攥住两端的金属，生怕割伤手掌——金属柄上刻着“[崔斯特]”。', pos: [47, 50] },
  attacker: { who: '红发紫眸男子', floor: 2, line: '骑在身下人背上的红发男子，[紫眸|紫色眼眸]中尽是狠戾之色。手臂覆着偏宽不合身的钢护臂；红发散开后，露出一张与身下人有七八分相似的脸。他正试图用细绳[杀死]身下的人。', pos: [62, 24] },
  letter: { who: '怀中露出的卷信', floor: 2, action: '男子用力过猛，一卷[信件]从他深绿衣襟中挤出上半截。', line: '调皮鬼[乔瑟夫]，如果我回来后，你的变身药剂依然制作不过关，还敢[偷窃]别人的成品糊弄我，那我就要让[金利]把你摁在盾牌上，狠狠地抽你的屁股。你的哥哥——成功的[魔法师]、[闪光小队]的成员、独自成功制作了六瓶[药水]并获[王室]嘉奖的[乔斯达]', pos: [53.5, 35.5] },
  victim: { who: '被压制的红发男子', floor: 2, line: '身下的红发[矮人|侏儒]身体粗壮，面色红得发紫，短小的双手无力地抓着对方偏宽的钢护臂；嘴角泛出的鲜血与胡须上的绿色液体混在一起。', pos: [46, 67] },
  outside_priest: { who: '酒馆门外 · 金发神官', line: '一位[金发][神官]将[酒馆]厚木门推开少许，回头看向同伴的[紫眸]笑道：“就不该和那群贵族耽误那么长时间，特别是那个发言冗长的老家伙，我已经在脑子里[杀死]他无数次了。”' },
  outside_mage: { who: '酒馆门外 · 红发魔法师', line: '跟在她身后的红发[魔法师]一边皱眉翻找自己的[腰包]，一边翻了个白眼吐槽道：“你是酒瘾又犯了吧。”' },
  waist_bag: { who: '魔法师的腰包', line: '腰包内装满了施法材料。内侧有六个槽，只有四个槽各放着一瓶[药水]：龙息药水、生命药剂、转化合剂、炽火胶。另外两格已经空了。' },
  outside_gift: { who: '红发魔法师 · 辨认药瓶', line: '红发[魔法师]接过[药水瓶]，打开嗅了嗅，惊讶地道：“这正是我丢失的[缩小药水]，你在哪里找到的？”' }
}
const act2Blanks = {
  q1_actor: { group: 'person', answers: ['乔瑟夫'] },
  q1_place_1: { group: 'place', answers: ['酒馆'] },
  q1_place_2: { group: 'place', answers: ['二楼'] },
  q1_action: { group: 'action', answers: ['杀死'] },
  q1_target: { group: 'person', answers: ['海因茨'] },
  q2_actor: { group: 'person', answers: ['乔瑟夫'] },
  q2_org: { group: 'group', answers: ['闪光小队'] },
  q2_action: { group: 'action', answers: ['偷窃'] },
  q2_owner: { group: 'person', answers: ['乔斯达'] },
  q2_item: { group: 'item', answers: ['药水'] },
  q3_org: { group: 'group', answers: ['闪光小队'] },
  q3_p1: { group: 'person' }, q3_j1: { group: 'job' },
  q3_p2: { group: 'person' }, q3_j2: { group: 'job' },
  q3_p3: { group: 'person' }, q3_j3: { group: 'job' },
  q3_p4: { group: 'person' }, q3_j4: { group: 'job' },
  q3_p5: { group: 'person' }, q3_j5: { group: 'job' }
}
const act2PairSlots = [['q3_p1', 'q3_j1'], ['q3_p2', 'q3_j2'], ['q3_p3', 'q3_j3'], ['q3_p4', 'q3_j4'], ['q3_p5', 'q3_j5']]
const act2Pairs = new Set(['海因茨|战士', '乔斯达|魔法师', '克里斯汀|神官', '崔斯特|寻林客', '金利|盾卫'])
const act2Questions = [
  {
    title: '1. 案发经过',
    rows: [[{ blank: 'q1_actor' }, '在', { blank: 'q1_place_1' }, { blank: 'q1_place_2' }, { blank: 'q1_action' }, '了', { blank: 'q1_target' }]]
  },
  {
    title: '2. 动机与手段',
    rows: [[{ blank: 'q2_actor' }, '杀人的目的是混入', { blank: 'q2_org' }, '，为此他', { blank: 'q2_action' }, '了', { blank: 'q2_owner' }, '的', { blank: 'q2_item' }]]
  },
  {
    title: '3. 闪光小队成员（顺序不限）',
    rows: [
      [{ blank: 'q3_org' }, '的成员有：'],
      [{ blank: 'q3_p1' }, { blank: 'q3_j1' }, '、', { blank: 'q3_p2' }, { blank: 'q3_j2' }],
      [{ blank: 'q3_p3' }, { blank: 'q3_j3' }, '、', { blank: 'q3_p4' }, { blank: 'q3_j4' }],
      [{ blank: 'q3_p5' }, { blank: 'q3_j5' }]
    ]
  }
]
const memories = [
  ['席间送酒', 'serve', 'mug', 'call'],
  ['精灵的响指', 'cheer', 'hair'],
  ['邻桌的叫阵', 'dare'],
  ['同伴的回答', 'loss', 'point'],
  ['最后的冠军', 'boast']
]
const destinations = {
  counter: ['吧台', 15, 36, '这里是送酒的地方。再看他手指的方向。'],
  hearth: ['壁炉', 30, 26, '壁炉在左边。瘦个子是往哪边指的？'],
  table: ['前桌', 59, 80, '那是他刚才坐的地方。后来呢？'],
  door: ['楼梯尽头的木门', 84, 19]
}
const witnessKeys = ['dark', 'fair', 'dwarf']
const captions = [
  { start: 8.15, end: 10.48, text: '艾尔小姐，来对这边笑一个！', breaks: [] },
  { start: 10.55, end: 11.68, text: '您的啤酒。', breaks: [] },
  { start: 11.7, end: 14.25, text: '你给我闪开，挡着我看艾尔了！', breaks: [] },
  { start: 15.94, end: 18.62, text: '再来一个，变金发试试！', breaks: [] },
  { start: 19.08, end: 25.16, text: '我就知道你们喜欢克里斯汀的发色，金色可不适合寻林客在野外隐蔽啊。', breaks: [[22.0, 16]] },
  { start: 28.22, end: 34.65, text: '海因茨呢？我要和他比扳手腕，他怎么就跑了！真是一点战士的荣耀都没有的家伙！', breaks: [[29.95, 5], [32.36, 21]] },
  { start: 34.66, end: 39.55, text: '你早就输给海因茨了，他都被他们小队的盾卫灌趴下，去二楼休息了。', breaks: [[36.36, 10], [38.34, 24]] },
  { start: 41.62, end: 45.04, text: '还有谁！这次的扳手腕冠军是我的了！', breaks: [] }
]

const byId = name => document.getElementById(name)
const panel = document.querySelector('dialog')
const query = byId('query')
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`
const clock = value => '00:' + String(Math.floor(value)).padStart(2, '0')
const ornament = '<span class="ornament" aria-hidden="true">✦</span>'
const title = value => `<h2>${value}</h2>${ornament}`
const groupOf = word => wordGroup.get(word)
const mark = /\[([^\]|]+)(?:\|([^\]]+))?\]/g
const collected = new Set()
const rich = line => line.replace(mark, (match, word, label) => {
  const group = groupOf(word)
  const saved = collected.has(word)
  return `<button data-do="word" data-id="${word}" class="ink ${group} ${saved ? 'saved' : 'fresh'}" title="${saved ? groups[group][0] + ' · ' + word : '点击收入词袋 · ' + groups[group][0]}">${label || word}</button>`
})
const art = key => `art/${sources[key].art || 'tavern'}.webp`
const known = new Set()
const entries = Object.entries(sources)
for (const [, source] of entries) {
  source.words = new Set(Array.from((source.line + (source.action || '')).matchAll(mark), found => found[1]))
}

function flyToBag(word, originButton) {
  if (!originButton) return
  const startRect = originButton.getBoundingClientRect()
  if (!startRect.width && !startRect.height) return
  const group = groupOf(word)
  const chipTarget = view.querySelector(`button[data-do="word"][data-id="${word}"]`)?.closest('.chip')
  const bagEl = document.querySelector('.bag')
  const destEl = (chipTarget && chipTarget.getBoundingClientRect().width > 0)
    ? chipTarget
    : (bagEl && !bagEl.hidden ? bagEl : null)
  const endRect = destEl
    ? destEl.getBoundingClientRect()
    : { left: window.innerWidth * 0.5, top: window.innerHeight - 36, width: 0, height: 0 }
  const flyer = document.createElement('span')
  flyer.className = `chip ${group} flying`
  flyer.innerHTML = icon(group) + word
  const host = panel.open ? panel : document.body
  host.append(flyer)
  const flyRect = flyer.getBoundingClientRect()
  const startX = startRect.left + startRect.width / 2 - flyRect.width / 2
  const startY = startRect.top + startRect.height / 2 - flyRect.height / 2
  const endX = endRect.left + endRect.width / 2 - flyRect.width / 2
  const endY = endRect.top + endRect.height / 2 - flyRect.height / 2
  const midX = (startX + endX) / 2
  const midY = Math.min(startY, endY) - Math.min(110, Math.abs(endY - startY) * 0.38 + 44)
  const anim = flyer.animate([
    { transform: `translate(${startX}px,${startY}px) scale(1.05)`, opacity: 1 },
    { transform: `translate(${midX}px,${midY}px) scale(1.22)`, opacity: 1, offset: 0.38 },
    { transform: `translate(${endX}px,${endY}px) scale(0.88)`, opacity: 0.92 }
  ], { duration: 680, easing: 'cubic-bezier(.2,.8,.28,1)', fill: 'forwards' })
  anim.onfinish = () => {
    flyer.remove()
    if (chipTarget) {
      chipTarget.classList.remove('just-added')
      void chipTarget.offsetWidth
      chipTarget.classList.add('just-added')
    }
    if (bagEl) {
      bagEl.classList.remove('bag-catch')
      void bagEl.offsetWidth
      bagEl.classList.add('bag-catch')
    }
  }
}

function collectWord(word, originButton = null) {
  if (!wordGroup.has(word) || collected.has(word)) return false
  collected.add(word)
  renderBag()
  const addedChip = view.querySelector(`button[data-do="word"][data-id="${word}"]`)?.closest('.chip')
  if (addedChip) addedChip.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' })
  for (const button of document.querySelectorAll(`button.ink[data-id="${word}"]`)) {
    button.classList.remove('fresh')
    button.classList.add('saved')
    button.title = `${groups[groupOf(word)][0]} · ${word}`
  }
  if (mode === 'explore') updateExplorePins()
  if (mode === 'journal' && act === 2) {
    document.querySelector('.dossier-tools [data-do="outside"]')?.classList.toggle('has-new', outsideHasFresh())
    document.querySelector('.dossier-tools [data-do="open-letter"]')?.classList.toggle('has-new', hasFreshInKeys(['letter']))
  }
  renderHeader()
  if (panel.open && !panel.querySelector('.ink.fresh')) {
    const hint = panel.querySelector('.collect-hint')
    if (hint) hint.remove()
  }
  if (panel.open && byId('mem-video')) {
    for (const tab of panel.querySelectorAll('.mem-tabs button[data-do="section"]')) {
      const chapter = memories.find(([, first]) => first === tab.dataset.id)
      if (chapter) tab.classList.toggle('has-new', hasFreshInKeys(chapter.slice(1)))
    }
  }
  flyToBag(word, originButton)
  showToast(`收入词袋：${word}`)
  return true
}

function spotComplete(key) {
  if (!known.has(key)) return false
  const source = sources[key]
  for (const word of source.words) {
    if (!collected.has(word)) return false
  }
  return true
}

function hasFreshInKeys(keys) {
  for (const key of keys) {
    const source = sources[key]
    if (!source) continue
    for (const word of source.words) {
      if (!collected.has(word)) return true
    }
  }
  return false
}

function floorHasFresh(floorNumber) {
  return entries.some(([, source]) => source.pos && (source.floor || 1) === floorNumber && [...source.words].some(word => !collected.has(word)))
}

function recallHasFresh() {
  return memories.some(([, ...keys]) => hasFreshInKeys(keys))
}

function outsideHasFresh() {
  const keys = ['outside_priest', 'outside_mage', 'waist_bag']
  if (collected.has('药水瓶') && !gavePotion) return true
  if (gavePotion) keys.push('outside_gift')
  return hasFreshInKeys(keys)
}

function updateExplorePins() {
  for (const button of document.querySelectorAll('.explore .pin')) {
    const key = button.dataset.id
    if (key === 'door' && reached > 3) continue
    button.classList.toggle('selected', spotComplete(key))
  }
}

let mode = 'title'
let act = 1
let unlockedAct2 = false
let openingAct = 1
let returnMode = 'explore'
let page = 1
let reached = 1
let seekingWitness = false
let testimony = ''
let proof = ''
let focusSlot = 0
const inputs = [[], [''], ['', '']]
const act2Fills = {}
let focusAct2 = 'q1_actor'
let act2Solved = false
let gavePotion = false
let bagOpened = false
let dragWord = ''
let category = 'all'
let memoryRange = null
let toastTimer = 0

function showToast(message) {
  const box = byId('toast')
  clearTimeout(toastTimer)
  box.textContent = message
  box.hidden = false
  toastTimer = setTimeout(() => { box.hidden = true }, 2600)
}

function clearToast() {
  clearTimeout(toastTimer)
  byId('toast').hidden = true
}

function renderBanner() {
  const banner = byId('banner')
  if (mode === 'explore' && act === 1 && seekingWitness && reached === 1) {
    banner.hidden = false
    banner.innerHTML = '<span>去前桌问问：谁见过被点名的人？</span><button data-do="journal">返回手记</button>'
  } else if (mode === 'explore' && act === 1 && reached > 3 && !unlockedAct2) {
    banner.hidden = false
    banner.innerHTML = '<span>推理成立 · 点击楼梯尽头的二楼木门继续</span>'
  } else {
    banner.hidden = true
    banner.replaceChildren()
  }
}

function renderHeader() {
  const recallBadge = recallHasFresh() ? 'has-new' : ''
  if (mode === 'explore') {
    if (unlockedAct2) {
      byId('chapters').innerHTML = `<button class="${floorHasFresh(1) ? 'has-new' : ''}" data-do="go-scene" data-id="1" aria-current="${act === 1 ? 'step' : 'false'}">一楼大厅</button>
        <button class="${floorHasFresh(2) ? 'has-new' : ''}" data-do="go-scene" data-id="2" aria-current="${act === 2 ? 'step' : 'false'}">二楼客房</button>
        <button class="${outsideHasFresh() ? 'has-new' : ''}" data-do="outside">门外同一刻</button>`
    } else {
      byId('chapters').replaceChildren()
    }
    byId('actions').innerHTML = `<button class="${recallBadge}" data-do="memory"><img src="art/watch.webp" width="224" height="88" alt="回忆"></button>`
    return
  }
  if (act === 2) {
    byId('chapters').innerHTML = `<button data-do="journal-act" data-id="1"><span>${icon('check')}</span>第一场</button>
      <i></i><button data-do="journal-act" data-id="2" aria-current="step"><span>${act2Solved ? icon('check') : 'II'}</span>二楼卷宗</button>`
  } else {
    const act2Tab = unlockedAct2 ? `<i></i><button data-do="journal-act" data-id="2"><span>${act2Solved ? icon('check') : '★'}</span>二楼卷宗</button>` : ''
    byId('chapters').innerHTML = ['找人', '辨证词', '指路'].map((label, index) => {
      const step = index + 1
      const current = page === step ? 'aria-current="step"' : ''
      return `<button data-do="page" data-id="${step}" ${step > reached ? 'disabled' : ''} ${current}>
        <span>${step < reached ? icon('check') : ['I','II','III'][index]}</span>${label}</button>`
    }).join('<i></i>') + act2Tab
  }
  byId('actions').innerHTML = `<button class="${recallBadge}" data-do="memory">${icon('clock')}回忆</button>
    <button data-do="scene">${icon('place')}返回现场</button>`
}

function showPage(next) {
  if (next > reached) return
  page = next
  mode = 'journal'
  seekingWitness = false
  focusSlot = 0
  if (page === 1) known.add('dare')
  if (page === 2) {
    known.add('loss')
    known.add('boast')
  }
  if (page === 3) known.add('point')
  render()
  filter('all')
  window.scrollTo(0, 0)
}

function replay(key, label = '回看原话') {
  const source = sources[key]
  return `<button class="still ${key}" data-do="clip" data-id="${key}" aria-label="回看${source.who}的原话">
    <img src="${art(key)}" alt=""><span>${icon('play')}${label}<time>${clock(source.time[0])}</time></span></button>`
}

function giveProof(key) {
  const source = sources[key]
  return `<div class="witness ${proof === key ? 'chosen' : ''}">
    ${replay(key, source.who)}
    ${source.action ? `<p class="witness-note">${rich(source.action)}</p>` : ''}
    <button class="quote" data-do="proof" data-id="${key}" aria-pressed="${proof === key}" ${page < reached ? 'disabled' : ''}>
      <span>${proof === key ? icon('check') : ''}</span>${source.line.replace(mark, '$1')}</button></div>`
}

function slot(index, label) {
  const word = inputs[page][index]
  const active = page === reached && focusSlot === index
  return `<button data-do="slot" data-id="${index}" class="slot ${word ? 'filled '+groupOf(word) : 'person'} ${active ? 'active' : ''}"
    aria-label="${label}：${word || '选择人物'}" aria-pressed="${active}" ${page < reached ? 'disabled' : ''}>
    ${icon(word ? groupOf(word) : 'person')}${word || '人物'}${word && page === reached ? '<small>×</small>' : ''}</button>`
}

function confirmButton(label, action = 'verify') {
  return `<button class="confirm" data-do="${action}"><span>${label}</span></button>`
}

function renderBook() {
  const first = page === 1
  const saved = page < reached
  if (first) known.add('dare')
  const clue = sources[first ? testimony : proof]
  const left = first ? `${title('邻桌的叫阵')}${replay('dare')}
      <h3>${sources.dare.who}</h3><p class="speech">${rich(sources.dare.line)}</p>
      <p class="aside">${rich(sources.dare.action)}</p>`
    : `${title('两句原话')}<div class="witnesses">${giveProof('boast')}${giveProof('loss')}</div>`
  const answer = first
    ? `<p>刚才坐在前桌、又被壮汉点名的人是</p><div class="sentence">${slot(0,'被挑战的人')}</div>`
    : `<p>壮汉想再比一次。上回扳手腕，</p><div class="sentence">${slot(0,'输家')}输给了${slot(1,'赢家')}</div>`
  let evidence = ''
  if (first) {
    const interviewed = witnessKeys.filter(key => known.has(key))
    if (saved && clue) {
      evidence = `<div class="citation quoted"><strong>${clue.who}</strong>${clue.line.replace(mark, '$1')}</div>`
    } else if (!interviewed.length) {
      evidence = `<button class="citation" data-do="seek">${icon('find')}<span><strong>去前桌问问</strong>谁见过他坐在这里？</span>${icon('arrow')}</button>`
    } else {
      const choices = interviewed.map(key => {
        const item = sources[key]
        const selected = testimony === key
        return `<button class="pick ${selected ? 'chosen' : ''}" data-do="pick-testimony" data-id="${key}" aria-pressed="${selected}">
          <span>${selected ? icon('check') : ''}</span><div><strong>${item.who}</strong>${item.line.replace(mark, '$1')}</div></button>`
      }).join('')
      const more = interviewed.length < witnessKeys.length
        ? `<button class="seek-more" data-do="seek">${icon('place')}去现场问问其他人</button>`
        : ''
      evidence = `<div class="witness-picks">${choices}${more}</div>`
    }
  } else {
    evidence = `<div class="citation ${clue ? 'quoted' : ''}">${clue ? `<strong>${clue.who}</strong>${clue.action.replace(mark, '$1')}`
      : `${icon('quote')}<span><strong>选一句能证明胜负的原话</strong>点击证词旁的圆圈</span>`}</div>`
  }
  byId('desk').innerHTML = `<div class="folio">
      <section class="leaf left"><div class="ribbon">${first ? 'I' : 'II'}</div>${left}</section>
      <section class="leaf right">${title(first ? '谁没来接战？' : '上一局，谁输了？')}
        <div class="answer">${answer}</div>
        <h3>${first ? '座位证词' : '判断依据'}</h3>${evidence}
        <p class="feedback tip" role="status">${saved ? '这页已核实。' : inputs[page].includes('') ? '点蓝格筛选人物，再点名字填入。' : first && !testimony ? '选一句能证明他坐过前桌的原话。' : ''}</p>
        ${saved ? confirmButton('下一页', 'forward') : confirmButton('核对推理')}</section>
    </div>`
}

function showError(message) {
  const target = document.querySelector('.feedback')
  target.classList.remove('tip')
  target.textContent = message
}

function verify() {
  if (page !== reached) return
  if (page === 1) {
    if (!inputs[1][0]) return showError('先在现场、回忆或左页原话里收集名字，再点名字填入。')
    if (!testimony) return showError(witnessKeys.some(key => known.has(key)) ? '选一句能证明谁刚才坐在这里的证词。' : '还得去前桌问问，有谁见过他？')
    if (testimony !== 'dark') return showError('这句话有提到刚才坐在这里的人吗？')
    if (inputs[1][0] !== '海因茨') return showError('再对一下：两个人提到的是同一个名字吗？')
  } else if (page === 2) {
    const [loser, winner] = inputs[2]
    if (!proof) return showError('先选一句你相信的原话。')
    if (proof === 'boast') return showError('他喊了冠军，可他说过对手是谁吗？')
    if (!loser || !winner) return showError('用两个名字，把这局的输赢说完整。')
    if (loser === winner) return showError('这场比试有两个人。')
    if (loser !== '壮汉' || winner !== '海因茨') return showError('“你”指的是谁？留意说话人正看着谁。')
  }
  reached++
  showPage(reached)
}

function inspectSpot(button) {
  const key = button.dataset.id
  if (key === 'door' && reached > 3) {
    enterAct2()
    return
  }
  if (key === 'letter') {
    openLetter(button)
    return
  }
  const source = sources[key]
  known.add(key)
  button.classList.toggle('selected', spotComplete(key))
  renderBag()
  const hasFresh = [...source.words].some(word => !collected.has(word))
  const canCite = seekingWitness && reached === 1 && witnessKeys.includes(key)
  const elfClip = key === 'elf' ? `<button class="secondary" data-do="clip" data-id="hair">${icon('play')}回听她刚才说的话</button>` : ''
  const buttons = canCite
    ? `<button class="primary" data-do="cite" data-id="${key}">${icon('quote')}作为座位证词并返回手记</button>
       <button class="secondary" data-do="close">继续探索</button>`
    : `${elfClip}<button class="primary" data-do="close">继续探索</button>`
  openPanel(source.who, `<div class="observation">
    ${source.action ? `<p class="aside">${rich(source.action)}</p>` : ''}
    <p>${rich(source.line)}</p>
    ${hasFresh ? '<p class="collect-hint">点击带 + 的彩色词条，飞入词袋收集</p>' : ''}
    <div id="note-tip" class="note-tip" hidden></div>
    <div class="dialog-actions">${buttons}</div></div>`)
}

function enterAct2() {
  clearToast()
  const firstVisit = !unlockedAct2
  unlockedAct2 = true
  act = 2
  if (firstVisit) {
    startOpening('explore', 2)
  } else {
    showScene(false, 2)
  }
}

function openLetter(button) {
  known.add('letter')
  if (button) button.classList.toggle('selected', spotComplete('letter'))
  renderBag()
  const hasFresh = [...sources.letter.words].some(word => !collected.has(word))
  panel.classList.remove('wide')
  panel.classList.add('parchment')
  byId('detail').innerHTML = `<div class="scroll-sheet">
    <div class="scroll-head"><span class="wax-badge" aria-hidden="true"></span>
      <p class="scroll-kicker">从红发男子怀中抽出的卷起${rich('[信件]')}</p></div>
    <div class="letter-body">
      <p class="salutation">致亲爱的弟弟：</p>
      <p class="letter-para">调皮鬼${rich('[乔瑟夫]')}，如果我回来后，你的变身药剂依然制作不过关，还敢${rich('[偷窃]')}别人的成品糊弄我，那我就要让${rich('[金利]')}把你摁在盾牌上，狠狠地抽你的屁股。</p>
      <p class="signature">你的哥哥——成功的${rich('[魔法师]')}、${rich('[闪光小队]')}的成员、独自成功制作了六瓶${rich('[药水]')}并获${rich('[王室]')}嘉奖的${rich('[乔斯达]')}</p>
    </div>
    ${hasFresh ? '<p class="collect-hint">点击羊皮纸上带 + 的彩色词条，飞入词袋收集</p>' : ''}
    <div id="note-tip" class="note-tip" hidden></div>
    <div class="dialog-actions"><button class="primary" data-do="close">卷回信件</button></div>
  </div>`
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}

function openOutside() {
  known.add('outside_priest')
  known.add('outside_mage')
  if (bagOpened) known.add('waist_bag')
  if (gavePotion) known.add('outside_gift')
  const canGive = collected.has('药水瓶') && !gavePotion
  const mageBlock = gavePotion
    ? `<p>${rich(sources.outside_gift.line)}</p>`
    : `<p>${rich(sources.outside_mage.line)}</p>`
  const bagBlock = bagOpened
    ? `<div class="bag-detail"><h3>魔法师的腰包</h3><p>${rich(sources.waist_bag.line)}</p></div>`
    : `<button class="secondary" data-do="open-waist-bag">${icon('item')}查看魔法师的腰包</button>`
  const giftBlock = gavePotion
    ? '<span class="gift-done">✓ 已将二楼的药水瓶交给红发魔法师辨认</span>'
    : canGive
      ? `<button class="primary" data-do="give-potion">${icon('item')}把二楼的「药水瓶」递给红发魔法师</button>`
      : '<span class="gift-hint">提示：在二楼收集「药水瓶」后，可交给红发魔法师辨认。</span>'
  openPanel('同一刻 · 酒馆大门外', `<div class="outside-view">
    <div class="outside-art"><img src="art/cover.webp" alt="暮色中的酒馆正门外"></div>
    <div class="outside-text">
      <p>${rich(sources.outside_priest.line)}</p>
      ${mageBlock}
      ${bagBlock}
      <div class="gift-bar">${giftBlock}</div>
      <p class="collect-hint">点击带 + 的彩色词条，飞入词袋收集</p>
      <div id="note-tip" class="note-tip" hidden></div>
    </div></div>`, true)
  renderBag()
}

function degreePhraseFor(errors, total) {
  if (errors === 0) return '真相大白'
  if (errors === 1) return '一步之遥'
  if (errors === 2) return '呼之欲出'
  if (errors === 3) return '似是而非'
  const rate = total > 0 ? (total - errors) / total : 0
  if (rate < 0.5) return '离题万里'
  if (rate < 0.8) return '大相径庭'
  return '相去无几'
}

function gradeAct2() {
  const pairIds = new Set(act2PairSlots.flat())
  const allIds = Object.keys(act2Blanks)
  let filled = 0
  let correct = 0
  for (const blankId of allIds) {
    const word = act2Fills[blankId]
    if (word) filled += 1
    if (pairIds.has(blankId)) continue
    if (act2Blanks[blankId].answers?.includes(word)) correct += 1
  }
  const used = new Set()
  for (const [personSlot, jobSlot] of act2PairSlots) {
    const person = act2Fills[personSlot]
    const job = act2Fills[jobSlot]
    if (!person || !job) continue
    const pairKey = `${person}|${job}`
    if (act2Pairs.has(pairKey) && !used.has(pairKey)) {
      used.add(pairKey)
      correct += 2
    }
  }
  const total = allIds.length
  const errors = total - correct
  return { total, filled, correct, errors, allFilled: filled === total, phrase: degreePhraseFor(errors, total) }
}

function showAct2Ending() {
  openPanel('第一幕 · 酒馆｜真相大白', `<div class="observation summary">
    <p><strong>案发经过：</strong>乔瑟夫在酒馆二楼杀死了战士海因茨。</p>
    <p><strong>动机与手段：</strong>乔瑟夫为了顶替混入闪光小队，偷窃了哥哥乔斯达的缩小药水与变身药水，趁海因茨醉倒在二楼行凶。</p>
    <p><strong>闪光小队全员：</strong>战士海因茨、魔法师乔斯达、神官克里斯汀、寻林客崔斯特、盾卫金利。</p>
    <div class="dialog-actions">
      <button class="primary" data-do="close">留在本幕回顾</button>
      <button class="secondary" data-do="reset">从头重玩全篇</button>
    </div></div>`)
}

function canPlaceAct2(word, blankId) {
  const blank = act2Blanks[blankId]
  if (!blank) return false
  const group = groupOf(word)
  return group === blank.group || group === 'other'
}

function placeAct2Word(blankId, word) {
  const blank = act2Blanks[blankId]
  if (!blank) return
  if (!canPlaceAct2(word, blankId)) {
    showToast(`「${word}」不能填入${groups[blank.group][0]}类空格`)
    return
  }
  act2Fills[blankId] = word
  const allIds = Object.keys(act2Blanks)
  const nextEmpty = allIds.find(id => !act2Fills[id])
  if (nextEmpty) focusAct2 = nextEmpty
  const result = gradeAct2()
  const justSolved = result.allFilled && result.errors === 0 && !act2Solved
  if (justSolved) act2Solved = true
  renderAct2Dossier()
  renderHeader()
  if (nextEmpty && !justSolved) {
    const nextGroup = act2Blanks[nextEmpty].group
    const hasInGroup = [...collected].some(item => groupOf(item) === nextGroup)
    if (hasInGroup) filter(nextGroup)
  }
  if (justSolved) showAct2Ending()
}

function renderAct2Dossier() {
  const result = gradeAct2()
  const statusHtml = result.allFilled
    ? `<span class="verdict ${result.errors === 0 ? 'perfect' : ''}">${result.phrase}</span>
       ${result.errors === 0
         ? '<button class="verdict-btn" data-do="act2-ending">查看结案报告</button>'
         : `<span class="verdict-sub">尚有 ${result.errors} 处不符，可点击或拖拽词条调整</span>`}`
    : `<span class="verdict-sub">已填 ${result.filled} / ${result.total} 格 · 全部填满后自动判定（支持点击或拖拽词条填入）</span>`
  const questionsHtml = act2Questions.map(question => {
    const rowsHtml = question.rows.map(row => {
      const parts = row.map(part => {
        if (typeof part === 'string') return `<span>${part}</span>`
        const blankId = part.blank
        const blank = act2Blanks[blankId]
        const word = act2Fills[blankId]
        const active = focusAct2 === blankId
        const chipGroup = word ? groupOf(word) : blank.group
        return `<button data-do="act2-slot" data-id="${blankId}" data-blank="${blankId}" class="slot blank ${word ? 'filled ' + chipGroup : blank.group} ${active ? 'active' : ''}"
          aria-label="${groups[blank.group][0]}：${word || '空'}" aria-pressed="${active}">
          ${icon(chipGroup)}${word || groups[blank.group][0]}${word ? '<small>×</small>' : ''}</button>`
      }).join('')
      return `<div class="dossier-row">${parts}</div>`
    }).join('')
    return `<section class="dossier-q"><h3>${question.title}</h3>${rowsHtml}</section>`
  }).join('')
  byId('desk').innerHTML = `<div class="dossier">
    <div class="dossier-head">
      <div><h2>二楼推理卷宗</h2><p>结合一楼、二楼与酒馆门外收集的词条，补全案件真相。</p></div>
      <div class="dossier-tools">
        <button class="secondary-mini ${outsideHasFresh() ? 'has-new' : ''}" data-do="outside">${icon('place')}门外同一刻</button>
        <button class="secondary-mini ${hasFreshInKeys(['letter']) ? 'has-new' : ''}" data-do="open-letter">${icon('quote')}重读羊皮纸信</button>
      </div>
    </div>
    <div class="degree-bar" role="status">${statusHtml}</div>
    <div class="dossier-body">${questionsHtml}</div>
  </div>`
}

function direction() {
  if (reached > 3) return `${title('下一步：二楼')}
    <div class="lead summary">
      <h3>推理成立</h3>
      <p>前桌少了海因茨。壮汉先前在扳手腕时输给了他。</p>
      <p>瘦个子说，海因茨被盾卫灌醉后，上楼休息了。</p>
      <p>楼梯尽头的二楼木门已经开启，回大厅推门去看看吧。</p>
    </div>${confirmButton('回大厅推门','scene')}
    <button class="replay-link" data-do="reset">重玩本场</button>`
  const source = sources.point
  return `${title('去哪找海因茨？')}${replay('point','回看手势')}
    <h3>${source.who}</h3><p class="speech">${rich(source.line)}</p>
    <p class="gesture">${rich(source.action)}</p><p class="feedback" role="status">在现场点一处，去找海因茨。</p>`
}

function pin(key, label, left, top, active, finished = false, extraClass = '') {
  return `<button class="pin ${active ? 'selected' : ''} ${extraClass} ${key}" style="left:${left}%;top:${top}%" data-do="${mode === 'explore' ? 'inspect' : 'choose'}"
    data-id="${key}" aria-label="${label}" ${finished ? 'disabled' : ''}><i>${active ? icon('check') : '✦'}</i><span>${label}</span></button>`
}

function renderScene() {
  const solved = reached > 3
  const currentFloor = mode === 'explore' ? act : 1
  const pins = mode === 'explore'
    ? entries.filter(([, source]) => source.pos && (source.floor || 1) === currentFloor).map(([key, source]) => {
        const unlockedDoor = key === 'door' && solved
        const label = unlockedDoor ? '二楼木门 · 点击推开' : source.who
        return pin(key, label, ...source.pos, !unlockedDoor && spotComplete(key), false, unlockedDoor ? 'unlocked' : '')
      })
    : Object.entries(destinations).filter(([key]) => !solved || key === 'door')
        .map(([key, [label, left, top]]) => pin(key, label, left, top, solved, solved))
  const bg = currentFloor === 2 ? 'art/floor2.webp' : 'art/tavern.webp'
  const desc = currentFloor === 2
    ? '酒馆二楼客房，红发紫眸男子压制着身下的红发小个子，地上散落药水瓶、箭袋与盔甲，胸前露出卷信。'
    : '酒馆大厅，前景是圆桌，左边是吧台和壁炉，右侧楼梯通向一扇门。'
  const floor = `<div class="floor" role="group" aria-label="${desc}"><img src="${bg}" alt="">${pins.join('')}</div>`
  byId('desk').innerHTML = mode === 'explore' ? floor : `<div class="visit"><section class="sheet">${direction()}</section>${floor}</div>`
}

function choose(key) {
  if (reached !== 3 || page !== 3) return
  if (key !== 'door') return showError(destinations[key][3])
  reached = 4
  render()
}

function render() {
  const inExplore = mode === 'explore'
  const hideBag = mode === 'journal' && act === 1 && page === 3
  stage.classList.toggle('explore', inExplore)
  stage.classList.toggle('act2-scene', inExplore && act === 2)
  stage.classList.toggle('act2-journal', !inExplore && act === 2)
  stage.classList.toggle('no-bag', hideBag)
  film.hidden = true
  document.querySelector('.bag').hidden = hideBag
  setFiltersOpen(!inExplore)
  renderHeader()
  renderBanner()
  if (inExplore || (act === 1 && page === 3)) renderScene()
  else if (act === 2) renderAct2Dossier()
  else renderBook()
  renderBag()
}

const view = byId('words')
function setFiltersOpen(open) {
  byId('filters').hidden = !open
  byId('bag-toggle').setAttribute('aria-expanded', String(open))
}

function filter(next, clear = true) {
  if (mode === 'explore' && next !== 'all') setFiltersOpen(true)
  category = next
  if (clear) query.value = ''
  renderBag()
}

function adjustArrows() {
  const overflow = view.scrollWidth - view.clientWidth
  view.parentElement.querySelector('[data-do="prev"]').disabled = view.scrollLeft < 1
  view.parentElement.querySelector('[data-do="next"]').disabled = overflow - view.scrollLeft < 1
}

function findSources(word) {
  return entries.filter(([key, source]) => known.has(key) && source.words.has(word))
}

function token(word, group) {
  if (group === 'other') {
    const excerpts = { '扳手腕': '我要和他比[扳手腕]', '金发': '变[金发]试试', '矮人': '红发[矮人|侏儒]', '紫眸': '[紫眸|紫色眼眸]中尽是狠戾' }
    const excerpt = excerpts[word] || `[${word}]`
    return `<span class="excerpt" draggable="true" data-drag="${word}">“${rich(excerpt)}”<button data-do="source" data-id="${word}" aria-label="${word}的出处">${icon('book')}</button></span>`
  }
  return `<span class="chip ${group}" draggable="true" data-drag="${word}"><button data-do="word" data-id="${word}" title="${groups[group][0]} · ${word}">${icon(group)}${word}</button>
    <button class="origin" data-do="source" data-id="${word}" title="回看出处" aria-label="${word}的出处">${icon('book')}</button></span>`
}

function renderBag() {
  const term = query.value.trim()
  const names = { all: ['全部'], ...groups }
  byId('categories').innerHTML = Object.entries(names).map(([group, [label]], index) =>
    `<button class="${group}" data-do="filter" data-id="${group}" title="${index} · ${label}" aria-pressed="${group === category}">${icon(group)}${label}</button>`).join('')
  const matches = []
  for (const [word, group] of wordGroup) {
    if (!collected.has(word)) continue
    if (category !== 'all' && group !== category) continue
    if (category === 'all' && group === 'other' && !term) continue
    const refs = findSources(word)
    if (!refs.length) continue
    if (term && !word.includes(term) && !(word === '灌醉' && '灌趴下'.includes(term)) &&
        !refs.some(([, source]) => source.who.includes(term))) continue
    matches.push(token(word, group))
  }
  if (category === 'other' && !term) matches.unshift('<em>白词仅见于正文，可填任意格</em>')
  const emptyText = term
    ? '没有匹配的词'
    : collected.size === 0
      ? '词袋为空 · 点现场光点或「回忆」中的彩色词条收集'
      : '还没有收集这类词'
  const resetBtn = (term || category !== 'all') ? '<button data-do="filter" data-id="all">查看全部</button>' : ''
  view.innerHTML = matches.join('') || `<span class="empty">${emptyText}${resetBtn}</span>`
  view.scrollLeft = 0
  adjustArrows()
}

function fill(word, originButton = null) {
  const newlyAdded = collectWord(word, originButton)
  const inlineTip = panel.open ? byId('note-tip') : null
  if (inlineTip) {
    const group = groupOf(word)
    const tip = { '灌醉': '原话“灌趴下”归到行为词“灌醉”。', '扳手腕': '这里是比赛的名称，归入白色正文词。' }
    const prefix = newlyAdded ? '✓ 已收入词袋 · ' : ''
    inlineTip.innerHTML = `<span class="chip ${group}">${icon(group)}${word}</span> <strong>${prefix}${groups[group][0]}</strong> · ${tip[word] || groups[group][2]}`
    inlineTip.hidden = false
    return
  }
  if (mode === 'journal' && act === 2) {
    if (panel.open) panel.close()
    placeAct2Word(focusAct2, word)
    return
  }
  if (mode !== 'journal' || page >= 3 || page < reached || !['person','other'].includes(groupOf(word))) {
    if (!newlyAdded) showSource(word)
    return
  }
  if (panel.open) panel.close()
  const answers = inputs[page]
  answers[focusSlot] = word
  if (page === 2 && answers.includes('')) focusSlot = answers.indexOf('')
  renderBook()
  if (matchMedia('(max-width: 760px)').matches) document.querySelector('.right').scrollIntoView({block: 'nearest'})
}

function openPanel(heading, contents, wide = false) {
  panel.classList.remove('parchment')
  panel.classList.toggle('wide', wide)
  byId('detail').innerHTML = `<h2 id="dialog-title">${heading}</h2>${ornament}${contents}`
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}

function showSource(word) {
  const group = groupOf(word)
  const list = findSources(word).map(([key, source]) => `<article>
    <h3>${source.who}${source.time ? `<button data-do="clip" data-id="${key}">${icon('play')} ${clock(source.time[0])}</button>` : ''}</h3>
    <p>${rich(source.action || '')} ${rich(source.line)}</p></article>`).join('')
  const tip = { '灌醉': '原话“灌趴下”归到行为词“灌醉”。', '扳手腕': '这里是比赛的名称，归入白色正文词。' }
  openPanel(`<span class="${group}">${icon(group)}${word}</span> · ${groups[group][0]}`,
    `<p class="guide">${tip[word] || groups[group][2]}</p>${list}`)
}

function help() {
  openPanel('七色词袋', `<p class="guide">点空格筛选，点词填入，点小书回看出处。按 / 搜词或说话人，按 0 清除筛选。</p>
    <div class="glossary">${Object.entries(groups).map(([key, [name, color, info]], index) =>
      `<div><button data-do="filter" data-id="${key}" class="chip ${key}">${index + 1} ${icon(key)}${name}</button>
      <p>${color}色 · ${info}</p></div>`).join('')}</div>`)
}

const titleScreen = byId('title-screen')
const opening = byId('opening')
const film = byId('film')
const act1Video = film.getAttribute('src')
const act2Video = film.dataset.act2
const stage = document.querySelector('.stage')
const playFilm = byId('play-film')
const unmute = byId('unmute')
const subtitle = byId('subtitle')

function updateSubtitle() {
  if (opening.hidden || openingAct !== 1) {
    subtitle.hidden = true
    return
  }
  const seconds = film.currentTime
  const line = captions.find(entry => seconds >= entry.start && seconds < entry.end)
  if (!line) {
    subtitle.hidden = true
    subtitle.textContent = ''
    return
  }
  let first = 0
  let last = line.text.length
  for (const [cutTime, offset] of line.breaks) {
    if (seconds < cutTime) {
      last = offset
      break
    }
    first = offset
  }
  subtitle.textContent = line.text.slice(first, last)
  subtitle.hidden = false
}

function leaveOpening() {
  film.pause()
  film.controls = false
  film.inert = true
  subtitle.hidden = true
  if (document.fullscreenElement === film) document.exitFullscreen()
  if (film.webkitDisplayingFullscreen) film.webkitExitFullscreen()
  opening.hidden = true
  titleScreen.hidden = true
  stage.hidden = false
  if (returnMode === 'journal') {
    mode = 'journal'
    render()
    window.scrollTo(0, 0)
  } else {
    showScene(false, openingAct)
  }
}

function showScene(seek = false, targetAct = act) {
  mode = 'explore'
  act = targetAct
  seekingWitness = seek
  category = 'all'
  query.value = ''
  render()
  window.scrollTo(0, 0)
}

function offerPlayback() {
  playFilm.textContent = film.error ? '开场加载失败，点击重试' : '播放开场'
  playFilm.hidden = false
}

async function startOpening(backTo = 'explore', whichAct = 1) {
  if (panel.open) {
    panel.querySelector('video')?.pause()
    panel.close()
  }
  openingAct = whichAct
  returnMode = backTo
  mode = 'opening'
  const desiredSrc = whichAct === 2 ? act2Video : act1Video
  const desiredPoster = whichAct === 2 ? 'art/floor2-open.webp' : 'art/opening.webp'
  if (film.getAttribute('src') !== desiredSrc) {
    film.setAttribute('src', desiredSrc)
    film.setAttribute('poster', desiredPoster)
    film.load()
  }
  titleScreen.hidden = true
  stage.hidden = true
  opening.hidden = false
  film.hidden = false
  film.controls = false
  film.inert = false
  playFilm.hidden = true
  subtitle.hidden = true
  if (film.error) film.load()
  film.currentTime = 0
  film.muted = false
  try {
    await film.play()
  } catch (error) {
    if (opening.hidden) return
    if (error.name !== 'NotAllowedError') return offerPlayback()
    film.muted = true
    try {
      await film.play()
    } catch {
      film.muted = false
      offerPlayback()
    }
  }
}

film.onended = leaveOpening
film.onerror = offerPlayback
film.onplaying = () => { playFilm.hidden = true }
film.ontimeupdate = updateSubtitle
film.onvolumechange = () => { unmute.hidden = !film.muted }
unmute.onclick = () => {
  film.muted = false
  if (film.paused) film.play().catch(offerPlayback)
}
playFilm.onclick = () => startOpening(returnMode, openingAct)
byId('skip').onclick = leaveOpening

function seekMemory(video, start, end, play) {
  const status = panel.querySelector('.playback')
  memoryRange = [start, end]
  const applySeek = () => {
    video.currentTime = start
    if (play) {
      video.play().catch(() => { status.textContent = '点播放键回听，或直接读原话。' })
    } else {
      video.pause()
    }
  }
  if (video.readyState >= 1) applySeek()
  else video.addEventListener('loadedmetadata', applySeek, { once: true })
}

function memory(key, play) {
  const index = memories.findIndex(chapter => chapter.includes(key))
  const [name, ...keys] = memories[index]
  const source = sources[key]
  const tabs = memories.map(([label, first, ...rest], position) => {
    const hasNew = hasFreshInKeys([first, ...rest])
    return `<button class="${hasNew ? 'has-new' : ''}" data-do="section" data-id="${first}" aria-pressed="${position === index}">${label}</button>`
  }).join('')
  keys.forEach(entry => known.add(entry))
  const print = keys.map(entry => {
    const item = sources[entry]
    return `<article class="${entry === key ? 'active-clip' : ''}"><h3><button data-do="clip" data-id="${entry}">${icon('play')}${clock(item.time[0])}　${item.who}</button></h3>
      <p>${rich(item.line)}</p>${item.action ? `<p class="aside">${rich(item.action)}</p>` : ''}</article>`
  }).join('')
  const existingVideo = panel.open ? byId('mem-video') : null
  const replayAct2Btn = unlockedAct2 ? `<button data-do="opening-act2">${icon('play')}重看二楼动画</button>` : ''
  if (existingVideo) {
    byId('dialog-title').textContent = '回忆 · ' + name
    panel.querySelector('.mem-tabs').innerHTML = `<button data-do="opening">${icon('play')}重看开场</button>${replayAct2Btn}${tabs}`
    byId('mem-lines').innerHTML = print
    const tipBox = byId('note-tip')
    if (tipBox) tipBox.hidden = true
    existingVideo.poster = art(key)
    seekMemory(existingVideo, source.time[0], source.time[1], play)
    renderBag()
    return
  }
  openPanel('回忆 · ' + name, `<div class="mem-tabs"><button data-do="opening">${icon('play')}重看开场</button>${replayAct2Btn}${tabs}</div><div class="memory">
    <div><video id="mem-video" controls playsinline preload="auto" src="${act1Video}" poster="${art(key)}"></video>
    <p class="playback">点说话人回听片段，点带 + 的彩色词条飞入词袋。</p></div><div id="mem-lines">${print}</div></div><div id="note-tip" class="note-tip" hidden></div>`, true)
  renderBag()
  const status = panel.querySelector('.playback')
  const video = byId('mem-video')
  video.ontimeupdate = () => {
    if (memoryRange && video.currentTime >= memoryRange[1] && !video.paused) video.pause()
  }
  video.onplay = () => {
    if (memoryRange && (video.currentTime >= memoryRange[1] || video.currentTime < memoryRange[0] - 0.05)) {
      video.currentTime = memoryRange[0]
    }
  }
  video.onerror = () => { status.textContent = '无法播放本地片段，仍可用文字完成推理。' }
  seekMemory(video, source.time[0], source.time[1], play)
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-do]')
  if (!button || button.disabled) return
  const { do: action, id } = button.dataset
  switch (action) {
    case 'start': startOpening('explore', 1); break
    case 'page': showPage(Number(id)); break
    case 'forward': showPage(page + 1); break
    case 'reset': location.reload(); break
    case 'scene': clearToast(); showScene(false, act); break
    case 'seek': clearToast(); showScene(true, 1); break
    case 'go-scene': clearToast(); showScene(false, Number(id)); break
    case 'outside': clearToast(); openOutside(); break
    case 'open-waist-bag':
      bagOpened = true
      openOutside()
      break
    case 'give-potion':
      if (collected.has('药水瓶')) {
        gavePotion = true
        openOutside()
      }
      break
    case 'open-letter': openLetter(null); break
    case 'journal-act':
      clearToast()
      act = Number(id)
      mode = 'journal'
      render()
      window.scrollTo(0, 0)
      break
    case 'journal':
      clearToast()
      mode = 'journal'
      seekingWitness = false
      render()
      window.scrollTo(0, 0)
      break
    case 'bag':
      setFiltersOpen(byId('filters').hidden)
      if (byId('filters').hidden) filter('all')
      break
    case 'inspect': inspectSpot(button); break
    case 'cite':
      clearToast()
      testimony = id
      seekingWitness = false
      panel.close()
      mode = 'journal'
      page = 1
      render()
      window.scrollTo(0, 0)
      break
    case 'pick-testimony':
      testimony = id
      renderBook()
      break
    case 'verify': verify(); break
    case 'proof':
      proof = id
      renderBook()
      break
    case 'choose': choose(id); break
    case 'slot':
      focusSlot = Number(id)
      inputs[page][focusSlot] = ''
      renderBook()
      filter('person')
      if (matchMedia('(max-width: 760px)').matches) view.scrollIntoView({block: 'nearest'})
      break
    case 'act2-slot':
      focusAct2 = id
      if (act2Fills[id]) delete act2Fills[id]
      renderAct2Dossier()
      filter(act2Blanks[id].group)
      if (matchMedia('(max-width: 760px)').matches) view.scrollIntoView({ block: 'nearest' })
      break
    case 'act2-ending': showAct2Ending(); break
    case 'word': fill(id, button); break
    case 'filter':
      if (panel.open) panel.close()
      filter(id, id === 'all')
      break
    case 'prev':
    case 'next': view.scrollBy({left: (action === 'prev' ? -1 : 1) * view.clientWidth * .86, behavior: 'smooth'}); break
    case 'source': showSource(id); break
    case 'help': help(); break
    case 'close': panel.close(); break
    case 'opening': startOpening(mode === 'journal' ? 'journal' : 'explore', 1); break
    case 'opening-act2': startOpening(mode === 'journal' ? 'journal' : 'explore', 2); break
    case 'memory': memory(mode === 'explore' ? 'serve' : act === 2 ? 'point' : ['', 'dare', 'loss', 'point'][page], false); break
    case 'section': memory(id, false); break
    case 'clip': memory(id, true); break
  }
})

document.addEventListener('dragstart', event => {
  const item = event.target.closest('[data-drag]')
  if (!item) return
  dragWord = item.dataset.drag
  event.dataTransfer?.setData('text/plain', dragWord)
})
document.addEventListener('dragend', () => {
  dragWord = ''
  for (const node of document.querySelectorAll('.drop-ok,.drop-no')) node.classList.remove('drop-ok', 'drop-no')
})
document.addEventListener('dragover', event => {
  const blankBtn = event.target.closest('[data-blank]')
  if (!blankBtn || !dragWord) return
  event.preventDefault()
  for (const node of document.querySelectorAll('.drop-ok,.drop-no')) node.classList.remove('drop-ok', 'drop-no')
  blankBtn.classList.add(canPlaceAct2(dragWord, blankBtn.dataset.blank) ? 'drop-ok' : 'drop-no')
})
document.addEventListener('drop', event => {
  const blankBtn = event.target.closest('[data-blank]')
  if (!blankBtn) return
  event.preventDefault()
  const dropped = dragWord || event.dataTransfer?.getData('text/plain')
  dragWord = ''
  for (const node of document.querySelectorAll('.drop-ok,.drop-no')) node.classList.remove('drop-ok', 'drop-no')
  if (dropped) placeAct2Word(blankBtn.dataset.blank, dropped)
})

query.addEventListener('input', renderBag)
view.addEventListener('scroll', adjustArrows)
window.addEventListener('resize', adjustArrows)
document.fonts.ready.then(adjustArrows)
panel.addEventListener('close', () => {
  panel.classList.remove('parchment')
  for (const node of panel.querySelectorAll('.chip.flying')) node.remove()
  panel.querySelector('video')?.pause()
  memoryRange = null
  if (!panel.open) byId('detail').replaceChildren()
})
document.addEventListener('keydown', event => {
  if (mode === 'title' || !opening.hidden || panel.open || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'Escape') {
    query.blur()
    if (mode === 'explore') setFiltersOpen(false)
    filter('all')
  } else if (event.target !== query) {
    if (event.key === '/') {
      event.preventDefault()
      setFiltersOpen(true)
      query.focus()
    } else if (/^[0-7]$/.test(event.key)) {
      filter(['all', ...Object.keys(groups)][Number(event.key)], event.key === '0')
    }
  }
})
