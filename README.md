# To-Do List

A to-do list for the browser with due dates, priorities and sorting. There is no account and no server: the tasks are saved in the browser you use.

Open it: https://krrish41.github.io/To-Do-List/

![The list with an overdue task, a task with high priority and a completed one](.github/screenshot.png)

## What it can do

- Add, edit, complete and delete tasks. A double click on a task edits it, Escape throws the change away.
- Give a task a due date. From the day after, it is marked as overdue.
- Mark a task as high priority.
- Show all, active, completed, high-priority or overdue tasks.
- Sort by dragging the handle, with a mouse or a finger, or with the arrow keys while the handle has the focus. Sorting a filtered list leaves the hidden tasks where they are.
- Delete all completed tasks at once.
- Open a command palette with Ctrl K (⌘ K on a Mac), pick a command with the arrow keys and Enter.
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

`npm test` runs the tests for dates, filters and sorting. `npm run build` checks the types and writes the page to `dist/`. Every push to `main` is tested, built and published by GitHub Actions.

It is written in TypeScript with React, Zustand for the state and Framer Motion for dragging. The rules of the list are in `src/store/tasks.ts`.

## Limits

- The tasks exist only in one browser. Clearing its site data deletes them, and there is no export.
- There is no undo for deleting.
- Nothing reminds you of a due date.

## License

My code is under the [MIT License](LICENSE).
