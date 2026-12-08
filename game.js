// ----- The levels -----
// "." = no track, "#" = track, "A" and "B" = the two stations.
// Easiest first. Every level is checked when the page loads.

const LEVELS = [
  [
    "A#####",
    ".....#",
    "######",
    "#.....",
    "#.....",
    "#####B",
  ],
  [
    "A##..###",
    "..#..#.#",
    ".##..#.#",
    ".#...#.#",
    ".#..##.#",
    "##..#.##",
    "#..##.#.",
    "####..#B",
  ],
  [
    ".###....",
    "##.#.###",
    "#..###.#",
    "##.....#",
    ".B.....#",
    "...###.#",
    ".A##.###",
    "........",
  ],
  [
    "....####",
    "..B.#..#",
    ".##.#..#",
    ".#..#.##",
    "##.##.#.",
    "#.##.##.",
    "#.#.A#..",
    "###.....",
  ],
];

// Cell sizes in pixels, biggest first. The game uses the biggest one that
// fits the screen. 48 and 32 are the sharpest (3 and 2 screen pixels per
// sprite pixel); the in-between sizes are for screens where those don't fit.
const CELL_SIZES = [48, 40, 32, 28, 24, 20];
const SAVE_KEY = "nonorail-completed"; // where finished levels are saved in the browser
const HELP_KEY = "nonorail-help-seen"; // remembers that the player has read "How to play"

// ----- Cell states -----

const EMPTY = 0;
const FILLED = 1;
const MARKED = 2;

// ----- Directions -----
// 0 = north (up), 1 = east (right), 2 = south (down), 3 = west (left)

const NORTH = 0;
const EAST = 1;
const SOUTH = 2;
const WEST = 3;

// ----- Track sprites -----
// Pixel art, 16 x 16 pixels per cell. Each letter is one pixel,
// "." = nothing (the ballast shows through).
// All sprites face north; other directions are made by rotating them.

const COLORS = {
  d: "#4a2d17", // dark wood (sleeper ends)
  w: "#8a5a32", // wood (sleepers)
  k: "#2e3236", // dark rail edge
  h: "#9aa3ab", // shiny rail top
  R: "#c8372d", // buffer stop
  o: "#3b2618", // dark outline
  n: "#2a1a12", // chimney opening
};

// Roof colours: station A has rusty red tin, station B faded green tin
const ROOF_A = {
  y: "#d98552", // sunny side
  r: "#b85a30", // sunny side, darker stripe
  m: "#6e2a14", // ridge
  s: "#9a4423", // shady side
  t: "#80371b", // shady side, darker stripe
  c: "#9a3f2b", // brick chimneys
};

const ROOF_B = {
  y: "#a9bfa0",
  r: "#7f9a76",
  m: "#3e5139",
  s: "#67805f",
  t: "#556b4f",
  c: "#5a5550", // stone chimneys
};

// Half a cell of track, from the top edge to the middle
const STUB = [
  ".dwkhkwwwwkhkwd.",
  "...khk....khk...",
  "...khk....khk...",
  ".dwkhkwwwwkhkwd.",
  ".dwkhkwwwwkhkwd.",
  "...khk....khk...",
  "...khk....khk...",
  ".dwkhkwwwwkhkwd.",
];

// A curve joining the top edge to the right edge
const CURVE = [
  ".dwkhkwwwwkhkwd.",
  "...khk....khkw.d",
  "...khk....wkhkww",
  "....khk..wwwkhkk",
  "....khk.ww..wkhh",
  ".....khkw...wwkk",
  "...dwkhk...ww..w",
  "...dwwkhk.ww...w",
  ".......khkk....w",
  "........khhkk..w",
  "........wkkhhkkk",
  "........ww.kkhhh",
  "........dd...kkk",
  "...............w",
  "...............d",
  "................",
];

