import { TEACHING_MATERIALS } from '../data.js';
import { escapeHtml } from '../utils.js';

/**
 * Community Teaching Materials Library (/teaching-materials).
 */
export function renderMaterialsPage(container, navigate) {
  let subjectFilter = 'Tất cả';
  const subjects = ['Tất cả', ...new Set(TEACHING_MATERIALS.map((m) => m.subject))];

  container.innerHTML = `
    <div class="workspace-header">
      <div class="container workspace-header-inner">
        <div class="workspace-title">
          <div style="font-size:2.1rem;">📚</div>
          <div>
            <h1>Kho Học Liệu &amp; Mẫu Bài Giảng</h1>
            <p>Tuyển chọn trò chơi, bộ câu hỏi và tài liệu mẫu do Cô giáo Hương tổng hợp</p>
          </div>
        </div>
        <button class="btn btn-glass" id="mat-back-btn">← Trang chủ</button>
      </div>
    </div>

    <div class="container">
      <div class="filter-bar">
        <div class="filter-tabs" id="mat-tabs">
          ${subjects
            .map(
              (s, i) =>
                `<button class="filter-tab ${i === 0 ? 'active' : ''}" data-subj="${escapeHtml(s)}">${escapeHtml(s)}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="tools-grid" id="mat-grid"></div>
    </div>
  `;

  const grid = container.querySelector('#mat-grid');
  function renderList() {
    const list = TEACHING_MATERIALS.filter(
      (m) => subjectFilter === 'Tất cả' || m.subject === subjectFilter
    );
    grid.innerHTML = list
      .map(
        (m) => `
        <div class="tool-card" data-route="${m.route}">
          <div>
            <div class="tool-card-top">
              <span class="badge badge-pro">${escapeHtml(m.subject)}</span>
              <span class="badge badge-live">⬇ ${m.downloads} lượt dùng</span>
            </div>
            <h3>${escapeHtml(m.title)}</h3>
            <p>Đối tượng: ${escapeHtml(m.grade)} • Định dạng: <strong>${escapeHtml(m.type)}</strong></p>
          </div>
          <div class="tool-card-footer">
            <span>Mở trực tiếp bằng công cụ</span>
            <span>→</span>
          </div>
        </div>
      `
      )
      .join('');

    grid.querySelectorAll('.tool-card').forEach((card) => {
      card.addEventListener('click', () => navigate(card.dataset.route));
    });
  }

  renderList();
  container.querySelector('#mat-back-btn').addEventListener('click', () => navigate('/'));
  container.querySelectorAll('#mat-tabs .filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('#mat-tabs .filter-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      subjectFilter = btn.dataset.subj;
      renderList();
    });
  });
}
