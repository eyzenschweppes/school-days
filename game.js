const $ = (s) => document.querySelector(s),
  modal = $('#modal'),
  saveKey = 'maplegrove.save.1'
const shirts = ['#dd443a', '#388eb3', '#388753', '#965dc9', '#e9a828']
const symbols = [
  'Calculator',
  'BookOpen',
  'FlaskConical',
  'Globe2',
  'Apple',
  'Palette',
  'Library',
  'Dumbbell',
]
const clock = ['08:30', '10:15', '12:30', '15:00']
const safe = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const btn = (a, t, cl = '', attrs = '') =>
  `<button data-action="${a}" class="${cl}" ${attrs}>${t}</button>`
let state = newGame(),
  storage = true,
  toastHandle,
  task = null,
  ball = null,
  soundCtx
try {
  Object.assign(state, JSON.parse(localStorage.getItem(saveKey)) || {})
} catch {
  storage = false
}
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state))
  } catch {
    storage = false
  }
}
const current = () => schedule(state.grade, state.day)
const stage = () =>
  state.grade < 5 ? 'Primary' : state.grade < 9 ? 'Middle school' : 'High school'
const finished = () => current().every((i) => state.done.includes(i))
function tune(notes = [480, 650]) {
  if (!state.sound || !window.AudioContext) return
  try {
    soundCtx ??= new AudioContext()
    if (soundCtx.state === 'suspended') soundCtx.resume()
    notes.forEach((f, i) => {
      const t = soundCtx.currentTime + i * 0.085,
        osc = soundCtx.createOscillator(),
        gain = soundCtx.createGain()
      osc.frequency.value = f
      osc.type = 'triangle'
      osc.connect(gain)
      gain.connect(soundCtx.destination)
      gain.gain.setValueAtTime(0.055, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.21)
      osc.start(t)
      osc.stop(t + 0.22)
    })
  } catch {}
}
function toast(msg) {
  clearTimeout(toastHandle)
  $('#toast').textContent = msg
  $('#toast').classList.add('visible')
  toastHandle = setTimeout(() => $('#toast').classList.remove('visible'), 2700)
}
function render() {
  save()
  const s = state
  $('#top').innerHTML =
    btn('profile', icon('Shirt') + safe(s.name), 'profile') +
    btn('diary', icon('NotebookPen') + 'Report', '') +
    btn('settings', icon('Settings'), '', 'aria-label="Settings"')
  $('#status').innerHTML =
    `<b>${icon('Clock3', 17)} ${s.day === 3 ? 'Finals' : clock[s.done.length]}</b><span title="Energy">${icon('Heart', 18)} ${s.energy}/5</span><span title="Stars">${icon('Star', 18)} ${s.stars}</span><span title="Coins">${icon('Coins', 19)} ${s.coins}</span><span title="Friendship">${icon('Smile', 18)} ${s.friends.reduce((a, b) => a + b, 0)}</span>`
  const plan = current()
    .map((i, n) =>
      btn(
        'room:' + i,
        `<span class="ic r${i}">${icon(symbols[i], 20)}</span><span><b>${i === 6 ? 'Final exam' : topics[i]}</b><small>${i === 6 ? 'In the library' : clock[n]}</small></span>${s.done.includes(i) ? icon('CircleCheck') : icon('ChevronRight', 16)}`,
        s.done.includes(i) ? 'done' : '',
      ),
    )
    .join('')
  $('#diary').innerHTML =
    `<div class="paper"><div class="over">${stage()} &nbsp; / &nbsp; ${s.day === 3 ? 'EXAM DAY' : 'DAY ' + s.day + ' OF 3'}</div><h1>${s.complete ? 'Graduate!' : 'Grade ' + s.grade}</h1><p>${endings[s.grade - 1]}</p>
 <div class="progress">${Array.from({ length: 11 }, (_, i) => '<i class="' + (i < s.years.length ? 'past' : i === s.grade - 1 ? 'now' : '') + '"></i>').join('')}</div>
 <h3>${s.complete ? 'School’s out!' : 'Today’s classes'}</h3>
 <div class="agenda">${s.complete ? btn('end', 'View yearbook', 'gold') : plan}</div>
 ${finished() && !s.complete ? btn('advance', 'End the day ' + icon('Moon', 17), 'gold') : ''}
 </div><div class="tip"><b>${icon('Backpack', 19)} Free time</b><p>${s.complete ? 'Read your report or start a new school story.' : s.energy < 2 ? 'Low on energy? Drop into the canteen for a snack.' : s.day === 3 ? 'Answer three of four questions correctly to move up.' : s.day === 1 ? 'Visit the library for an exam clue. Talk to classmates in the hall.' : 'Visit the canteen, say hello to a classmate or find the ginger cat.'}</p><div>${btn('room:4', 'Canteen')}${btn('room:6', 'Library')}${btn('friends', 'Friends')}</div></div>`
  $('#controls').innerHTML =
    '<div><kbd>W A S D</kbd> Move &nbsp; <kbd>E</kbd> Interact</div><div>Or click any room, classmate or cat</div>'
  if (!storage)
    $('#controls').textContent = 'Storage unavailable · keep this tab open to retain your progress'
}
function hint() {
  const t = near(),
    msg = route.length
      ? 'Walking' + (goal ? ' to ' + (goal.name || 'the cat') : '') + '…'
      : t
        ? (matchMedia('(pointer:coarse)').matches ? 'Tap  ·  ' : 'E  ·  ') +
          (rooms.includes(t) ? 'Enter ' + t.name : 'Talk to ' + (t.name || 'Marmalade'))
        : finished()
          ? 'Day complete! Choose End the day.'
          : state.complete
            ? 'Congratulations, graduate!'
            : 'Visit a highlighted room to start a class.'
  if ($('#hint').textContent !== msg) $('#hint').textContent = msg
}
function popup(label, title, body, style = '') {
  stopMove()
  if (ball) {
    cancelAnimationFrame(ball.id)
    ball = null
  }
  modal.className = style
  modal.innerHTML = `<div class="over">${label}</div>${btn('close', icon('X', 20), 'x', 'aria-label="Close"')}<h2>${title}</h2>${body}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function close() {
  if (ball) cancelAnimationFrame(ball.id)
  ball = null
  task = null
  modal.close()
  render()
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  close()
})
function resetPosition() {
  Object.assign(player, { x: 305, y: 204, dir: 1 })
  stopMove()
}
function interact(t) {
  if (!t) return toast('Step closer to a door or a classmate.')
  if (t === cat) {
    if (!state.cat) {
      state.cat = true
      state.energy = Math.min(5, state.energy + 1)
      render()
      tune()
      toast('Marmalade purrs. Energy +1 (up to 5).')
    } else toast('Marmalade is taking a nap.')
  } else if (peers.includes(t)) chat(peers.indexOf(t))
  else enter(rooms.indexOf(t))
}
function enter(i) {
  if (i === 4) return food()
  if (i === 6) return library()
  if (state.complete) return end()
  if (state.done.includes(i))
    return popup(
      topics[i],
      'Already attended',
      `<p>You finished this class today. See your report for the latest results.</p>${btn('diary', 'Open report', 'gold')}`,
    )
  if (!current().includes(i))
    return popup(
      topics[i],
      'No class here right now',
      `<p>Today’s timetable has ${current()
        .map((n) => (n === 6 ? 'the final in the library' : topics[n]))
        .join(', ')}.</p>` + btn('close', 'Back to the hall', 'gold'),
    )
  if (!state.energy)
    return popup(
      'Time for a break',
      'You need a snack',
      btn('room:4', 'Walk to the canteen', 'gold'),
    )
  if (i < 4) quiz(i, false)
  else if (i === 5) art()
  else sprint()
}
function reward(i, stars) {
  const s = state
  if (s.done.includes(i)) return
  s.done.push(i)
  s.energy = Math.max(0, s.energy - 1)
  s.stars += stars
  s.coins += stars * 2
  if (i < 4) s.marks[i] += stars
  save()
  render()
  tune(stars === 3 ? [523, 659, 784, 1047] : [392, 523])
}
const mix = (a) => {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function quiz(i, exam) {
  const prompt = sets[i][(state.grade - 1) * 2 + (exam ? 1 : 0)],
    choices = mix(prompt.slice(1))
  task = { i, exam, correct: prompt[1], choices, wrong: 0 }
  popup(
    (exam ? 'Final · ' + (i + 1) + '/4' : 'Grade ' + state.grade) + ' · ' + topics[i],
    prompt[0],
    '<div class="choices">' +
      choices.map((a, n) => btn('pick:' + n, '<i>' + (n + 1) + '</i>' + a, 'choice')).join('') +
      '</div><p id="note">Select the best answer.</p>' +
      (state.hint ? btn('useHint', icon('Lightbulb', 17) + 'Use library clue', 'soft') : ''),
  )
}
function pick(idx) {
  const t = task
  if (!t || !t.choices) return
  const right = t.choices[idx] === t.correct
  if (!right && !t.exam) {
    t.wrong++
    const b = $('[data-action="pick:' + idx + '"]')
    b.disabled = true
    $('#note').textContent = 'Try a different answer. You can still earn stars.'
    tune([275, 190])
    return
  }
  task = null
  if (t.exam) {
    const ex = state.exam
    ex.i++
    ex.score += Number(right)
    save()
    tune(right ? [550, 780] : [300, 190])
    return popup(
      'Finals · ' + ex.score + ' correct',
      right ? 'Correct!' : 'Let’s review',
      `<p>Answer · <b>${t.correct}</b></p>${btn('final', ex.i === 4 ? 'See results' : 'Next question', 'gold')}`,
    )
  }
  completeClass(t.i, 3 - t.wrong, 'You got it!', t.correct)
}
function completeClass(i, stars, title, extra) {
  reward(i, stars)
  popup(
    topics[i] + ' · Class complete',
    title,
    `<p>${extra}</p><div class="prize">${icon('Star', 22)} +${stars} &nbsp; ${icon('Coins', 22)} +${stars * 2}</div>
 ${finished() ? btn('advance', 'End the day', 'gold') : btn('close', 'Return to school', 'gold')}`,
  )
}
function finals() {
  const ex = (state.exam ??= { score: 0, i: 0 })
  save()
  if (ex.i < 4) return quiz(ex.i, true)
  if (ex.score < 3) {
    state.examFailed = true
    state.exam = null
    save()
    return popup(
      'Finals · ' + ex.score + '/4',
      'One more try',
      `<p>You need 3 out of 4. You can sit the exam again without losing your class stars.</p>${btn('final', 'Try again', 'gold')}`,
    )
  }
  popup(
    'Finals · ' + ex.score + '/4',
    'You passed!',
    `<p>Grade ${state.grade} complete. Your next chapter is ${endings[state.grade] || 'graduation'}.</p>${btn('graduate', state.grade === 11 ? 'Graduate' : 'Go to grade ' + (state.grade + 1), 'gold')}`,
  )
}
function library() {
  if (state.complete) return end()
  if (state.day === 3)
    return popup(
      'Library · Exam day',
      'Ready for finals?',
      `<p>Answer one question per subject. You need three correct answers. You may retake the exam.</p>${btn('final', state.exam ? 'Continue exam' : 'Begin exam', 'gold')}`,
    )
  popup(
    'Library',
    'A quiet corner',
    `<p>Read a chapter to earn a clue. A clue removes one wrong answer from a quiz. Carry one at a time.</p>${btn('read', state.hint ? 'Clue in backpack' : state.read ? 'Come back tomorrow' : 'Read a chapter', 'gold', state.hint || state.read ? 'disabled' : '')}`,
  )
}
function food() {
  popup(
    'Canteen',
    'What’s for lunch?',
    `<p>Energy · ${state.energy}/5 &nbsp; Coins · ${state.coins}</p>${btn('meal', 'Free school lunch · +2 energy', 'gold', state.ate || state.energy === 5 ? 'disabled' : '')}${btn('snack', 'Apple · 1 coin · +1 energy', 'soft', !state.coins || state.energy === 5 ? 'disabled' : '')}${btn('profile', 'Visit the school shop', 'soft')}`,
  )
}
function chat(i) {
  const f = friends[i],
    k = state.friends[i] % 3,
    already = state.talked.includes(i)
  popup(
    'Friendship · ' + state.friends[i],
    f.name,
    already
      ? '<p>Thanks for stopping by. See you tomorrow!</p>' + btn('close', 'See you!', 'gold')
      : `<blockquote>${f.lines[k]}</blockquote>${btn('help:' + i, f.yes[k] + ' · −1 energy', 'gold', state.energy < 1 ? 'disabled' : '')}${btn('later:' + i, 'Maybe another time.', 'soft')}`,
  )
}
function friendsPanel() {
  popup(
    'Classmates',
    'In the hall',
    peers
      .map((p, i) =>
        btn(
          'friend:' + i,
          `<i style="background:${p.shirt};color:white">${p.name[0]}</i>${p.name} · ${state.friends[i]} friendship`,
          'choice',
        ),
      )
      .join(''),
  )
}
function diary() {
  popup(
    'Grade ' + state.grade + ' · ' + stage(),
    'School report',
    `<p>${state.years.length} years completed · ${state.stars} stars</p>` +
      state.marks
        .map((n, i) => '<div class="score">' + topics[i] + '<b>' + n + ' ★</b></div>')
        .join('') +
      '<h3>Finals</h3>' +
      (state.years
        .map((y) => '<span class="badge">G' + y.grade + ' · ' + y.score + '/4</span>')
        .join('') || '<p>Your final grades will appear here.</p>') +
      yearbook() +
      btn('friends', 'Classmates', 'soft'),
  )
}
function profile() {
  popup(
    'School shop · ' + state.coins + ' coins',
    'Your student',
    `<form id="name"><label>First name<input name="nick" autocomplete="off" maxlength="14" value="${safe(state.name)}" required></label><button>Save</button></form>
 <h3>Uniforms</h3><div class="swatches">${shirts.map((c, i) => btn('shirt:' + i, '<i style="background:' + c + '"></i>' + (state.paint === i ? 'Worn' : state.owned.includes(i) ? 'Wear' : '8 ◉'), '', 'aria-label="Uniform ' + (i + 1) + '"')).join('')}</div>
 ${btn('pet', state.pet ? 'Marmalade is your buddy' : 'Adopt a cat buddy · 25 coins', 'soft', state.pet || state.coins < 25 ? 'disabled' : '')}`,
  )
  $('#name').onsubmit = (e) => {
    e.preventDefault()
    state.name = e.target.nick.value.trim() || 'Alex'
    close()
  }
}
function settings() {
  popup(
    'Settings',
    'Save & play',
    `<p>Choose rooms by clicking the map or timetable. Walk with WASD or the arrow keys. Press E to interact. Progress saves in this browser.</p>${btn('sound', 'Sound · ' + (state.sound ? 'On' : 'Off'), 'soft')}${btn('reset', 'Start a new game', 'soft')}`,
  )
}
function end() {
  let best = state.marks.indexOf(Math.max(...state.marks))
  popup(
    'Maple Grove · Yearbook',
    'Congratulations, ' + safe(state.name) + '!',
    `<p><b>${award()} Award</b></p><p>You completed all 11 grades and earned ${state.stars} stars. Your strongest subject was ${topics[best]}. Your classmates remember ${state.friends.reduce((a, b) => a + b, 0)} acts of friendship.</p>${btn('diary', 'Read my report', 'gold')}${btn('reset', 'New school story', 'soft')}`,
  )
}
const colours = ['#ef6251', '#5c8ae2', '#ffd042', '#50b495', '#b980d9']
function art() {
  const size = 3 + Math.floor(state.grade / 3)
  task = {
    pattern: Array.from({ length: size }, () => Math.floor(Math.random() * 5)),
    guesses: [],
    wrong: 0,
    hidden: false,
  }
  popup(
    'Art studio · Colour memory',
    'Remember the pattern',
    `<p>Study the colours and numbers, then hide them and rebuild the strip from left to right.</p><div class="strip">${task.pattern.map((n, i) => '<i style="background:' + colours[n] + '">' + (n + 1) + '</i>').join('')}</div>
 <div id="paint">${btn('hide', 'Hide & play', 'gold')}</div><p id="note"></p>`,
  )
}
function paint(n) {
  const t = task
  if (!t?.hidden) return
  const cell = $('.strip').children[t.guesses.length]
  if (n !== t.pattern[t.guesses.length]) {
    t.wrong++
    $('#note').textContent = 'Not quite. Look at the hint on the tile.'
    cell.textContent = t.pattern[t.guesses.length] + 1
    tune([160])
    return
  }
  cell.textContent = n + 1
  cell.style.background = colours[n]
  t.guesses.push(n)
  $('#note').textContent = ''
  tune([330 + n * 95])
  if (t.guesses.length === t.pattern.length) {
    task = null
    completeClass(
      5,
      Math.max(1, 3 - t.wrong),
      'A perfect match',
      'You reconstructed all ' + t.pattern.length + ' tiles.',
    )
  }
}
function sprint() {
  task = { hits: 0, tries: 0 }
  popup(
    'Gym · Timing',
    'Track practice',
    `<p>Press Space or tap the button when the marker is in the green zone. Get as many hits as possible in three attempts.</p><div id="track"><div id="target"></div><i id="runner"></i></div><p id="note">0 of 3 attempts</p>${btn('jump', 'Jump!', 'gold')}`,
  )
  ball = { x: 0, centre: 65, width: Math.max(21, 42 - state.grade * 2), phase: performance.now() }
  function animate(t) {
    if (!ball) return
    ball.x = 50 + 48 * Math.sin((t - ball.phase) * (0.00235 + state.grade * 0.00012))
    $('#runner').style.left = ball.x + '%'
    $('#target').style.left = ball.centre - ball.width / 2 + '%'
    $('#target').style.width = ball.width + '%'
    ball.id = requestAnimationFrame(animate)
  }
  ball.id = requestAnimationFrame(animate)
}
function jump() {
  if (!ball) return
  const t = task,
    ok = Math.abs(ball.x - ball.centre) <= ball.width / 2
  t.hits += Number(ok)
  t.tries++
  tune(ok ? [540, 740] : [200])
  if (t.tries === 3) {
    task = null
    return completeClass(
      7,
      Math.max(1, t.hits),
      t.hits === 3 ? 'Personal best!' : 'Training complete',
      t.hits + ' of 3 jumps landed in the green zone.',
    )
  }
  ball.centre = ball.centre === 65 ? 32 : 65
  $('#note').textContent =
    (ok ? 'On target!' : 'Just missed.') + ' · ' + t.tries + ' of 3 attempts'
}
document.addEventListener('click', (event) => {
  const target = event.target.closest('button[data-action]')
  if (!target || target.disabled) return
  const [action, idx] = target.dataset.action.split(':'),
    i = +idx,
    s = state
  switch (action) {
    case 'room':
      close()
      goRoom(i)
      break
    case 'friend':
      close()
      walkTo({ x: peers[i].x - 16, y: peers[i].y }, peers[i])
      break
    case 'pick':
      pick(i)
      break
    case 'advance':
      nextDay()
      break
    case 'story':
      remember(i)
      break
    case 'final':
      finals()
      break
    case 'graduate':
      if (gradeUp(s)) {
        s.coins += 10
        resetPosition()
        close()
        tune([392, 523, 659, 784, 1047])
        if (s.complete) end()
        else toast('Grade ' + s.grade + ' · ' + endings[s.grade - 1] + ' · +10 coins')
      }
      break
    case 'useHint': {
      const wrong = task.choices.findIndex(
        (a, k) => a !== task.correct && !$('[data-action="pick:' + k + '"]').disabled,
      )
      if (wrong < 0) return
      $('[data-action="pick:' + wrong + '"]').disabled = true
      s.hint = false
      target.remove()
      save()
      break
    }
    case 'read':
      s.read = s.hint = true
      close()
      toast('One clue added to your backpack.')
      break
    case 'meal':
      s.ate = true
      s.energy = Math.min(5, s.energy + 2)
      close()
      tune()
      break
    case 'snack':
      s.coins--
      s.energy++
      close()
      tune()
      break
    case 'help':
      s.energy--
      s.talked.push(i)
      s.friends[i]++
      s.coins++
      close()
      tune()
      toast(friends[i].name + ' · +1 friendship and +1 coin')
      break
    case 'later':
      close()
      toast('You can always come back later.')
      break
    case 'shirt':
      if (!s.owned.includes(i)) {
        if (s.coins < 8) return toastInShop()
        s.coins -= 8
        s.owned.push(i)
      }
      s.paint = i
      render()
      profile()
      break
    case 'pet':
      s.coins -= 25
      s.pet = true
      close()
      tune()
      break
    case 'profile':
      profile()
      break
    case 'diary':
      diary()
      break
    case 'friends':
      friendsPanel()
      break
    case 'settings':
      settings()
      break
    case 'sound':
      s.sound = !s.sound
      save()
      tune()
      settings()
      break
    case 'reset':
      popup(
        'New game',
        'Clear this save?',
        `<p>This erases your current school story on this device.</p>${btn('erase', 'Erase and restart', 'gold')}${btn('close', 'Keep playing', 'soft')}`,
      )
      break
    case 'erase':
      state = newGame()
      resetPosition()
      close()
      break
    case 'end':
      end()
      break
    case 'close':
      close()
      break
    case 'hide':
      task.hidden = true
      for (const c of document.querySelectorAll('.strip i')) {
        c.style.background = '#ded7bd'
        c.textContent = '?'
      }
      $('#paint').innerHTML = colours
        .map((c, k) => btn('paint:' + k, '<i style="background:' + c + '">' + (k + 1) + '</i>'))
        .join('')
      break
    case 'paint':
      paint(i)
      break
    case 'jump':
      jump()
      break
  }
})
function toastInShop() {
  modal.querySelector('.over').textContent = 'You need 8 coins. You have ' + state.coins + '.'
}
const dirs = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'up',
  KeyS: 'down',
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.tagName === 'INPUT') return
  if (modal.open) {
    if (e.code === 'Space' && ball) {
      e.preventDefault()
      if (!e.repeat) jump()
    }
    if (!e.repeat && /^[1-5]$/.test(e.key))
      modal.querySelectorAll('.choice,#paint button')[+e.key - 1]?.click()
    return
  }
  if (dirs[e.code]) {
    e.preventDefault()
    held[dirs[e.code]] = true
  }
  if (e.code === 'KeyE' && !e.repeat) {
    stopMove()
    interact(near())
  }
})
window.addEventListener('keyup', (e) => {
  if (dirs[e.code]) held[dirs[e.code]] = false
})
window.addEventListener('blur', () => {
  held = {}
})
render()
requestAnimationFrame(tick)