// An old western station: the track ends at a buffer stop in front of the
// station house with its front gable and two chimneys. Around the house is
// the same gravel as under the track.
const STATION = [
  ".dwkhkwwwwkhkwd.",
  "...khk....khk...",
  "...khk....khk...",
  ".dwkhkwwwwkhkwd.",
  "..oRRRRRRRRRRo..",
  "................",
  "....oooooooo....",
  "....oyymmsso....",
  "....oyymmsso....",
  ".ooooyymmssoooo.",
  ".oncyyymmssyyyo.",
  ".occrrrmmssrrro.",
  ".ommmmmmmmmmmmo.",
  ".ossssssssncsso.",
  ".ottttttttcctto.",
  ".oooooooooooooo.",
];

const STUB_SVG = spriteToSVG(STUB, COLORS);
const CURVE_SVG = spriteToSVG(CURVE, COLORS);
const STATION_A_SVG = spriteToSVG(STATION, { ...COLORS, ...ROOF_A });
const STATION_B_SVG = spriteToSVG(STATION, { ...COLORS, ...ROOF_B });

// ----- Desert ground -----
// Small decorations drawn on some empty cells. They disappear when the
// cell is filled or marked.

const DESERT_COLORS = {
  g: "#4f7d3a", // cactus
  G: "#7aa35a", // cactus highlight
  x: "#c9ad78", // shadow on the sand
  p: "#b39a6a", // pebble
  P: "#f0dcae", // pebble highlight
  y: "#b8a04a", // dry grass
};

const SMALL_CACTUS = [
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "..........gG....",
  "..........gG.g..",
  "........g.gG.g..",
  "........g.gGgg..",
  "........gggG....",
  "..........gG....",
  "..........gG....",
  ".........xxxx...",
  "................",
  "................",
];

const PEBBLES = [
  "................",
  "................",
  "................",
  "...pP...........",
  "...........p....",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "....Pp..........",
  ".....p......pP..",
  "................",
  "................",
  "................",
];

const DRY_GRASS = [
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "..y.y...........",
  "...yy.y.........",
  "..yyyy..........",
  "................",
  "................",
  "................",
];

const DECOR_SVGS = [
  spriteToSVG(SMALL_CACTUS, DESERT_COLORS),
  spriteToSVG(PEBBLES, DESERT_COLORS),
  spriteToSVG(DRY_GRASS, DESERT_COLORS),
];

// ----- The train -----
// Pixel-art sprites again, facing north (the front is at the top).

const TRAIN_COLORS = {
  X: "#b3261e", // red frame
  N: "#16181b", // black
  B: "#2b2f34", // dark grey (smokebox)
  G: "#4a5058", // grey
  L: "#8c949c", // light grey (shine)
  Y: "#d8a23a", // brass
  C: "#222226", // coal
  D: "#4b4b52", // coal highlights
  W: "#ffe7a3", // lamp
};

const LOCOMOTIVE = [
  ".XXXXWWXXXX.",
  ".X.NNNNNN.X.",
  "XX.NBBBBN.XX",
  "X.NBBBBBBN.X",
  "X.NBNNNNBN.X",
  "X.NBNNNNBN.X",
  "X.NBBBBBBN.X",
  "X.NGLLLLGN.X",
  "X.NGLYYLGN.X",
  "X.NGLYYLGN.X",
  "X.NGLLLLGN.X",
  "X.NGLLLLGN.X",
  "XNNNNNNNNNNX",
  "XNGGGGGGGGNX",
  "XNGLLLLLLGNX",
  "XNGGGGGGGGNX",
  "XNNNNNNNNNNX",
  ".XXXXXXXXXX.",
];

const TENDER = [
  ".XXXXXXXXXX.",
  "XNNNNNNNNNNX",
  "XNCCCCCCCCNX",
  "XNCDCCDCCCNX",
  "XNCCCDCCDCNX",
  "XNCDCCCCCCNX",
  "XNCCCCDCCDNX",
  "XNNNNNNNNNNX",
  "XNGGGGGGGGNX",
  "XNGLLLLLLGNX",
  "XNNNNNNNNNNX",
  ".XXXXXXXXXX.",
];

