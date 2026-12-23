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
  person: ['艾尔', '克里斯汀', '壮汉', '海因茨', '瘦个子', '红胡子矮人', '黑发青年', '金发少年', '长发精灵'],
  item: ['啤酒', '托盘', '酒杯'],
  action: ['灌醉'],
  job: ['寻林客', '战士', '盾卫'],
  group: ['闪光小队'],
  other: ['扳手腕', '金发']
}
const wordGroup = new Map(Object.entries(vocabulary).flatMap(([group, words]) => words.map(word => [word, group])))

const sources = {
  hall: { who: '大厅', art: 'tavern', line: '[酒馆]里，庆功的酒客还在欢呼。' },
  serve: { who: '邻桌的酒客', art: 'hall', time: [8.15, 10.48], line: '“[艾尔]小姐，来对这边笑一个！”' },
  mug: { who: '端着托盘的侍女', art: 'hall', time: [10.55, 11.68], line: '“您的[啤酒]。”' },
  call: { who: '另一位酒客', art: 'hall', time: [11.70, 14.25], line: '“你给我闪开，挡着我看[艾尔]了！”' },
  cheer: { who: '起哄的酒客', art: 'elf', time: [15.94, 18.62], line: '“再来一个，变[金发]试试！”' },
  hair: { who: '长发精灵', art: 'elf', time: [19.08, 25.16], line: '“我就知道你们喜欢[克里斯汀]的发色，金色可不适合[寻林客]在野外隐蔽啊。”' },
  dare: { who: '醉醺醺的壮汉', art: 'duel', time: [28.22, 34.65], tag: '壮汉', line: '“[海因茨]呢？我要和他比[扳手腕]，他怎么就跑了！真是一点[战士]的荣耀都没有的家伙！”' },
  loss: { who: '邻桌的瘦个子', art: 'reply', time: [34.66, 36.36], tag: '瘦个子', line: '“你早就输给[海因茨]了……”', action: '瘦个子转向壮汉，笑着答道。' },
  boast: { who: '红胡子矮人', art: 'toast', time: [41.62, 45.04], tag: '红胡子矮人', line: '“还有谁！这次的[扳手腕]冠军是我的了！”', action: '矮人举起酒杯，朝大厅里的酒客喊话。' },
  point: { who: '邻桌的瘦个子', art: 'point', time: [36.36, 39.55], tag: '瘦个子', line: '“……他都被他们小队的[盾卫][灌醉|灌趴下]，去[二楼]休息了。”', action: '瘦个子伸出手臂，指向画面右侧的楼梯。' },
  poster: { who: '庆功告示', line: '庆祝[闪光小队]的成立，全场[啤酒] 88 折。', pos: [9, 13] },
  maid: { who: '送酒的侍女', line: '酒客们朝端[托盘]的姑娘喊“[艾尔]小姐”。她放下两杯[啤酒]就走了。', pos: [15, 41] },
  dark: { who: '黑发青年', tag: '黑发青年', line: '“[海因茨]刚才还坐在这儿。你听见邻桌在吵什么了吗？”', action: '青年朝[前桌]的空座努了努嘴。', pos: [29, 70] },
  elf: { who: '长发精灵', tag: '长发精灵', line: '精灵坐在[前桌]，握着一杯[啤酒]。刚才她打了两次响指，长发变成了金色。', pos: [45, 62] },
  dwarf: { who: '红胡子矮人', tag: '红胡子矮人', line: '矮人高举[酒杯]：“还有谁！这次的[扳手腕]冠军是我的了！”', pos: [68, 44] },
  fair: { who: '金发少年', tag: '金发少年', line: '“谁敢跟他们队的[盾卫]拼酒？连老板都劝他慢点喝。”', action: '少年坐在[前桌]，捧着酒杯笑了。', pos: [86, 71] },
  door: { who: '木门', line: '门紧闭着。大厅的喧闹声盖过了别的动静。', pos: [84, 19] }
}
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

