// Coordinates refer to the student's feet. Each doorway and all route targets share this grid.
const canvas = document.querySelector('#map')
const ctx = canvas.getContext('2d')
ctx.scale(2, 2)
const dark = '#46343a',
  cream = '#fff4c8',
  wood = '#ac633f',
  wall = '#82513c',
  leaf = '#53854b'
const rooms = topics.map((name, i) => ({
  name,
  x: 80 + (i % 4) * 160,
  y: i < 4 ? 110 : 322,
  door: i < 4 ? 147 : 244,
}))
const player = { x: 305, y: 204, dir: 1, walk: false }
const peers = friends.map((f, i) => ({ ...f, x: 116 + i * 210, y: 190 + (i % 2) * 18 }))
const cat = { x: 435, y: 201 }
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
let route = [],
  goal = null,
  held = {},
  lastT = 0,
  pose = 0
function rect(x, y, w, h, c) {
  ctx.fillStyle = c
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}
function box(x, y, w, h, c, edge = dark, b = 1.5) {
  rect(x, y, w, h, edge)
  rect(x + b, y + b, w - b * 2, h - b * 2, c)
}
function text(t, x, y, size, c = dark, font = 'Arial', weight = 750) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = weight + ' ' + size + 'px ' + font
  ctx.fillStyle = c
  ctx.fillText(t, x, y)
}
function ellipse(x, y, rx, ry, c) {
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}
function tile(x, y, w, h, a, b, size = 12) {
  rect(x, y, w, h, a)
  for (let i = 0; i < w; i += size)
    for (let j = 0; j < h; j += size)
      if (((i + j) / size) % 2) rect(x + i, y + j, Math.min(w - i, size), Math.min(h - j, size), b)
}
function plant(x, y) {
  ellipse(x, y, 10, 3, '#572a2938')
  box(x - 6, y - 9, 12, 10, '#c5623a', wall, 1)
  rect(x - 7, y - 10, 14, 3, '#fa9e62')
  rect(x - 1, y - 22, 2, 13, leaf)
  for (let i = 0; i < 5; i++) {
    let a = 2.6 + i * 0.7
    let dx = Math.cos(a) * 6,
      dy = Math.sin(a) * 7
    ellipse(x + dx, y - 18 + dy, 4.5, 5, i % 2 ? leaf : '#70a547')
    rect(x + dx - 2, y - 21 + dy, 3, 2, '#accc6d')
  }
}
function windowPane(x, y) {
  box(x, y, 28, 26, '#9bdef0', wood)
  rect(x + 3, y + 3, 22, 4, '#80cae2')
  rect(x + 4, y + 11, 9, 3, '#fff')
  rect(x + 2, y + 18, 24, 6, leaf)
  rect(x + 10, y + 16, 12, 4, '#84b752')
  rect(x + 13, y + 1, 2, 24, cream)
  rect(x + 1, y + 13, 26, 2, cream)
  rect(x - 1, y + 25, 31, 2, cream)
}
function shelf(x, y) {
  box(x, y, 34, 32, '#71402e', dark, 2)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 7; i++) {
      const h = 7 + ((3 * i + j * 4) % 6),
        c = ['#f0ab39', '#81c9ae', '#d9634a', '#f7de8a', '#92a3d8'][(i + j) % 5]
      rect(x + 3 + i * 4, y + 14 + j * 14 - h, 3, h, c)
      rect(x + 3 + i * 4, y + 17 + j * 14 - h, 3, 1, cream)
    }
  rect(x + 1, y + 14, 32, 2, wood)
  rect(x - 1, y, 36, 3, '#d68a4d')
}
function desk(x, y, i, book = true) {
  rect(x - 14, y - 6, 29, 18, '#613c3133')
  box(x - 7, y + 6, 14, 8, '#ad6340', wall, 1)
  rect(x - 6, y + 7, 12, 3, '#e8965e')
  box(x - 14, y - 9, 28, 17, '#b5643a', wall)
  rect(x - 13, y - 8, 26, 12, '#e4a95c')
  rect(x - 13, y - 8, 26, 2, '#ffd48a')
  if (book) {
    rect(x - 8, y - 5, 10, 7, cream)
    rect(x - 7, y - 4, 7, 1, '#bda88d')
    rect(x - 7, y - 2, 5, 1, '#bda88d')
    rect(x + 5, y - 5, 2, 7, ['#e26d4b', '#5b83a6', leaf][i % 3])
  }
}
function sprite(x, y, hair, shirt, walk = false, dir = 1, hero = false) {
  x = Math.round(x)
  y = Math.round(y)
  const beat = walk ? Math.floor(pose / 90) % 4 : 0
  const f = beat === 1 ? 2 : beat === 3 ? -2 : 0
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(dir, 1)
  ellipse(0, 0, 10, 3, '#46264144')
  for (const d of [-1, 1]) {
    rect(d * 4 - 2, -9, 4, 8, '#384054')
    rect(d * 4 - 2, -3 + d * f, 5, 3, dark)
    rect(d * 4 - 1, -3 + d * f, 3, 1, cream)
  }
  ctx.translate(0, f ? -1 : 0)
  box(-10, -17, 9, 11, '#aa5136', dark, 1)
  rect(-9, -16, 3, 4, '#f9b449')
  box(-7, -17, 15, 11, shirt, dark, 1)
  rect(-6, -9, 13, 2, '#0002')
  rect(-2, -16, 5, 3, cream)
  rect(0, -14, 2, 4, hero ? '#c73b3b' : shirt)
  rect(-8, -13 - f, 3, 5, '#ffb67f')
  rect(7, -13 + f, 3, 5, '#ffb67f')
  box(-8, -30, 17, 15, '#fdc58b', dark, 1)
  rect(-9, -24, 2, 6, '#efaa75')
  rect(-7, -17, 14, 2, '#d59063')
  rect(-10, -29, 5, 9, hair)
  rect(-8, -33, 15, 9, hair)
  rect(-5, -35, 9, 3, hair)
  rect(6, -30, 3, 6, hair)
  rect(-5, -26, 4, 4, hair)
  rect(-6, -31, 10, 2, '#ffffff27')
  rect(-2, -23, 2, 3, dark)
  rect(5, -23, 2, 3, dark)
  rect(1, -18, 3, 1, '#ac5942')
  rect(-5, -20, 3, 1, '#f18a72')
  rect(6, -20, 2, 1, '#f18a72')
  if (hero) {
    rect(-9, -32, 17, 4, shirt)
    rect(-6, -35, 12, 3, shirt)
    rect(0, -30, 12, 3, shirt)
    rect(-1, -33, 4, 4, cream)
    rect(0, -32, 2, 2, shirt)
  }
  ctx.restore()
}
function drawCat(x, y, t) {
  ellipse(x, y, 11, 3, '#6a452255')
  rect(x - 6, y - 9, 14, 9, '#ee8943')
  rect(x - 5, y - 5, 6, 5, cream)
  rect(x + 7, y - 6, 5, 3, '#d77838')
  rect(x + 10, y - 9 + 2 * Math.sin(t / 350), 3, 5, '#d77838')
  rect(x - 9, y - 14, 13, 10, '#ed8540')
  rect(x - 9, y - 17, 3, 4, '#bd582e')
  rect(x + 1, y - 17, 3, 4, '#bd582e')
  rect(x - 7, y - 11, 2, 2, dark)
  rect(x, y - 11, 2, 2, dark)
  rect(x - 4, y - 8, 3, 3, cream)
}
function roomArt(i) {
  const top = i < 4,
    x = (i % 4) * 160,
    y = top ? 0 : 239
  ctx.save()
  ctx.translate(x, y)
  rect(0, 0, 160, 153, dark)
  rect(3, 3, 154, 147, '#c57b50')
  const floor = [
    ['#edb573', '#e7ab67'],
    ['#ecc989', '#f4d395'],
    ['#b6d6c6', '#c9e5d7'],
    ['#e3b278', '#ecc08b'],
    ['#f5e1bc', '#e9b38c'],
    ['#e6bb86', '#f2ca9c'],
    ['#ddb277', '#e8bd84'],
    ['#eeb270', '#e8a962'],
  ][i]
  tile(5, 7, 150, 141, ...floor, 15)
  rect(
    5,
    6,
    150,
    37,
    ['#afcbb5', '#efb7a3', '#96c7c0', '#a0c9d6', '#e9c07c', '#deabb3', '#c3aca4', '#88aaba'][i],
  )
  rect(5, 40, 150, 5, wall)
  rect(5, 45, 150, 4, '#63311324')
  const ly = top ? 145 : 0
  rect(57, ly, 46, 9, floor[1])
  rect(57, ly + 3, 46, 2, '#eac095')
  if (!top) rect(57, 7, 46, 42, floor[1])
  if (top) {
    windowPane(11, 10)
    windowPane(121, 10)
    box(43, 9, 74, 30, '#336458', wall, 2)
    text(['7 + 4 = ?', 'A b c', 'H₂O', 'N  ↑  S'][i], 80, 23, 12, '#ecf5cc', 'Georgia')
    rect(96, 36, 8, 2, cream)
    for (const a of [0, 1]) for (const b of [0, 1]) desk(34 + 92 * a, 76 + b * 34, i)
    if (i === 2)
      for (const x of [26, 39, 122, 134]) {
        rect(x, 60, 4, 12, '#e6f4d3')
        rect(x - 2, 68, 8, 6, x % 2 ? '#ee7068' : '#51af82')
      }
    if (i === 3) {
      ellipse(127, 68, 9, 9, '#448caf')
      ellipse(124, 67, 5, 4, '#9fcb6d')
      rect(123, 76, 9, 2, wall)
    }
    sprite(
      80,
      73,
      ['#604044', '#87432b', '#65584d', '#342736'][i],
      ['#466694', '#b46474', '#f9f9e4', '#4d8c6f'][i],
    )
    plant(13, 135)
    plant(147, 135)
  } else if (i === 4) {
    windowPane(14, 10)
    windowPane(121, 10)
    for (const x of [28, 128]) {
      desk(x, 73, 3, false)
      desk(x, 100, 2, false)
      ellipse(x, 70, 7, 5, cream)
      ellipse(x, 70, 4, 3, '#e28235')
    }
    box(46, 111, 70, 20, '#b76040', wall)
    rect(47, 112, 68, 9, cream)
    for (let j = 0; j < 5; j++)
      ellipse(54 + j * 13, 116, 4, 4, ['#d4553c', '#e49f43', leaf][j % 3])
    sprite(81, 108, '#e4d6c0', '#528776')
  } else if (i === 5) {
    windowPane(12, 9)
    shelf(114, 10)
    for (let j = 0; j < 4; j++) {
      let x = 16 + (j % 2) * 103,
        w = 61 + Math.floor(j / 2) * 39
      box(x + 3, w + 9, 21, 24, wood, wall)
      box(x, w, 27, 24, cream, wood)
      ellipse(x + 17, w + 7, 4, 4, ['#ffb34e', '#e2766d', '#75bcd5', '#999cd3'][j])
      rect(x + 3, w + 13, 21, 8, leaf)
      rect(x + 7, w + 9, 6, 5, '#74ad69')
    }
    plant(80, 137)
  } else if (i === 6) {
    for (const x of [13, 112]) for (const y of [9, 55, 98]) shelf(x, y)
    box(56, 74, 49, 60, '#a34736', '#894236')
    box(59, 77, 43, 54, '#b55842', '#e2a35d')
    desk(81, 104, 1)
  } else {
    windowPane(13, 10)
    windowPane(121, 10)
    box(15, 54, 130, 81, '#e4a565', cream, 2)
    rect(16, 93, 128, 2, cream)
    ellipse(80, 94, 19, 19, cream)
    ellipse(80, 94, 17, 17, '#d99151')
    for (const x of [65, 95]) {
      box(x - 3, 124, 8, 12, cream, wall)
      rect(x - 3, 128, 8, 3, '#bb5a37')
    }
    for (const x of [28, 42, 134]) {
      ellipse(x, 65, 6, 6, '#bb5929')
      rect(x - 5, 64, 11, 1, dark)
      rect(x, 59, 1, 11, dark)
    }
  }
  ctx.restore()
}
function scenery() {
  tile(0, 0, 640, 392, '#f3d09d', '#f6d8a9', 16)
  rect(0, 154, 640, 8, '#79473333')
  rect(0, 234, 640, 5, '#84564042')
  for (let x = 0; x < 640; x += 160) {
    for (let i = 0; i < 3; i++) {
      let c = x + 7 + i * 14
      box(c, 153, 15, 24, '#629790', '#345559', 1)
      rect(c + 2, 155, 11, 17, '#8dc6b4')
      rect(c + 4, 157, 7, 1, '#43655e')
      rect(c + 4, 159, 7, 1, '#43655e')
      rect(c + 10, 165, 2, 3, '#426266')
    }
    if (x > 0) plant(x - 13, 179)
    rect(x + 21, 228, 27, 5, '#85553a')
    rect(x + 19, 225, 31, 5, '#c88850')
    rect(x + 20, 225, 29, 1, cream)
    plant(x + 11, 237)
  }
  rect(0, 184, 640, 2, '#dfaf79')
  rect(0, 216, 640, 2, '#dfaf79')
  for (let i = 0; i < 8; i++) roomArt(i)
}
const back = document.createElement('canvas')
back.width = canvas.width
back.height = canvas.height
scenery()
back.getContext('2d').drawImage(canvas, 0, 0)
function draw(t) {
  ctx.drawImage(back, 0, 0, 640, 392)
  for (let i = 0; i < 8; i++) {
    const r = rooms[i],
      x = r.x,
      y = i < 4 ? 134 : 255
    const on =
      schedule(state.grade, state.day).includes(i) && !state.done.includes(i) && !state.complete
    const done = state.done.includes(i)
    const width = Math.max(54, topics[i].length * 6.4 + 20)
    box(x - width / 2, y - 10, width, 19, on ? '#ffce54' : done ? '#ace0a4' : cream, dark, 1.8)
    text((on ? '• ' : done ? '✓ ' : '') + r.name, x, y, 10)
    if (on)
      text(i < 4 ? '▲' : '▼', x, y + (i < 4 ? 23 : -22) + 2 * Math.sin(t / 235), 12, '#88421c')
  }
  if (route.length) {
    let end = route.at(-1)
    ellipse(end.x, end.y, 8 + Math.sin(t / 100), 4, '#fff5')
    rect(end.x - 2, end.y - 2, 4, 4, cream)
  }
  peers.forEach((f, i) => {
    if (goal !== f && !modal.open) f.x = 116 + i * 207 + 22 * Math.sin(t / 1700 + i)
    sprite(f.x, f.y, f.hair, f.shirt, false, i % 2 ? -1 : 1)
    if (!state.talked.includes(i)) {
      box(f.x - 6, f.y - 49, 14, 12, cream, dark, 1)
      text('···', f.x + 1, f.y - 43, 10)
    }
  })
  drawCat(cat.x, cat.y, t)
  if (state.pet) drawCat(player.x - 15 * player.dir, player.y + 3, t)
  sprite(player.x, player.y, '#6f3c2a', shirts[state.paint], player.walk, player.dir, true)
  const sy = player.y - 46 + Math.sin(t / 230) * 2
  text('▼', player.x, sy, 13, dark)
  text('▼', player.x, sy, 9, '#fff362')
}
const roomAt = (x, y) =>
  (y < 153 ? 0 : y > 239 ? 4 : -5) + Math.max(0, Math.min(3, Math.floor(x / 160)))