const COACH = [
  ".XXXXXXXXXX.",
  "XNNNNNNNNNNX",
  "XNGGGGGGGGNX",
  "XNGLLLLLLGNX",
  "XNGGGGGGGGNX",
  "XNGGGNNGGGNX",
  "XNGGGGGGGGNX",
  "XNGLLLLLLGNX",
  "XNGGGGGGGGNX",
  "XNGGGGGGGGNX",
  "XNGLLLLLLGNX",
  "XNGGGGGGGGNX",
  "XNGGGNNGGGNX",
  "XNGGGGGGGGNX",
  "XNGLLLLLLGNX",
  "XNGGGGGGGGNX",
  "XNNNNNNNNNNX",
  ".XXXXXXXXXX.",
];

const TRAIN = [LOCOMOTIVE, TENDER, COACH];
// These are for 48-pixel cells; on smaller cells they shrink to match.
const CAR_SPACING = 48; // distance between the middles of two cars, in pixels
const TRAIN_SPEED = 90; // pixels per second

// ----- Page elements -----

const menu = document.getElementById("menu");
const levelList = document.getElementById("level-list");
const menuMessage = document.getElementById("menu-message");
const game = document.getElementById("game");
const levelTitle = document.getElementById("level-title");
const backButton = document.getElementById("back");
const restartButton = document.getElementById("restart");
const nextButton = document.getElementById("next");
const soundButton = document.getElementById("sound");
const helpButton = document.getElementById("help-button");
const helpBox = document.getElementById("help");
const gotItButton = document.getElementById("got-it");
const trackTool = document.getElementById("tool-track");
const markTool = document.getElementById("tool-mark");
const board = document.getElementById("board");
const rowClues = document.getElementById("row-clues");
const colClues = document.getElementById("col-clues");
const message = document.getElementById("message");

// ----- Game data -----
// These change every time a level starts.

let levelNumber = 0; // which level is being played (0 = the first)
let LEVEL = []; // the rows of that level
let SIZE = 0; // its width and height
let state = [];
let cells = [];
let locked = [];
let rowTargets = [];
let colTargets = [];
let solved = false;
let drag = null;
let trainRun = 0; // goes up by 1 whenever a train should stop
let cellSize = 48; // the cell size in use, picked to fit the screen
let tool = FILLED; // what a tap does: FILLED lays track, MARKED marks ✕
let completed = loadProgress(); // numbers of the levels already finished

// ----- Mouse and touch -----

board.addEventListener("contextmenu", function (event) {
  event.preventDefault();
});

board.addEventListener("pointerdown", function (event) {
  unlockSound();
  const i = cellIndexAt(event);
  if (i === -1 || solved || locked[i]) {
    return;
  }
  event.preventDefault();

  let value = tool;
  if (event.button === 2) {
    value = MARKED; // a right-click always marks
  }

  const from = state[i];
  let to = value;
  if (from === value) {
    to = EMPTY;
  }

  drag = {
    from: from,
    to: to,
    row: Math.floor(i / SIZE),
    col: i % SIZE,
    direction: null,
  };
  paint(i);
});

board.addEventListener("pointermove", function (event) {
  if (drag === null) {
    return;
  }
  const i = cellIndexAt(event);
  if (i === -1) {
    return;
  }
  const row = Math.floor(i / SIZE);
  const col = i % SIZE;

  if (drag.direction === null) {
    if (row !== drag.row) {
      drag.direction = "column";
    } else if (col !== drag.col) {
      drag.direction = "row";
    }
  }

  if (drag.direction === "row") {
    const first = Math.min(col, drag.col);
    const last = Math.max(col, drag.col);
    for (let c = first; c <= last; c++) {
      paint(drag.row * SIZE + c);
    }
  } else if (drag.direction === "column") {
    const first = Math.min(row, drag.row);
    const last = Math.max(row, drag.row);
    for (let r = first; r <= last; r++) {
      paint(r * SIZE + drag.col);
    }
  }
});

window.addEventListener("pointerup", function () {
  if (drag !== null) {
    drag = null;
    checkSolved();
  }
});