const byId = name => document.getElementById(name)
const panel = document.querySelector('dialog')
const query = byId('query')
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`
const clock = value => '00:' + String(Math.floor(value)).padStart(2, '0')
const ornament = '<span class="ornament" aria-hidden="true">✦</span>'
const title = value => `<h2>${value}</h2>${ornament}`
const groupOf = word => wordGroup.get(word)
const mark = /\[([^\]|]+)(?:\|([^\]]+))?\]/g
const rich = line => line.replace(mark, (match, word, label) =>
  `<button data-do="word" data-id="${word}" class="ink ${groupOf(word)}" title="${groups[groupOf(word)][0]} · ${word}">${label || word}</button>`)
const art = key => `art/${sources[key].art || 'tavern'}.webp`
const known = new Set(['hall', 'serve', 'mug', 'call', 'cheer', 'hair', 'dare'])
const entries = Object.entries(sources)
for (const [, source] of entries) {
  source.words = new Set([source.tag, ...Array.from((source.line + (source.action || '')).matchAll(mark), found => found[1])].filter(Boolean))
}

let page = 1
let reached = 1
let scene = true
let testimony = ''
let proof = ''
let focusSlot = 0
const inputs = [[], [''], ['', '']]
let category = 'all'

function renderHeader() {
  if (scene) {
    byId('chapters').replaceChildren()
    byId('actions').innerHTML = '<button data-do="memory"><img src="art/watch.webp" width="224" height="88" alt="回忆"></button>'
    return
  }
  byId('chapters').innerHTML = ['找人', '辨证词', '指路'].map((label, index) => {
    const step = index + 1
    const current = page === step ? 'aria-current="step"' : ''
    return `<button data-do="page" data-id="${step}" ${step > reached ? 'disabled' : ''} ${current}>
      <span>${step < reached ? icon('check') : ['I','II','III'][index]}</span>${label}</button>`
  }).join('<i></i>')
  byId('actions').innerHTML = `<button data-do="memory">${icon('clock')}回忆</button>
    <button data-do="scene">${icon('place')}现场</button>`
}

function showPage(next) {
  if (next > reached) return
  page = next
  scene = false
  focusSlot = 0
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
  const clue = sources[first ? testimony : proof]
  const left = first ? `${title('邻桌的叫阵')}${replay('dare')}
      <h3>${sources.dare.who}</h3><p class="speech">${rich(sources.dare.line)}</p>`
    : `${title('两句原话')}<div class="witnesses">${giveProof('boast')}${giveProof('loss')}</div>`
  const answer = first
    ? `<p>刚才坐在前桌、又被壮汉点名的人是</p><div class="sentence">${slot(0,'被挑战的人')}</div>`
    : `<p>壮汉想再比一次。上回扳手腕，</p><div class="sentence">${slot(0,'输家')}输给了${slot(1,'赢家')}</div>`
  const evidence = first
    ? `<button class="citation ${clue ? 'quoted' : ''}" data-do="scene" ${saved ? 'disabled' : ''}>
        ${clue ? `<strong>${clue.who}</strong>${clue.line.replace(mark,'$1')}`
          : `${icon('find')}<span><strong>去前桌问问</strong>谁见过他坐在这里？</span>`}
        ${saved ? '' : icon('arrow')}</button>`
    : `<div class="citation ${clue ? 'quoted' : ''}">${clue ? `<strong>${clue.who}</strong>${clue.action}`
          : `${icon('quote')}<span><strong>选一句能证明胜负的原话</strong>点击证词旁的圆圈</span>`}</div>`
  byId('desk').innerHTML = `<div class="folio">
      <section class="leaf left"><div class="ribbon">${first ? 'I' : 'II'}</div>${left}</section>
      <section class="leaf right">${title(first ? '谁没来接战？' : '上一局，谁输了？')}
        <div class="answer">${answer}</div>
        <h3>${first ? '座位证词' : '判断依据'}</h3>${evidence}
        <p class="feedback tip" role="status">${saved ? '这页已核实。' : inputs[page].includes('') ? '点蓝格筛选人物，再点名字填入。' : ''}</p>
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
    if (!inputs[1][0]) return showError('从词袋或原话里点一个名字。')
    if (!testimony) return showError('还得问问前桌，有谁见过他？')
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
  const source = sources[key]
  known.add(key)
  button.classList.add('selected')
  renderBag()
  const canCite = reached === 1 && ['dark', 'fair', 'dwarf'].includes(key)
  openPanel(source.who, `<div class="observation">
    ${source.action ? `<p class="aside">${rich(source.action)}</p>` : ''}
    <p>${rich(source.line)}</p>
    ${canCite ? `<button data-do="cite" data-id="${key}">${icon('quote')}引用这句话</button>`
      : '<button data-do="close">继续探索</button>'}</div>`)
}

