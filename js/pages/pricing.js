import { BRAND, PRICING_PLANS } from '../data.js';
import { escapeHtml, openModal, showToast } from '../utils.js';

/**
 * Pricing & packages page inspired by giaoviendoimoi.com/bang-gia.
 */
export function renderPricingPage(container, navigate) {
  container.innerHTML = `
    <div class="workspace-header">
      <div class="container workspace-header-inner">
        <div class="workspace-title">
          <div style="font-size:2.1rem;">💰</div>
          <div>
            <h1>Bảng Giá &amp; Gói Dịch Vụ — ${escapeHtml(BRAND.name)}</h1>
            <p>Sử dụng thử miễn phí — chỉ nâng cấp khi thầy cô cần thêm tính năng nâng cao</p>
          </div>
        </div>
        <button class="btn btn-glass" id="back-home-pricing">← Về trang chủ</button>
      </div>
    </div>

    <div class="container">
      <div class="pricing-grid">
        ${PRICING_PLANS.map(
          (plan) => `
          <div class="price-card ${plan.featured ? 'featured' : ''}">
            <div>
              <span class="badge ${plan.featured ? 'badge-ai' : 'badge-live'}">${escapeHtml(plan.badge)}</span>
              <h3 style="margin:12px 0 6px;font-size:1.18rem;">${escapeHtml(plan.name)}</h3>
              <div class="price-amount">${escapeHtml(plan.price)} <span style="font-size:0.9rem;font-weight:500;color:var(--color-text-muted);">${escapeHtml(plan.unit)}</span></div>
              <p style="font-size:0.88rem;color:var(--color-text-secondary);margin:0;">${escapeHtml(plan.description)}</p>
              <ul class="price-features">
                ${plan.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
              </ul>
            </div>
            <button class="btn ${plan.featured ? 'btn-primary' : 'btn-outline'} select-plan-btn" data-plan="${plan.id}" style="width:100%;">
              ${escapeHtml(plan.cta)}
            </button>
          </div>
        `
        ).join('')}
      </div>

      <div class="panel" style="margin-top:32px;overflow-x:auto;">
        <h3 style="margin-top:0;">📊 So sánh nhanh quyền lợi</h3>
        <table style="width:100%;border-collapse:collapse;font-size:0.92rem;">
          <thead>
            <tr style="border-bottom:2px solid var(--color-border);text-align:left;">
              <th style="padding:10px;">Tính năng</th>
              <th style="padding:10px;">Miễn phí</th>
              <th style="padding:10px;color:var(--color-primary-dark);">FullGame</th>
              <th style="padding:10px;color:#6d28d9;">FullAI</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid var(--color-border);">
              <td style="padding:10px;">Vòng quay, Kéo co, Lật mảnh ghép, Đồng hồ</td>
              <td style="padding:10px;">Chạy ngay không giới hạn</td>
              <td style="padding:10px;">Không giới hạn + Lưu đám mây</td>
              <td style="padding:10px;">Theo gói cơ bản</td>
            </tr>
            <tr style="border-bottom:1px solid var(--color-border);">
              <td style="padding:10px;">Trợ lý AI viết SKKN, Biện pháp GVG, Tạo đề</td>
              <td style="padding:10px;">Mẫu cơ bản / Tự gắn API Key</td>
              <td style="padding:10px;">Mẫu cơ bản</td>
              <td style="padding:10px;">Đầy đủ &amp; Xuất Word chuẩn</td>
            </tr>
            <tr>
              <td style="padding:10px;">Hỗ trợ kỹ thuật trực tiếp</td>
              <td style="padding:10px;">Cộng đồng</td>
              <td style="padding:10px;">Ưu tiên 1-1</td>
              <td style="padding:10px;">Ưu tiên 1-1</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelector('#back-home-pricing').addEventListener('click', () => navigate('/'));
  container.querySelectorAll('.select-plan-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const plan = PRICING_PLANS.find((p) => p.id === btn.dataset.plan);
      if (!plan) return;
      if (plan.id === 'free') {
        showToast('Bạn đang sử dụng gói Miễn Phí với đầy đủ trò chơi tương tác!', 'success');
        navigate('/');
        return;
      }
      openModal(
        `Đăng ký ${plan.name}`,
        `
          <p style="margin-top:0;color:var(--color-text-secondary);">
            Gói <strong>${escapeHtml(plan.name)}</strong> (${escapeHtml(plan.price)}${escapeHtml(plan.unit)}). Để lại thông tin liên hệ với <strong>${escapeHtml(BRAND.owner)}</strong> để kích hoạt tài khoản dùng thử:
          </p>
          <form id="register-plan-form">
            <div class="form-group">
              <label>Họ và tên thầy/cô</label>
              <input class="form-control" required placeholder="VD: Cô Nguyễn Thị Hương">
            </div>
            <div class="form-group">
              <label>Số điện thoại / Zalo</label>
              <input class="form-control" required placeholder="VD: 09xx xxx xxx">
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Gửi yêu cầu kích hoạt</button>
          </form>
        `,
        (root) => {
          root.querySelector('#register-plan-form').addEventListener('submit', (e) => {
            e.preventDefault();
            document.getElementById('modal-close-btn')?.click();
            showToast('Đã ghi nhận yêu cầu! Cô giáo Hương sẽ liên hệ kích hoạt sớm.', 'success');
          });
        }
      );
    });
  });
}
