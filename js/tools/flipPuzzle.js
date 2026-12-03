import { DEFAULT_PUZZLE_SETS } from '../data.js';
import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml, launchConfetti, loadStorage, openModal, playCorrect, playFanfare, playWrong, showToast } from '../utils.js';

/**
 * Flip Puzzle secret keyword classroom game (/flip-puzzle-game).
 */
export function renderFlipPuzzlePage(container, navigate) {
  let setIdx = 0;
  let openedTiles = new Set();
  let secretRevealed = false;

  container.innerHTML = `<div id="fp-stage"></div><div class="container" id="fp-lb-mount"></div>`;
  const stage = container.querySelector('#fp-stage');
  const cleanupLb = mountLeaderboardPanel(container.querySelector('#fp-lb-mount'), 'flip-puzzle');

  function render() {
    const puzzle = DEFAULT_PUZZLE_SETS[setIdx];
    const allOpened = openedTiles.size === puzzle.questions.length;

    stage.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🧩</div>
            <div>
              <h1>Trò Chơi Lật Mảnh Ghép</h1>
              <p>Trả lời đúng từng mảnh ghép để lật mở bức tranh &amp; đoán từ khóa bí mật</p>
            </div>
          </div>
          <button class="btn btn-glass" id="fp-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container two-col">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
            <div>
              <strong>Chủ đề:</strong> ${escapeHtml(puzzle.title)}
              <div style="font-size:0.84rem;color:var(--color-text-muted);">Gợi ý: ${escapeHtml(puzzle.hint)}</div>
            </div>
            <button class="btn btn-outline btn-sm" id="fp-reset">🔄 Đặt lại mảnh ghép</button>
          </div>

          <div class="puzzle-board">
            <div class="puzzle-secret-bg" style="background:${puzzle.themeBg};">
              <div style="font-size:4.2rem;margin-bottom:8px;">${puzzle.icon}</div>
              <div style="font-size:1.45rem;font-weight:800;letter-spacing:1px;">${escapeHtml(puzzle.keyword)}</div>
              <div style="font-size:0.9rem;opacity:0.9;margin-top:4px;">${escapeHtml(puzzle.title)}</div>
            </div>
            <div class="puzzle-tiles">
              ${puzzle.questions
                .map(
                  (_, i) => `
                  <button class="puzzle-tile ${openedTiles.has(i) || secretRevealed ? 'opened' : ''}" data-tile="${i}">
                    <span>${i + 1}</span>
                    <span style="font-size:0.75rem;font-weight:500;">Mảnh ${i + 1}</span>
                  </button>
                `
                )
                .join('')}
            </div>
          </div>

          <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <input class="form-control" id="secret-guess-input" placeholder="Nhập từ khóa bí mật để giải đáp..." style="max-width:300px;">
            <button class="btn btn-success" id="guess-secret-btn">🔓 Đoán từ khóa</button>
            <button class="btn btn-outline" id="reveal-all-btn">👁️ Mở tất cả</button>
          </div>
          ${allOpened || secretRevealed ? `<div style="text-align:center;margin-top:12px;font-weight:700;color:var(--color-success-dark);">🎉 Từ khóa bí mật đã được mở: ${escapeHtml(puzzle.keyword)}</div>` : ''}
        </div>

        <div class="panel">
          <h3 style="margin-top:0;">🗂️ Chọn bộ mảnh ghép</h3>
          <div style="display:grid;gap:10px;margin-bottom:16px;">
            ${DEFAULT_PUZZLE_SETS.map(
              (s, i) => `
              <button class="btn ${i === setIdx ? 'btn-primary' : 'btn-outline'} choose-set-btn" data-set="${i}" style="justify-content:flex-start;">
                ${s.icon} ${escapeHtml(s.title)}
              </button>
            `
            ).join('')}
          </div>
          <div style="background:#f8fafc;border-radius:12px;padding:14px;font-size:0.88rem;color:var(--color-text-secondary);">
            <strong>Cách tổ chức trên lớp:</strong>
            <ul style="margin:6px 0 0;padding-left:18px;">
              <li>Chia lớp thành 2-4 đội, lần lượt chọn mảnh ghép 1–6.</li>
              <li>Trả lời đúng sẽ mở mảnh ghép tương ứng để nhìn thấy ảnh/từ khóa bên dưới.</li>
              <li>Đội nào đoán đúng từ khóa sớm nhất nhận điểm thưởng lớn!</li>
            </ul>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#fp-back').addEventListener('click', () => navigate('/'));
    container.querySelector('#fp-reset').addEventListener('click', () => {
      openedTiles = new Set();
      secretRevealed = false;
      render();
    });

    container.querySelectorAll('.choose-set-btn').forEach((b) => {
      b.addEventListener('click', () => {
        setIdx = Number(b.dataset.set);
        openedTiles = new Set();
        secretRevealed = false;
        render();
      });
    });

    container.querySelectorAll('.puzzle-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const idx = Number(tile.dataset.tile);
        const q = puzzle.questions[idx];
        openModal(
          `🧩 Mảnh ghép số ${idx + 1}`,
          `
            <p style="font-size:1.1rem;font-weight:700;margin-top:0;">${escapeHtml(q.q)}</p>
            <div id="fp-ans-box" style="display:none;background:var(--color-success-light);color:var(--color-success-dark);padding:12px;border-radius:10px;font-weight:700;margin-bottom:14px;">
              Đáp án: ${escapeHtml(q.a)}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;">
              <button class="btn btn-outline" id="fp-show-ans">👁️ Hiện đáp án</button>
              <button class="btn btn-success" id="fp-open-tile">✅ Trả lời đúng — Mở mảnh ${idx + 1}</button>
            </div>
          `,
          (root) => {
            root.querySelector('#fp-show-ans').addEventListener('click', () => {
              root.querySelector('#fp-ans-box').style.display = 'block';
            });
            root.querySelector('#fp-open-tile').addEventListener('click', () => {
              openedTiles.add(idx);
              playCorrect();
              const player = loadStorage('cgh_player_flip-puzzle', 'Học sinh 1');
              addLeaderboardScore('flip-puzzle', player, 10);
              showToast(`Mở mảnh ${idx + 1}! +10đ cho ${player}`, 'success');
              document.getElementById('modal-close-btn')?.click();
              render();
            });
          }
        );
      });
    });

    container.querySelector('#guess-secret-btn').addEventListener('click', () => {
      const guess = container.querySelector('#secret-guess-input').value.trim().toLowerCase();
      if (!guess) return;
      if (puzzle.keyword.toLowerCase().includes(guess) && guess.length >= 4) {
        secretRevealed = true;
        playFanfare();
        launchConfetti();
        const player = loadStorage('cgh_player_flip-puzzle', 'Học sinh 1');
        addLeaderboardScore('flip-puzzle', player, 30);
        showToast(`Chúc mừng ${player}! Giải đúng từ khóa bí mật (+30đ)!`, 'success');
        render();
      } else {
        playWrong();
        showToast('Từ khóa chưa chính xác, hãy mở thêm mảnh ghép nhé!', 'warning');
      }
    });

    container.querySelector('#reveal-all-btn').addEventListener('click', () => {
      secretRevealed = true;
      playFanfare();
      render();
    });
  }

  render();
  return cleanupLb;
}