function direction() {
  if (reached > 3) return `${title('下一步：二楼')}
    <div class="lead summary">
      <h3>推理成立</h3>
      <p>前桌少了海因茨。壮汉先前在扳手腕时输给了他。</p>
      <p>瘦个子说，海因茨被盾卫灌醉后，上楼休息了。</p>
      <p>他还在那里吗？去看看。</p>
    </div>${confirmButton('重走一遍','reset')}`
  const source = sources.point
  return `${title('去哪找海因茨？')}${replay('point','回看手势')}
    <h3>${source.who}</h3><p class="speech">${rich(source.line)}</p>
    <p class="gesture">${source.action}</p><p class="feedback" role="status">在现场点一处，去找海因茨。</p>`
}

function pin(key, label, left, top, active, finished = false) {
  return `<button class="pin ${active ? 'selected' : ''} ${key}" style="left:${left}%;top:${top}%" data-do="${scene ? 'inspect' : 'choose'}"
    data-id="${key}" aria-label="${label}" ${finished ? 'disabled' : ''}><i>${active ? icon('check') : '✦'}</i><span>${label}</span></button>`
}

function renderScene() {
  const solved = reached > 3
  const pins = scene
    ? entries.filter(([, source]) => source.pos).map(([key, source]) => pin(key, source.who, ...source.pos, known.has(key)))
    : Object.entries(destinations).filter(([key]) => !solved || key === 'door')
        .map(([key, [label, left, top]]) => pin(key, label, left, top, solved, solved))
  const still = film.hidden ? '<img src="art/tavern.webp" alt="">' : ''
  const floor = `<div class="floor" role="group" aria-label="酒馆大厅，前景是圆桌，左边是吧台和壁炉，右侧楼梯通向一扇门。">${still}${pins.join('')}</div>`
  byId('desk').innerHTML = scene ? floor : `<div class="visit"><section class="sheet">${direction()}</section>${floor}</div>`
}

function choose(key) {
  if (reached !== 3 || page !== 3) return
  if (key !== 'door') return showError(destinations[key][3])
  reached = 4
  render()
}

function render() {
  stage.classList.toggle('explore', scene)
  film.hidden = !scene || !film.ended
  setFiltersOpen(!scene)
  renderHeader()
  if (scene || page === 3) renderScene()
  else renderBook()
  renderBag()
}

const view = byId('words')
function setFiltersOpen(open) {
  byId('filters').hidden = !open
  byId('bag-toggle').setAttribute('aria-expanded', String(open))
}

function filter(next, clear = true) {
  if (scene && next !== 'all') setFiltersOpen(true)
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
    const excerpt = word === '扳手腕' ? '我要和他比[扳手腕]' : '变[金发]试试'
    return `<span class="excerpt">“${rich(excerpt)}”<button data-do="source" data-id="${word}" aria-label="${word}的出处">${icon('book')}</button></span>`
  }
  return `<span class="chip ${group}"><button data-do="word" data-id="${word}" title="${groups[group][0]} · ${word}">${icon(group)}${word}</button>
    <button class="origin" data-do="source" data-id="${word}" title="回看出处" aria-label="${word}的出处">${icon('book')}</button></span>`
}

function renderBag() {
  const term = query.value.trim()
  const names = { all: ['全部'], ...groups }
  byId('categories').innerHTML = Object.entries(names).map(([group, [label]], index) =>
    `<button class="${group}" data-do="filter" data-id="${group}" title="${index} · ${label}" aria-pressed="${group === category}">${icon(group)}${label}</button>`).join('')
  const matches = []
  for (const [word, group] of wordGroup) {
    if (category !== 'all' && group !== category) continue
    if (category === 'all' && group === 'other' && !term) continue
    const refs = findSources(word)
    if (!refs.length) continue
    if (term && !word.includes(term) && !(word === '灌醉' && '灌趴下'.includes(term)) &&
        !refs.some(([, source]) => source.who.includes(term))) continue
    matches.push(token(word, group))
  }
  if (category === 'other' && !term) matches.unshift('<em>白词仅见于正文，可填任意格</em>')
  view.innerHTML = matches.join('') || `<span class="empty">${term ? '没有匹配的词' : '还没有摘录这类词'}<button data-do="filter" data-id="all">查看全部</button></span>`
  view.scrollLeft = 0
  adjustArrows()
}

