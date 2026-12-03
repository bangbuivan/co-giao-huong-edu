import { DEFAULT_STUDENTS, DEFAULT_TUG_QUESTIONS } from '../data.js';
import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml, loadStorage, playCorrect, showToast } from '../utils.js';

/**
 * Paper Mode (Plickers-style A/B/C/D card classroom checker) (/paper-mode).
 */
export function renderPaperModePage(container, navigate) {
  const students = loadStorage('cgh_students', [...DEFAULT_STUDENTS]);
  let qIdx = 0;
  let responses = {}; // studentName -> 'A' | 'B' | 'C' | 'D'
  let showStats = false;
  let gradedCurrent = false;

  container.innerHTML = `<div id="pm-stage"></div><div class="container" id="pm-lb-mount"></div>`;
  const stage = container.querySelector('#pm-stage');
  const cleanupLb = mountLeaderboardPanel(container.querySelector('#pm-lb-mount'), 'paper-mode');

  function gradeResponses(q) {
    if (gradedCurrent) return;
    gradedCurrent = true;
    const rightLetter = String.fromCharCode(65 + q.answer);
    let countRight = 0;
    Object.entries(responses).forEach(([name, ans]) => {
      if (ans === rightLetter) {
        addLeaderboardScore('paper-mode', name, 10);
        countRight++;
      }
    });
    if (countRight > 0) {
      showToast(`Đã cộng +10đ cho ${countRight} học sinh trả lời đúng!`, 'success');
    }
  }

  function render() {
    const q = DEFAULT_TUG_QUESTIONS[qIdx % DEFAULT_TUG_QUESTIONS.length];
    const counts = { A: 0, B: 0, C: 0, D: 0 };
    Object.values(responses).forEach((ans) => {
      if (counts[ans] !== undefined) counts[ans]++;
    });
    const totalAnswered = Object.keys(responses).length;

    stage.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">📄</div>
            <div>
              <h1>Chế Độ Giấy (Thẻ A/B/C/D Không Cần Thiết Bị)</h1>
              <p>Học sinh giơ thẻ giấy A/B/C/D — giáo viên ghi nhận nhanh và thống kê kết quả cả lớp</p>
            </div>
          </div>
          <button class="btn btn-glass" id="pmode-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container two-col">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
            <span class="badge badge-beta">Câu ${qIdx + 1}/${DEFAULT_TUG_QUESTIONS.length}</span>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-sm btn-outline" id="pm-prev">← Câu trước</button>
              <button class="btn btn-sm btn-outline" id="pm-next">Câu sau →</button>
            </div>
          </div>

          <h2 style="margin:0 0 14px;font-size:1.2rem;">${escapeHtml(q.q)}</h2>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px;">
            ${q.options
              .map((o, i) => {
                const letter = String.fromCharCode(65 + i);
                const isRight = showStats && i === q.answer;
                return `
                <div style="padding:12px;border-radius:12px;border:2px solid ${isRight ? '#10b981' : 'var(--color-border)'};background:${isRight ? '#d1fae5' : '#f8fafc'};font-weight:600;">
                  <strong>${letter}.</strong> ${escapeHtml(o)} ${showStats ? `(${counts[letter]} em)` : ''}
                </div>
              `;
              })
              .join('')}
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
            <button class="btn btn-primary" id="pm-toggle-stats">${showStats ? '🙈 Ẩn đáp án & thống kê' : '📊 Chấm & Hiện đáp án đúng'}</button>
            <button class="btn btn-outline" id="pm-sim-scan">⚡ Giả lập quét nhanh cả lớp</button>
            <button class="btn btn-outline" id="pm-clear">🔄 Xóa lượt chọn</button>
          </div>

          ${
            showStats
              ? `
            <div style="background:#f8fafc;padding:16px;border-radius:14px;border:1px solid var(--color-border);">
              <h4 style="margin:0 0 10px;">📈 Thống kê lựa chọn (${totalAnswered}/${students.length} học sinh)</h4>
              ${['A', 'B', 'C', 'D']
                .map((L, i) => {
                  const pct = totalAnswered ? Math.round((counts[L] / totalAnswered) * 100) : 0;
                  return `
                  <div style="margin-bottom:8px;">
                    <div style="display:flex;justify-content:space-between;font-size:0.85rem;font-weight:700;">
                      <span>Đáp án ${L} ${i === q.answer ? '✅' : ''}</span>
                      <span>${counts[L]} (${pct}%)</span>
                    </div>
                    <div style="height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
                      <div style="width:${pct}%;height:100%;background:${i === q.answer ? '#10b981' : '#667eea'};"></div>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>
          `
              : ''
          }
        </div>

        <div class="panel">
          <h3 style="margin-top:0;">🃏 Ghi nhận thẻ giơ tay của học sinh</h3>
          <p style="font-size:0.85rem;color:var(--color-text-muted);margin-top:0;">Nhấn chữ A/B/C/D tương ứng thẻ học sinh giơ lên:</p>
          <div style="display:grid;gap:8px;">
            ${students
              .map(
                (name) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:10px;background:#f8fafc;border:1px solid var(--color-border);gap:8px;">
                <span style="font-weight:600;font-size:0.9rem;">${escapeHtml(name)}</span>
                <div style="display:flex;gap:4px;">
                  ${['A', 'B', 'C', 'D']
                    .map(
                      (L) => `
                    <button class="btn btn-sm ${responses[name] === L ? 'btn-primary' : 'btn-outline'} pick-card-btn" data-name="${escapeHtml(name)}" data-ans="${L}" style="padding:4px 9px;">${L}</button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
          <button class="btn btn-outline btn-sm" id="print-cards-btn" style="width:100%;margin-top:14px;">🖨️ In bộ thẻ A/B/C/D mẫu</button>
        </div>
      </div>
    `;

    container.querySelector('#pmode-back').addEventListener('click', () => navigate('/'));
    container.querySelector('#pm-prev').addEventListener('click', () => {
      qIdx = (qIdx - 1 + DEFAULT_TUG_QUESTIONS.length) % DEFAULT_TUG_QUESTIONS.length;
      responses = {};
      showStats = false;
      gradedCurrent = false;
      render();
    });
    container.querySelector('#pm-next').addEventListener('click', () => {
      qIdx = (qIdx + 1) % DEFAULT_TUG_QUESTIONS.length;
      responses = {};
      showStats = false;
      gradedCurrent = false;
      render();
    });

    container.querySelectorAll('.pick-card-btn').forEach((b) => {
      b.addEventListener('click', () => {
        responses[b.dataset.name] = b.dataset.ans;
        render();
      });
    });

    container.querySelector('#pm-toggle-stats').addEventListener('click', () => {
      showStats = !showStats;
      if (showStats) {
        playCorrect();
        gradeResponses(q);
      }
      render();
    });

    container.querySelector('#pm-sim-scan').addEventListener('click', () => {
      const letters = ['A', 'B', 'C', 'D'];
      students.forEach((name) => {
        const right = letters[q.answer];
        responses[name] = Math.random() < 0.72 ? right : letters[Math.floor(Math.random() * 4)];
      });
      showStats = true;
      gradedCurrent = false;
      playCorrect();
      gradeResponses(q);
      render();
    });

    container.querySelector('#pm-clear').addEventListener('click', () => {
      responses = {};
      showStats = false;
      gradedCurrent = false;
      render();
    });

    container.querySelector('#print-cards-btn').addEventListener('click', () => {
      window.print();
    });
  }

  render();
  return cleanupLb;
}
