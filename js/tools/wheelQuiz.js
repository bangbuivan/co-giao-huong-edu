import { DEFAULT_STUDENTS, DEFAULT_TUG_QUESTIONS } from '../data.js';
import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import {
  escapeHtml,
  launchConfetti,
  loadStorage,
  openModal,
  playCorrect,
  playFanfare,
  playTick,
  playWrong,
  saveStorage,
  showToast
} from '../utils.js';

const SLICE_COLORS = ['#667eea', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6', '#14b8a6', '#ef4444'];

/**
 * Spinning Wheel & Duck Race random student picker with optional quiz question.
 */
export function renderWheelQuizPage(container, navigate) {
  let students = loadStorage('cgh_students', [...DEFAULT_STUDENTS]);
  let mode = 'wheel'; // wheel | duck
  let removeAfterPick = false;
  let askQuizAfterPick = true;
  let spinning = false;
  let currentAngle = 0;

  container.innerHTML = `
    <div class="workspace-header">
      <div class="container workspace-header-inner">
        <div class="workspace-title">
          <div style="font-size:2.1rem;">🎡</div>
          <div>
            <h1>Vòng Quay May Mắn &amp; Đua Vịt</h1>
            <p>Gọi tên học sinh ngẫu nhiên kết hợp câu hỏi trắc nghiệm sôi động</p>
          </div>
        </div>
        <button class="btn btn-glass" id="wq-back">← Trang chủ</button>
      </div>
    </div>

    <div class="container two-col">
      <div class="panel">
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:18px;">
          <div style="display:flex;gap:8px;">
            <button class="filter-tab active" id="tab-wheel">🎡 Vòng quay</button>
            <button class="filter-tab" id="tab-duck">🦆 Đua vịt</button>
          </div>
          <div id="winner-banner" style="font-weight:800;color:var(--color-primary-dark);font-size:1rem;"></div>
        </div>

        <div id="wheel-stage" class="wheel-wrap">
          <div class="wheel-pointer"></div>
          <canvas id="wheel-canvas" width="380" height="380"></canvas>
          <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <button class="btn btn-primary btn-lg" id="spin-btn">🎯 Quay ngay!</button>
            <button class="btn btn-outline" id="shuffle-btn">🔀 Trộn danh sách</button>
          </div>
        </div>

        <div id="duck-stage" style="display:none;">
          <div class="duck-track" id="duck-track"></div>
          <div style="margin-top:16px;text-align:center;">
            <button class="btn btn-primary btn-lg" id="race-btn">🏁 Bắt đầu đua vịt!</button>
          </div>
        </div>
      </div>

      <div class="panel">
        <h3 style="margin-top:0;">👥 Danh sách lớp (<span id="student-count">${students.length}</span>)</h3>
        <div class="form-group">
          <label>Mỗi dòng 1 tên học sinh:</label>
          <textarea class="form-control" id="students-textarea" rows="8">${escapeHtml(students.join('\n'))}</textarea>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;font-size:0.9rem;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input type="checkbox" id="chk-remove"> Tự động xóa tên sau khi đã gọi
          </label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input type="checkbox" id="chk-quiz" checked> Bật câu hỏi trắc nghiệm sau khi chọn
          </label>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-accent" id="save-students-btn">💾 Lưu danh sách</button>
          <button class="btn btn-outline" id="reset-students-btn">↺ Khôi phục mẫu</button>
        </div>
      </div>
    </div>
    <div class="container" id="wq-lb-mount"></div>
  `;

  const canvas = container.querySelector('#wheel-canvas');
  const ctx = canvas.getContext('2d');
  const textarea = container.querySelector('#students-textarea');
  const countEl = container.querySelector('#student-count');
  const winnerBanner = container.querySelector('#winner-banner');

  function drawWheel() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = cx - 10;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const list = students.length ? students : ['Chưa có tên'];
    const slice = (Math.PI * 2) / list.length;

    list.forEach((name, i) => {
      const start = currentAngle + i * slice;
      const end = start + slice;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = SLICE_COLORS[i % SLICE_COLORS.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + slice / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px "Be Vietnam Pro", sans-serif';
      const label = name.length > 16 ? `${name.slice(0, 15)}…` : name;
      ctx.fillText(label, r - 18, 5);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#667eea';
    ctx.stroke();
  }

  function renderDuckLanes(positions = []) {
    const track = container.querySelector('#duck-track');
    const racers = students.slice(0, 8);
    if (!racers.length) {
      track.innerHTML = '<div style="padding:20px;color:#fff;text-align:center;">Vui lòng thêm ít nhất 1 học sinh.</div>';
      return;
    }
    track.innerHTML = racers
      .map((name, i) => {
        const pct = positions[i] || 0;
        return `
          <div class="duck-lane">
            <div class="duck-runner" style="left:calc(${pct}% - ${pct * 1.1}px);">
              <span>🦆</span><span>${escapeHtml(name)}</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function syncStudentsFromInput() {
    students = textarea.value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    countEl.textContent = String(students.length);
    saveStorage('cgh_students', students);
    drawWheel();
    renderDuckLanes();
  }

  function handleWinner(name) {
    winnerBanner.textContent = `🎉 Xin mời: ${name}`;
    playFanfare();
    launchConfetti();

    if (removeAfterPick && students.length > 1) {
      students = students.filter((s) => s !== name);
      textarea.value = students.join('\n');
      countEl.textContent = String(students.length);
      saveStorage('cgh_students', students);
      drawWheel();
    }

    if (askQuizAfterPick) {
      const q = DEFAULT_TUG_QUESTIONS[Math.floor(Math.random() * DEFAULT_TUG_QUESTIONS.length)];
      openModal(
        `🎉 Chúc mừng: ${name}`,
        `
          <p style="margin-top:0;color:var(--color-text-secondary);">Thử thách trả lời nhanh dành cho <strong>${escapeHtml(name)}</strong>:</p>
          <div style="font-weight:700;font-size:1.05rem;margin-bottom:14px;">${escapeHtml(q.q)}</div>
          <div style="display:grid;gap:8px;" id="wheel-quiz-opts">
            ${q.options
              .map(
                (o, idx) =>
                  `<button class="quiz-opt" data-idx="${idx}">${String.fromCharCode(65 + idx)}. ${escapeHtml(o)}</button>`
              )
              .join('')}
          </div>
        `,
        (root) => {
          let answered = false;
          root.querySelectorAll('#wheel-quiz-opts .quiz-opt').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (answered) return;
              answered = true;
              const idx = Number(btn.dataset.idx);
              if (idx === q.answer) {
                btn.classList.add('correct');
                playCorrect();
                addLeaderboardScore('wheel-quiz', name, 10);
                showToast(`Tuyệt vời! ${name} đã trả lời đúng! (+10đ)`, 'success');
              } else {
                btn.classList.add('wrong');
                root.querySelector(`.quiz-opt[data-idx="${q.answer}"]`)?.classList.add('correct');
                playWrong();
                showToast('Tiếc quá, chưa đúng rồi!', 'warning');
              }
            });
          });
        }
      );
    } else {
      addLeaderboardScore('wheel-quiz', name, 5);
      showToast(`Đã chọn học sinh: ${name} (+5đ)`, 'success');
    }
  }

  drawWheel();
  renderDuckLanes();

  container.querySelector('#wq-back').addEventListener('click', () => navigate('/'));
  container.querySelector('#chk-remove').addEventListener('change', (e) => {
    removeAfterPick = e.target.checked;
  });
  container.querySelector('#chk-quiz').addEventListener('change', (e) => {
    askQuizAfterPick = e.target.checked;
  });
  container.querySelector('#save-students-btn').addEventListener('click', () => {
    syncStudentsFromInput();
    showToast('Đã lưu danh sách lớp!', 'success');
  });
  container.querySelector('#reset-students-btn').addEventListener('click', () => {
    textarea.value = DEFAULT_STUDENTS.join('\n');
    syncStudentsFromInput();
    showToast('Đã khôi phục danh sách mẫu');
  });
  container.querySelector('#shuffle-btn').addEventListener('click', () => {
    students.sort(() => Math.random() - 0.5);
    textarea.value = students.join('\n');
    drawWheel();
    renderDuckLanes();
  });

  container.querySelector('#tab-wheel').addEventListener('click', () => {
    mode = 'wheel';
    container.querySelector('#tab-wheel').classList.add('active');
    container.querySelector('#tab-duck').classList.remove('active');
    container.querySelector('#wheel-stage').style.display = 'flex';
    container.querySelector('#duck-stage').style.display = 'none';
  });

  container.querySelector('#tab-duck').addEventListener('click', () => {
    mode = 'duck';
    container.querySelector('#tab-duck').classList.add('active');
    container.querySelector('#tab-wheel').classList.remove('active');
    container.querySelector('#wheel-stage').style.display = 'none';
    container.querySelector('#duck-stage').style.display = 'block';
    renderDuckLanes();
  });

  container.querySelector('#spin-btn').addEventListener('click', () => {
    if (spinning || !students.length) return;
    spinning = true;
    winnerBanner.textContent = 'Đang quay...';
    const totalSpin = Math.PI * 2 * (5 + Math.random() * 4);
    const startAngle = currentAngle;
    const duration = 3600;
    const startTime = performance.now();
    let lastSlice = -1;

    function frame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const easeOut = 1 - Math.pow(1 - t, 3);
      currentAngle = startAngle + totalSpin * easeOut;
      drawWheel();

      const slice = (Math.PI * 2) / students.length;
      const pointerAngle = (Math.PI * 1.5 - currentAngle) % (Math.PI * 2);
      const normalized = pointerAngle < 0 ? pointerAngle + Math.PI * 2 : pointerAngle;
      const idx = Math.floor(normalized / slice) % students.length;
      if (idx !== lastSlice) {
        lastSlice = idx;
        playTick();
      }

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        spinning = false;
        handleWinner(students[idx]);
      }
    }

    requestAnimationFrame(frame);
  });

  container.querySelector('#race-btn').addEventListener('click', () => {
    const racers = students.slice(0, 8);
    if (spinning || !racers.length) return;
    spinning = true;
    winnerBanner.textContent = 'Các chú vịt đang bứt tốc!';
    const pos = racers.map(() => 0);

    const timer = setInterval(() => {
      let winnerIdx = -1;
      for (let i = 0; i < racers.length; i++) {
        pos[i] += 2 + Math.random() * 6.5;
        if (pos[i] >= 92 && winnerIdx === -1) winnerIdx = i;
      }
      renderDuckLanes(pos);
      playTick();

      if (winnerIdx !== -1) {
        clearInterval(timer);
        spinning = false;
        handleWinner(racers[winnerIdx]);
      }
    }, 110);
  });

  return mountLeaderboardPanel(container.querySelector('#wq-lb-mount'), 'wheel-quiz');
}
