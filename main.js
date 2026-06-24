import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  const flashcards = [];
  let nextId = 1;
  let mode = 'normal'; // 'normal' or 'study'
  let currentCardIndex = 0;
  let showBack = false;
  let studyCompleted = false;
  let speechRate = 1.0; // 読み上げ速度（0.5〜2.0）

  function render() {
    if (mode === 'normal') {
      studyCompleted = false; // 学習モードから戻ったのでリセット
      app.innerHTML = `
        <div class="container">
          <h1>フラッシュカード</h1>
          <div class="form">
            <input type="text" id="front-input" placeholder="表面" />
            <input type="text" id="back-input" placeholder="裏面" />
            <button id="add-btn">追加</button>
          </div>
          <div class="study-start">
            <button id="start-study-btn" ${flashcards.length === 0 ? 'disabled' : ''}>学習開始</button>
          </div>
          <ul id="card-list">
            ${flashcards.length === 0
              ? '<li class="empty">カードがありません</li>'
              : flashcards.map(card => `
                  <li data-id="${card.id}">
                    <div class="card-content">
                      <span class="front">${escapeHtml(card.front)}</span>
                      <span class="divider">｜</span>
                      <span class="back">${escapeHtml(card.back)}</span>
                    </div>
                    <button class="delete-btn" data-id="${card.id}">削除</button>
                  </li>
                `).join('')
            }
          </ul>
        </div>
      `;

      // 追加ボタンイベント
      const addBtn = document.getElementById('add-btn');
      addBtn.addEventListener('click', () => {
        const frontInput = document.getElementById('front-input');
        const backInput = document.getElementById('back-input');
        const front = frontInput.value.trim();
        const back = backInput.value.trim();
        if (front && back) {
          flashcards.push({ id: nextId++, front, back });
          render();
        }
      });

      // 削除ボタンイベント（イベント委譲）
      const cardList = document.getElementById('card-list');
      cardList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
          const id = parseInt(e.target.dataset.id);
          const index = flashcards.findIndex(card => card.id === id);
          if (index > -1) {
            flashcards.splice(index, 1);
            render();
          }
        }
      });

      // 学習開始ボタンイベント
      const startBtn = document.getElementById('start-study-btn');
      if (startBtn) {
        startBtn.addEventListener('click', () => {
          if (flashcards.length > 0) {
            mode = 'study';
            currentCardIndex = 0;
            showBack = false;
            studyCompleted = false;
            render();
          }
        });
      }

    } else if (mode === 'study') {
      if (flashcards.length === 0) {
        mode = 'normal';
        render();
        return;
      }

      if (studyCompleted) {
        // 完了表示
        app.innerHTML = `
          <div class="container">
            <h1>学習モード</h1>
            <div class="study-area" style="display: none;"></div>
            <div id="completion-message" style="display: block;">
              <p>お疲れ様でした</p>
              <button id="finish-exit-btn">終了する</button>
            </div>
          </div>
        `;
        document.getElementById('finish-exit-btn').addEventListener('click', () => {
          mode = 'normal';
          render();
        });
      } else {
        // 学習中表示
        const card = flashcards[currentCardIndex];
        const displayText = showBack ? card.back : card.front;
        const faceLabel = showBack ? '裏面' : '表面';
        app.innerHTML = `
          <div class="container">
            <h1>学習モード</h1>
            <div class="study-area" style="display: block;">
              <div class="front">${faceLabel}: ${escapeHtml(displayText)}</div>
              <div class="study-buttons">
                <button class="show-back-btn">${showBack ? '表面を表示' : '裏面を表示'}</button>
                <button class="speak-btn">読み上げ</button>
                <button id="next-btn">次のカード</button>
                <button id="exit-btn">学習を終了</button>
              </div>
              <div style="margin: 10px 0;">
                <label>読み上げ速度: <span id="speed-value">${speechRate}</span></label>
                <input type="range" id="speed-slider" min="0.5" max="2.0" step="0.1" value="${speechRate}">
              </div>
            </div>
            <div id="completion-message" style="display: none;"></div>
          </div>
        `;

        document.querySelector('.show-back-btn').addEventListener('click', () => {
          showBack = !showBack;
          render();
        });

        document.querySelector('.speak-btn').addEventListener('click', () => {
          const text = showBack ? card.back : card.front;
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = speechRate;
          speechSynthesis.cancel();
          speechSynthesis.speak(utterance);
        });

        document.getElementById('exit-btn').addEventListener('click', () => {
          mode = 'normal';
          render();
        });

        document.getElementById('next-btn').addEventListener('click', () => {
          if (currentCardIndex < flashcards.length - 1) {
            currentCardIndex++;
            showBack = false;
            render();
          } else {
            studyCompleted = true;
            render();
          }
        });

        // 読み上げ速度スライダーのイベント
        const rateSlider = document.getElementById('speed-slider');
        const rateValueSpan = document.getElementById('speed-value');
        rateSlider.addEventListener('input', (e) => {
          speechRate = parseFloat(e.target.value);
          rateValueSpan.textContent = speechRate;
        });
      }
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  render();
});
