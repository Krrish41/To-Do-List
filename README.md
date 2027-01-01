# To-Do List

A to-do list for the browser. Every task is a strip of paper on a cutting mat. Tick one off and the strip is crumpled up and thrown on a heap that grows with everything you finish. There is no account and no server: the tasks are saved in the browser you use.

Open it: https://krrish41.github.io/To-Do-List/

![Three open tasks on paper strips beside a heap of crumpled paper from the finished ones](.github/screenshot.png)

## What it can do

- Add, edit, finish and delete tasks. A double click on a task edits it, on a phone a tap. Escape throws the change away.
- Give a task a due date in a calendar that also works with the keyboard: arrow keys for days, Page Up and Page Down for months. From the day after, the task is marked as overdue.
- Mark a task as high priority. Its strip is yellow, and so is its ball on the heap.
- Push the heap around with the mouse or a finger.
- Show open, finished, all, high-priority or overdue tasks.
- Sort by dragging the handle, with a mouse or a finger, or with the arrow keys while the handle has the focus. Sorting a filtered list leaves the hidden tasks where they are.
- Delete all finished tasks at once. The heap falls out of the window.
- Open the list of commands with Ctrl K (⌘ K on a Mac), pick one with the arrow keys and Enter.
- Switch between a light and a dark theme. The first visit follows the setting of your system.

## Run it

You need Node.js 24.

```bash
git clone https://github.com/Krrish41/To-Do-List.git
cd To-Do-List
npm install
npm run dev
```

Then open http://localhost:5173/To-Do-List/.

`npm test` runs the tests for dates, filters, sorting, the calendar and the heap. `npm run build` checks the types and writes the page to `dist/`. Every push to `main` is tested, built and published by GitHub Actions.

It is written in TypeScript with React, Zustand for the state and Framer Motion for dragging.

- `src/store/` has the rules of the list and of the calendar, without React.
- `src/heap/balls.ts` lets the balls fall and roll, `src/heap/paper.ts` draws them with WebGL. Without a graphics card they are drawn flat. Nothing is drawn while the heap lies still.
- If your system asks for reduced motion, the balls lie on the heap at once.

## Limits

- The tasks exist only in one browser. Clearing its site data deletes them, and there is no export.
- There is no undo for deleting.
- The heap has as many balls as fit into the window, the oldest ones go first. The number beside it counts all.
- Nothing reminds you of a due date.

## License

My code is under the [MIT License](LICENSE). The font is [Gabarito](https://github.com/naipefoundry/gabarito) under the SIL Open Font License.
