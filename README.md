# School Days · Maple Grove

[Play in your browser](https://eyzenschweppes.github.io/school-days/)

Walk the corridors of a pixel-art school from your first day in primary school to graduation. Each year fits into three school days. Choose how to spend your time between classes, make friends and fill a yearbook with decisions that shape your graduation award.

![The school, timetable and friends](preview.png)

## Controls

- Click or tap a room, a classmate, the cat or a class on the timetable. The student walks through the doorways automatically.
- Use WASD or the arrow keys to walk. Press E to interact and Escape to leave an activity.
- Use the number keys to pick answers. In the gym, use Space or tap Jump.
- The student button opens the wardrobe and school shop. Give your character a nickname, unlock a uniform or adopt a companion.

## A school year

Two days mix Maths, English, Science and Geography with an art memory game and a gym timing challenge. In the corridor, you can chat with three classmates, visit the canteen for energy or borrow an exam clue from the library. Your choices after school stay in the yearbook. On the third day, get at least three out of four answers right in the library. Failed exams can be retaken.

The game has 11 grades, 88 subject questions and 11 story decisions. It uses a fictional school and a condensed curriculum for play. Progress and the nickname are kept in browser storage, separately per device and origin. Reset from Settings.

## Development

Open `index.html` directly. No package install is required. Run `node test.cjs` to validate the question sets, schedules and grade progression.

- `world.js` draws a canvas tile map, sprites and furniture, and handles walking and waypoints.
- `game.js` handles activities, energy, the timetable, exams and saving.
- `lessons.js` and `story.js` hold the subject prompts, recurring characters and yearbook events.

The original game, pixel artwork and lesson drafts were developed with OpenAI Codex. Interface icons by Lucide contributors, see [license](LICENSE-icons.txt).
