
const $ = (id) => document.getElementById(id);

const keyRows = [
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM"]
];

const physicalLetters = keyRows.flat();
const originalLetters = "abcdefghijklmnopqrstuvwxyz".split("");

const englishPrompts = [
  "hello world",
  "keyboard chaos",
  "keep trying",
  "small steps matter",
  "creative ideas",
  "practice makes progress",
  "the quick brown fox",
  "make something amazing",
  "every key has a story"
];

const japanesePrompts = [
  { text: "こんにちは", roman: "konnichiha" },
  { text: "ねこがすきです", roman: "nekogasukidesu" },
  { text: "今日はいい天気です", roman: "kyouhaiitenkidesu" },
  { text: "ゲームを作っています", roman: "geemuwotsukutteimasu" },
  { text: "新しいことに挑戦しよう", roman: "atarashiikotonichousenshiyou" },
  { text: "キーボードは面白い", roman: "kiiboodohaomoshiroi" }
];

let countdownId = null;

let mapping = {};
let mode = "en";
let duration = 60;
let timeLeft = 60;
let timerId = null;

let currentPrompt = "";
let currentRoman = "";
let typed = "";

let correctChars = 0;
let mistakes = 0;
let totalKeys = 0;

let isPlaying = false;
let activePhysicalCodes = new Set();

// 配列をランダムに並び替える
function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// 物理キーのコードから文字を取得
function codeToLetter(code) {
  return code.startsWith("Key")
    ? code.slice(3).toLowerCase()
    : null;
}

// ランダムなキー配列を生成
function generateMapping() {
  const shuffled = shuffle(originalLetters);

  mapping = {};

  physicalLetters.forEach((code) => {
    const physical = codeToLetter(code);

    mapping[code] =
      shuffled[originalLetters.indexOf(physical)];
  });

  renderKeyboard();
}

// キーボードを画面に表示
// キーボードを画面に表示
function renderKeyboard() {
  const keyboard = $("keyboard");
  keyboard.innerHTML = "";

  keyRows.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "key-row";

    row.forEach((code) => {
      const key = document.createElement("div");
      key.className = "key";
      key.dataset.code = code;

      key.innerHTML = `
        <span class="physical">
          ${codeToLetter(code).toUpperCase()}
        </span>
        <span class="mapped">
          ${mapping[code].toUpperCase()}
        </span>
      `;

      if (activePhysicalCodes.has(code)) {
        key.classList.add("active");
      }

      rowEl.appendChild(key);
    });

    keyboard.appendChild(rowEl);
  });

  // スペースキーを追加
  const spaceRow = document.createElement("div");
  spaceRow.className = "key-row space-row";

  const spaceKey = document.createElement("div");
  spaceKey.className = "key space-key";
  spaceKey.dataset.code = "Space";

  spaceKey.innerHTML = `
    <span class="physical">SPACE</span>
  `;

  if (activePhysicalCodes.has("Space")) {
    spaceKey.classList.add("active");
  }

  spaceRow.appendChild(spaceKey);
  keyboard.appendChild(spaceRow);

  // 正解キーを光らせる
  updateHintKey();
}
// 次に入力する正解キーを光らせる
// 次に入力する正解キーを光らせる
function updateHintKey() {
  // すべてのキーのヒントをいったん消す
  document.querySelectorAll(".key").forEach((key) => {
    key.classList.remove("hint");
  });

  // 次に入力する文字
  const expected = currentRoman[typed.length];

  if (expected === undefined) return;

  // スペースの場合
  if (expected === " ") {
    const spaceKey = document.querySelector(
      '.key[data-code="Space"]'
    );

    if (spaceKey) {
      spaceKey.classList.add("hint");
    }

    return;
  }

  // アルファベットの場合
  const targetCode = Object.keys(mapping).find((code) => {
    return mapping[code].toLowerCase() === expected.toLowerCase();
  });

  if (!targetCode) return;

  const targetKey = document.querySelector(
    `.key[data-code="${targetCode}"]`
  );

  if (targetKey) {
    targetKey.classList.add("hint");
  }
}
// 次のお題を選択
function choosePrompt() {
  if (mode === "en") {
    currentPrompt =
      englishPrompts[
      Math.floor(Math.random() * englishPrompts.length)
      ];

    currentRoman = currentPrompt;

    $("prompt").textContent = currentPrompt;
    $("translation").classList.add("hidden");

  } else {
    const item =
      japanesePrompts[
      Math.floor(Math.random() * japanesePrompts.length)
      ];

    currentPrompt = item.text;
    currentRoman = item.roman;

    $("prompt").textContent = item.text;

    $("translation").textContent =
      `ローマ字：${item.roman.toUpperCase()}`;

    $("translation").classList.remove("hidden");
  }

  typed = "";
  updateTyped();
  // 次に入力する正解キーを光らせる
  updateHintKey();
}

