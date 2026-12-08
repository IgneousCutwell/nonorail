// ----- The level -----
// "." = no track, "#" = track, "A" and "B" = the two stations

const LEVEL = [
  "..####..",
  "..#..#..",
  ".##..#..",
  "##...#..",
  "#....##.",
  "#.....##",
  "#.##B..A",
  "###.....",
];

const SIZE = LEVEL.length;

// ----- Cell states -----

const EMPTY = 0;
const FILLED = 1;
const MARKED = 2;

// ----- Page elements -----

const board = document.getElementById("board");
const rowClues = document.getElementById("row-clues");
const colClues = document.getElementById("col-clues");
const message = document.getElementById("message");

// ----- Game data -----

const state = [];
const cells = [];
const locked = [];
let solved = false;

// ----- Build the board -----

board.style.gridTemplateColumns = "repeat(" + SIZE + ", 40px)";

for (let i = 0; i < SIZE * SIZE; i++) {
  const row = Math.floor(i / SIZE);
  const col = i % SIZE;
  const ch = LEVEL[row][col];

  const cell = document.createElement("div");
  cell.className = "cell";
  board.appendChild(cell);
  cells.push(cell);

  if (ch === "A" || ch === "B") {
    state.push(FILLED);
    locked.push(true);
    cell.classList.add("station");
    cell.textContent = ch;
  } else {
    state.push(EMPTY);
    locked.push(false);
  }

  cell.addEventListener("click", function () {
    changeCell(i, FILLED);
  });

  cell.addEventListener("contextmenu", function (event) {
    event.preventDefault();
    changeCell(i, MARKED);
  });
}

// ----- Build the clues -----

rowClues.style.gridTemplateRows = "repeat(" + SIZE + ", 40px)";
colClues.style.gridTemplateColumns = "repeat(" + SIZE + ", 40px)";

const rowTargets = [];
const colTargets = [];

for (let r = 0; r < SIZE; r++) {
  const clue = getClue(LEVEL[r]);
  rowTargets.push(clue.join(","));
  rowClues.appendChild(makeClue(clue));
}

for (let c = 0; c < SIZE; c++) {
  const clue = getClue(levelColumn(c));
  colTargets.push(clue.join(","));
  colClues.appendChild(makeClue(clue));
}

updateClues();

// ----- Functions -----

function changeCell(i, value) {
  if (solved || locked[i]) {
    return;
  }
  if (state[i] === value) {
    state[i] = EMPTY;
  } else {
    state[i] = value;
  }
  showCell(cells[i], state[i]);
  updateClues();
  checkSolved();
}

function showCell(cell, value) {
  cell.classList.toggle("filled", value === FILLED);
  cell.classList.toggle("marked", value === MARKED);
  if (value === MARKED) {
    cell.textContent = "✕";
  } else {
    cell.textContent = "";
  }
}

function getClue(line) {
  const clue = [];
  let run = 0;
  for (const ch of line) {
    if (ch === ".") {
      if (run > 0) {
        clue.push(run);
        run = 0;
      }
    } else {
      run++;
    }
  }
  if (run > 0) {
    clue.push(run);
  }
  if (clue.length === 0) {
    clue.push(0);
  }
  return clue;
}

function makeClue(numbers) {
  const div = document.createElement("div");
  div.className = "clue";
  for (const n of numbers) {
    const span = document.createElement("span");
    span.textContent = n;
    div.appendChild(span);
  }
  return div;
}

function levelColumn(c) {
  let column = "";
  for (let r = 0; r < SIZE; r++) {
    column += LEVEL[r][c];
  }
  return column;
}

function playerRow(r) {
  let line = "";
  for (let c = 0; c < SIZE; c++) {
    line += state[r * SIZE + c] === FILLED ? "#" : ".";
  }
  return line;
}

function playerColumn(c) {
  let line = "";
  for (let r = 0; r < SIZE; r++) {
    line += state[r * SIZE + c] === FILLED ? "#" : ".";
  }
  return line;
}

function updateClues() {
  for (let r = 0; r < SIZE; r++) {
    const done = getClue(playerRow(r)).join(",") === rowTargets[r];
    rowClues.children[r].classList.toggle("done", done);
  }
  for (let c = 0; c < SIZE; c++) {
    const done = getClue(playerColumn(c)).join(",") === colTargets[c];
    colClues.children[c].classList.toggle("done", done);
  }
}

function checkSolved() {
  for (let i = 0; i < SIZE * SIZE; i++) {
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    const shouldBeTrack = LEVEL[row][col] !== ".";
    const isTrack = state[i] === FILLED;
    if (shouldBeTrack !== isTrack) {
      return;
    }
  }
  solved = true;
  board.classList.add("solved");
  message.textContent = "Line complete! All aboard!";
}