// ----- Buttons -----

backButton.addEventListener("click", showMenu);

restartButton.addEventListener("click", function () {
  startLevel(levelNumber);
});

nextButton.addEventListener("click", function () {
  if (levelNumber + 1 < LEVELS.length) {
    startLevel(levelNumber + 1);
  } else {
    showMenu();
  }
});

soundButton.addEventListener("click", function () {
  unlockSound();
  setSound(!soundOn);
  showSoundButton();
});

helpButton.addEventListener("click", function () {
  helpBox.hidden = !helpBox.hidden;
});

gotItButton.addEventListener("click", function () {
  helpBox.hidden = true;
  try {
    localStorage.setItem(HELP_KEY, "yes");
  } catch (error) {
    // saving isn't available here
  }
});

trackTool.addEventListener("click", function () {
  setTool(FILLED);
});

markTool.addEventListener("click", function () {
  setTool(MARKED);
});

// when the window changes size (or a phone turns sideways), fit the board again
window.addEventListener("resize", function () {
  if (!game.hidden && !solved) {
    fitBoard();
  }
});

// ----- Start the game -----

checkAllLevels();
showSoundButton();
showMenu();

// ----- Functions -----

function checkAllLevels() {
  for (let n = 0; n < LEVELS.length; n++) {
    const error = checkLevel(LEVELS[n]);
    if (error !== null) {
      menuMessage.textContent = "Level " + (n + 1) + " has a problem: " + error;
      throw new Error("Level " + (n + 1) + ": " + error);
    }
  }
}

function showMenu() {
  trainRun++; // stops a train that is still running
  game.hidden = true;
  menu.hidden = false;

  levelList.innerHTML = "";
  for (let n = 0; n < LEVELS.length; n++) {
    const button = document.createElement("button");
    button.className = "level-button";
    if (completed.includes(n)) {
      button.classList.add("done");
    }
    const size = LEVELS[n].length;
    button.innerHTML =
      '<span class="level-number">' + (n + 1) + "</span>" +
      '<span class="level-size">' + size + "×" + size + "</span>";
    button.addEventListener("click", function () {
      startLevel(n);
    });
    levelList.appendChild(button);
  }
}

function startLevel(n) {
  trainRun++; // stops a train that is still running

  levelNumber = n;
  LEVEL = LEVELS[n];
  SIZE = LEVEL.length;
  state = [];
  cells = [];
  locked = [];
  rowTargets = [];
  colTargets = [];
  solved = false;
  drag = null;

  menu.hidden = true;
  game.hidden = false;
  levelTitle.textContent = "Level " + (n + 1);
  message.textContent = "";
  nextButton.hidden = true;

  // the board
  board.innerHTML = "";
  board.classList.remove("solved");

  for (let i = 0; i < SIZE * SIZE; i++) {
    const ch = levelAt(LEVEL, i);

    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = i;
    board.appendChild(cell);
    cells.push(cell);

    if (ch === "A" || ch === "B") {
      state.push(FILLED);
      locked.push(true);
      cell.classList.add("station");
    } else {
      state.push(EMPTY);
      locked.push(false);
    }
  }

  drawBoard();

  // the clues
  rowClues.innerHTML = "";
  colClues.innerHTML = "";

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
  setTool(FILLED);

  // show "How to play" on the first level until the player has read it
  helpBox.hidden = !(n === 0 && !helpSeen());

  fitBoard();
}

function fitBoard() {
  // the space we have: the page width minus the page's padding on both sides
  const padding = parseFloat(getComputedStyle(document.body).paddingLeft);
  const available = document.documentElement.clientWidth - padding * 2;
  const clueWidth = rowClues.offsetWidth + 6; // the row clues and the gap after them

  // pick the biggest cell size that fits
  cellSize = CELL_SIZES[CELL_SIZES.length - 1];
  for (const size of CELL_SIZES) {
    const boardWidth = SIZE * (size + 2) + 2;
    if (clueWidth + boardWidth <= available) {
      cellSize = size;
      break;
    }
  }

  document.documentElement.style.setProperty("--cell", cellSize + "px");
  board.style.gridTemplateColumns = "repeat(" + SIZE + ", " + cellSize + "px)";
  rowClues.style.gridTemplateRows = "repeat(" + SIZE + ", " + cellSize + "px)";
  colClues.style.gridTemplateColumns = "repeat(" + SIZE + ", " + cellSize + "px)";
}

