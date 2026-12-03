import { BRAND, TOOLS_CATALOG } from '../data.js?v=4';
import { getGlobalLeaderboard } from '../leaderboard.js?v=4';
import { escapeHtml, openModal, showToast } from '../utils.js?v=4';

/**
 * Dark Obsidian Studio Command Center Home Page (/).
 */
export function renderHomePage(container, navigate) {
  let activeCategory = 'all';
  let searchQuery = '';

  const globalTop = getGlobalLeaderboard().slice(0, 5);

  container.innerHTML = `
    <div class="studio-home">
      <div class="command-deck">
        <div class="deck-hero">
          <div>
            <div class="deck-eyebrow">⚡ CLASSROOM COMMAND CENTER • ${escapeHtml(BRAND.name.toUpperCase())}</div>
            <h1>Điều khiển tiết học trực tiếp, trò chơi &amp; trợ lý AI</h1>
            <p>
              Giao diện Studio tối giản, nổi bật trên máy chiếu và màn hình tương tác. Chọn nhanh công cụ ở thanh bên trái hoặc mở ngay bên dưới.
            </p>
          </div>
          <div class="deck-actions">
            <button class="btn btn-primary btn-lg" id="hero-explore-btn">⚡ Mở danh mục 18 công cụ</button>
            <button class="btn btn-accent btn-lg" id="hero-join-btn">🎮 Học sinh nhập PIN</button>
            <button class="btn btn-dark-ghost btn-lg" id="hero-qr-btn">📱 Chia sẻ mã lớp</button>
          </div>
        </div>

        <div class="deck-lb-widget">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <strong style="font-size:1rem;color:#fff;">🏆 Top Thi Đua Toàn Lớp</strong>
            <button class="btn btn-dark-ghost btn-sm" id="deck-open-lb">Chi tiết →</button>
          </div>
          <div style="display:grid;gap:8px;flex:1;align-content:start;">
            ${
              globalTop.length === 0
                ? `<div style="padding:18px;border-radius:14px;background:rgba(255,255,255,0.03);border:1px dashed rgba(148,163,184,0.25);color:#94a3b8;font-size:0.85rem;text-align:center;">
                    Chưa có điểm nào.<br>Mở một trò chơi bất kỳ để bắt đầu tính điểm xếp hạng!
                  </div>`
                : globalTop
                    .map((row, i) => {
                      const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
                      return `
                      <div class="deck-lb-row">
                        <span>${medal} <strong>${escapeHtml(row.name)}</strong></span>
                        <span style="color:var(--cyan);font-weight:800;">${row.score}đ</span>
                      </div>
                    `;
                    })
                    .join('')
            }
          </div>
          <div style="margin-top:12px;font-size:0.78rem;color:#64748b;">
            Tự động tổng hợp điểm từ mọi trò chơi
          </div>
        </div>
      </div>

      <div class="quick-strip-4">
        <button class="neon-tile" data-route="/tug-of-war-game">
          <div class="neon-tile-icon" style="background:rgba(34,211,238,0.14);">🪢</div>
          <div>
            <div style="font-weight:800;font-size:0.96rem;">Kéo Co Kiến Thức</div>
            <div style="font-size:0.78rem;color:#94a3b8;">Đội Xanh vs Đội Đỏ</div>
          </div>
        </button>

        <button class="neon-tile" data-route="/wheel-quiz">
          <div class="neon-tile-icon" style="background:rgba(251,191,36,0.14);">🎡</div>
          <div>
            <div style="font-weight:800;font-size:0.96rem;">Vòng Quay - Đua Vịt</div>
            <div style="font-size:0.78rem;color:#94a3b8;">Gọi tên ngẫu nhiên</div>
          </div>
        </button>

        <button class="neon-tile" data-route="/flip-puzzle-game">
          <div class="neon-tile-icon" style="background:rgba(52,211,153,0.14);">🧩</div>
          <div>
            <div style="font-weight:800;font-size:0.96rem;">Lật Mảnh Ghép</div>
            <div style="font-size:0.78rem;color:#94a3b8;">Đoán từ khóa bí mật</div>
          </div>
        </button>

        <button class="neon-tile" data-route="/ai-tools">
          <div class="neon-tile-icon" style="background:rgba(251,113,133,0.14);">🤖</div>
          <div>
            <div style="font-weight:800;font-size:0.96rem;">Trợ Lý AI Giáo Viên</div>
            <div style="font-size:0.78rem;color:#94a3b8;">SKKN, Đề thi, 5512</div>
          </div>
        </button>
      </div>

      <div id="catalog-section">
        <div class="filter-bar">
          <div class="filter-tabs" id="category-tabs">
            <button class="filter-tab active" data-cat="all">⚡ Tất cả (${TOOLS_CATALOG.length})</button>
            <button class="filter-tab" data-cat="games">🎮 Trò chơi (${TOOLS_CATALOG.filter((t) => t.category === 'games').length})</button>
            <button class="filter-tab" data-cat="ai">🤖 Công cụ AI (${TOOLS_CATALOG.filter((t) => t.category === 'ai').length})</button>
            <button class="filter-tab" data-cat="utilities">⏱️ Tiện ích (${TOOLS_CATALOG.filter((t) => t.category === 'utilities').length})</button>
          </div>
          <div class="search-box">
            <input type="search" id="tool-search" placeholder="Tìm nhanh trong 18 công cụ..." aria-label="Tìm công cụ">
          </div>
        </div>

        <div class="studio-tools-grid" id="tools-grid"></div>
      </div>
    </div>
  `;

  const grid = container.querySelector('#tools-grid');

  function renderCards() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = TOOLS_CATALOG.filter((item) => {
      const matchCat = activeCategory === 'all' || item.category === activeCategory;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:36px;border-radius:18px;background:var(--studio-surface);border:1px solid var(--studio-border);">
          <div style="font-size:2rem;margin-bottom:8px;">🔍</div>
          <strong>Không tìm thấy công cụ "${escapeHtml(searchQuery)}"</strong>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (tool) => `
        <article class="studio-tool-row" data-id="${tool.id}">
          <div class="studio-row-icon" style="background:${tool.iconBg};">${tool.icon}</div>
          <div class="studio-row-body">
            <div class="studio-row-head">
              <h3>${escapeHtml(tool.title)}</h3>
              <span class="badge ${tool.badgeClass}">${escapeHtml(tool.badge)}</span>
            </div>
            <p>${escapeHtml(tool.description)}</p>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('.studio-tool-row').forEach((row) => {
      row.addEventListener('click', () => {
        const tool = TOOLS_CATALOG.find((t) => t.id === row.dataset.id);
        if (tool && tool.route) navigate(tool.route);
      });
    });
  }

  renderCards();

  container.querySelectorAll('#category-tabs .filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('#category-tabs .filter-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.cat;
      renderCards();
    });
  });

  container.querySelector('#tool-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCards();
  });

  container.querySelectorAll('.neon-tile').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });

  container.querySelector('#hero-explore-btn').addEventListener('click', () => {
    container.querySelector('#catalog-section').scrollIntoView({ behavior: 'smooth' });
  });
  container.querySelector('#hero-join-btn').addEventListener('click', () => navigate('/thamgia'));
  container.querySelector('#deck-open-lb').addEventListener('click', () => navigate('/bang-xep-hang'));

  container.querySelector('#hero-qr-btn').addEventListener('click', () => {
    const joinUrl = `${window.location.origin}${window.location.pathname}#/thamgia`;
    openModal(
      '📱 Mã PIN & Link Tham Gia Lớp Học',
      `
        <div style="text-align:center;">
          <p style="color:#475569;margin-top:0;">
            Học sinh truy cập đường dẫn bên dưới hoặc nhập mã PIN <strong>682026</strong> tại mục <em>Tham gia</em>.
          </p>
          <div style="display:inline-flex;padding:16px 26px;background:#f8fafc;border:2px dashed #0891b2;border-radius:16px;margin:10px 0 14px;">
            <div style="font-size:2.4rem;letter-spacing:6px;font-weight:800;color:#0e7490;">682026</div>
          </div>
          <div style="background:#f1f5f9;padding:10px 12px;border-radius:10px;font-size:0.84rem;word-break:break-all;margin-bottom:14px;">
            ${escapeHtml(joinUrl)}
          </div>
          <div style="display:flex;gap:10px;justify-content:center;">
            <button class="btn btn-primary" id="copy-join-link">📋 Sao chép link</button>
            <button class="btn btn-outline" id="go-join-now">🎮 Vào trang Tham gia</button>
          </div>
        </div>
      `,
      (root) => {
        root.querySelector('#copy-join-link').addEventListener('click', () => {
          navigator.clipboard?.writeText(joinUrl);
          showToast('Đã sao chép đường dẫn tham gia lớp học!', 'success');
        });
        root.querySelector('#go-join-now').addEventListener('click', () => {
          document.getElementById('modal-close-btn')?.click();
          navigate('/thamgia');
        });
      }
    );
  });
}
