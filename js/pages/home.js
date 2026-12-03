import { BRAND, TOOLS_CATALOG } from '../data.js';
import { escapeHtml, openModal, showToast } from '../utils.js';

/**
 * Editorial Asymmetric Bento Home Page for Cô giáo: Hương.
 */
export function renderHomePage(container, navigate) {
  let activeCategory = 'all';
  let searchQuery = '';

  container.innerHTML = `
    <section class="hero-editorial">
      <div class="container hero-bento">
        <div class="hero-copy-card">
          <div>
            <div class="hero-pill-tag">
              <span class="live-dot"></span>
              Không gian Dạy học Sáng tạo • ${escapeHtml(BRAND.name)}
            </div>
            <h1>
              Tiết học sôi động cùng
              <span class="hero-highlight">${escapeHtml(BRAND.name)}</span>
            </h1>
            <p class="hero-desc">
              ${escapeHtml(BRAND.description)} Mỗi trò chơi đều tích hợp sẵn bảng điểm, xếp hạng học sinh và hiệu ứng âm thanh sinh động.
            </p>
            <div class="hero-ctas">
              <button class="btn btn-primary btn-lg" id="hero-explore-btn">🚀 Khám phá 18 công cụ</button>
              <button class="btn btn-accent btn-lg" id="hero-join-btn">🎮 Học sinh nhập mã PIN</button>
              <button class="btn btn-outline btn-lg" id="hero-qr-btn">📱 Mã QR lớp</button>
            </div>
          </div>

          <div class="hero-meta-bar">
            <span>✅ 18 trò chơi &amp; tiện ích chạy ngay</span>
            <span>🏆 Bảng điểm &amp; xuất CSV</span>
            <span>🤖 Trợ lý AI soạn SKKN &amp; Đề thi</span>
          </div>
        </div>

        <div class="bento-right">
          <button class="bento-tile bento-forest" data-route="/tug-of-war-game">
            <div>
              <div class="bento-emoji">🪢</div>
              <div class="bento-title">Kéo Co Kiến Thức</div>
              <div class="bento-sub">Đấu trí 2 đội Xanh – Đỏ trực tiếp</div>
            </div>
            <div class="bento-arrow">Chơi ngay ↗</div>
          </button>

          <button class="bento-tile bento-coral" data-route="/wheel-quiz">
            <div>
              <div class="bento-emoji">🎡</div>
              <div class="bento-title">Vòng Quay &amp; Đua Vịt</div>
              <div class="bento-sub">Gọi tên ngẫu nhiên kèm câu hỏi</div>
            </div>
            <div class="bento-arrow">Quay ngay ↗</div>
          </button>

          <button class="bento-tile bento-butter" data-route="/flip-puzzle-game">
            <div>
              <div class="bento-emoji">🧩</div>
              <div class="bento-title">Lật Mảnh Ghép</div>
              <div class="bento-sub">Mở từng ô đoán từ khóa bí mật</div>
            </div>
            <div class="bento-arrow">Mở mảnh ↗</div>
          </button>

          <button class="bento-tile bento-mint" data-route="/ai-tools">
            <div>
              <div class="bento-emoji">🤖</div>
              <div class="bento-title">Trợ Lý AI Giáo Viên</div>
              <div class="bento-sub">SKKN, Giáo án 5512, Đề thi &amp; VnEdu</div>
            </div>
            <div class="bento-arrow">Mở trợ lý ↗</div>
          </button>
        </div>
      </div>
    </section>

    <section class="section" id="catalog-section">
      <div class="container">
        <div class="spotlight-banner">
          <div>
            <div style="font-size:0.8rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#f4a261;margin-bottom:4px;">
              🏆 Thi đua lớp học theo từng trò chơi
            </div>
            <h3 style="margin:0 0 4px;font-size:1.28rem;">Bảng Điểm &amp; Bảng Xếp Hạng Tổng Hợp Toàn Lớp</h3>
            <p style="margin:0;opacity:0.88;font-size:0.92rem;">
              Theo dõi điểm tích lũy của từng học sinh qua mọi trò chơi, cộng trừ nhanh và xuất file CSV cuối tiết.
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-accent btn-lg" id="strip-lb-btn">🏆 Xem bảng xếp hạng</button>
            <button class="btn btn-glass btn-lg" id="strip-materials-btn">📚 Kho học liệu</button>
          </div>
        </div>

        <div class="section-header-row">
          <div>
            <h2>Danh Mục Công Cụ &amp; Trò Chơi</h2>
            <p>Chọn bất kỳ công cụ nào bên dưới để tổ chức hoạt động trên lớp ngay lập tức</p>
          </div>
        </div>

        <div class="filter-bar">
          <div class="filter-tabs" id="category-tabs">
            <button class="filter-tab active" data-cat="all">✨ Tất cả (${TOOLS_CATALOG.length})</button>
            <button class="filter-tab" data-cat="games">🎮 Trò chơi (${TOOLS_CATALOG.filter((t) => t.category === 'games').length})</button>
            <button class="filter-tab" data-cat="ai">🤖 Công cụ AI (${TOOLS_CATALOG.filter((t) => t.category === 'ai').length})</button>
            <button class="filter-tab" data-cat="utilities">⏱️ Tiện ích lớp học (${TOOLS_CATALOG.filter((t) => t.category === 'utilities').length})</button>
          </div>
          <div class="search-box">
            <input type="search" id="tool-search" placeholder="Tìm nhanh trò chơi, công cụ..." aria-label="Tìm công cụ">
          </div>
        </div>

        <div class="tools-grid" id="tools-grid"></div>
      </div>
    </section>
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
        <div class="panel" style="grid-column:1/-1;text-align:center;padding:36px;">
          <div style="font-size:2rem;margin-bottom:8px;">🔍</div>
          <strong>Không tìm thấy công cụ phù hợp với "${escapeHtml(searchQuery)}"</strong>
          <p style="color:var(--color-text-muted);margin:6px 0 0;">Thử từ khóa khác như "kéo co", "vòng quay", "AI", "đồng hồ"...</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (tool) => `
        <article class="tool-card" data-id="${tool.id}">
          <div>
            <div class="tool-card-top">
              <div class="tool-icon" style="background:${tool.iconBg};">${tool.icon}</div>
              <span class="badge ${tool.badgeClass}">${escapeHtml(tool.badge)}</span>
            </div>
            <h3>${escapeHtml(tool.title)}</h3>
            <p>${escapeHtml(tool.description)}</p>
          </div>
          <div class="tool-card-footer">
            <span>Mở không gian</span>
            <span>↗</span>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('.tool-card').forEach((card) => {
      card.addEventListener('click', () => {
        const tool = TOOLS_CATALOG.find((t) => t.id === card.dataset.id);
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

  container.querySelectorAll('.bento-tile').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });

  container.querySelector('#hero-explore-btn').addEventListener('click', () => {
    container.querySelector('#catalog-section').scrollIntoView({ behavior: 'smooth' });
  });
  container.querySelector('#hero-join-btn').addEventListener('click', () => navigate('/thamgia'));
  container.querySelector('#strip-materials-btn').addEventListener('click', () => navigate('/teaching-materials'));
  container.querySelector('#strip-lb-btn').addEventListener('click', () => navigate('/bang-xep-hang'));

  container.querySelector('#hero-qr-btn').addEventListener('click', () => {
    const joinUrl = `${window.location.origin}${window.location.pathname}#/thamgia`;
    openModal(
      '📱 Mã PIN & Link Tham Gia Lớp Học',
      `
        <div style="text-align:center;">
          <p style="color:var(--color-text-secondary);margin-top:0;">
            Học sinh truy cập đường dẫn bên dưới hoặc nhập mã PIN <strong>682026</strong> tại mục <em>Tham gia</em>.
          </p>
          <div style="display:inline-flex;padding:18px 26px;background:#faf7f2;border:2px dashed var(--color-primary);border-radius:18px;margin:10px 0 14px;">
            <div style="font-size:2.4rem;letter-spacing:6px;font-weight:800;color:var(--color-primary-dark);">682026</div>
          </div>
          <div style="background:#f1ece3;padding:10px 12px;border-radius:12px;font-size:0.84rem;word-break:break-all;margin-bottom:14px;">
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
