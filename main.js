import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  const flashcards = [];
  let nextId = 1;
  let mode = 'normal'; // 'normal' or 'study'
  let currentCardIndex = 0;
  let showBack = false;

  function render() {
    if (mode === 'normal') {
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
      const card = flashcards[currentCardIndex];
      const displayText = showBack ? card.back : card.front;
      const faceLabel = showBack ? '裏面' : '表面';
      app.innerHTML = `
        <div class="container">
          <h1>学習モード</h1>
          <div class="study-area">
            <div class="front">${faceLabel}: ${escapeHtml(displayText)}</div>
            <div class="study-buttons">
              <button class="show-back-btn">${showBack ? '表面を表示' : '裏面を表示'}</button>
              <button class="speak-btn">読み上げ</button>
              <button id="exit-btn">学習を終了</button>
            </div>
          </div>
        </div>
      `;

      document.querySelector('.show-back-btn').addEventListener('click', () => {
        showBack = !showBack;
        render();
      });

      document.querySelector('.speak-btn').addEventListener('click', () => {
        const text = showBack ? card.back : card.front;
        const utterance = new SpeechSynthesisUtterance(text);
        speechSynthesis.cancel();
        speechSynthesis.speak(utterance);
      });

      document.getElementById('exit-btn').addEventListener('click', () => {
        mode = 'normal';
        render();
      });
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  render();
});
