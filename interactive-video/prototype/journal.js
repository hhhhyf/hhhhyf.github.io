const LOCALES = window.TAVERN_LOCALES || {}
const LOCALE_ORDER = ['zh-CN', 'ja', 'en'].filter(code => LOCALES[code])
const STORAGE_KEY = 'tavern_lang'

function normalizeLang(raw) {
  if (!raw) return ''
  const lower = String(raw).trim().toLowerCase()
  if (lower.startsWith('ja')) return 'ja'
  if (lower.startsWith('en')) return 'en'
  if (lower.startsWith('zh')) return 'zh-CN'
  return LOCALES[raw] ? raw : ''
}

function detectInitialLang() {
  try {
    const param = new URLSearchParams(location.search).get('lang')
    const fromParam = normalizeLang(param)
    if (fromParam && LOCALES[fromParam]) return fromParam
  } catch {}
  try {
    const saved = normalizeLang(localStorage.getItem(STORAGE_KEY))
    if (saved && LOCALES[saved]) return saved
  } catch {}
  const nav = normalizeLang(navigator.language || navigator.userLanguage)
  if (nav && LOCALES[nav]) return nav
  return 'zh-CN'
}

let currentLang = detectInitialLang()
const L = () => LOCALES[currentLang] || LOCALES['zh-CN']
const U = () => L().ui

const vocabulary = {
  place: ['tavern', 'front_table', 'second_floor'],
  person: ['elle', 'kristin', 'brawny_man', 'heinz', 'thin_man', 'trist', 'joseph', 'kinli', 'joestar'],
  item: ['beer', 'tray', 'mug', 'potion_bottle', 'letter', 'waist_bag', 'shrink_potion', 'armor'],
  action: ['get_drunk', 'kill', 'steal'],
  job: ['ranger', 'warrior', 'shieldbearer', 'cleric', 'mage'],
  group: ['flash_party', 'royalty'],
  other: ['arm_wrestling', 'blonde', 'dwarf', 'violet_eyes']
}
const wordGroup = new Map(Object.entries(vocabulary).flatMap(([group, words]) => words.map(word => [word, group])))

const sourceMeta = {
  hall: { art: 'tavern' },
  serve: { art: 'hall', time: [8.15, 10.48] },
  mug: { art: 'hall', time: [10.55, 11.68] },
  call: { art: 'hall', time: [11.70, 14.25] },
  cheer: { art: 'elf', time: [15.94, 18.62] },
  hair: { art: 'elf', time: [19.08, 25.16] },
  dare: { art: 'duel', time: [28.22, 34.65] },
  loss: { art: 'reply', time: [34.66, 36.36] },
  boast: { art: 'toast', time: [41.62, 45.04] },
  point: { art: 'point', time: [36.36, 39.55] },
  poster: { pos: [9, 13] },
  maid: { pos: [15, 41] },
  dark: { pos: [29, 70] },
  elf: { pos: [45, 62] },
  dwarf: { pos: [68, 44] },
  fair: { pos: [86, 71] },
  door: { pos: [84, 19] },
  quiver: { floor: 2, pos: [20, 48] },
  bottles: { floor: 2, pos: [22, 76] },
  armor: { floor: 2, pos: [93, 49] },
  cord: { floor: 2, pos: [47, 50] },
  attacker: { floor: 2, pos: [62, 24] },
  letter: { floor: 2, pos: [53.5, 35.5] },
  victim: { floor: 2, pos: [46, 67] },
  outside_door: { floor: 0, pos: [47.5, 47.0] },
  outside_priest: { floor: 0, art: 'outside-open', time: [0.0, 5.54], videoAct: 0, pos: [34.5, 36.0] },
  outside_mage: { floor: 0, art: 'outside', time: [5.54, 10.6], videoAct: 0, pos: [80.3, 30.5] },
  waist_bag: { floor: 0, art: 'waist-bag', pos: [83.8, 52.5] },
  outside_gift: {}
}

const act2Blanks = {
  q1_actor: { group: 'person', answers: ['joseph'] },
  q1_place_1: { group: 'place', answers: ['tavern'] },
  q1_place_2: { group: 'place', answers: ['second_floor'] },
  q1_action: { group: 'action', answers: ['kill'] },
  q1_target: { group: 'person', answers: ['heinz'] },
  q2_actor: { group: 'person', answers: ['joseph'] },
  q2_org: { group: 'group', answers: ['flash_party'] },
  q2_action: { group: 'action', answers: ['steal'] },
  q2_owner: { group: 'person', answers: ['joestar'] },
  q2_item: { group: 'item', answers: ['shrink_potion'] },
  q3_org: { group: 'group', answers: ['flash_party'] },
  q3_p1: { group: 'person' }, q3_j1: { group: 'job' },
  q3_p2: { group: 'person' }, q3_j2: { group: 'job' },
  q3_p3: { group: 'person' }, q3_j3: { group: 'job' },
  q3_p4: { group: 'person' }, q3_j4: { group: 'job' },
  q3_p5: { group: 'person' }, q3_j5: { group: 'job' }
}
const act2PairSlots = [['q3_p1', 'q3_j1'], ['q3_p2', 'q3_j2'], ['q3_p3', 'q3_j3'], ['q3_p4', 'q3_j4'], ['q3_p5', 'q3_j5']]
const act2Pairs = new Set(['heinz|warrior', 'joestar|mage', 'kristin|cleric', 'trist|ranger', 'kinli|shieldbearer'])
const act2QuestionIds = [
  ['q1_actor', 'q1_place_1', 'q1_place_2', 'q1_action', 'q1_target'],
  ['q2_actor', 'q2_org', 'q2_action', 'q2_owner', 'q2_item'],
  ['q3_org', 'q3_p1', 'q3_j1', 'q3_p2', 'q3_j2', 'q3_p3', 'q3_j3', 'q3_p4', 'q3_j4', 'q3_p5', 'q3_j5']
]
const memoryGroups = [
  ['outside_priest', 'outside_mage'],
  ['serve', 'mug', 'call'],
  ['cheer', 'hair'],
  ['dare'],
  ['loss', 'point'],
  ['boast']
]
const destinationCoords = {
  counter: [15, 36],
  hearth: [30, 26],
  table: [59, 80],
  door: [84, 19]
}
const witnessKeys = ['dark', 'fair', 'dwarf']

