// A yearbook remembers one decision from each grade.
const stories = [
  [
    'A classmate has forgotten their pencils on the first day. You have a spare set.',
    'Share your pencils',
    'Start a class supply box',
    'Draw a map of the school',
  ],
  [
    'The photographer is late, and your class is getting restless.',
    'Organise a group game',
    'Write everyone’s name on the back',
    'Set up a funny pose',
  ],
  [
    'The museum lets your group choose the first stop.',
    'Find the team maze',
    'Visit the dinosaur lab',
    'Try printing a poster',
  ],
  [
    'The class is burying a time capsule. What will you put inside?',
    'A letter for your friends',
    'Your weather records',
    'A comic about your class',
  ],
  [
    'A younger pupil cannot find their classroom.',
    'Walk them there',
    'Mark the rooms on a map',
    'Design new door signs',
  ],
  [
    'It is club fair day. There is one afternoon left in your week.',
    'Coach the junior team',
    'Join the coding club',
    'Join the theatre crew',
  ],
  [
    'The class needs to present an experiment to families.',
    'Introduce each speaker',
    'Run the experiment',
    'Animate the results',
  ],
  [
    'The leading actor has lost their voice. The curtain goes up in ten minutes.',
    'Read their lines aloud',
    'Set up a microphone',
    'Invent a silent scene',
  ],
  [
    'Your council has funding for one small change.',
    'A buddy bench',
    'A lending library',
    'A mural by the gate',
  ],
  [
    'You’re running an activity on open day. What will visitors try?',
    'A team treasure hunt',
    'A logic puzzle',
    'A giant painting',
  ],
  [
    'Your time capsule is open again. What do you leave for the first years?',
    'A welcome letter',
    'A list of study tricks',
    'A hand-drawn yearbook',
  ],
]
const paths = ['Community', 'Discovery', 'Creativity']
function eventChoice() {
  const s = state,
    [q, ...a] = stories[s.grade - 1]
  const memory =
    s.grade === 11 && s.history[3]
      ? '<p>Inside the capsule you find your old contribution · ' +
        s.history[3].title.toLowerCase() +
        '.</p>'
      : ''
  popup(
    'After class · Grade ' + s.grade,
    endings[s.grade - 1],
    memory +
      '<blockquote>' +
      q +
      '</blockquote>' +
      a
        .map((v, i) =>
          btn('story:' + i, v + ' · ' + ['+1 friendship', 'exam clue', '+5 coins'][i], 'choice'),
        )
        .join(''),
  )
}
function remember(i) {
  const s = state
  if (s.day !== 1 || !finished() || s.history.length >= s.grade) return
  s.history.push({ track: i, title: stories[s.grade - 1][i + 1] })
  if (i === 0) s.friends[(s.grade - 1) % 3]++
  if (i === 1) {
    if (s.hint) s.coins += 3
    else s.hint = true
  }
  if (i === 2) s.coins += 5
  nextDay()
}
function nextDay() {
  if (state.day === 1 && finished() && state.history.length < state.grade) return eventChoice()
  if (newDay(state)) {
    resetPosition()
    close()
    tune()
    toast(state.day === 3 ? 'Exam day! Head to the library.' : 'A new day at Maple Grove!')
  }
}
function yearbook() {
  const s = state
  const totals = paths.map((_, i) => s.history.filter((a) => a.track === i).length)
  return (
    '<h3>Yearbook</h3>' +
    paths
      .map((label, i) => '<span class="badge">' + label + ' · ' + totals[i] + '</span>')
      .join('') +
    s.history
      .map((a, i) => '<div class="score"><b>G' + (i + 1) + '</b> ' + a.title + '</div>')
      .join('')
  )
}
function award() {
  const totals = paths.map((_, i) => state.history.filter((a) => a.track === i).length)
  return ['Community Builder', 'Curious Investigator', 'Creative Spark'][
    totals.indexOf(Math.max(...totals))
  ]
}