function fill(word) {
  if (scene || page >= 3 || page < reached || !['person','other'].includes(groupOf(word))) {
    showSource(word)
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

const opening = byId('opening')
const film = byId('film')
const stage = document.querySelector('.stage')
const playFilm = byId('play-film')
const unmute = byId('unmute')

function leaveOpening() {
  film.pause()
  film.controls = false
  film.inert = true
  if (document.fullscreenElement === film) document.exitFullscreen()
  if (film.webkitDisplayingFullscreen) film.webkitExitFullscreen()
  opening.hidden = true
  stage.hidden = false
  showScene()
}

function showScene() {
  scene = true
  category = 'all'
  query.value = ''
  render()
  window.scrollTo(0, 0)
}

function offerPlayback() {
  playFilm.textContent = film.error ? '开场加载失败，点击重试' : '播放开场'
  playFilm.hidden = false
}

async function startOpening() {
  if (panel.open) {
    panel.querySelector('video')?.pause()
    panel.close()
  }
  stage.hidden = true
  opening.hidden = false
  film.hidden = false
  film.controls = true
  film.inert = false
  playFilm.hidden = true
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
film.onvolumechange = () => { unmute.hidden = !film.muted }
unmute.onclick = () => {
  film.muted = false
  if (film.paused) film.play().catch(offerPlayback)
}
playFilm.onclick = startOpening
byId('skip').onclick = leaveOpening

function memory(key, play) {
  const index = memories.findIndex(chapter => chapter.includes(key))
  const [name, ...keys] = memories[index]
  const source = sources[key]
  const tabs = memories.map(([label, first], position) =>
    `<button data-do="section" data-id="${first}" aria-pressed="${position === index}">${label}</button>`).join('')
  keys.forEach(entry => known.add(entry))
  const print = keys.map(entry => {
    const item = sources[entry]
    return `<article><h3><button data-do="clip" data-id="${entry}">${icon('play')}${clock(item.time[0])}　${item.who}</button></h3>
      <p>${rich(item.line)}</p>${item.action ? `<p class="aside">${item.action}</p>` : ''}</article>`
  }).join('')
  openPanel('回忆 · '+name, `<div class="mem-tabs"><button data-do="opening">${icon('play')}重看开场</button>${tabs}</div><div class="memory">
    <div><video controls playsinline preload="metadata" src="${film.getAttribute('src')}#t=${source.time.join(',')}" poster="${art(key)}"></video>
    <p class="playback">点击说话人回听，或直接读原话。</p></div><div>${print}</div></div>`, true)
  renderBag()
  const video = panel.querySelector('video')
  const [start, end] = source.time
  const status = panel.querySelector('.playback')
  video.onloadedmetadata = () => {
    video.currentTime = start
    if (play) video.play().catch(() => { status.textContent = '点播放键回听，或直接读原话。' })
  }
  video.ontimeupdate = () => {
    if (video.currentTime >= end && !video.paused) video.pause()
  }
  video.onplay = () => {
    if (video.currentTime >= end || video.currentTime < start - 0.05) video.currentTime = start
  }
  video.onerror = () => { status.textContent = '无法播放本地片段，仍可用文字完成推理。' }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-do]')
  if (!button || button.disabled) return
  const { do: action, id } = button.dataset
  switch (action) {
    case 'page': showPage(Number(id)); break
    case 'forward': showPage(page + 1); break
    case 'reset': location.reload(); break
    case 'scene': showScene(); break
    case 'journal':
      scene = false
      render()
      window.scrollTo(0, 0)
      break
    case 'bag':
      setFiltersOpen(byId('filters').hidden)
      if (byId('filters').hidden) filter('all')
      break
    case 'inspect': inspectSpot(button); break
    case 'cite':
      testimony = id
      panel.close()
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
    case 'word': fill(id); break
    case 'filter':
      if (panel.open) panel.close()
      filter(id, id === 'all')
      break
    case 'prev':
    case 'next': view.scrollBy({left: (action === 'prev' ? -1 : 1) * view.clientWidth * .86, behavior: 'smooth'}); break
    case 'source': showSource(id); break
    case 'help': help(); break
    case 'close': panel.close(); break
    case 'opening': startOpening(); break
    case 'memory': memory(['', 'dare', 'loss', 'point'][page], false); break
    case 'section': memory(id, false); break
    case 'clip': memory(id, true); break
  }
})

query.addEventListener('input', renderBag)
view.addEventListener('scroll', adjustArrows)
window.addEventListener('resize', adjustArrows)
document.fonts.ready.then(adjustArrows)
panel.addEventListener('close', () => {
  if (!panel.open) byId('detail').replaceChildren()
})
document.addEventListener('keydown', event => {
  if (!opening.hidden || panel.open || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'Escape') {
    query.blur()
    if (scene) setFiltersOpen(false)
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
startOpening()
