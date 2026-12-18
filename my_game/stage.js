const canvas = document.getElementById("stage");
// 持つもの：（変数や関数の名前）let enemies = [];

// 毎回どう変えるか：（関数の名前）function updateEnemies(dt) {}

// どう描くか：（関数の名前）function drawEnemies() {}
const ctx = canvas.getContext("2d");


// ステージ：マップ（データ）と、それを読む決まり
const TILE = 40;

// "#" はブロック、"G" はゴール、"." はなにもない。
// 横 40 列 × 縦 9 行

// 列の目盛り（上の行が10の位、下の行が1の位）
// 0         1         2         3
// 0123456789012345678901234567890123456789


const map = [
  "........................................",
  "........................................",
  "..................................##....",
  "..................................##....",
  "..................##....##........##....",
  "...............##.................##....",
  "...........##........##.....##....##....",
  "....##..#.........................##...G",
  "########################################",
];


const STAGE_W = map[0].length * TILE;
const floor = { y: 320 };

const camera = { x: 0 };

// ブロックの場所を、四角の配列にして返す
function blocksOf() {
  const blocks = [];
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] === "#") {
        blocks.push({ x: col * TILE, y: row * TILE, w: TILE, h: TILE });
      }
    }
  }
  return blocks;
}

// ゴールの場所を、四角にして返す
function goalOf() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] === "G") {
        return { x: col * TILE, y: row * TILE, w: TILE, h: TILE };
      }
    }
  }
  return null;
}

// カメラ
function updateCamera() {
  camera.x = player.x + player.w / 2 - canvas.width / 2;
  if (camera.x < 0) {
    camera.x = 0;
  }
  if (camera.x > STAGE_W - canvas.width) {
    camera.x = STAGE_W - canvas.width;
  }
}

// ステージを描く
function drawStage() {
  ctx.fillStyle = "#203060";
  for (const b of blocksOf()) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }

  const goal = goalOf();
  if (goal) {
    ctx.fillStyle = "#facc15";
    ctx.fillRect(goal.x + 16, goal.y, 8, goal.h);
    ctx.fillRect(goal.x + 24, goal.y, 14, 10);
  }
}
