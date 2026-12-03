import { DEFAULT_TUG_QUESTIONS } from '../data.js';
import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml, launchConfetti, loadStorage, playCorrect, playFanfare, playWrong, showToast } from '../utils.js';

/**
 * Dual classroom arcade page (/zombie-defense):
 * Tab 1: Chặn Zombie Kiến Thức (defend gate by answering questions before zombies arrive)
 * Tab 2: Đoàn Tàu Tri Thức (connect knowledge train wagons in order)
 */
export function renderZombieDefensePage(container, navigate) {
  let mode = 'zombie'; // zombie | train
  let qIdx = 0;
  let score = 0;
  let gateHp = 3;
  let zombieDist = 85; // 85 -> 0 hits gate
  let timerId = null;
  let locked = false;

  // Knowledge Train sequence puzzle
  const trainOrderTarget = [
    { id: 1, prompt: 'Khởi động (5p)', match: 'Gây hứng thú & kết nối kiến thức cũ' },
    { id: 2, prompt: 'Hình thành kiến thức', match: 'Khám phá khái niệm mới' },
    { id: 3, prompt: 'Luyện tập', match: 'Thực hành củng cố kỹ năng' },
    { id: 4, prompt: 'Vận dụng', match: 'Áp dụng giải quyết tình huống thực tế' }
  ];
  let shuffledTrain = [...trainOrderTarget].sort(() => Math.random() - 0.5);
  let selectedTrain = [];

  container.innerHTML = `<div id="zd-stage"></div><div class="container" id="zd-lb-mount"></div>`;
  const stage = container.querySelector('#zd-stage');
  const cleanupLb = mountLeaderboardPanel(container.querySelector('#zd-lb-mount'), 'zombie-defense');

  function stopLoop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startZombieWalk() {
    stopLoop();
    timerId = setInterval(() => {
      if (mode !== 'zombie' || gateHp <= 0 || qIdx >= DEFAULT_TUG_QUESTIONS.length) {
        stopLoop();
        return;
      }
      zombieDist -= 2.2;
      const zEl = container.querySelector('#zombie-sprite');
      if (zEl) zEl.style.left = `${Math.max(8, zombieDist)}%`;
      if (zombieDist <= 10) {
        gateHp--;
        zombieDist = 85;
        playWrong();
        showToast('🧟 Zombie đã chạm cổng thành! (-1 giáp)', 'warning');
        render();
      }
    }, 350);
  }

  function render() {
    const q = DEFAULT_TUG_QUESTIONS[qIdx % DEFAULT_TUG_QUESTIONS.length];
    const zombieFinished = gateHp <= 0 || qIdx >= DEFAULT_TUG_QUESTIONS.length;

    stage.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">${mode === 'zombie' ? '🧟' : '🚂'}</div>
            <div>
              <h1>Chặn Zombie &amp; Đoàn Tàu Tri Thức</h1>
              <p>Phòng thủ cổng thành bằng tri thức hoặc ghép nối các toa tàu theo đúng trình tự</p>
            </div>
          </div>
          <button class="btn btn-glass" id="zd-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container" style="max-width:860px;">
        <div class="filter-bar">
          <div class="filter-tabs">
            <button class="filter-tab ${mode === 'zombie' ? 'active' : ''}" id="tab-zombie">🧟 Chặn Zombie</button>
            <button class="filter-tab ${mode === 'train' ? 'active' : ''}" id="tab-train">🚂 Đoàn Tàu Tri Thức</button>
          </div>
          <span class="badge badge-live">Điểm: ${score}</span>
        </div>

        ${
          mode === 'zombie'
            ? `
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <strong>Giáp cổng thành: ${'🛡️'.repeat(Math.max(0, gateHp)) || '💥 Vỡ cổng'}</strong>
              <span class="badge badge-pro">Đợt ${Math.min(qIdx + 1, DEFAULT_TUG_QUESTIONS.length)}/${DEFAULT_TUG_QUESTIONS.length}</span>
            </div>

            <div style="position:relative;height:125px;border-radius:16px;background:linear-gradient(180deg,#1e1b4b,#312e81 68%,#14532d 68%,#166534);overflow:hidden;margin-bottom:18px;border:2px solid #4338ca;">
              <div style="position:absolute;left:14px;bottom:14px;font-size:3rem;">🏰</div>
              <div id="zombie-sprite" style="position:absolute;left:${zombieDist}%;bottom:14px;font-size:2.9rem;transition:left 0.3s linear;">🧟</div>
            </div>

            ${
              zombieFinished
                ? `
                  <div style="text-align:center;padding:24px;">
                    <div style="font-size:3rem;">${gateHp > 0 ? '🏆🛡️' : '💥🧟'}</div>
                    <h2>${gateHp > 0 ? 'Bảo vệ thành công lớp học!' : 'Cổng thành đã thất thủ!'}</h2>
                    <button class="btn btn-primary btn-lg" id="zd-restart">🔄 Chơi lại</button>
                  </div>
                `
                : `
                  <h3 style="margin:0 0 14px;">${escapeHtml(q.q)}</h3>
                  <div class="tug-options" id="zd-opts">
                    ${q.options
                      .map((o, i) => `<button class="quiz-opt" data-i="${i}"><strong>${String.fromCharCode(65 + i)}.</strong> ${escapeHtml(o)}</button>`)
                      .join('')}
                  </div>
                `
            }
          </div>
        `
            : `
          <div class="panel">
            <h3 style="margin-top:0;">🚂 Chọn các toa tàu theo đúng thứ tự tiến trình 1 tiết học</h3>
            <div style="display:flex;flex-wrap:wrap;gap:10px;padding:16px;border-radius:14px;background:#e0f2fe;min-height:76px;align-items:center;margin-bottom:18px;">
              <span style="font-size:2rem;">🚂</span>
              ${
                selectedTrain.length
                  ? selectedTrain
                      .map(
                        (w, i) => `
                      <span style="background:#fff;border:2px solid var(--color-primary);border-radius:12px;padding:8px 12px;font-weight:700;font-size:0.88rem;">
                        Toa ${i + 1}: ${escapeHtml(w.prompt)}
                      </span>
                    `
                      )
                      .join('<span>🔗</span>')
                  : '<span style="color:#0369a1;font-weight:600;">Nhấn vào các toa bên dưới để nối vào đầu tàu...</span>'
              }
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:16px;">
              ${shuffledTrain
                .map((w) => {
                  const used = selectedTrain.some((s) => s.id === w.id);
                  return `
                  <button class="quiz-opt train-pick" data-id="${w.id}" ${used ? 'disabled style="opacity:0.45;"' : ''}>
                    <strong>🚃 ${escapeHtml(w.prompt)}</strong>
                    <div style="font-size:0.82rem;color:var(--color-text-secondary);margin-top:4px;">${escapeHtml(w.match)}</div>
                  </button>
                `;
                })
                .join('')}
            </div>

            <div style="display:flex;gap:10px;">
              <button class="btn btn-primary" id="train-check">🚀 Khởi hành kiểm tra</button>
              <button class="btn btn-outline" id="train-reset">🔄 Xếp lại</button>
            </div>
          </div>
        `
        }
      </div>
    `;

    container.querySelector('#zd-back').addEventListener('click', () => {
      stopLoop();
      navigate('/');
    });

    container.querySelector('#tab-zombie').addEventListener('click', () => {
      mode = 'zombie';
      render();
      startZombieWalk();
    });

    container.querySelector('#tab-train').addEventListener('click', () => {
      stopLoop();
      mode = 'train';
      render();
    });

    container.querySelector('#zd-restart')?.addEventListener('click', () => {
      qIdx = 0;
      score = 0;
      gateHp = 3;
      zombieDist = 85;
      locked = false;
      render();
      startZombieWalk();
    });

    container.querySelectorAll('#zd-opts .quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const chosen = Number(btn.dataset.i);
        if (chosen === q.answer) {
          btn.classList.add('correct');
          score += 25;
          zombieDist = Math.min(88, zombieDist + 22);
          playCorrect();
          const player = loadStorage('cgh_player_zombie-defense', 'Học sinh 1');
          addLeaderboardScore('zombie-defense', player, 25);
          showToast(`💥 Đẩy lùi Zombie! +25đ cho ${player}`, 'success');
        } else {
          btn.classList.add('wrong');
          zombieDist -= 18;
          playWrong();
          showToast('Chưa đúng, Zombie tiến lại gần hơn!', 'warning');
        }
        setTimeout(() => {
          locked = false;
          qIdx++;
          if (qIdx >= DEFAULT_TUG_QUESTIONS.length && gateHp > 0) {
            stopLoop();
            playFanfare();
            launchConfetti();
          }
          render();
        }, 700);
      });
    });

    container.querySelectorAll('.train-pick').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const item = shuffledTrain.find((w) => w.id === id);
        if (item) selectedTrain.push(item);
        render();
      });
    });

    container.querySelector('#train-reset')?.addEventListener('click', () => {
      selectedTrain = [];
      shuffledTrain = [...trainOrderTarget].sort(() => Math.random() - 0.5);
      render();
    });

    container.querySelector('#train-check')?.addEventListener('click', () => {
      if (selectedTrain.length < trainOrderTarget.length) {
        showToast('Hãy nối đủ 4 toa tàu trước khi khởi hành!', 'warning');
        return;
      }
      const ok = selectedTrain.every((w, i) => w.id === i + 1);
      if (ok) {
        score += 50;
        playFanfare();
        launchConfetti();
        const player = loadStorage('cgh_player_zombie-defense', 'Học sinh 1');
        addLeaderboardScore('zombie-defense', player, 50);
        showToast(`🚂 Chính xác! Đoàn tàu khởi hành (+50đ cho ${player})!`, 'success');
      } else {
        playWrong();
        showToast('Thứ tự các toa chưa đúng: Khởi động → Hình thành → Luyện tập → Vận dụng.', 'warning');
      }
    });
  }

  render();
  startZombieWalk();
  return () => {
    stopLoop();
    cleanupLb();
  };
}