function setTool(newTool) {
  tool = newTool;
  trackTool.setAttribute("aria-pressed", tool === FILLED);
  markTool.setAttribute("aria-pressed", tool === MARKED);
}

function helpSeen() {
  try {
    return localStorage.getItem(HELP_KEY) === "yes";
  } catch (error) {
    return false;
  }
}

function showSoundButton() {
  if (soundOn) {
    soundButton.textContent = "Sound: on";
  } else {
    soundButton.textContent = "Sound: off";
  }
}

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (Array.isArray(saved)) {
      return saved;
    }
  } catch (error) {
    // saving isn't available here: start with nothing finished
  }
  return [];
}

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(completed));
  } catch (error) {
    // saving isn't available here: progress lasts until the page closes
  }
}

function cellIndexAt(event) {
  const element = document.elementFromPoint(event.clientX, event.clientY);
  if (element === null) {
    return -1;
  }
  const cell = element.closest(".cell");
  if (cell === null) {
    return -1;
  }
  return Number(cell.dataset.index);
}

function paint(i) {
  if (locked[i] || state[i] !== drag.from) {
    return;
  }
  state[i] = drag.to;
  playClick(drag.to === FILLED);
  drawBoard();
  updateClues();
}

function drawBoard() {
  for (let i = 0; i < SIZE * SIZE; i++) {
    drawCell(i);
  }
}

function drawCell(i) {
  const cell = cells[i];
  cell.classList.toggle("filled", state[i] === FILLED);

  if (locked[i]) {
    cell.innerHTML = stationPiece(i);
  } else if (state[i] === FILLED) {
    cell.innerHTML = trackPiece(i);
  } else if (state[i] === MARKED) {
    cell.textContent = "✕";
  } else {
    cell.innerHTML = decorPiece(i);
  }
}

function decorPiece(i) {
  // a number from 0 to 12 that looks random but is always the same for this cell
  const n = (i * 37 + 11) % 13;
  let kind = -1;
  if (n === 0) {
    kind = 0; // cactus
  } else if (n === 1 || n === 2) {
    kind = 1; // pebbles
  } else if (n === 3) {
    kind = 2; // dry grass
  }
  if (kind === -1) {
    return "";
  }
  return '<svg viewBox="0 0 16 16" class="track">' + DECOR_SVGS[kind] + "</svg>";
}

function connections(i) {
  const row = Math.floor(i / SIZE);
  const col = i % SIZE;
  const dirs = [];
  if (row > 0 && state[i - SIZE] === FILLED) {
    dirs.push(NORTH);
  }
  if (col < SIZE - 1 && state[i + 1] === FILLED) {
    dirs.push(EAST);
  }
  if (row < SIZE - 1 && state[i + SIZE] === FILLED) {
    dirs.push(SOUTH);
  }
  if (col > 0 && state[i - 1] === FILLED) {
    dirs.push(WEST);
  }
  return dirs;
}

function trackPiece(i) {
  const dirs = connections(i);
  let parts = "";

  if (dirs.length === 2 && dirs[1] - dirs[0] !== 2) {
    // a curve: two neighbours that are not opposite each other
    let turn = dirs[0];
    if (dirs[0] === NORTH && dirs[1] === WEST) {
      turn = WEST;
    }
    parts = rotate(CURVE_SVG, turn);
  } else if (dirs.length === 0) {
    // no neighbours yet: show a short straight piece
    parts = rotate(STUB_SVG, NORTH) + rotate(STUB_SVG, SOUTH);
  } else {
    // straights, dead ends and junctions: one stub per neighbour
    for (const d of dirs) {
      parts += rotate(STUB_SVG, d);
    }
  }

  return '<svg viewBox="0 0 16 16" class="track">' + parts + "</svg>";
}

