import { BRAND, TOOLS_CATALOG } from '../data.js';
import { escapeHtml, openModal, showToast } from '../utils.js';

/**
 * Renders the main Landing Page modeled after Giáo Viên Đổi Mới,
 * branded for Cô giáo: Hương.
 */
export function renderHomePage(container, navigate) {
  let activeCategory = 'all';
  let searchQuery = '';

  container.innerHTML = `
    <section class="hero">
      <div class="hero-bg-grid"></div>
      <div class="container hero-grid">
        <div>
          <div class="hero-badge"><span class="live-dot"></span> Nền tảng Dạy học Tích cực • ${escapeHtml(BRAND.name)}</div>
          <h1>${escapeHtml(BRAND.name)}</h1>
          <div class="hero-subtitle">${escapeHtml(BRAND.tagline)}</div>
          <p class="hero-desc">${escapeHtml(BRAND.description)}</p>
          <div class="hero-ctas">
            <button class="btn btn-lg hero-cta-white" id="hero-explore-btn">🚀 Khám phá công cụ ngay</button>
            <button class="btn btn-lg btn-glass" id="hero-join-btn">🎮 Tham gia (Học sinh)</button>
            <button class="btn btn-lg btn-glass" id="hero-qr-btn">📱 Quét mã QR</button>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><strong>18+</strong><span>Trò chơi &amp; Công cụ</span></div>
            <div class="hero-stat"><strong>AI</strong><span>Soạn SKKN &amp; Đề thi</span></div>
            <div class="hero-stat"><strong>🏆</strong><span>Bảng điểm trực tiếp</span></div>
            <div class="hero-stat"><strong>100%</strong><span>Chạy ngay trên web</span></div>
          </div>
        </div>

        <div class="hero-showcase">
          <div class="showcase-header">
            <span>🔥 Mở nhanh trong tiết dạy</span>
            <span class="badge badge-live">Chạy trực tiếp</span>
          </div>
          <div class="showcase-cards">
            <button class="mini-launch" data-route="/wheel-quiz">
              <div class="mini-launch-icon">🎡</div>
              <div class="mini-launch-title">Vòng Quay - Đua Vịt</div>
              <div class="mini-launch-tag">Gọi tên ngẫu nhiên →</div>
            </button>
            <button class="mini-launch" data-route="/tug-of-war-game">
              <div class="mini-launch-icon">🪢</div>
              <div class="mini-launch-title">Kéo Co Kiến Thức</div>
              <div class="mini-launch-tag">Thi đấu 2 đội →</div>
            </button>
            <button class="mini-launch" data-route="/flip-puzzle-game">
              <div class="mini-launch-icon">🧩</div>
              <div class="mini-launch-title">Lật Mảnh Ghép</div>
              <div class="mini-launch-tag">Đoán từ khóa bí mật →</div>
            </button>
            <button class="mini-launch" data-route="/ai-tools">
              <div class="mini-launch-icon">🤖</div>
              <div class="mini-launch-title">Trợ lý AI Giáo Viên</div>
              <div class="mini-launch-tag">SKKN &amp; Tạo đề thi →</div>
            </button>
          </div>
          <div class="showcase-footer-pill">
            <span>🏆 Tích hợp Bảng điểm &amp; Xếp hạng từng trò chơi</span>
            <a href="#/bang-xep-hang" style="color:#fde047;text-decoration:underline;">Xem ngay →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="catalog-section">
      <div class="container">
        <div class="pillars-grid">
          <div class="pillar-card">
            <div class="pillar-icon">⚡</div>
            <div>
              <h4>Mở lớp trong 3 giây</h4>
              <p>Chạy trực tiếp trên trình duyệt, không cần cài đặt hay cấu hình phức tạp.</p>
            </div>
          </div>
          <div class="pillar-card">
            <div class="pillar-icon">🏆</div>
            <div>
              <h4>Bảng điểm &amp; Xếp hạng</h4>
              <p>Tự động cộng điểm theo từng trò chơi, xuất file CSV tổng kết cuối tiết.</p>
            </div>
          </div>
          <div class="pillar-card">
            <div class="pillar-icon">🤖</div>
            <div>
              <h4>Trợ lý AI &amp; Học liệu</h4>
              <p>Hỗ trợ soạn SKKN, tạo đề 7991, nhận xét học bạ VnEdu và xuất Word.</p>
            </div>
          </div>
        </div>

        <div class="section-header">
          <h2>Hệ Sinh Thái Công Cụ Dạy Học</h2>
          <p>Khám phá 18 trò chơi tương tác, công cụ AI và tiện ích quản lý lớp học của ${escapeHtml(BRAND.name)}</p>
        </div>

        <div class="filter-bar">
          <div class="filter-tabs" id="category-tabs">
            <button class="filter-tab active" data-cat="all">✨ Tất cả (${TOOLS_CATALOG.length})</button>
            <button class="filter-tab" data-cat="games">🎮 Trò chơi (${TOOLS_CATALOG.filter(t => t.category === 'games').length})</button>
            <button class="filter-tab" data-cat="ai">🤖 Công cụ AI (${TOOLS_CATALOG.filter(t => t.category === 'ai').length})</button>
            <button class="filter-tab" data-cat="utilities">⏱️ Tiện ích lớp học (${TOOLS_CATALOG.filter(t => t.category === 'utilities').length})</button>
          </div>
          <div class="search-box">
            <input type="search" id="tool-search" placeholder="Tìm trò chơi, công cụ AI..." aria-label="Tìm công cụ">
          </div>
        </div>

        <div class="tools-grid" id="tools-grid"></div>

        <div class="highlight-strip">
          <div>
            <h3 style="margin:0 0 6px;font-size:1.3rem;">🧪 Chế độ thử nghiệm &amp; Lớp học không thiết bị</h3>
            <p style="margin:0;opacity:0.9;font-size:0.95rem;">
              Tổ chức hoạt động khởi động, củng cố bằng Vòng quay, Kéo co, Đồng hồ lớp học hoặc phát mã PIN cho học sinh tham gia ngay trên điện thoại.
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-lg hero-cta-white" id="strip-materials-btn">📚 Kho học liệu mẫu</button>
            <button class="btn btn-lg btn-glass" id="strip-lb-btn">🏆 Bảng xếp hạng</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const grid = container.querySelector('#tools-grid');

  function renderCards() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = TOOLS_CATALOG.filter((item) => {
      const matchCat =
        activeCategory === 'all' ||
        (activeCategory === 'live' && item.live) ||
        item.category === activeCategory;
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
            <span>Mở công cụ ngay</span>
            <span>→</span>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('.tool-card').forEach((card) => {
      card.addEventListener('click', () => {
        const tool = TOOLS_CATALOG.find((t) => t.id === card.dataset.id);
        if (tool && tool.route) {
          navigate(tool.route);
        }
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

  container.querySelectorAll('.mini-launch').forEach((btn) => {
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
      '📱 Mã QR Tham Gia Lớp Học',
      `
        <div style="text-align:center;">
          <p style="color:var(--color-text-secondary);margin-top:0;">
            Học sinh có thể truy cập trực tiếp đường dẫn bên dưới hoặc nhập mã PIN <strong>682026</strong> tại mục <em>Tham gia</em>.
          </p>
          <div style="display:inline-flex;padding:18px;background:#f8fafc;border:2px dashed var(--color-primary);border-radius:16px;margin:10px 0 14px;">
            <div style="font-size:2.4rem;letter-spacing:6px;font-weight:800;color:var(--color-primary-dark);">682026</div>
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
