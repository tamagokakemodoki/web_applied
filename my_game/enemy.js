// 敵：作る・入れる・動かす・描く（足すものの形）
// ヒットストップ
let hitStopTimer = 0;
const HIT_STOP_TIME = 0.1;

// リセット
function resetHitStop() {
  hitStopTimer = 0;
}

const MAX_ENEMIES = 7;   // 敵は、同時にこの数まで
// ① 作る：敵を1体作って返す関数（呼ぶたびに、新しい敵が1体できる）
function createEnemy(x, vx) {
  return { x: x, y: floor.y - 32, w: 32, h: 32, vx: vx, alive: true };
}

// ② 入れる：敵をまとめて入れる配列（７-６で入れ直すので let）
let enemies = [];
let spawnTimer = 0;   // 敵を出すタイマー
let nextSpawn = 2;    // 次の敵を出すまでの時間（秒）
// 最初の敵を入れ直す（★ main.js の resetGame から呼ばれる）
function resetEnemies() {
  enemies = [];
  enemies.push(createEnemy(200, 80));
  enemies.push(createEnemy(380, -120));
  enemies.push(createEnemy(540, 60));

  // プレイヤーが近くにいると速くなる敵
  const special = createEnemy(300, 80);  // 作る（ほかの敵と同じ）
  special.type = "nearFast";             // この敵だけが持つ値を足す
  enemies.push(special);                 // 入れる

  // 8の字に動く敵
  const eight = createEnemy(450, 0);
  eight.type = "eight";
  eight.centerX = 450;          // 動きの中心X
  eight.centerY = floor.y - 150; // 動きの中心Y
  eight.angle = 0;              // 角度
  eight.speed = 2;              // 回転する速さ
  enemies.push(eight);

  spawnTimer = 0;
  nextSpawn = 2;

}
// 敵を時間で出す（タイマーの形・くり返す）
function spawnEnemies(dt) {
  spawnTimer = spawnTimer + dt;
  if (spawnTimer >= nextSpawn) {
    if (enemies.length < MAX_ENEMIES) {
      // 左の端か右の端か、くじで決める
      if (Math.random() < 0.5) {
        const special = createEnemy(camera.x, 100);  // 作る（ほかの敵と同じ）
        special.type = "nearFast";             // この敵だけが持つ値を足す
        enemies.push(special);                     // 左の端から、右へ
      } else {
        enemies.push(createEnemy(camera.x + canvas.width - 32, -100));   // 右の端から、左へ
      }
    }
    spawnTimer = 0;
    nextSpawn = 1 + Math.random() * 2;   // 次は 1〜3 秒のどれか
  }
}
// ③ 動かす：配列の敵を1体ずつ取り出して、同じ処理をする
function updateEnemies(dt) {
  for (const enemy of enemies) {

    // 8の字に動く敵
    if (enemy.type === "eight") {

      // 角度を時間で増やす
      enemy.angle += enemy.speed * dt;

      // 中心のまわりの位置を求める
      enemy.x = enemy.centerX + Math.sin(enemy.angle) * 100;
      enemy.y = enemy.centerY + Math.sin(enemy.angle * 2) * 50;

      // 8の字の敵は通常の移動をしない
      continue;
    }

    let speed = 1;

    if (enemy.type === "nearFast") {
      const distance = Math.abs(player.x - enemy.x);

      if (distance < 150) {
        speed = 2;
      }
    }

    enemy.x = enemy.x + enemy.vx * speed * dt;

    if (enemy.x < 0) {
      enemy.x = 0;
      enemy.vx = -enemy.vx;
    }
    if (enemy.x + enemy.w > STAGE_W) {      // ステージの右の端（１１-５）
      enemy.x = STAGE_W - enemy.w;
      enemy.vx = -enemy.vx;
    }
  }
}
// プレイヤーとぶつかったとき：上から落ちてきたときだけ、敵を倒す
function collideWithEnemies(prevBottom) {
  for (const enemy of enemies) {
    if (aabb(player, enemy) && prevBottom <= enemy.y && player.vy > 0) {
      enemy.alive = false;            // 倒した（状態を書き換える）
      player.vy = -JUMP_SPEED / 2;    // 踏んだら、少し跳ねる
      score = score + 1;              // 点数を足す（★ main.js の score を書き換える）
      // ★ ヒットストップ開始
      hitStopTimer = HIT_STOP_TIME;
    } else if (aabb(player, enemy) && player.hitTimer <= 0) {
      player.hp = player.hp - 1;      // 横から当たった：HP を減らす（★ player.js の値を書き換える）
      player.hitTimer = HIT_TIME;     // しばらく当たらない
    }
  }
  enemies = enemies.filter((enemy) => enemy.alive);   // 生きている敵だけを残す
}
// ④ 描く：配列の敵を1体ずつ取り出して描く
function drawEnemies() {
  for (const enemy of enemies) {

    if (enemy.type === "eight") {
      ctx.fillStyle = "#a855f7";

    } else if (enemy.type === "nearFast") {
      ctx.fillStyle = "#ff9f43";

    } else {
      ctx.fillStyle = "#ff6b6b";
    }

    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
  }

  ctx.fillStyle = "#e8eeff";
  ctx.fillText("敵 = " + enemies.length, 10, 40);
}