const byId = name => document.getElementById(name)
const panel = document.querySelector('dialog')
const query = byId('query')
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`
const clock = value => '00:' + String(Math.floor(value)).padStart(2, '0')
const ornament = '<span class="ornament" aria-hidden="true">✦</span>'
const title = value => `<h2>${value}</h2>${ornament}`
const groupOf = wordId => wordGroup.get(wordId)
const groupInfo = group => L().groups[group]
const wordLabel = (wordId, form = null) => {
  if (!wordId) return ''
  if (form && L().wordForms?.[form]?.[wordId]) return L().wordForms[form][wordId]
  return L().words[wordId] || wordId
}
const getSource = key => ({ ...sourceMeta[key], ...L().sources[key], words: sourceWords[key] })
const mark = /\[([^\]|]+)(?:\|([^\]]+))?\]/g

const sourceEntries = Object.entries(sourceMeta)
const sourceWords = {}
for (const [key] of sourceEntries) {
  const baseSrc = (LOCALES['zh-CN'] || L()).sources[key]
  sourceWords[key] = new Set(Array.from(((baseSrc?.line || '') + (baseSrc?.action || '')).matchAll(mark), found => found[1]))
}

const collected = new Set()
const wordOwned = wordId => collected.has(wordId) || (wordId === 'potion_bottle' && gavePotion)

const plain = line => (line || '').replace(mark, (_, wordId, label) => label || wordLabel(wordId))

const rich = line => (line || '').replace(mark, (_, wordId, label) => {
  const group = groupOf(wordId)
  const saved = wordOwned(wordId)
  const displayWord = wordLabel(wordId)
  const gName = groupInfo(group)[0]
  return `<button data-do="word" data-id="${wordId}" class="ink ${group} ${saved ? 'saved' : 'fresh'}" title="${saved ? U().inkTitleSaved(gName, displayWord) : U().inkTitleFresh(gName)}">${label || displayWord}</button>`
})

const LOCALE_DISPLAY_NAMES = {
  'zh-CN': '简体中文',
  ja: '日本語',
  en: 'English'
}

function langOptionsHtml() {
  return `<div class="lang-options" role="group" aria-label="${U().langAria}">${LOCALE_ORDER.map(code => {
    const active = code === currentLang
    return `<button type="button" class="lang-option" data-do="lang" data-id="${code}" aria-pressed="${active}">
      <span class="lang-option-check">${active ? icon('check') : ''}</span>
      <span>${LOCALE_DISPLAY_NAMES[code] || LOCALES[code].label}</span>
    </button>`
  }).join('')}</div>`
}

function openSettings() {
  const ui = U()
  reopenPanel = () => openSettings()
  openPanel(ui.settingsTitle, `<div class="settings-panel">
    <div class="settings-section">
      <h3>${ui.settingsLangLabel}</h3>
      <p class="guide">${ui.settingsLangHint}</p>
      ${langOptionsHtml()}
    </div>
    <div class="dialog-actions">
      <button class="primary" data-do="close">${ui.settingsDone}</button>
    </div>
  </div>`)
}

function updateStaticLanguageDOM() {
  const loc = L()
  const ui = U()
  document.documentElement.lang = loc.htmlLang
  document.title = loc.docTitle

  byId('title-screen').setAttribute('aria-label', ui.coverAria)
  byId('cover-art').alt = ui.coverAlt
  byId('cover-title').textContent = ui.coverTitle
  byId('cover-subtitle').textContent = ui.coverSubtitle
  byId('start-game-label').textContent = ui.startGame
  byId('open-settings-label').textContent = ui.settingsBtn

  byId('film').setAttribute('aria-label', ui.filmAria)
  byId('unmute').textContent = ui.unmute
  byId('skip').textContent = openingAct === 3 ? ui.skipEnding : ui.skipOpening
  if (!playFilm.hidden) offerPlayback()

  byId('epilogue-end').setAttribute('aria-label', ui.epilogueAria)
  byId('epilogue-title').textContent = ui.epilogueTitle
  byId('epilogue-sub').textContent = ui.epilogueSub
  byId('epilogue-report').textContent = ui.viewReport
  byId('epilogue-replay').textContent = ui.replayEnding
  byId('epilogue-return').textContent = ui.returnToScene
  byId('epilogue-reset').textContent = ui.replayFromStart

  byId('verdict-ceremony').setAttribute('aria-label', ui.ceremonyAria)
  byId('ceremony-title').textContent = ui.ceremonyTitle
  byId('ceremony-sub').textContent = ui.ceremonySub

  byId('stage-title').textContent = ui.stageTitle
  byId('chapters').setAttribute('aria-label', ui.progressAria)
  document.querySelector('.bag').setAttribute('aria-label', ui.bagAria)
  byId('bag-title').textContent = ui.bagTitle
  byId('bag-help').title = ui.bagHelpTitle
  byId('bag-help').setAttribute('aria-label', ui.bagHelpTitle)
  byId('categories').setAttribute('aria-label', ui.categoriesAria)
  query.placeholder = ui.searchPlaceholder
  query.setAttribute('aria-label', ui.searchPlaceholder)
  byId('bag-toggle-label').textContent = ui.bagTitle
  byId('words-prev').setAttribute('aria-label', ui.prevWordsAria)
  byId('words-next').setAttribute('aria-label', ui.nextWordsAria)
  byId('open-journal-label').textContent = ui.openJournal
  byId('dialog-close').setAttribute('aria-label', ui.closeAria)
}

// Pure Web Audio synth SFX (quill paper, wooden tile snap, wax seal thump, grand reveal chord)
const sfx = (() => {
  let ctx = null
  const getCtx = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    if (!ctx) ctx = new AudioCtx()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  }
  const tone = (freq, start, dur, type = 'sine', gainPeak = 0.08, endFreq = null) => {
    const c = getCtx()
    if (!c) return
    const t = c.currentTime + start
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(gainPeak, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g).connect(c.destination)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }
  const noiseBurst = (start, dur, centerFreq, gainPeak) => {
    const c = getCtx()
    if (!c) return
    const t = c.currentTime + start
    const len = Math.max(1, Math.floor(c.sampleRate * dur))
    const buf = c.createBuffer(1, len, c.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = c.createBufferSource()
    src.buffer = buf
    const filter = c.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(centerFreq, t)
    filter.Q.setValueAtTime(1.6, t)
    const g = c.createGain()
    g.gain.setValueAtTime(gainPeak, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(filter).connect(g).connect(c.destination)
    src.start(t)
  }
  return {
    collect() {
      try {
        noiseBurst(0, 0.09, 2600, 0.06)
        tone(660, 0.02, 0.14, 'triangle', 0.045, 880)
      } catch {}
    },
    place() {
      try {
        noiseBurst(0, 0.045, 1400, 0.05)
        tone(340, 0, 0.08, 'triangle', 0.07, 190)
      } catch {}
    },
    error() {
      try {
        tone(175, 0, 0.16, 'triangle', 0.065, 125)
      } catch {}
    },
    sectionSeal() {
      try {
        noiseBurst(0, 0.08, 420, 0.12)
        tone(125, 0, 0.18, 'sine', 0.15, 58)
        tone(523.25, 0.07, 0.36, 'triangle', 0.075)
        tone(783.99, 0.15, 0.48, 'sine', 0.065)
      } catch {}
    },
    grandReveal() {
      try {
        noiseBurst(0.06, 0.12, 320, 0.18)
        tone(110, 0.06, 0.28, 'sine', 0.22, 48)
        tone(523.25, 0.18, 0.95, 'triangle', 0.075)
        tone(659.25, 0.28, 1.05, 'triangle', 0.07)
        tone(783.99, 0.38, 1.15, 'sine', 0.07)
        tone(1046.5, 0.50, 1.35, 'sine', 0.055)
      } catch {}
    }
  }
})()

const art = key => {
  const artName = sourceMeta[key]?.art || 'tavern'
  if (artName === 'tavern' && L().sceneArt?.tavern) return L().sceneArt.tavern
  if (artName === 'outside' && L().sceneArt?.outside) return L().sceneArt.outside
  return `art/${artName}.webp`
}
const known = new Set()

function flyToBag(wordId, originButton) {
  if (!originButton) return
  const startRect = originButton.getBoundingClientRect()
  if (!startRect.width && !startRect.height) return
  const group = groupOf(wordId)
  const chipTarget = view.querySelector(`button[data-do="word"][data-id="${wordId}"]`)?.closest('.chip')
  const bagEl = document.querySelector('.bag')
  const destEl = (chipTarget && chipTarget.getBoundingClientRect().width > 0)
    ? chipTarget
    : (bagEl && !bagEl.hidden ? bagEl : null)
  const endRect = destEl
    ? destEl.getBoundingClientRect()
    : { left: window.innerWidth * 0.5, top: window.innerHeight - 36, width: 0, height: 0 }
  const flyer = document.createElement('span')
  flyer.className = `chip ${group} flying`
  flyer.innerHTML = icon(group) + wordLabel(wordId)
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

function collectWord(wordId, originButton = null) {
  if (!wordGroup.has(wordId) || wordOwned(wordId)) return false
  collected.add(wordId)
  sfx.collect()
  renderBag()
  const addedChip = view.querySelector(`button[data-do="word"][data-id="${wordId}"]`)?.closest('.chip')
  if (addedChip) addedChip.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' })
  const gName = groupInfo(groupOf(wordId))[0]
  const label = wordLabel(wordId)
  for (const button of document.querySelectorAll(`button.ink[data-id="${wordId}"]`)) {
    button.classList.remove('fresh')
    button.classList.add('saved')
    button.title = U().inkTitleSaved(gName, label)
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
      const chapter = visibleMemories().find(([, first]) => first === tab.dataset.id)
      if (chapter) tab.classList.toggle('has-new', hasFreshInKeys(chapter.slice(1)))
    }
  }
  flyToBag(wordId, originButton)
  showToast(U().toastCollected(label))
  return true
}

function spotComplete(key) {
  if (!known.has(key)) return false
  if (key === 'outside_mage') {
    if (collected.has('potion_bottle') && !gavePotion) return false
    if (gavePotion && !spotComplete('outside_gift')) return false
  }
  for (const wordId of sourceWords[key]) {
    if (!wordOwned(wordId)) return false
  }
  return true
}

function hasFreshInKeys(keys) {
  for (const key of keys) {
    const words = sourceWords[key]
    if (!words) continue
    for (const wordId of words) {
      if (!wordOwned(wordId)) return true
    }
  }
  return false
}

function floorHasFresh(floorNumber) {
  if (floorNumber === 0) return outsideHasFresh()
  return sourceEntries.some(([key, meta]) => meta.pos && (meta.floor ?? 1) === floorNumber && [...sourceWords[key]].some(wordId => !wordOwned(wordId)))
}

function visibleMemories() {
  const names = L().memories
  const all = memoryGroups.map((keys, index) => [names[index], ...keys])
  return unlockedAct1 ? all : [all[0]]
}

function recallHasFresh() {
  return visibleMemories().some(([, ...keys]) => hasFreshInKeys(keys))
}

function outsideHasFresh() {
  const keys = ['outside_priest', 'outside_mage', 'waist_bag']
  if (collected.has('potion_bottle') && !gavePotion) return true
  if (gavePotion) keys.push('outside_gift')
  return hasFreshInKeys(keys)
}

function updateExplorePins() {
  for (const button of document.querySelectorAll('.explore .pin')) {
    const key = button.dataset.id
    if (key === 'outside_door') continue
    if (key === 'door' && reached > 3) continue
    if (key === 'outside_mage' && collected.has('potion_bottle') && !gavePotion) continue
    button.classList.toggle('selected', spotComplete(key))
  }
}

let mode = 'title'
let act = 0
let lastExploreAct = 0
let unlockedAct1 = false
let unlockedAct2 = false
let openingAct = 0
let returnMode = 'explore'
let page = 1
let reached = 1
let seekingWitness = false
let testimony = ''
let proof = ''
let focusSlot = 0
const inputs = [[], [''], ['', '']]
const act2Fills = {}
const act2Locked = [false, false, false]
let justLockedSection = -1
let justErrorSection = -1
let justPlacedBlank = ''
let focusAct2 = 'q1_actor'
let act2Solved = false
let pageAdvancing = false
let gavePotion = false
let bagOpened = false
let dragWord = ''
let category = 'all'
let memoryRange = null
let toastTimer = 0
let reopenPanel = null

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
  const ui = U()
  const banner = byId('banner')
  if (mode === 'explore' && act === 0 && !unlockedAct1) {
    banner.hidden = false
    banner.innerHTML = `<span>${ui.bannerOutsideIntro}</span>`
  } else if (mode === 'explore' && act === 0 && collected.has('potion_bottle') && !gavePotion) {
    banner.hidden = false
    banner.innerHTML = `<span>${ui.bannerPotionReady}</span>`
  } else if (mode === 'explore' && act === 1 && seekingWitness && reached === 1) {
    banner.hidden = false
    banner.innerHTML = `<span>${ui.bannerSeekWitness}</span><button data-do="journal">${ui.bannerReturnJournal}</button>`
  } else if (mode === 'explore' && act === 1 && reached > 3 && !unlockedAct2) {
    banner.hidden = false
    banner.innerHTML = `<span>${ui.bannerDoorReady}</span>`
  } else {
    banner.hidden = true
    banner.replaceChildren()
  }
}

function renderHeader() {
  const ui = U()
  const recallBadge = recallHasFresh() ? 'has-new' : ''
  if (mode === 'explore') {
    if (unlockedAct1) {
      const act2Btn = unlockedAct2
        ? `<button class="${floorHasFresh(2) ? 'has-new' : ''}" data-do="go-scene" data-id="2" aria-current="${act === 2 ? 'step' : 'false'}">${ui.sceneFloor2}</button>`
        : ''
      byId('chapters').innerHTML = `<button class="${outsideHasFresh() ? 'has-new' : ''}" data-do="go-scene" data-id="0" aria-current="${act === 0 ? 'step' : 'false'}">${ui.sceneOutside}</button>
        <button class="${floorHasFresh(1) ? 'has-new' : ''}" data-do="go-scene" data-id="1" aria-current="${act === 1 ? 'step' : 'false'}">${ui.sceneTavern}</button>
        ${act2Btn}`
    } else {
      byId('chapters').replaceChildren()
    }
    byId('actions').innerHTML = `<button class="plaque-btn watch-plaque ${recallBadge}" data-do="memory">${icon('clock')}<span>${ui.memory}</span></button>`
    return
  }
  if (act === 2) {
    byId('chapters').innerHTML = `<button data-do="journal-act" data-id="1"><span>${icon('check')}</span>${ui.act1Tab}</button>
      <i></i><button data-do="journal-act" data-id="2" aria-current="step"><span>${act2Solved ? icon('check') : 'II'}</span>${ui.act2Tab}</button>`
  } else {
    const act2Tab = unlockedAct2 ? `<i></i><button data-do="journal-act" data-id="2"><span>${act2Solved ? icon('check') : '★'}</span>${ui.act2Tab}</button>` : ''
    byId('chapters').innerHTML = ui.act1Steps.map((label, index) => {
      const step = index + 1
      const current = page === step ? 'aria-current="step"' : ''
      return `<button data-do="page" data-id="${step}" ${step > reached ? 'disabled' : ''} ${current}>
        <span>${step < reached ? icon('check') : ['I', 'II', 'III'][index]}</span>${label}</button>`
    }).join('<i></i>') + act2Tab
  }
  byId('actions').innerHTML = `<button class="${recallBadge}" data-do="memory">${icon('clock')}${ui.memory}</button>
    <button data-do="scene">${icon('place')}${ui.backToScene}</button>`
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

function replay(key, label = U().replayQuote) {
  const source = getSource(key)
  return `<button class="still ${key}" data-do="clip" data-id="${key}" aria-label="${U().replayQuoteAria(source.who)}">
    <img src="${art(key)}" alt=""><span>${icon('play')}${label}<time>${clock(source.time[0])}</time></span></button>`
}

function giveProof(key) {
  const source = getSource(key)
  return `<div class="witness ${proof === key ? 'chosen' : ''}">
    ${replay(key, source.who)}
    ${source.action ? `<p class="witness-note">${rich(source.action)}</p>` : ''}
    <button class="quote" data-do="proof" data-id="${key}" aria-pressed="${proof === key}" ${page < reached ? 'disabled' : ''}>
      <span>${proof === key ? icon('check') : ''}</span>${plain(source.line)}</button></div>`
}

function slot(index, label) {
  const ui = U()
  const wordId = inputs[page][index]
  const display = wordId ? wordLabel(wordId) : ''
  const active = page === reached && focusSlot === index
  return `<button data-do="slot" data-id="${index}" class="slot ${wordId ? 'filled ' + groupOf(wordId) : 'person'} ${active ? 'active' : ''}"
    aria-label="${ui.slotEmptyAria(label, display || ui.slotChoosePerson)}" aria-pressed="${active}" ${page < reached ? 'disabled' : ''}>
    ${icon(wordId ? groupOf(wordId) : 'person')}${display || ui.slotPlaceholderPerson}${wordId && page === reached ? '<small>×</small>' : ''}</button>`
}

function confirmButton(label, action = 'verify') {
  return `<button class="confirm" data-do="${action}"><span>${label}</span></button>`
}

function renderBook() {
  const ui = U()
  const first = page === 1
  const saved = page < reached
  if (first) known.add('dare')
  const clueKey = first ? testimony : proof
  const clue = clueKey ? getSource(clueKey) : null
  const dare = getSource('dare')
  const left = first ? `${title(ui.bookLeftTitle1)}${replay('dare')}
      <h3>${dare.who}</h3><p class="speech">${rich(dare.line)}</p>
      <p class="aside">${rich(dare.action)}</p>`
    : `${title(ui.bookLeftTitle2)}<div class="witnesses">${giveProof('boast')}${giveProof('loss')}</div>`
  const answer = first
    ? `<p>${ui.bookPrompt1}</p><div class="sentence">${slot(0, ui.bookSlot1Label)}</div>`
    : `<p>${ui.bookPrompt2}</p><div class="sentence">${ui.bookSentence2(slot(0, ui.bookSlot2Loser), slot(1, ui.bookSlot2Winner))}</div>`
  let evidence = ''
  if (first) {
    const interviewed = witnessKeys.filter(key => known.has(key))
    if (saved && clue) {
      evidence = `<div class="citation quoted"><strong>${clue.who}</strong>${plain(clue.line)}</div>`
    } else if (!interviewed.length) {
      evidence = `<button class="citation" data-do="seek">${icon('find')}<span><strong>${ui.seekBtnTitle}</strong>${ui.seekBtnSub}</span>${icon('arrow')}</button>`
    } else {
      const choices = interviewed.map(key => {
        const item = getSource(key)
        const selected = testimony === key
        return `<button class="pick ${selected ? 'chosen' : ''}" data-do="pick-testimony" data-id="${key}" aria-pressed="${selected}">
          <span>${selected ? icon('check') : ''}</span><div><strong>${item.who}</strong>${plain(item.line)}</div></button>`
      }).join('')
      const more = interviewed.length < witnessKeys.length
        ? `<button class="seek-more" data-do="seek">${icon('place')}${ui.seekMoreBtn}</button>`
        : ''
      evidence = `<div class="witness-picks">${choices}${more}</div>`
    }
  } else {
    evidence = `<div class="citation ${clue ? 'quoted' : ''}">${clue ? `<strong>${clue.who}</strong>${plain(clue.action)}`
      : `${icon('quote')}<span><strong>${ui.proofPlaceholderTitle}</strong>${ui.proofPlaceholderSub}</span>`}</div>`
  }
  byId('desk').innerHTML = `<div class="folio">
      <section class="leaf left"><div class="ribbon">${first ? 'I' : 'II'}</div>${left}</section>
      <section class="leaf right">${title(first ? ui.bookRightTitle1 : ui.bookRightTitle2)}
        <div class="answer">${answer}</div>
        <h3>${first ? ui.bookEvidenceHeading1 : ui.bookEvidenceHeading2}</h3>${evidence}
        <p class="feedback tip" role="status">${saved ? ui.tipVerified : inputs[page].includes('') ? ui.tipChoosePerson : first && !testimony ? ui.tipChooseTestimony : ''}</p>
        ${saved ? confirmButton(ui.btnNextPage, 'forward') : confirmButton(ui.btnVerify)}</section>
    </div>`
}

function showError(message) {
  sfx.error()
  const target = document.querySelector('.feedback')
  target.classList.remove('tip')
  target.textContent = message
}

function verify() {
  const ui = U()
  if (page !== reached || pageAdvancing) return
  if (page === 1) {
    if (!inputs[1][0]) return showError(ui.errP1NoWord)
    if (!testimony) return showError(witnessKeys.some(key => known.has(key)) ? ui.errP1PickTestimony : ui.errP1NeedVisit)
    if (testimony !== 'dark') return showError(ui.errP1WrongTestimony)
    if (inputs[1][0] !== 'heinz') return showError(ui.errP1WrongPerson)
  } else if (page === 2) {
    const [loser, winner] = inputs[2]
    if (!proof) return showError(ui.errP2NoProof)
    if (proof === 'boast') return showError(ui.errP2WrongProof)
    if (!loser || !winner) return showError(ui.errP2Incomplete)
    if (loser === winner) return showError(ui.errP2SamePerson)
    if (loser !== 'brawny_man' || winner !== 'heinz') return showError(ui.errP2WrongOrder)
  }
  pageAdvancing = true
  sfx.sectionSeal()
  const rightLeaf = document.querySelector('.leaf.right')
  if (rightLeaf && !rightLeaf.querySelector('.page-seal')) {
    const seal = document.createElement('span')
    seal.className = 'page-seal'
    seal.textContent = ui.sealVerified
    rightLeaf.append(seal)
  }
  const fb = document.querySelector('.feedback')
  if (fb) {
    fb.classList.add('tip')
    fb.textContent = ui.verifySuccess
  }
  setTimeout(() => {
    pageAdvancing = false
    reached++
    showPage(reached)
  }, 620)
}

function openSpotPanel(key, button = null) {
  const ui = U()
  const source = getSource(key)
  known.add(key)
  if (button) button.classList.toggle('selected', spotComplete(key))
  renderBag()
  const hasFresh = [...source.words].some(wordId => !wordOwned(wordId))
  const canCite = seekingWitness && reached === 1 && witnessKeys.includes(key)
  const elfClip = key === 'elf' ? `<button class="secondary" data-do="clip" data-id="hair">${icon('play')}${ui.listenHerAgain}</button>` : ''
  const priestClip = key === 'outside_priest' ? `<button class="secondary" data-do="clip" data-id="outside_priest">${icon('play')}${ui.listenHerAgain}</button>` : ''
  const buttons = canCite
    ? `<button class="primary" data-do="cite" data-id="${key}">${icon('quote')}${ui.citeAndReturn}</button>
       <button class="secondary" data-do="close">${ui.continueExplore}</button>`
    : `${elfClip}${priestClip}<button class="primary" data-do="close">${ui.continueExplore}</button>`
  reopenPanel = () => openSpotPanel(key, null)
  openPanel(source.who, `<div class="observation">
    ${source.action ? `<p class="aside">${rich(source.action)}</p>` : ''}
    <p>${rich(source.line)}</p>
    ${hasFresh ? `<p class="collect-hint">${ui.collectHint}</p>` : ''}
    <div id="note-tip" class="note-tip" hidden></div>
    <div class="dialog-actions">${buttons}</div></div>`)
}

function inspectSpot(button) {
  const key = button.dataset.id
  if (key === 'outside_door') {
    enterAct1()
    return
  }
  if (key === 'waist_bag') {
    openWaistBag(button)
    return
  }
  if (key === 'outside_mage') {
    openOutsideMage(button)
    return
  }
  if (key === 'door' && reached > 3) {
    enterAct2()
    return
  }
  if (key === 'letter') {
    openLetter(button)
    return
  }
  openSpotPanel(key, button)
}

function enterAct1() {
  clearToast()
  const firstVisit = !unlockedAct1
  unlockedAct1 = true
  act = 1
  lastExploreAct = 1
  if (firstVisit) {
    startOpening('explore', 1)
  } else {
    showScene(false, 1)
  }
}

function enterAct2() {
  clearToast()
  const firstVisit = !unlockedAct2
  unlockedAct2 = true
  act = 2
  lastExploreAct = 2
  if (firstVisit) {
    startOpening('explore', 2)
  } else {
    showScene(false, 2)
  }
}

function openWaistBag(button) {
  const ui = U()
  const source = getSource('waist_bag')
  bagOpened = true
  known.add('waist_bag')
  if (button) button.classList.toggle('selected', spotComplete('waist_bag'))
  renderBag()
  renderHeader()
  const hasFresh = [...source.words].some(wordId => !wordOwned(wordId))
  reopenPanel = () => openWaistBag(null)
  openPanel(source.who, `<div class="waist-bag-view">
    <div class="waist-bag-art"><img src="art/waist-bag.webp" alt="${ui.waistBagAlt}"></div>
    <div class="observation">
      <p>${rich(source.line)}</p>
      ${hasFresh ? `<p class="collect-hint">${ui.collectHint}</p>` : ''}
      <div id="note-tip" class="note-tip" hidden></div>
      <div class="dialog-actions"><button class="primary" data-do="close">${ui.closeWaistBag}</button></div>
    </div></div>`, true)
}

function openOutsideMage(button) {
  const ui = U()
  const mage = getSource('outside_mage')
  const gift = getSource('outside_gift')
  known.add('outside_mage')
  if (gavePotion) known.add('outside_gift')
  if (button && !(collected.has('potion_bottle') && !gavePotion)) {
    button.classList.toggle('selected', spotComplete('outside_mage'))
  }
  renderBag()
  renderHeader()
  const canGive = collected.has('potion_bottle') && !gavePotion
  const activeKeys = gavePotion ? ['outside_mage', 'outside_gift'] : ['outside_mage']
  const hasFresh = hasFreshInKeys(activeKeys)
  const giftBlock = gavePotion
    ? `<div class="bag-detail"><h3>${ui.identifyBottleTitle}</h3><p>${rich(gift.line)}</p></div>
       <span class="gift-done">${ui.identifyBottleDone}</span>`
    : canGive
      ? `<div class="gift-bar"><button class="primary" data-do="give-potion">${icon('item')}${ui.giveBottleBtn}</button></div>`
      : unlockedAct2
        ? `<div class="gift-bar"><span class="gift-hint">${ui.giveBottleHint}</span></div>`
        : ''
  reopenPanel = () => openOutsideMage(null)
  openPanel(mage.who, `<div class="observation">
    <p>${rich(mage.line)}</p>
    ${giftBlock}
    ${hasFresh ? `<p class="collect-hint">${ui.collectHint}</p>` : ''}
    <div id="note-tip" class="note-tip" hidden></div>
    <div class="dialog-actions">
      <button class="secondary" data-do="clip" data-id="outside_mage">${icon('play')}${ui.listenHisAgain}</button>
      <button class="primary" data-do="close">${ui.continueExplore}</button>
    </div></div>`)
}

function openLetter(button) {
  const ld = L().letterDialog
  known.add('letter')
  if (button) button.classList.toggle('selected', spotComplete('letter'))
  renderBag()
  const hasFresh = [...sourceWords.letter].some(wordId => !wordOwned(wordId))
  panel.classList.remove('wide')
  panel.classList.add('parchment')
  reopenPanel = () => openLetter(null)
  byId('detail').innerHTML = `<div class="scroll-sheet">
    <div class="scroll-head"><span class="wax-badge" aria-hidden="true"></span>
      <p class="scroll-kicker">${rich(ld.kicker)}</p></div>
    <div class="letter-body">
      <p class="salutation">${ld.salutation}</p>
      <p class="letter-para">${rich(ld.para)}</p>
      <p class="signature">${rich(ld.signature)}</p>
    </div>
    ${hasFresh ? `<p class="collect-hint">${ld.collectHint}</p>` : ''}
    <div id="note-tip" class="note-tip" hidden></div>
    <div class="dialog-actions"><button class="primary" data-do="close">${ld.closeBtn}</button></div>
  </div>`
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}

function openOutside() {
  if (panel.open) panel.close()
  showScene(false, 0)
}

function degreePhraseFor(errors, total) {
  const p = L().degreePhrases
  if (errors === 0) return p.exact
  if (errors === 1) return p.one
  if (errors === 2) return p.two
  if (errors === 3) return p.three
  const rate = total > 0 ? (total - errors) / total : 0
  if (rate < 0.5) return p.far
  if (rate < 0.8) return p.divergent
  return p.close
}

function gradeAct2Section(qIndex) {
  const ids = act2QuestionIds[qIndex]
  const pairIds = new Set(act2PairSlots.flat())
  let filled = 0
  let correct = 0
  for (const blankId of ids) {
    const wordId = act2Fills[blankId]
    if (wordId) filled += 1
    if (pairIds.has(blankId)) continue
    if (act2Blanks[blankId].answers?.includes(wordId)) correct += 1
  }
  if (qIndex === 2) {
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
  }
  const total = ids.length
  const errors = total - correct
  return { total, filled, correct, errors, allFilled: filled === total, solved: filled === total && errors === 0 }
}

function sectionOfBlank(blankId) {
  return act2QuestionIds.findIndex(ids => ids.includes(blankId))
}

function gradeAct2() {
  const sections = act2QuestionIds.map((_, i) => gradeAct2Section(i))
  const total = sections.reduce((sum, s) => sum + s.total, 0)
  const filled = sections.reduce((sum, s) => sum + s.filled, 0)
  const correct = sections.reduce((sum, s) => sum + s.correct, 0)
  const errors = total - correct
  return { total, filled, correct, errors, allFilled: filled === total, phrase: degreePhraseFor(errors, total), sections }
}

function showAct2Ending() {
  const e = L().ending
  if (!epilogueEnd.hidden) {
    epilogueEnd.classList.remove('visible')
    epilogueEnd.hidden = true
    stage.hidden = false
  }
  reopenPanel = () => showAct2Ending()
  openPanel(e.panelTitle, `<div class="observation summary">
    <div class="case-closed-banner">${e.banner}</div>
    <p><strong>${e.summary1Label}</strong>${e.summary1Body}</p>
    <p><strong>${e.summary2Label}</strong>${e.summary2Body}</p>
    <p><strong>${e.summary3Label}</strong>${e.summary3Body}</p>
    <div class="aftermath-box">
      <h3>${e.aftermathTitle}</h3>
      <details class="aftermath-note">
        <summary data-expand="${e.expand}" data-collapse="${e.collapse}">${e.note1Summary}</summary>
        <p>${e.note1Body}</p>
      </details>
      <details class="aftermath-note">
        <summary data-expand="${e.expand}" data-collapse="${e.collapse}">${e.note2Summary}</summary>
        <p>${e.note2Body}</p>
      </details>
    </div>
    <div class="dialog-actions">
      <button class="primary" data-do="opening-ending">${icon('play')}${e.replayEnding}</button>
      <button class="secondary" data-do="close">${e.stayHere}</button>
      <button class="secondary" data-do="reset">${e.replayAll}</button>
    </div></div>`)
}

function canPlaceAct2(wordId, blankId) {
  const blank = act2Blanks[blankId]
  if (!blank) return false
  const secIdx = sectionOfBlank(blankId)
  if (secIdx >= 0 && act2Locked[secIdx]) return false
  const group = groupOf(wordId)
  return group === blank.group || group === 'other'
}

function prewarmEndingVideo() {
  if (film.getAttribute('src') !== endingVideo) {
    film.setAttribute('src', endingVideo)
    film.setAttribute('poster', 'art/ending-open.webp')
    film.load()
  }
  film.muted = false
  const p = film.play()
  if (p && typeof p.then === 'function') {
    p.then(() => {
      if (mode !== 'opening') {
        film.pause()
        film.currentTime = 0
      }
    }).catch(() => {})
  }
}

function launchVerdictCeremony() {
  clearTimeout(endingLaunchTimer)
  clearTimeout(ceremonyBlackTimer)
  prewarmEndingVideo()
  sfx.grandReveal()
  stage.classList.remove('screen-shake')
  void stage.offsetWidth
  stage.classList.add('screen-shake')
  ceremonyReadyAt = Date.now() + 750
  verdictCeremony.classList.remove('show', 'to-black')
  verdictCeremony.hidden = false
  void verdictCeremony.offsetWidth
  verdictCeremony.classList.add('show')
  ceremonyBlackTimer = setTimeout(() => {
    verdictCeremony.classList.add('to-black')
  }, 1950)
  endingLaunchTimer = setTimeout(() => {
    verdictCeremony.classList.remove('show', 'to-black')
    verdictCeremony.hidden = true
    stage.classList.remove('screen-shake')
    startOpening('epilogue', 3)
  }, 2480)
}

function placeAct2Word(blankId, wordId) {
  const ui = U()
  const blank = act2Blanks[blankId]
  if (!blank) return
  const secIdx = sectionOfBlank(blankId)
  if (secIdx >= 0 && act2Locked[secIdx]) {
    showToast(ui.toastSectionLocked)
    return
  }
  if (!canPlaceAct2(wordId, blankId)) {
    sfx.error()
    showToast(ui.toastWrongGroup(wordLabel(wordId), groupInfo(blank.group)[0]))
    return
  }
  act2Fills[blankId] = wordId
  justPlacedBlank = blankId
  justLockedSection = -1
  justErrorSection = -1

  const result = gradeAct2()
  let newlyLocked = false
  if (secIdx >= 0) {
    const sec = result.sections[secIdx]
    if (sec.solved && !act2Locked[secIdx]) {
      act2Locked[secIdx] = true
      justLockedSection = secIdx
      newlyLocked = true
    } else if (sec.allFilled && sec.errors > 0) {
      justErrorSection = secIdx
    }
  }
  const allIds = Object.keys(act2Blanks)
  const nextEmpty = allIds.find(id => !act2Fills[id] && !act2Locked[sectionOfBlank(id)])
  if (nextEmpty) focusAct2 = nextEmpty
  const justSolved = result.allFilled && result.errors === 0 && !act2Solved
  if (justSolved) {
    act2Solved = true
    act2Locked[0] = act2Locked[1] = act2Locked[2] = true
  } else if (newlyLocked) {
    sfx.sectionSeal()
    showToast(ui.toastSectionPassed(L().act2Questions[secIdx].title))
  } else if (justErrorSection >= 0) {
    sfx.error()
  } else {
    sfx.place()
  }

  renderAct2Dossier()
  renderHeader()
  justPlacedBlank = ''
  justLockedSection = -1
  justErrorSection = -1

  if (nextEmpty && !justSolved) {
    const nextGroup = act2Blanks[nextEmpty].group
    const hasInGroup = [...collected].some(item => groupOf(item) === nextGroup)
    if (hasInGroup) filter(nextGroup)
  }
  if (justSolved) {
    clearToast()
    launchVerdictCeremony()
  }
}

function renderAct2Dossier() {
  const ui = U()
  const questions = L().act2Questions
  const result = gradeAct2()
  const lockedCount = act2Locked.filter(Boolean).length
  const statusHtml = result.allFilled
    ? `<span class="verdict ${result.errors === 0 ? 'perfect' : ''}">${result.phrase}</span>
       ${result.errors === 0
         ? `<button class="verdict-btn" data-do="opening-ending">${ui.replayEnding}</button><button class="verdict-btn" data-do="act2-ending">${ui.viewReport}</button>`
         : `<span class="verdict-sub">${ui.dossierErrorsSub(result.errors)}</span>`}`
    : `<span class="verdict-sub">${ui.dossierProgressSub(lockedCount, result.filled, result.total)}</span>`
  const questionsHtml = questions.map((question, qIndex) => {
    const sec = result.sections[qIndex]
    const locked = act2Locked[qIndex]
    const badge = locked
      ? `<span class="sec-seal">${ui.sealVerified}</span>`
      : sec.allFilled && sec.errors > 0
        ? `<span class="sec-warn">${ui.dossierSecWarn(sec.errors)}</span>`
        : ''
    const cardClasses = [
      'dossier-q',
      locked ? 'locked' : '',
      justLockedSection === qIndex ? 'just-locked' : '',
      justErrorSection === qIndex ? 'just-error' : ''
    ].filter(Boolean).join(' ')
    const rowsHtml = question.rows.map(row => {
      const parts = row.map(part => {
        if (typeof part === 'string') return `<span>${part}</span>`
        const blankId = part.blank
        const blank = act2Blanks[blankId]
        const wordId = act2Fills[blankId]
        const display = wordId ? wordLabel(wordId, part.form) : ''
        const active = !locked && focusAct2 === blankId
        const chipGroup = wordId ? groupOf(wordId) : blank.group
        const snap = justPlacedBlank === blankId ? 'just-placed' : ''
        const groupLabel = groupInfo(blank.group)[0]
        return `<button data-do="act2-slot" data-id="${blankId}" data-blank="${blankId}" class="slot blank ${wordId ? 'filled ' + chipGroup : blank.group} ${active ? 'active' : ''} ${locked ? 'locked' : ''} ${snap}"
          aria-label="${ui.slotEmptyAria(groupLabel, display || ui.slotEmptyWord)}" aria-pressed="${active}" ${locked ? 'disabled' : ''}>
          ${icon(chipGroup)}${display || groupLabel}${wordId && !locked ? '<small>×</small>' : ''}</button>`
      }).join('')
      return `<div class="dossier-row">${parts}</div>`
    }).join('')
    return `<section class="${cardClasses}"><div class="dossier-q-head"><h3>${question.title}</h3>${badge}</div>${rowsHtml}</section>`
  }).join('')
  byId('desk').innerHTML = `<div class="dossier">
    <div class="dossier-head">
      <div><h2>${ui.dossierTitle}</h2><p>${ui.dossierSub}</p></div>
      <div class="dossier-tools">
        <button class="secondary-mini ${outsideHasFresh() ? 'has-new' : ''}" data-do="outside">${icon('place')}${ui.dossierOutsideBtn}</button>
        <button class="secondary-mini ${hasFreshInKeys(['letter']) ? 'has-new' : ''}" data-do="open-letter">${icon('quote')}${ui.dossierLetterBtn}</button>
      </div>
    </div>
    <div class="degree-bar" role="status">${statusHtml}</div>
    <div class="dossier-body">${questionsHtml}</div>
  </div>`
}

function direction() {
  const ui = U()
  if (reached > 3) return `${title(ui.dirSolvedTitle)}
    <div class="lead summary">
      <h3>${ui.dirSolvedHeading}</h3>
      <p>${ui.dirSolvedP1}</p>
      <p>${ui.dirSolvedP2}</p>
      <p>${ui.dirSolvedP3}</p>
    </div>${confirmButton(ui.dirSolvedBtn, 'scene')}
    <button class="replay-link" data-do="reset">${ui.dirReplayLink}</button>`
  const source = getSource('point')
  return `${title(ui.dirAskTitle)}${replay('point', ui.replayGesture)}
    <h3>${source.who}</h3><p class="speech">${rich(source.line)}</p>
    <p class="gesture">${rich(source.action)}</p><p class="feedback" role="status">${ui.dirAskTip}</p>`
}

function pin(key, label, left, top, active, finished = false, extraClass = '') {
  return `<button class="pin ${active ? 'selected' : ''} ${extraClass} ${key}" style="left:${left}%;top:${top}%" data-do="${mode === 'explore' ? 'inspect' : 'choose'}"
    data-id="${key}" aria-label="${label}" ${finished ? 'disabled' : ''}><i>${active ? icon('check') : '✦'}</i><span>${label}</span></button>`
}

function renderScene() {
  const sc = L().scenes
  const solved = reached > 3
  const currentFloor = mode === 'explore' ? act : 1
  const pins = mode === 'explore'
    ? sourceEntries.filter(([, meta]) => meta.pos && (meta.floor ?? 1) === currentFloor).map(([key, meta]) => {
        const source = getSource(key)
        const unlockedDoor = (key === 'door' && solved) || key === 'outside_door'
        const mageReady = key === 'outside_mage' && collected.has('potion_bottle') && !gavePotion
        const highlight = unlockedDoor || mageReady
        const label = key === 'outside_door'
          ? (unlockedAct1 ? sc.outsideDoorEnter : sc.outsideDoorFirst)
          : (key === 'door' && solved)
            ? sc.floor2DoorOpen
            : mageReady
              ? sc.mageGivePotion
              : source.who
        return pin(key, label, ...meta.pos, !highlight && spotComplete(key), false, highlight ? 'unlocked' : '')
      })
    : Object.entries(destinationCoords).filter(([key]) => !solved || key === 'door')
        .map(([key, [left, top]]) => pin(key, L().destinations[key].label, left, top, solved, solved))
  const artMap = L().sceneArt || {}
  const bg = currentFloor === 0
    ? (artMap.outside || 'art/outside.webp')
    : currentFloor === 2
      ? (artMap.floor2 || 'art/floor2.webp')
      : (artMap.tavern || 'art/tavern.webp')
  const desc = currentFloor === 0
    ? sc.descOutside
    : currentFloor === 2
      ? sc.descFloor2
      : sc.descTavern
  const floor = `<div class="floor" role="group" aria-label="${desc}"><img src="${bg}" alt="">${pins.join('')}</div>`
  byId('desk').innerHTML = mode === 'explore' ? floor : `<div class="visit"><section class="sheet">${direction()}</section>${floor}</div>`
}

function choose(key) {
  if (reached !== 3 || page !== 3) return
  if (key !== 'door') return showError(L().destinations[key].wrong)
  sfx.sectionSeal()
  reached = 4
  render()
}

function render() {
  const inExplore = mode === 'explore'
  const hideBag = mode === 'journal' && act === 1 && page === 3
  stage.classList.toggle('explore', inExplore)
  stage.classList.toggle('act2-scene', inExplore && (act === 0 || act === 2))
  stage.classList.toggle('act2-journal', !inExplore && act === 2)
  stage.classList.toggle('no-bag', hideBag)
  film.hidden = true
  document.querySelector('.bag').hidden = hideBag
  byId('open-journal').hidden = inExplore && !unlockedAct1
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

function findSources(wordId) {
  return sourceEntries
    .filter(([key]) => known.has(key) && sourceWords[key].has(wordId))
    .map(([key]) => [key, getSource(key)])
}

function token(wordId, group) {
  const ui = U()
  const label = wordLabel(wordId)
  if (group === 'other') {
    const excerpt = L().otherExcerpts[wordId] || `[${wordId}]`
    return `<span class="excerpt" draggable="true" data-drag="${wordId}">“${rich(excerpt)}”<button data-do="source" data-id="${wordId}" aria-label="${ui.sourceBtnAria(label)}">${icon('book')}</button></span>`
  }
  return `<span class="chip ${group}" draggable="true" data-drag="${wordId}"><button data-do="word" data-id="${wordId}" title="${ui.inkTitleSaved(groupInfo(group)[0], label)}">${icon(group)}${label}</button>
    <button class="origin" data-do="source" data-id="${wordId}" title="${ui.sourceBtnTitle}" aria-label="${ui.sourceBtnAria(label)}">${icon('book')}</button></span>`
}

function renderBag() {
  const ui = U()
  const term = query.value.trim().toLowerCase()
  const names = { all: [L().allLabel], ...L().groups }
  byId('categories').innerHTML = Object.entries(names).map(([group, [label]], index) =>
    `<button class="${group}" data-do="filter" data-id="${group}" title="${index} · ${label}" aria-pressed="${group === category}">${icon(group)}${label}</button>`).join('')
  const matches = []
  for (const [wordId, group] of wordGroup) {
    if (!collected.has(wordId)) continue
    if (category !== 'all' && group !== category) continue
    if (category === 'all' && group === 'other' && !term) continue
    const refs = findSources(wordId)
    if (!refs.length) continue
    if (term) {
      const labelMatch = wordLabel(wordId).toLowerCase().includes(term)
      const aliasMatch = (L().wordAliases?.[wordId] || []).some(a => a.toLowerCase().includes(term))
      const sourceMatch = refs.some(([, source]) => source.who.toLowerCase().includes(term))
      if (!labelMatch && !aliasMatch && !sourceMatch) continue
    }
    matches.push(token(wordId, group))
  }
  if (category === 'other' && !term) matches.unshift(`<em>${ui.bagWhiteNote}</em>`)
  const emptyText = term
    ? ui.bagNoMatch
    : collected.size === 0
      ? ui.bagEmpty
      : ui.bagEmptyCategory
  const resetBtn = (term || category !== 'all') ? `<button data-do="filter" data-id="all">${ui.bagShowAll}</button>` : ''
  view.innerHTML = matches.join('') || `<span class="empty">${emptyText}${resetBtn}</span>`
  view.scrollLeft = 0
  adjustArrows()
}

function fill(wordId, originButton = null) {
  const ui = U()
  const newlyAdded = collectWord(wordId, originButton)
  const inlineTip = panel.open ? byId('note-tip') : null
  if (inlineTip) {
    const group = groupOf(wordId)
    const tip = L().wordTips[wordId] || groupInfo(group)[2]
    const prefix = newlyAdded ? ui.noteTipAddedPrefix : ''
    inlineTip.innerHTML = `<span class="chip ${group}">${icon(group)}${wordLabel(wordId)}</span> <strong>${prefix}${groupInfo(group)[0]}</strong> · ${tip}`
    inlineTip.hidden = false
    return
  }
  if (mode === 'journal' && act === 2) {
    if (panel.open) panel.close()
    placeAct2Word(focusAct2, wordId)
    return
  }
  if (mode !== 'journal' || page >= 3 || page < reached || !['person', 'other'].includes(groupOf(wordId))) {
    if (!newlyAdded) showSource(wordId)
    return
  }
  if (panel.open) panel.close()
  const answers = inputs[page]
  answers[focusSlot] = wordId
  sfx.place()
  if (page === 2 && answers.includes('')) focusSlot = answers.indexOf('')
  renderBook()
  if (matchMedia('(max-width: 760px)').matches) document.querySelector('.right').scrollIntoView({ block: 'nearest' })
}

function openPanel(heading, contents, wide = false) {
  panel.classList.remove('parchment')
  panel.classList.toggle('wide', wide)
  byId('detail').innerHTML = `<h2 id="dialog-title">${heading}</h2>${ornament}${contents}`
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}

function showSource(wordId) {
  const group = groupOf(wordId)
  const list = findSources(wordId).map(([key, source]) => `<article>
    <h3>${source.who}${source.time ? `<button data-do="clip" data-id="${key}">${icon('play')} ${clock(source.time[0])}</button>` : ''}</h3>
    <p>${rich(source.action || '')} ${rich(source.line)}</p></article>`).join('')
  const tip = L().wordTips[wordId] || groupInfo(group)[2]
  reopenPanel = () => showSource(wordId)
  openPanel(`<span class="${group}">${icon(group)}${wordLabel(wordId)}</span> · ${groupInfo(group)[0]}`,
    `<p class="guide">${tip}</p>${list}`)
}

function help() {
  const ui = U()
  reopenPanel = () => help()
  openPanel(ui.helpTitle, `<p class="guide">${ui.helpGuide}</p>
    <div class="glossary">${Object.entries(L().groups).map(([key, [name, color, info]], index) =>
      `<div><button data-do="filter" data-id="${key}" class="chip ${key}">${index + 1} ${icon(key)}${name}</button>
      <p>${ui.helpColorLine(color, info)}</p></div>`).join('')}</div>
    <div class="settings-section inline-settings">
      <h3>${ui.settingsLangLabel}</h3>
      ${langOptionsHtml()}
    </div>`)
}

const titleScreen = byId('title-screen')
const opening = byId('opening')
const epilogueEnd = byId('epilogue-end')
const verdictCeremony = byId('verdict-ceremony')
const film = byId('film')
const act0Video = film.dataset.act0
const act1Video = film.getAttribute('src')
const act2Video = film.dataset.act2
const endingVideo = film.dataset.ending
const stage = document.querySelector('.stage')
const playFilm = byId('play-film')
const unmute = byId('unmute')
const subtitle = byId('subtitle')
const skipFilm = byId('skip')
let endingLaunchTimer = 0
let ceremonyBlackTimer = 0
let epilogueCleanupTimer = 0
let ceremonyReadyAt = 0

verdictCeremony.onclick = () => {
  if (Date.now() < ceremonyReadyAt) return
  clearTimeout(endingLaunchTimer)
  clearTimeout(ceremonyBlackTimer)
  verdictCeremony.classList.remove('show', 'to-black')
  verdictCeremony.hidden = true
  stage.classList.remove('screen-shake')
  startOpening('epilogue', 3)
}

function updateSubtitle() {
  if (openingAct === 3 && Number.isFinite(film.duration) && film.duration > 0) {
    if (film.duration - film.currentTime <= 1.35) {
      opening.classList.add('ending-fade')
    }
  }
  const activeCaptions = openingAct === 0 ? L().captionsAct0 : openingAct === 1 ? L().captionsAct1 : null
  if (opening.hidden || !activeCaptions) {
    subtitle.hidden = true
    return
  }
  const seconds = film.currentTime
  const line = activeCaptions.find(entry => seconds >= entry.start && seconds < entry.end)
  if (!line) {
    subtitle.hidden = true
    subtitle.textContent = ''
    return
  }
  subtitle.textContent = line.text
  subtitle.hidden = false
}

function showEpilogueCurtain() {
  clearTimeout(epilogueCleanupTimer)
  film.pause()
  film.controls = false
  film.inert = true
  subtitle.hidden = true
  if (document.fullscreenElement === film) document.exitFullscreen()
  if (film.webkitDisplayingFullscreen) film.webkitExitFullscreen()
  titleScreen.hidden = true
  stage.hidden = true
  mode = 'epilogue'
  epilogueEnd.classList.remove('visible')
  epilogueEnd.hidden = false
  void epilogueEnd.offsetWidth
  epilogueEnd.classList.add('visible')
  epilogueCleanupTimer = setTimeout(() => {
    opening.classList.remove('ending-fade')
    opening.hidden = true
    film.hidden = true
  }, 950)
}

function leaveOpening() {
  if (openingAct === 3) {
    showEpilogueCurtain()
    return
  }
  film.pause()
  film.controls = false
  film.inert = true
  opening.classList.remove('ending-fade')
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
  lastExploreAct = targetAct
  seekingWitness = seek
  category = 'all'
  query.value = ''
  render()
  window.scrollTo(0, 0)
}

function offerPlayback() {
  const ui = U()
  const label = openingAct === 3 ? ui.playEnding : ui.playOpening
  playFilm.textContent = film.error ? ui.filmError : label
  playFilm.hidden = false
}

async function startOpening(backTo = 'explore', whichAct = 0) {
  const ui = U()
  clearTimeout(endingLaunchTimer)
  clearTimeout(ceremonyBlackTimer)
  clearTimeout(epilogueCleanupTimer)
  verdictCeremony.classList.remove('show', 'to-black')
  verdictCeremony.hidden = true
  stage.classList.remove('screen-shake')
  if (panel.open) {
    panel.querySelector('video')?.pause()
    panel.close()
  }
  epilogueEnd.classList.remove('visible')
  epilogueEnd.hidden = true
  openingAct = whichAct
  returnMode = backTo
  mode = 'opening'
  const desiredSrc = whichAct === 0 ? act0Video : whichAct === 2 ? act2Video : whichAct === 3 ? endingVideo : act1Video
  const desiredPoster = whichAct === 0 ? 'art/outside-open.webp' : whichAct === 2 ? 'art/floor2-open.webp' : whichAct === 3 ? 'art/ending-open.webp' : 'art/opening.webp'
  skipFilm.textContent = whichAct === 3 ? ui.skipEnding : ui.skipOpening
  opening.classList.remove('ending-fade')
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
skipFilm.onclick = leaveOpening

function seekMemory(video, start, end, play) {
  const status = panel.querySelector('.playback')
  memoryRange = [start, end]
  const applySeek = () => {
    video.currentTime = start
    if (play) {
      video.play().catch(() => { status.textContent = U().memoryPlayFallback })
    } else {
      video.pause()
    }
  }
  if (video.readyState >= 1) applySeek()
  else video.addEventListener('loadedmetadata', applySeek, { once: true })
}

function memory(key, play) {
  const ui = U()
  const list = visibleMemories()
  let index = list.findIndex(chapter => chapter.includes(key))
  if (index < 0) index = 0
  const [name, ...keys] = list[index]
  const activeKey = keys.includes(key) ? key : keys[0]
  const source = getSource(activeKey)
  const desiredSrc = source.videoAct === 0 ? act0Video : act1Video
  const tabs = list.map(([label, first, ...rest], position) => {
    const hasNew = hasFreshInKeys([first, ...rest])
    return `<button class="${hasNew ? 'has-new' : ''}" data-do="section" data-id="${first}" aria-pressed="${position === index}">${label}</button>`
  }).join('')
  keys.forEach(entry => known.add(entry))
  const print = keys.map(entry => {
    const item = getSource(entry)
    return `<article class="${entry === activeKey ? 'active-clip' : ''}"><h3><button data-do="clip" data-id="${entry}">${icon('play')}${clock(item.time[0])}　${item.who}</button></h3>
      <p>${rich(item.line)}</p>${item.action ? `<p class="aside">${rich(item.action)}</p>` : ''}</article>`
  }).join('')
  const existingVideo = panel.open ? byId('mem-video') : null
  const replayAct0Btn = `<button data-do="opening-act0">${icon('play')}${ui.memoryReplayAct0}</button>`
  const replayAct1Btn = unlockedAct1 ? `<button data-do="opening">${icon('play')}${ui.memoryReplayAct1}</button>` : ''
  const replayAct2Btn = unlockedAct2 ? `<button data-do="opening-act2">${icon('play')}${ui.memoryReplayAct2}</button>` : ''
  const replayEndBtn = act2Solved ? `<button data-do="opening-ending">${icon('play')}${ui.memoryReplayEnd}</button>` : ''
  reopenPanel = () => memory(activeKey, false)
  if (existingVideo) {
    byId('dialog-title').textContent = ui.memoryHeading(name)
    panel.querySelector('.mem-tabs').innerHTML = `${replayAct0Btn}${replayAct1Btn}${replayAct2Btn}${replayEndBtn}${tabs}`
    byId('mem-lines').innerHTML = print
    const tipBox = byId('note-tip')
    if (tipBox) tipBox.hidden = true
    if (existingVideo.getAttribute('src') !== desiredSrc) {
      existingVideo.setAttribute('src', desiredSrc)
      existingVideo.load()
    }
    existingVideo.poster = art(activeKey)
    seekMemory(existingVideo, source.time[0], source.time[1], play)
    renderBag()
    return
  }
  openPanel(ui.memoryHeading(name), `<div class="mem-tabs">${replayAct0Btn}${replayAct1Btn}${replayAct2Btn}${replayEndBtn}${tabs}</div><div class="memory">
    <div><video id="mem-video" controls playsinline preload="auto" src="${desiredSrc}" poster="${art(activeKey)}"></video>
    <p class="playback">${ui.memoryPlaybackHint}</p></div><div id="mem-lines">${print}</div></div><div id="note-tip" class="note-tip" hidden></div>`, true)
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
  video.onerror = () => { status.textContent = U().memoryVideoError }
  seekMemory(video, source.time[0], source.time[1], play)
}

function setLanguage(nextCode) {
  const code = normalizeLang(nextCode)
  if (!code || !LOCALES[code] || code === currentLang) return
  currentLang = code
  try { localStorage.setItem(STORAGE_KEY, currentLang) } catch {}
  updateStaticLanguageDOM()
  if (mode === 'explore' || mode === 'journal') {
    render()
  } else if (mode === 'opening') {
    updateSubtitle()
  }
  if (panel.open && typeof reopenPanel === 'function') {
    reopenPanel()
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-do]')
  if (!button || button.disabled) return
  const { do: action, id } = button.dataset
  switch (action) {
    case 'lang': setLanguage(id); break
    case 'settings': openSettings(); break
    case 'start': startOpening('explore', 0); break
    case 'page': showPage(Number(id)); break
    case 'forward': showPage(page + 1); break
    case 'reset': location.reload(); break
    case 'scene': clearToast(); showScene(false, lastExploreAct); break
    case 'seek': clearToast(); showScene(true, 1); break
    case 'go-scene': clearToast(); showScene(false, Number(id)); break
    case 'outside': clearToast(); openOutside(); break
    case 'give-potion':
      if (collected.has('potion_bottle')) {
        gavePotion = true
        known.add('outside_gift')
        collected.delete('potion_bottle')
        collected.add('shrink_potion')
        for (const [k, v] of Object.entries(act2Fills)) {
          if (v === 'potion_bottle') delete act2Fills[k]
        }
        sfx.sectionSeal()
        showToast(U().toastPotionUpgraded)
        openOutsideMage(null)
        if (mode === 'explore' && act === 0) renderScene()
        renderBanner()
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
      if (!unlockedAct1) {
        showToast(U().toastEnterTavernFirst)
        break
      }
      if (act === 0) act = unlockedAct2 ? 2 : 1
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
      if (matchMedia('(max-width: 760px)').matches) view.scrollIntoView({ block: 'nearest' })
      break
    case 'act2-slot':
      if (act2Locked[sectionOfBlank(id)]) break
      focusAct2 = id
      if (act2Fills[id]) delete act2Fills[id]
      renderAct2Dossier()
      filter(act2Blanks[id].group)
      if (matchMedia('(max-width: 760px)').matches) view.scrollIntoView({ block: 'nearest' })
      break
    case 'act2-ending': showAct2Ending(); break
    case 'epilogue-return':
      epilogueEnd.classList.remove('visible')
      epilogueEnd.hidden = true
      stage.hidden = false
      showScene(false, 2)
      break
    case 'opening-ending': startOpening('epilogue', 3); break
    case 'word': fill(id, button); break
    case 'filter':
      if (panel.open) panel.close()
      filter(id, id === 'all')
      break
    case 'prev':
    case 'next': view.scrollBy({ left: (action === 'prev' ? -1 : 1) * view.clientWidth * .86, behavior: 'smooth' }); break
    case 'source': showSource(id); break
    case 'help': help(); break
    case 'close': panel.close(); break
    case 'opening-act0': startOpening(mode === 'journal' ? 'journal' : 'explore', 0); break
    case 'opening': startOpening(mode === 'journal' ? 'journal' : 'explore', 1); break
    case 'opening-act2': startOpening(mode === 'journal' ? 'journal' : 'explore', 2); break
    case 'memory': memory(mode === 'explore' ? (act === 0 ? 'outside_priest' : 'serve') : act === 2 ? 'point' : ['', 'dare', 'loss', 'point'][page], false); break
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
  reopenPanel = null
  if (!panel.open) byId('detail').replaceChildren()
})
document.addEventListener('keydown', event => {
  if (mode === 'title' || mode === 'epilogue' || !opening.hidden || panel.open || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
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
      filter(['all', ...Object.keys(L().groups)][Number(event.key)], event.key === '0')
    }
  }
})

updateStaticLanguageDOM()