function stationPiece(i) {
  const row = Math.floor(i / SIZE);
  const col = i % SIZE;
  const letter = LEVEL[row][col];

  // the station faces the one neighbour that is track in the level
  let facing = NORTH;
  if (row > 0 && LEVEL[row - 1][col] !== ".") {
    facing = NORTH;
  } else if (col < SIZE - 1 && LEVEL[row][col + 1] !== ".") {
    facing = EAST;
  } else if (row < SIZE - 1 && LEVEL[row + 1][col] !== ".") {
    facing = SOUTH;
  } else if (col > 0 && LEVEL[row][col - 1] !== ".") {
    facing = WEST;
  }

  let shape = STATION_A_SVG;
  if (letter === "B") {
    shape = STATION_B_SVG;
  }
  return '<svg viewBox="0 0 16 16" class="track">' + rotate(shape, facing) + "</svg>";
}

function rotate(shape, direction) {
  return '<g transform="rotate(' + direction * 90 + ' 8 8)">' + shape + "</g>";
}

function spriteToSVG(sprite, palette) {
  let svg = "";
  for (let y = 0; y < sprite.length; y++) {
    const line = sprite[y];
    let x = 0;
    while (x < line.length) {
      const ch = line[x];
      let end = x + 1;
      while (end < line.length && line[end] === ch) {
        end++;
      }
      if (ch !== ".") {
        svg +=
          '<rect x="' + x + '" y="' + y + '" width="' + (end - x) +
          '" height="1" fill="' + palette[ch] + '"/>';
      }
      x = end;
    }
  }
  return svg;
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
  for (let i = 0; i < SIZE * SIZE; i++) {
    if (state[i] === MARKED) {
      state[i] = EMPTY;
    }
  }
  drawBoard();
  board.classList.add("solved");
  message.textContent = "Line complete! All aboard!";

  if (!completed.includes(levelNumber)) {
    completed.push(levelNumber);
    saveProgress();
  }

  playWhistle();
  runTrain();
}