// ゲーム開始
function startGame() {
  // 前回のタイマーを停止
  clearInterval(timerId);
  clearInterval(countdownId);

  mode = $("mode-select").value;
  duration = Number($("time-select").value);

  timeLeft = duration;

  correctChars = 0;
  mistakes = 0;
  totalKeys = 0;

  typed = "";
  isPlaying = false;

  activePhysicalCodes.clear();

  // キー配列とお題を準備
  generateMapping();
  choosePrompt();

  // ステータスを初期化
  $("score").textContent = "0";
  $("accuracy").textContent = "100%";
  $("time-left").textContent = timeLeft;
  $("progress").style.width = "0%";

  // 画面を切り替え
  $("start-screen").classList.add("hidden");
  $("result-screen").classList.add("hidden");
  $("game-screen").classList.remove("hidden");

  // カウントダウン表示
  const overlay = $("countdown-overlay");
  const number = $("countdown-number");
  const message = $("countdown-message");

  const sequence = ["3", "2", "1", "START!"];
  let count = 0;

  overlay.classList.remove("hidden");

  function showCount() {
    if (count >= sequence.length) {
      clearInterval(countdownId);
      countdownId = null;

      overlay.classList.add("hidden");

      // ここからゲーム開始
      isPlaying = true;

      // 制限時間の計測開始
      timerId = setInterval(() => {
        timeLeft--;

        $("time-left").textContent = timeLeft;

        if (timeLeft <= 0) {
          finishGame();
        }
      }, 1000);

      return;
    }

    number.textContent = sequence[count];
    message.textContent =
      count === 3 ? "LET'S PLAY!" : "ゲーム開始まで...";

    // アニメーションを再実行
    number.classList.remove("go");
    void number.offsetWidth;

    if (count === 3) {
      number.classList.add("go");
    }

    count++;
  }

  // 最初の表示
  showCount();

  // 0.8秒ごとにカウントダウン
  countdownId = setInterval(showCount, 800);
}


// 入力内容を画面に反映
function updateTyped() {
  $("typed").textContent =
    typed ? typed.toUpperCase() : "入力待ち…";

  const progress = currentRoman
    ? Math.min(
      typed.length / currentRoman.length * 100,
      100
    )
    : 0;

  $("progress").style.width = `${progress}%`;
}

// スコアと正確率を更新
function updateStats() {
  const accuracy = totalKeys
    ? Math.round(correctChars / totalKeys * 100)
    : 100;

  const score = correctChars * 10;

  $("score").textContent = score.toLocaleString();
  $("accuracy").textContent = `${accuracy}%`;
}

// 入力結果の演出
function showFeedback(element, className) {
  if (!element) return;

  element.classList.remove("correct", "incorrect");

  // アニメーションを再実行する
  void element.offsetWidth;

  element.classList.add(className);

  setTimeout(() => {
    element.classList.remove(className);
  }, 250);
}

