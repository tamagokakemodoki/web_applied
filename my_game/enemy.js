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
  return {
    x: x,
    y: floor.y - 32,
    w: 32,
    h: 32,
    vx: vx,
    vy: 0,
    alive: true
  };
}

// 上から降ってくる敵を作る
function createFallingEnemy(x, vx) {
  const enemy = createEnemy(x, vx);

  enemy.y = -enemy.h;
  enemy.falling = true;
  enemy.vy = 0;

  return enemy;
}

// ② 入れる：敵をまとめて入れる配列（７-６で入れ直すので let）
let enemies = [];
let spawnTimer = 0;   // 敵を出すタイマー
let nextSpawn = 2;    // 次の敵を出すまでの時間（秒）
// 最初の敵を入れ直す（★ main.js の resetGame から呼ばれる）

function resetEnemies() {
  enemies = [];

  // 10～19列：足場を登る途中の敵
  enemies.push(createEnemy(480, 80));
  enemies.push(createEnemy(760, -120));

  // 20～29列：攻略する敵
  enemies.push(createEnemy(1000, 60));

  // プレイヤーが近づくと速くなる敵
  const special = createEnemy(680, 80);
  special.type = "nearFast";
  enemies.push(special);

  // 8の字に動く敵
  const eight = createEnemy(900, 0);
  eight.type = "eight";
  eight.centerX = 900;
  eight.centerY = floor.y - 150;
  eight.angle = 0;
  eight.speed = 2;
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

        const special = createFallingEnemy(camera.x, 100);
        special.type = "nearFast";
        enemies.push(special);

      } else {

        enemies.push(
          createFallingEnemy(
            camera.x + canvas.width - 32,
            -100
          )
        );
      }
    }

    spawnTimer = 0;
    nextSpawn = 1 + Math.random() * 2;
  }
}


// 敵がブロックに重なっているか調べる
function enemyHitsWall(enemy) {
  for (const block of blocksOf()) {
    if (
      enemy.x < block.x + block.w &&
      enemy.x + enemy.w > block.x &&
      enemy.y < block.y + block.h &&
      enemy.y + enemy.h > block.y
    ) {
      return true;
    }
  }
  return false;
}

// 敵を壁にぶつからないように動かす
function moveEnemyWithWalls(enemy, dx, dy) {
  const steps = Math.max(
    1,
    Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4)
  );

  const stepX = dx / steps;
  const stepY = dy / steps;

  let hitX = false;
  let hitY = false;

  for (let i = 0; i < steps; i++) {

    // 横方向
    enemy.x += stepX;

    if (enemyHitsWall(enemy)) {
      enemy.x -= stepX;
      hitX = true;
    }

    // 縦方向
    enemy.y += stepY;

    if (enemyHitsWall(enemy)) {
      enemy.y -= stepY;
      hitY = true;
    }
  }

  return { hitX, hitY };
}


// ③ 動かす：配列の敵を1体ずつ取り出して、同じ処理をする



function updateEnemies(dt) {
  for (const enemy of enemies) {

    // 8の字に動く敵：壁を貫通
    if (enemy.type === "eight") {
      enemy.angle += enemy.speed * dt;

      enemy.x = enemy.centerX + Math.sin(enemy.angle) * 100;
      enemy.y = enemy.centerY + Math.sin(enemy.angle * 2) * 50;

      continue;
    }

    let speed = 1;

    // プレイヤーが近いと速くなる
    if (enemy.type === "nearFast") {
      const distance = Math.abs(player.x - enemy.x);

      if (distance < 150) {
        speed = 2;
      }
    }

    // 重力
    enemy.vy += 500 * dt;

    // 横と縦を同時に移動
    const result = moveEnemyWithWalls(
      enemy,
      enemy.vx * speed * dt,
      enemy.vy * dt
    );

    // 横の壁に当たったら反転
    if (result.hitX) {
      enemy.vx = -enemy.vx;
    }

    // 地面や足場に着地したら落下速度をゼロにする
    if (result.hitY) {
      enemy.vy = 0;
    }

    // ステージの端でも反転
    if (enemy.x < 0) {
      enemy.x = 0;
      enemy.vx = Math.abs(enemy.vx);
    }

    if (enemy.x + enemy.w > STAGE_W) {
      enemy.x = STAGE_W - enemy.w;
      enemy.vx = -Math.abs(enemy.vx);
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