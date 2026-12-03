import { DEFAULT_FLASHCARD_DECKS } from '../data.js';
import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml, loadStorage, playCorrect, saveStorage, showToast } from '../utils.js';

/**
 * 3D Flashcard study & classroom review tool (/flashcard).
 */
export function renderFlashcardPage(container, navigate) {
  let decks = loadStorage('cgh_flashcards', DEFAULT_FLASHCARD_DECKS);
  let deckIdx = 0;
  let cardIdx = 0;
  let flipped = false;
  let mastered = new Set();

  container.innerHTML = `<div id="fc-stage"></div><div class="container" id="fc-lb-mount"></div>`;
  const stage = container.querySelector('#fc-stage');
  const cleanupLb = mountLeaderboardPanel(container.querySelector('#fc-lb-mount'), 'flashcard');

  function render() {
    const deck = decks[deckIdx];
    const card = deck.cards[cardIdx] || { front: 'Trống', back: 'Thêm thẻ mới' };

    stage.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🃏</div>
            <div>
              <h1>Thẻ Lật (Flashcard 3D)</h1>
              <p>Ôn tập từ vựng, công thức và khái niệm trực quan ngay trên lớp</p>
            </div>
          </div>
          <button class="btn btn-glass" id="fc-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container two-col">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <strong>${escapeHtml(deck.title)}</strong>
            <span class="badge badge-live">Thẻ ${cardIdx + 1} / ${deck.cards.length} • Đã thuộc ${mastered.size}</span>
          </div>

          <div class="flashcard-scene">
            <div class="flashcard-card ${flipped ? 'flipped' : ''}" id="fc-card">
              <div class="flashcard-face flashcard-front">
                <div style="font-size:0.8rem;color:var(--color-primary);font-weight:700;margin-bottom:10px;">MẶT TRƯỚC (Nhấn để lật)</div>
                <div style="font-size:1.65rem;font-weight:800;">${escapeHtml(card.front)}</div>
              </div>
              <div class="flashcard-face flashcard-back">
                <div style="font-size:0.8rem;opacity:0.85;font-weight:700;margin-bottom:10px;">ĐÁP ÁN / GIẢI NGHĨA</div>
                <div style="font-size:1.55rem;font-weight:800;">${escapeHtml(card.back)}</div>
              </div>
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <button class="btn btn-outline" id="fc-prev">← Thẻ trước</button>
            <button class="btn btn-primary" id="fc-flip">🔄 Lật thẻ</button>
            <button class="btn btn-success" id="fc-master">✅ Đã thuộc</button>
            <button class="btn btn-outline" id="fc-next">Thẻ sau →</button>
          </div>
        </div>

        <div class="panel">
          <h3 style="margin-top:0;">📚 Bộ thẻ</h3>
          <div style="display:grid;gap:8px;margin-bottom:18px;">
            ${decks
              .map(
                (d, i) => `
                <button class="btn ${i === deckIdx ? 'btn-primary' : 'btn-outline'} fc-deck-btn" data-i="${i}" style="justify-content:flex-start;">
                  🃏 ${escapeHtml(d.title)} (${d.cards.length})
                </button>
              `
              )
              .join('')}
          </div>

          <h4>➕ Thêm thẻ mới vào bộ hiện tại</h4>
          <form id="fc-add-form">
            <div class="form-group">
              <label>Mặt trước</label>
              <input class="form-control" id="fc-new-front" required placeholder="VD: Photosynthesis">
            </div>
            <div class="form-group">
              <label>Mặt sau</label>
              <input class="form-control" id="fc-new-back" required placeholder="VD: Quá trình quang hợp">
            </div>
            <button type="submit" class="btn btn-accent" style="width:100%;">➕ Thêm thẻ</button>
          </form>
        </div>
      </div>
    `;

    container.querySelector('#fc-back').addEventListener('click', () => navigate('/'));
    container.querySelector('#fc-card').addEventListener('click', () => {
      flipped = !flipped;
      container.querySelector('#fc-card').classList.toggle('flipped', flipped);
    });
    container.querySelector('#fc-flip').addEventListener('click', () => {
      flipped = !flipped;
      container.querySelector('#fc-card').classList.toggle('flipped', flipped);
    });
    container.querySelector('#fc-prev').addEventListener('click', () => {
      cardIdx = (cardIdx - 1 + deck.cards.length) % deck.cards.length;
      flipped = false;
      render();
    });
    container.querySelector('#fc-next').addEventListener('click', () => {
      cardIdx = (cardIdx + 1) % deck.cards.length;
      flipped = false;
      render();
    });
    container.querySelector('#fc-master').addEventListener('click', () => {
      mastered.add(`${deckIdx}-${cardIdx}`);
      playCorrect();
      const player = loadStorage('cgh_player_flashcard', 'Học sinh 1');
      addLeaderboardScore('flashcard', player, 10);
      showToast(`Đã thuộc thẻ! +10đ cho ${player}`, 'success');
      cardIdx = (cardIdx + 1) % deck.cards.length;
      flipped = false;
      render();
    });
    container.querySelectorAll('.fc-deck-btn').forEach((b) => {
      b.addEventListener('click', () => {
        deckIdx = Number(b.dataset.i);
        cardIdx = 0;
        flipped = false;
        render();
      });
    });
    container.querySelector('#fc-add-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const front = container.querySelector('#fc-new-front').value.trim();
      const back = container.querySelector('#fc-new-back').value.trim();
      decks[deckIdx].cards.push({ front, back });
      saveStorage('cgh_flashcards', decks);
      cardIdx = decks[deckIdx].cards.length - 1;
      flipped = false;
      showToast('Đã thêm thẻ mới!', 'success');
      render();
    });
  }

  render();
  return cleanupLb;
}
