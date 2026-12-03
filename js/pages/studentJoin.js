import { DEFAULT_TUG_QUESTIONS } from '../data.js';
import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml, launchConfetti, playCorrect, playFanfare, playWrong, showToast } from '../utils.js';

/**
 * Student classroom join & live quiz experience (/thamgia).
 */
export function renderStudentJoinPage(container, navigate) {
  let state = {
    step: 'join', // join | quiz | result
    pin: '682026',
    nickname: '',
    currentIdx: 0,
    score: 0,
    answers: []
  };

  function render() {
    if (state.step === 'join') {
      container.innerHTML = `
        <div class="workspace-header">
          <div class="container workspace-header-inner">
            <div class="workspace-title">
              <div style="font-size:2.1rem;">🎮</div>
              <div>
                <h1>Tham Gia Lớp Học Bằng Mã PIN</h1>
                <p>Học sinh không cần tạo tài khoản — chỉ cần nhập mã PIN và biệt danh</p>
              </div>
            </div>
            <button class="btn btn-glass" id="join-back-btn">← Trang chủ</button>
          </div>
        </div>

        <div class="container" style="max-width:520px;">
          <div class="panel" style="padding:30px;">
            <div style="text-align:center;margin-bottom:20px;">
              <div style="font-size:3rem;">🚀</div>
              <h2 style="margin:6px 0;">Vào phòng thi đấu</h2>
              <p style="color:var(--color-text-muted);margin:0;font-size:0.9rem;">Mã phòng mẫu đang mở: <strong>682026</strong></p>
            </div>
            <form id="student-join-form">
              <div class="form-group">
                <label>Mã PIN phòng học (6 chữ số)</label>
                <input class="form-control" id="join-pin" value="${escapeHtml(state.pin)}" maxlength="8" required style="text-align:center;font-size:1.3rem;font-weight:800;letter-spacing:4px;">
              </div>
              <div class="form-group">
                <label>Tên hoặc biệt danh của em</label>
                <input class="form-control" id="join-name" placeholder="VD: Minh An - Tổ 1" required>
              </div>
              <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">Tham gia ngay 🎮</button>
            </form>
          </div>
        </div>
      `;

      container.querySelector('#join-back-btn').addEventListener('click', () => navigate('/'));
      container.querySelector('#student-join-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const pin = container.querySelector('#join-pin').value.trim();
        const name = container.querySelector('#join-name').value.trim();
        if (!pin || !name) return;
        state.pin = pin;
        state.nickname = name;
        state.step = 'quiz';
        state.currentIdx = 0;
        state.score = 0;
        state.answers = [];
        showToast(`Chào mừng ${name} vào phòng ${pin}!`, 'success');
        render();
      });
      return;
    }

    if (state.step === 'quiz') {
      const q = DEFAULT_TUG_QUESTIONS[state.currentIdx];
      container.innerHTML = `
        <div class="workspace-header">
          <div class="container workspace-header-inner">
            <div class="workspace-title">
              <div style="font-size:1.9rem;">📝</div>
              <div>
                <h1>Phòng #${escapeHtml(state.pin)} — ${escapeHtml(state.nickname)}</h1>
                <p>Câu ${state.currentIdx + 1} / ${DEFAULT_TUG_QUESTIONS.length} • Điểm hiện tại: <strong>${state.score}</strong></p>
              </div>
            </div>
            <button class="btn btn-glass" id="exit-quiz-btn">Thoát phòng</button>
          </div>
        </div>

        <div class="container" style="max-width:740px;">
          <div class="panel">
            <div style="font-size:0.86rem;font-weight:700;color:var(--color-primary);margin-bottom:8px;">
              CÂU HỎI ${state.currentIdx + 1}
            </div>
            <h2 style="margin:0 0 20px;font-size:1.3rem;">${escapeHtml(q.q)}</h2>
            <div class="tug-options" id="student-opts">
              ${q.options
                .map(
                  (opt, idx) => `
                  <button class="quiz-opt" data-idx="${idx}">
                    <strong>${String.fromCharCode(65 + idx)}.</strong> ${escapeHtml(opt)}
                  </button>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      container.querySelector('#exit-quiz-btn').addEventListener('click', () => {
        state.step = 'join';
        render();
      });

      let locked = false;
      container.querySelectorAll('#student-opts .quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const chosen = Number(btn.dataset.idx);
          const isRight = chosen === q.answer;
          if (isRight) {
            btn.classList.add('correct');
            state.score += 100;
            playCorrect();
            showToast('Chính xác! +100 điểm 🎉', 'success');
          } else {
            btn.classList.add('wrong');
            const rightBtn = container.querySelector(`#student-opts .quiz-opt[data-idx="${q.answer}"]`);
            if (rightBtn) rightBtn.classList.add('correct');
            playWrong();
            showToast('Chưa đúng rồi, cố gắng câu sau nhé!', 'warning');
          }
          setTimeout(() => {
            if (state.currentIdx + 1 < DEFAULT_TUG_QUESTIONS.length) {
              state.currentIdx++;
              render();
            } else {
              state.step = 'result';
              addLeaderboardScore('student-join', state.nickname, state.score, 'best');
              playFanfare();
              launchConfetti();
              render();
            }
          }, 950);
        });
      });
      return;
    }

    const leaderboard = [
      { name: state.nickname, score: state.score, isMe: true },
      { name: 'Bảo Châu', score: 500 },
      { name: 'Gia Huy', score: 400 },
      { name: 'Ngọc Linh', score: 300 }
    ].sort((a, b) => b.score - a.score);

    container.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🏆</div>
            <div>
              <h1>Hoàn Thành Bài Thi!</h1>
              <p>Phòng #${escapeHtml(state.pin)} • Thí sinh: ${escapeHtml(state.nickname)}</p>
            </div>
          </div>
          <button class="btn btn-glass" id="res-home-btn">← Trang chủ</button>
        </div>
      </div>

      <div class="container" style="max-width:640px;">
        <div class="panel" style="text-align:center;">
          <div style="font-size:3rem;">🎉</div>
          <h2 style="margin:8px 0;">Tổng điểm của ${escapeHtml(state.nickname)}: <span style="color:var(--color-primary-dark);">${state.score}</span> / ${DEFAULT_TUG_QUESTIONS.length * 100}</h2>
          <div style="margin:20px 0;text-align:left;">
            <h4 style="margin:0 0 10px;">🏅 Bảng xếp hạng lớp học</h4>
            ${leaderboard
              .map(
                (row, i) => `
              <div style="display:flex;justify-content:space-between;padding:10px 14px;border-radius:10px;margin-bottom:8px;background:${row.isMe ? '#eef2ff' : '#f8fafc'};border:1px solid ${row.isMe ? 'var(--color-primary)' : 'var(--color-border)'};font-weight:${row.isMe ? '800' : '600'};">
                <span>#${i + 1} ${escapeHtml(row.name)} ${row.isMe ? '(Bạn)' : ''}</span>
                <span>${row.score} điểm</span>
              </div>
            `
              )
              .join('')}
          </div>
          <button class="btn btn-primary" id="replay-join-btn">🔄 Chơi lại</button>
        </div>
        <div id="sj-lb-mount"></div>
      </div>
    `;

    mountLeaderboardPanel(container.querySelector('#sj-lb-mount'), 'student-join', {
      title: '🏆 Bảng Xếp Hạng Phòng Thi Đấu (Lưu lâu dài)'
    });

    container.querySelector('#res-home-btn').addEventListener('click', () => navigate('/'));
    container.querySelector('#replay-join-btn').addEventListener('click', () => {
      state.step = 'join';
      render();
    });
  }

  render();
}
