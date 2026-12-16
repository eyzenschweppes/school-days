// Two prompts per year in each subject. The first is a lesson, the second is for finals.
const topics = [
  'Maths',
  'English',
  'Science',
  'Geography',
  'Canteen',
  'Art studio',
  'Library',
  'Gym',
]
const sets = [
  `2 + 3|5|4|6
Count back one from 9.|8|7|10
15 − 7|8|9|12
6 + 8|14|13|12
Four boxes hold 6 apples each. How many apples?|24|18|10
36 ÷ 4|9|8|6
One quarter of 40|10|4|20
Three quarters of 20|15|5|12
A 7 × 4 rectangle has an area of…|28|22|11
Perimeter of a square with side 6|24|36|12
25% of 80|20|25|40
Increase 60 by 10%.|66|70|54
Solve 3x + 2 = 17.|5|6|7
Solve 4x − 3 = 25.|7|6|8
Two triangle angles are 35° and 65°. Find the third.|80°|90°|100°
A right triangle has legs 6 and 8. Find the hypotenuse.|10|14|12
What is the slope of y = 3x − 7?|3|−7|7
If f(x) = 2x² − 1, find f(3).|17|35|11
Find the positive solution of x² + x − 12 = 0.|3|4|6
Expand (x − 3)².|x² − 6x + 9|x² − 9|x² + 6x + 9
A fair coin lands heads three times in a row. Probability?|1/8|1/6|3/8
Find the derivative of x³ − 2x.|3x² − 2|3x − 2|x² − 2`,
  `Which word rhymes with cat?|Hat|Cup|Car
Which letter starts “moon”?|M|N|O
Choose the plural of child.|Children|Childs|Childes
I can see ___ elephant.|an|a|the an
Which word describes how something looks?|Shiny|Jump|Desk
Which is the opposite of narrow?|Wide|Tiny|Short
Yesterday we ___ to the lake.|went|go|gone
Which sentence asks a question?|Are we late?|We are late.|Run!
“The moon smiled.” Which device is this?|Personification|Simile|Rhyme
“Quick as a flash” is an example of…|A simile|A pun|A question
Which word is an adverb?|Carefully|Careful|Care
I have known him ___ Monday.|since|for|during
Choose the right possessive for two girls.|The girls’ bags|The girl’s bags|The girls bags
Which sentence is passive?|We were invited.|We invited them.|We are dancing.
Which word links contrasting ideas?|However|Therefore|Similarly
“The classroom was a zoo.” Identify the device.|Metaphor|Simile|Alliteration
Which is a fact rather than a judgement?|The story has ten pages.|The story is brilliant.|The ending is boring.
What is a narrator?|The voice telling a story|The setting|The publisher
Which phrase uses alliteration?|Wild winds whistle|As pale as snow|A sea of time
What is dramatic irony?|The audience knows more than a character.|Two words rhyme.|The hero wins.
Which is the most cautious conclusion?|The data suggest a link.|We have proved it forever.|No other cause is possible.
Which evidence best supports a claim about a whole town?|A representative survey|One resident’s diary|A shop advertisement`,
  `Which body part helps us hear?|Ears|Eyes|Hands
Which animal has feathers?|Owl|Cat|Fish
What does a seed grow into?|A plant|A rock|A shell
Which part of a plant takes up water from soil?|Roots|Petals|Fruit
What is frozen water called?|Ice|Steam|Salt
What turns liquid water into vapour?|Evaporation|Freezing|Condensation
Which object gives Earth daylight?|The Sun|The Moon|Mars
Why do we have day and night?|Earth rotates|The Sun turns off|Earth changes size
What force pulls an apple towards Earth?|Gravity|Friction|Magnetism
What resists sliding between two surfaces?|Friction|Light|Gravity alone
Which organ pumps blood?|Heart|Lung|Liver
Where does gas exchange mainly occur in humans?|Lungs|Stomach|Kidneys
What gas do plants absorb for photosynthesis?|Carbon dioxide|Helium|Hydrogen
What pigment makes leaves green?|Chlorophyll|Melanin|Haemoglobin
A neutral atom has equal numbers of…|Protons and electrons|Neutrons and electrons|Protons and neutrons
What is the chemical symbol for iron?|Fe|Ir|I
Which unit measures electric current?|Ampere|Volt|Ohm
A 6 volt battery drives 2 amps. What is the resistance?|3 ohms|12 ohms|8 ohms
What stores genetic information in cells?|DNA|Glucose|Water
Which cell structures carry out most aerobic respiration?|Mitochondria|Ribosomes|Cell walls
Which quantity is conserved in an isolated system during a collision?|Total momentum|Speed of each body|Kinetic energy in every case
A 2 kg object accelerates at 3 m/s². Net force?|6 N|1.5 N|5 N`,
  `What colour usually shows water on a world map?|Blue|Brown|Orange
Which place is surrounded by water?|Island|Valley|Cave
What do we call a large flowing stream of water?|River|Mountain|Desert
Which tool shows north?|Compass|Clock|Scales
Which is a continent?|Africa|India|Brazil
Which is a country?|Japan|Asia|Europe
Opposite direction to west?|East|North|South
Which direction lies between north and east?|North-east|South-east|North-west
Which ocean is the largest?|Pacific|Atlantic|Indian
Which continent contains the Sahara?|Africa|Asia|Australia
What is the equator’s latitude?|0°|90° N|180°
Which line separates the northern and southern hemispheres?|Equator|Prime meridian|Arctic Circle
What does a map scale of 1:100,000 mean for 1 cm?|1 km|10 km|100 m
What do contour lines connect?|Points of equal elevation|National capitals|Rivers
Which process wears away a coastline?|Erosion|Condensation|Photosynthesis
Where does a river usually deposit a delta?|At its mouth|At its source|On a mountain peak
A long-term regional weather pattern is called…|Climate|A forecast|A shower
Why is a mountain’s leeward side often dry?|A rain shadow|A lunar eclipse|An ocean tide
What is urbanisation?|A growing share of people living in cities|A falling birth rate|Tree planting
A town has 8,000 residents across 20 km². Density?|400 per km²|160 per km²|4,000 per km²
Two plates slide horizontally past each other. Boundary type?|Transform|Divergent|Convergent
Why do Mercator maps exaggerate polar areas?|Scale increases towards the poles.|The poles are warmer.|Earth is flat.`,
].map((s) => s.split('\n').map((l) => l.split('|')))
const endings = [
  'A new pencil case',
  'The class photo',
  'The first field trip',
  'The time capsule',
  'A bigger campus',
  'The club fair',
  'Science week',
  'The school play',
  'Student council',
  'Open day',
  'The last bell',
]
const friends = [
  {
    name: 'Bea',
    hair: '#93452d',
    shirt: '#e45b52',
    lines: [
      'I have a whole notebook of comic strips. I’m scared to show anyone.',
      'Would you help me choose a cover for the school magazine?',
      'The art show is next week. Can I practise my talk with you?',
    ],
    yes: ['I’d love to read just one.', 'Let’s sketch a few ideas.', 'I’ll be your audience.'],
  },
  {
    name: 'Leo',
    hair: '#41334a',
    shirt: '#4277c9',
    lines: [
      'I’m looking for someone to pass the ball with.',
      'We’re a player short for the relay.',
      'I’m nervous about the final match.',
    ],
    yes: ['Let’s head out at lunch.', 'Count me in.', 'Shall we practise together?'],
  },
  {
    name: 'Noor',
    hair: '#352639',
    shirt: '#338777',
    lines: [
      'I always forget the names of the planets.',
      'Do you want to make a model volcano for science week?',
      'I’m starting a study group after school.',
    ],
    yes: ['Let’s make a rhyme.', 'I can bring the clay.', 'I’ll bring my notes.'],
  },
]
const schedule = (grade, day) =>
  day === 3
    ? [6]
    : day === 1
      ? [(grade - 1) % 4, grade % 4, 5]
      : [(grade + 1) % 4, (grade + 2) % 4, 7]
function newGame() {
  return {
    grade: 1,
    day: 1,
    done: [],
    stars: 0,
    coins: 5,
    energy: 5,
    history: [],
    friends: [0, 0, 0],
    talked: [],
    ate: false,
    read: false,
    hint: false,
    marks: [0, 0, 0, 0],
    years: [],
    pet: false,
    paint: 0,
    owned: [0],
    exam: null,
    complete: false,
    name: 'Alex',
    sound: true,
    cat: false,
    examFailed: false,
  }
}
function gradeUp(s) {
  if (!s.exam || s.exam.i !== 4 || s.exam.score < 3) return false
  s.years.push({ grade: s.grade, score: s.exam.score })
  s.exam = null
  if (s.grade === 11) s.complete = true
  else {
    s.grade++
    s.day = 1
    s.done = []
    s.energy = 5
    s.ate = false
    s.talked = []
    s.read = false
    s.hint = false
    s.cat = false
    s.examFailed = false
  }
  return true
}
function newDay(s) {
  if (s.complete || s.day === 3 || !schedule(s.grade, s.day).every((v) => s.done.includes(v)))
    return false
  s.day++
  s.done = []
  s.energy = 5
  s.ate = false
  s.talked = []
  s.read = false
  s.cat = false
  return true
}