function walkTo(point, target) {
  const here = roomAt(player.x, player.y),
    there = roomAt(point.x, point.y)
  route = []
  goal = target
  if (here >= 0 && here !== there) {
    const r = rooms[here]
    route.push({ x: r.x, y: player.y }, { x: r.x, y: 197 })
  }
  if (there >= 0 && there !== here) route.push({ x: rooms[there].x, y: 197 })
  route.push({ x: point.x, y: point.y })
}
function goRoom(i) {
  walkTo(rooms[i], rooms[i])
}
function stopMove() {
  held = {}
  route = []
  goal = null
  player.walk = false
}
function walk(dx, dy) {
  let x = Math.max(11, Math.min(628, player.x + dx)),
    y = Math.max(71, Math.min(377, player.y + dy))
  const curr = roomAt(player.x, player.y)
  if (curr >= 0) {
    const r = rooms[curr]
    x = Math.max(r.x - 64, Math.min(r.x + 64, x))
    if ((curr < 4 && player.y > 122) || (curr >= 4 && player.y < 277))
      x = Math.max(r.x - 19, Math.min(r.x + 19, x))
    if (Math.abs(x - r.x) > 19) y = curr < 4 ? Math.min(y, 122) : Math.max(y, 277)
  } else if (y < 153 || y > 239) {
    if (Math.abs((x % 160) - 80) > 19) y = Math.max(153, Math.min(y, 239))
  }
  player.x = x
  player.y = y
  if (dx) player.dir = dx < 0 ? -1 : 1
}
function near() {
  const i = roomAt(player.x, player.y)
  if (i >= 0) return rooms[i]
  return [...peers, cat, ...rooms].find((t) => dist(player, { x: t.x, y: t.door || t.y }) < 32)
}
function tick(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000)
  lastT = t
  pose = t
  player.walk = false
  if (!modal.open) {
    let dx = (held.right ? 1 : 0) - (held.left ? 1 : 0),
      dy = (held.down ? 1 : 0) - (held.up ? 1 : 0)
    if (dx || dy) {
      route = []
      goal = null
      let ds = (dt * 145) / Math.hypot(dx, dy)
      walk(dx * ds, dy * ds)
      player.walk = true
    } else if (route.length) {
      const dest = route[0],
        distance = dist(player, dest),
        factor = Math.min(1, (dt * 209) / (distance || 1))
      dx = dest.x - player.x
      dy = dest.y - player.y
      player.x += dx * factor
      player.y += dy * factor
      player.walk = true
      if (dx) player.dir = dx < 0 ? -1 : 1
      if (distance < 1.5) {
        route.shift()
        if (!route.length && goal) {
          let v = goal
          stopMove()
          interact(v)
        }
      }
    }
  }
  draw(t)
  hint()
  requestAnimationFrame(tick)
}
canvas.addEventListener('pointerdown', (e) => {
  const b = canvas.getBoundingClientRect(),
    x = ((e.clientX - b.left) * 640) / b.width,
    y = ((e.clientY - b.top) * 392) / b.height
  const friend = [...peers, cat].find(
    (f) => Math.abs(x - f.x) < 18 && y > f.y - 49 && y < f.y + 10,
  )
  if (friend) return walkTo({ x: friend.x + (x > player.x ? -18 : 18), y: friend.y }, friend)
  const i = roomAt(x, y)
  if (i >= 0) goRoom(i)
  else walkTo({ x: Math.min(628, Math.max(12, x)), y }, null)
})
