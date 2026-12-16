const assert = require('node:assert/strict')
const fs = require('node:fs'),
  vm = require('node:vm'),
  path = require('node:path')
const source = ['lessons.js', 'story.js']
  .map((x) => fs.readFileSync(path.join(__dirname, x), 'utf8'))
  .join('\n')
const { newGame, sets, gradeUp, newDay, schedule, stories } = vm.runInNewContext(
  source + '\n;({newGame,sets,gradeUp,newDay,schedule,stories})',
)
assert.equal(stories.length, 11)
for (let set of sets) {
  assert.equal(set.length, 22)
  for (let row of set) {
    assert.equal(row.length, 4)
    assert.equal(new Set(row.slice(1)).size, 3)
  }
}
const s = newGame()
for (let grade = 1; grade <= 11; grade++) {
  assert.equal(s.grade, grade)
  const seen = []
  for (let day = 1; day <= 2; day++) {
    assert.equal(newDay(s), false)
    s.done = schedule(s.grade, s.day)
    seen.push(...s.done)
    assert.equal(newDay(s), true)
  }
  assert.deepEqual(seen.sort(), [0, 1, 2, 3, 5, 7])
  assert.equal(s.day, 3)
  assert.equal(s.complete, false)
  assert.equal(newDay(s), false)
  s.exam = { i: 4, score: 2 }
  assert.equal(gradeUp(s), false)
  s.exam = { i: 4, score: 3 }
  assert.equal(gradeUp(s), true)
}
assert.equal(s.complete, true)
assert.equal(s.years.length, 11)
console.log('11 grades, 88 subject questions, schedules and exam gates passed.')
