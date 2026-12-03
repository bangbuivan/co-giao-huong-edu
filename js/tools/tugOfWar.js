import { DEFAULT_TUG_QUESTIONS } from '../data.js';
import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import {
  escapeHtml,
  launchConfetti,
  loadStorage,
  playCorrect,
  playFanfare,
  playWrong,
  saveStorage,
  showToast
} from '../utils.js';

/**
 * Interactive 2-team Tug of War knowledge battle (/tug-of-war-game).
 */
export function renderTugOfWarPage(container, navigate) {
  let questions = loadStorage('cgh_tug_questions', [...DEFAULT_TUG_QUESTIONS]);
  let qIndex = 0;
  let blueScore = 0;
  let redScore = 0;
  let ropeOffset = 0; // -4..+4 (negative = Blue leads, positive = Red leads)
  let activeTeam = 'blue'; // alternating turn
  let locked = false;

  container.innerHTML = `<div id="tug-stage"></div><div class="container" id="tug-lb-mount"></div>`;
  const stage = container.querySelector('#tug-stage');
  const cleanupLb = mountLeaderboardPanel(container.querySelector('#tug-lb-mount'), 'tug-of-war');

  function render() {
    const q = questions[qIndex % questions.length];
    const gameOver = Math.abs(ropeOffset) >= 4 || qIndex >= questions.length;

    stage.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🪢</div>
            <div>
              <h1>Kéo Co Kiến Thức</h1>
              <p>Đội Xanh và Đội Đỏ thi đấu trả lời câu hỏi để kéo dây về phía đội mình</p>
            </div>
          </div>
          <div style="display:flex;gap:10px;">
            <button class="btn btn-glass" id="tug-reset">🔄 Chơi ván mới</button>
            <button class="btn btn-glass" id="tug-back">← Trang chủ</button>
          </div>
        </div>
      </div>

      <div class="container two-col">
        <div class="panel">
          <div class="tug-arena">
            <div class="tug-scoreboard">
              <div class="team-pill team-blue">🔵 Đội Xanh: ${blueScore}</div>
              <div style="font-weight:800;color:#334155;">
                ${gameOver ? '🏁 KẾT THÚC' : `Lượt: ${activeTeam === 'blue' ? '🔵 Đội Xanh' : '🔴 Đội Đỏ'}`}
              </div>
              <div class="team-pill team-red">🔴 Đội Đỏ: ${redScore}</div>
            </div>

            <div class="tug-track">
              <div class="tug-center-line"></div>
              <div class="tug-rope-group" style="transform:translateX(${ropeOffset * 32}px);">
                <span style="font-size:2rem;">🧑‍🎓💪</span>
                <div class="tug-rope"><span class="tug-flag">🚩</span></div>
                <span style="font-size:2rem;">💪👩‍🎓</span>
              </div>
            </div>
          </div>

          ${
            gameOver
              ? `
                <div style="text-align:center;padding:20px;">
                  <div style="font-size:3rem;">🏆</div>
                  <h2>${
                    ropeOffset < 0 || blueScore > redScore
                      ? '🔵 ĐỘI XANH CHIẾN THẮNG!'
                      : ropeOffset > 0 || redScore > blueScore
                        ? '🔴 ĐỘI ĐỎ CHIẾN THẮNG!'
                        : '🤝 HAI ĐỘI HÒA NHAU!'
                  }</h2>
                  <p style="color:var(--color-text-secondary);">Tỷ số chung cuộc: Đội Xanh ${blueScore} - ${redScore} Đội Đỏ</p>
                  <button class="btn btn-primary btn-lg" id="play-again-tug">Chơi lại ngay 🔄</button>
                </div>
              `
              : `
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <span class="badge badge-pro">Câu ${qIndex + 1} / ${questions.length}</span>
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-sm ${activeTeam === 'blue' ? 'btn-accent' : 'btn-outline'}" id="pick-blue">🔵 Lượt Xanh</button>
                      <button class="btn btn-sm ${activeTeam === 'red' ? 'btn-primary' : 'btn-outline'}" id="pick-red">🔴 Lượt Đỏ</button>
                    </div>
                  </div>
                  <h3 style="font-size:1.22rem;margin:10px 0 16px;">${escapeHtml(q.q)}</h3>
                  <div class="tug-options" id="tug-opts">
                    ${q.options
                      .map(
                        (opt, i) => `
                        <button class="quiz-opt" data-idx="${i}">
                          <strong>${String.fromCharCode(65 + i)}.</strong> ${escapeHtml(opt)}
                        </button>
                      `
                      )
                      .join('')}
                  </div>
                </div>
              `
          }
        </div>

        <div class="panel">
          <h3 style="margin-top:0;">➕ Thêm câu hỏi vào bộ đề (${questions.length})</h3>
          <form id="add-tug-q-form">
            <div class="form-group">
              <label>Nội dung câu hỏi</label>
              <input class="form-control" id="new-q-text" required placeholder="VD: 9 × 8 bằng bao nhiêu?">
            </div>
            <div class="form-group">
              <label>4 đáp án (cách nhau bằng dấu |)</label>
              <input class="form-control" id="new-q-opts" required placeholder="64 | 72 | 81 | 63">
            </div>
            <div class="form-group">
              <label>Đáp án đúng (1 đến 4)</label>
              <select class="form-control" id="new-q-ans">
                <option value="0">Đáp án A (thứ 1)</option>
                <option value="1">Đáp án B (thứ 2)</option>
                <option value="2">Đáp án C (thứ 3)</option>
                <option value="3">Đáp án D (thứ 4)</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">➕ Thêm câu hỏi</button>
          </form>
          <button class="btn btn-outline btn-sm" id="reset-tug-bank" style="margin-top:12px;width:100%;">↺ Khôi phục bộ câu hỏi mẫu</button>
        </div>
      </div>
    `;

    container.querySelector('#tug-back').addEventListener('click', () => navigate('/'));
    container.querySelector('#tug-reset').addEventListener('click', resetGame);
    container.querySelector('#play-again-tug')?.addEventListener('click', resetGame);
    container.querySelector('#pick-blue')?.addEventListener('click', () => {
      activeTeam = 'blue';
      render();
    });
    container.querySelector('#pick-red')?.addEventListener('click', () => {
      activeTeam = 'red';
      render();
    });

    container.querySelectorAll('#tug-opts .quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const chosen = Number(btn.dataset.idx);
        const isRight = chosen === q.answer;
        if (isRight) {
          btn.classList.add('correct');
          playCorrect();
          if (activeTeam === 'blue') {
            blueScore += 10;
            ropeOffset -= 1;
            addLeaderboardScore('tug-of-war', '🔵 Đội Xanh', 10);
            showToast('🔵 Đội Xanh kéo dây thành công! +10đ', 'success');
          } else {
            redScore += 10;
            ropeOffset += 1;
            addLeaderboardScore('tug-of-war', '🔴 Đội Đỏ', 10);
            showToast('🔴 Đội Đỏ kéo dây thành công! +10đ', 'success');
          }
        } else {
          btn.classList.add('wrong');
          container.querySelector(`#tug-opts .quiz-opt[data-idx="${q.answer}"]`)?.classList.add('correct');
          playWrong();
          showToast('Chưa đúng rồi! Dây đứng yên.', 'warning');
        }

        setTimeout(() => {
          locked = false;
          qIndex++;
          activeTeam = activeTeam === 'blue' ? 'red' : 'blue';
          if (Math.abs(ropeOffset) >= 4 || qIndex >= questions.length) {
            playFanfare();
            launchConfetti();
          }
          render();
        }, 1000);
      });
    });

    container.querySelector('#add-tug-q-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = container.querySelector('#new-q-text').value.trim();
      const opts = container
        .querySelector('#new-q-opts')
        .value.split('|')
        .map((s) => s.trim())
        .filter(Boolean);
      const ans = Number(container.querySelector('#new-q-ans').value);
      if (opts.length < 2) {
        showToast('Vui lòng nhập ít nhất 2 đáp án cách nhau bằng dấu |', 'warning');
        return;
      }
      while (opts.length < 4) opts.push('Đáp án khác');
      questions.push({ q: text, options: opts.slice(0, 4), answer: Math.min(ans, 3) });
      saveStorage('cgh_tug_questions', questions);
      showToast('Đã thêm câu hỏi mới!', 'success');
      render();
    });

    container.querySelector('#reset-tug-bank').addEventListener('click', () => {
      questions = [...DEFAULT_TUG_QUESTIONS];
      saveStorage('cgh_tug_questions', questions);
      resetGame();
      showToast('Đã khôi phục bộ câu hỏi mẫu');
    });
  }

  function resetGame() {
    qIndex = 0;
    blueScore = 0;
    redScore = 0;
    ropeOffset = 0;
    activeTeam = 'blue';
    locked = false;
    render();
  }

  render();
  return cleanupLb;
}