function runTrain() {
  const myRun = trainRun;
  const route = findRoute();

  // an SVG layer on top of the board, holding the route, the smoke and the cars
  const layer = document.createElement("div");
  layer.id = "train-layer";
  let cars = "";
  for (const sprite of TRAIN) {
    cars += '<g class="car" opacity="0">' + spriteToSVG(sprite, TRAIN_COLORS) + "</g>";
  }
  const width = SIZE * (cellSize + 2) + 2;
  const scale = cellSize / 48; // shrinks the train, its speed and its smoke on small cells
  layer.innerHTML =
    '<svg width="' + width + '" height="' + width + '" shape-rendering="crispEdges">' +
    '<path d="' + routePath(route) + '" fill="none"/>' +
    cars +
    '<g class="smoke"></g>' +
    "</svg>";
  board.appendChild(layer);

  const path = layer.querySelector("path");
  const smoke = layer.querySelector(".smoke");
  const carElements = layer.querySelectorAll(".car");
  const length = path.getTotalLength();
  const puffs = [];
  let start = null;
  let lastPuff = 0;
  let lastChug = 0; // how far the train had gone at the last chug
  let chugCount = 0;
  let arrived = false; // has the locomotive reached station B?
  let allIn = false; // has the whole train reached station B?

  function frame(now) {
    if (myRun !== trainRun) {
      return; // the player left this level, so this train stops
    }
    if (start === null) {
      start = now;
    }
    const seconds = (now - start) / 1000;
    const front = seconds * TRAIN_SPEED * scale;

    // move each car to its place along the route
    let engine = null;
    for (let k = 0; k < TRAIN.length; k++) {
      const spot = placeCar(carElements[k], TRAIN[k], path, length, front - k * CAR_SPACING * scale);
      if (k === 0) {
        engine = spot;
      }
    }

    // a chug every 22 pixels, so faster trains chug faster
    if (engine !== null && front - lastChug >= 22 * scale) {
      lastChug = front;
      chugCount++;
      playChug(chugCount % 2 === 1);
    }

    // a new puff of smoke from the chimney every 150 milliseconds
    if (engine !== null && now - lastPuff > 150) {
      lastPuff = now;
      const radians = (engine.angle * Math.PI) / 180;
      const puff = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      puff.setAttribute("fill", "#eeeeee");
      smoke.appendChild(puff);
      puffs.push({
        element: puff,
        x: engine.x + Math.cos(radians) * 14 * scale,
        y: engine.y + Math.sin(radians) * 14 * scale,
        born: now,
      });
    }

    // puffs grow and fade, then disappear
    for (let k = puffs.length - 1; k >= 0; k--) {
      const puff = puffs[k];
      const age = (now - puff.born) / 1000;
      if (age > 1.2) {
        puff.element.remove();
        puffs.splice(k, 1);
        continue;
      }
      const size = Math.round((6 + age * 12) * scale);
      puff.element.setAttribute("x", Math.round(puff.x - size / 2));
      puff.element.setAttribute("y", Math.round(puff.y - size / 2));
      puff.element.setAttribute("width", size);
      puff.element.setAttribute("height", size);
      puff.element.setAttribute("opacity", 0.8 * (1 - age / 1.2));
    }

    // keep going until the last car has arrived and the smoke has cleared
    const lastCar = front - (TRAIN.length - 1) * CAR_SPACING * scale;
    if (!arrived && front >= length - 40 * scale) {
      // the locomotive is pulling into station B
      arrived = true;
      playArrival();
    }
    if (!allIn && lastCar >= length) {
      // the last car has gone into the station
      allIn = true;
      playStationBell();
    }
    if (lastCar < length || puffs.length > 0) {
      requestAnimationFrame(frame);
    } else {
      message.textContent = "The train has arrived at station B. Line complete!";
      if (levelNumber + 1 < LEVELS.length) {
        nextButton.textContent = "Next level";
      } else {
        nextButton.textContent = "All levels done! Back to levels";
      }
      nextButton.hidden = false;
    }
  }

  requestAnimationFrame(frame);
}

function placeCar(car, sprite, path, length, distance) {
  if (distance < 0 || distance > length) {
    car.setAttribute("opacity", 0);
    return null;
  }

  const point = path.getPointAtLength(distance);
  const behind = path.getPointAtLength(Math.max(0, distance - 1));
  const ahead = path.getPointAtLength(Math.min(length, distance + 1));
  const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;

  const w = sprite[0].length;
  const h = sprite.length;
  car.setAttribute(
    "transform",
    "translate(" + point.x + " " + point.y + ") rotate(" + (angle + 90) +
      ") scale(" + cellSize / 16 + ") translate(" + -w / 2 + " " + -h / 2 + ")"
  );

  // fade in as it leaves station A, fade out as it enters station B
  const fadeLength = cellSize * 0.4;
  const fade = Math.min(1, distance / fadeLength, (length - distance) / fadeLength);
  car.setAttribute("opacity", fade);

  return { x: point.x, y: point.y, angle: angle };
}

function findRoute() {
  // follow the track in the level from A to B
  let current = LEVEL.join("").indexOf("A");
  let previous = -1;
  const route = [current];
  while (levelAt(LEVEL, current) !== "B") {
    const next = levelNeighbours(LEVEL, current);
    let nextCell = next[0];
    if (nextCell === previous) {
      nextCell = next[1];
    }
    previous = current;
    current = nextCell;
    route.push(current);
  }
  return route;
}

