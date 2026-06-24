import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  const flashcards = [];
  let nextId = 1;

  function render() {
    app.innerHTML = `
      <div class="container">
        <h1>フラッシュカード</h1>
        <div class="form">
          <input type="text" id="front-input" placeholder="表面" />
          <input type="text" id="back-input" placeholder="裏面" />
          <button id="add-btn">追加</button>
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
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  render();
});