// 文字入力を処理
function handleMappedCharacter(character, keyEl = null) {
  if (!isPlaying) return;

  totalKeys++;

  const expected = currentRoman[typed.length];

  if (character === expected) {
    // 正解
    typed += character;
    correctChars++;

    // キーを緑色に光らせる
    showFeedback(keyEl, "correct");

    // 入力欄も緑色に光らせる
    showFeedback($("typed"), "correct");

    updateTyped();

    // お題をクリアした場合
    if (typed === currentRoman) {

      // 新しいキー配列を生成
      //generateMapping();

      // 次のお題へ進む
      choosePrompt();

    } else {
      // 次の正解キーへヒントを移動
      updateHintKey();
    }

  } else {
    // 不正解
    mistakes++;

    // キーを赤色に光らせる
    showFeedback(keyEl, "incorrect");

    // 入力欄を赤く点滅させる
    showFeedback($("typed"), "incorrect");
  }

  updateStats();
}


// Backspace処理
function handleBackspace() {
  if (!typed.length) return;

  typed = typed.slice(0, -1);

  // 戻した文字のスコアも取り消す
  correctChars = Math.max(0, correctChars - 1);

  updateTyped();
  updateStats();
  updateHintKey();
}

// ゲーム終了
function finishGame() {
  if (!isPlaying) return;

  isPlaying = false;

  clearInterval(timerId);

  activePhysicalCodes.clear();

  const accuracy = totalKeys
    ? Math.round(correctChars / totalKeys * 100)
    : 100;

  $("final-score").textContent =
    (correctChars * 10).toLocaleString();

  $("final-correct").textContent = correctChars;
  $("final-mistakes").textContent = mistakes;
  $("final-accuracy").textContent = `${accuracy}%`;

  $("game-screen").classList.add("hidden");
  $("result-screen").classList.remove("hidden");
}

// キーボード入力
document.addEventListener("keydown", (event) => {
  if (!isPlaying) return;

  // 長押しによる連続入力を防止
  if (event.repeat) return;

  if (event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }

  // Backspace
  if (event.code === "Backspace") {
    event.preventDefault();
    handleBackspace();
    return;
  }

  // Space
  if (event.code === "Space") {
    event.preventDefault();

    activePhysicalCodes.add("Space");

    const keyEl = document.querySelector(
      '.key[data-code="Space"]'
    );

    if (keyEl) {
      keyEl.classList.add("active");
    }

    handleMappedCharacter(" ", keyEl);
    return;
  }

  // ランダム配列に対応するキー

  // ランダム配列に対応するキー
  const mapped = mapping[event.code];

  if (mapped) {
    event.preventDefault();

    activePhysicalCodes.add(event.code);

    const keyEl = document.querySelector(
      `.key[data-code="${event.code}"]`
    );

    if (keyEl) {
      keyEl.classList.add("active");
    }

    // 押したキーの情報も渡す
    handleMappedCharacter(mapped, keyEl);
  }

});

// キーを離したとき
document.addEventListener("keyup", (event) => {
  if (!activePhysicalCodes.has(event.code)) return;

  activePhysicalCodes.delete(event.code);

  const keyEl = document.querySelector(
    `.key[data-code="${event.code}"]`
  );

  if (keyEl) {
    keyEl.classList.remove("active");
  }
});

// スタートボタン
$("start-button").addEventListener("click", startGame);

// リトライボタン
$("retry-button").addEventListener("click", startGame);

// タイトルに戻る

$("home-button").addEventListener("click", () => {
  clearInterval(timerId);
  clearInterval(countdownId);

  timerId = null;
  countdownId = null;

  isPlaying = false;
  activePhysicalCodes.clear();

  $("countdown-overlay").classList.add("hidden");
  $("result-screen").classList.add("hidden");
  $("game-screen").classList.add("hidden");
  $("start-screen").classList.remove("hidden");
});


// 手動で配列を再生成
$("reshuffle-button").addEventListener("click", () => {
  if (!isPlaying) return;

  // 入力途中の文字をスコアから取り消す
  correctChars = Math.max(
    0,
    correctChars - typed.length
  );

  typed = "";

  generateMapping();

  updateTyped();
  updateStats();
});