function routePath(route) {
  const last = route.length - 1;

  // start and end at the buffer stops, a quarter of the way into each station
  const startPoint = between(centre(route[0]), centre(route[1]), 0.25);
  const endPoint = between(centre(route[last]), centre(route[last - 1]), 0.25);

  let d = "M" + startPoint.x + " " + startPoint.y;
  const firstEdge = between(centre(route[0]), centre(route[1]), 0.5);
  d += " L" + firstEdge.x + " " + firstEdge.y;

  // through each cell: from the edge we came in by, to the edge we leave by
  for (let k = 1; k < last; k++) {
    const middle = centre(route[k]);
    const exit = between(middle, centre(route[k + 1]), 0.5);
    d += " Q" + middle.x + " " + middle.y + " " + exit.x + " " + exit.y;
  }

  d += " L" + endPoint.x + " " + endPoint.y;
  return d;
}

function centre(i) {
  const row = Math.floor(i / SIZE);
  const col = i % SIZE;
  return {
    x: 2 + col * (cellSize + 2) + cellSize / 2,
    y: 2 + row * (cellSize + 2) + cellSize / 2,
  };
}

function between(a, b, amount) {
  return {
    x: a.x + (b.x - a.x) * amount,
    y: a.y + (b.y - a.y) * amount,
  };
}

function levelAt(rows, i) {
  const size = rows.length;
  return rows[Math.floor(i / size)][i % size];
}

function levelNeighbours(rows, i) {
  // the neighbouring cells that are track in this level
  const size = rows.length;
  const row = Math.floor(i / size);
  const col = i % size;
  const found = [];
  if (row > 0 && levelAt(rows, i - size) !== ".") {
    found.push(i - size);
  }
  if (col < size - 1 && levelAt(rows, i + 1) !== ".") {
    found.push(i + 1);
  }
  if (row < size - 1 && levelAt(rows, i + size) !== ".") {
    found.push(i + size);
  }
  if (col > 0 && levelAt(rows, i - 1) !== ".") {
    found.push(i - 1);
  }
  return found;
}

function checkLevel(rows) {
  const size = rows.length;

  // every row must be the right length and use only . # A B
  for (let r = 0; r < size; r++) {
    if (rows[r].length !== size) {
      return "row " + (r + 1) + " has " + rows[r].length + " cells, it should have " + size;
    }
    for (const ch of rows[r]) {
      if (!".#AB".includes(ch)) {
        return "row " + (r + 1) + ' has an unknown character "' + ch + '"';
      }
    }
  }

  // find the stations and count the track cells
  let stationA = -1;
  let stationB = -1;
  let trackCount = 0;
  for (let i = 0; i < size * size; i++) {
    const ch = levelAt(rows, i);
    if (ch !== ".") {
      trackCount++;
    }
    if (ch === "A") {
      if (stationA !== -1) {
        return "there is more than one station A";
      }
      stationA = i;
    }
    if (ch === "B") {
      if (stationB !== -1) {
        return "there is more than one station B";
      }
      stationB = i;
    }
  }
  if (stationA === -1) {
    return "there is no station A";
  }
  if (stationB === -1) {
    return "there is no station B";
  }

  // stations touch 1 track cell, all other track touches exactly 2
  for (let i = 0; i < size * size; i++) {
    const ch = levelAt(rows, i);
    const touching = levelNeighbours(rows, i).length;
    const where = "row " + (Math.floor(i / size) + 1) + ", column " + ((i % size) + 1);
    if ((ch === "A" || ch === "B") && touching !== 1) {
      return "station " + ch + " at " + where + " touches " + touching +
        " track cells, it must touch exactly 1";
    }
    if (ch === "#" && touching !== 2) {
      return "the track at " + where + " touches " + touching +
        " track cells, it must touch exactly 2 (track can't branch, stop, or run alongside itself)";
    }
  }

  // follow the line from A; it must reach B and pass every track cell
  let previous = -1;
  let current = stationA;
  let steps = 1;
  while (current !== stationB) {
    const next = levelNeighbours(rows, current);
    let nextCell = next[0];
    if (nextCell === previous) {
      nextCell = next[1];
    }
    previous = current;
    current = nextCell;
    steps++;
  }
  if (steps !== trackCount) {
    return "some track is not part of the line from A to B";
  }

  return null;
}