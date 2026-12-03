import { BRAND } from '../data.js';
import { downloadTextFile, escapeHtml, loadStorage, saveStorage, showToast } from '../utils.js';

/**
 * AI Teacher Assistant (/ai-tools):
 * - SKKN & Biện pháp GVG
 * - Tạo câu hỏi trắc nghiệm
 * - Nhận xét học bạ VnEdu
 * - Giáo án 5512
 * Works offline via smart Vietnamese templates AND supports optional user-supplied Gemini API key.
 */
export function renderAiToolsPage(container, navigate) {
  let activeTab = 'skkn';
  let apiKey = loadStorage('cgh_gemini_key', '');
  let outputText = '';

  const TABS = [
    { id: 'skkn', label: '📘 Viết SKKN / Biện pháp GVG' },
    { id: 'quiz', label: '📝 Tạo đề trắc nghiệm' },
    { id: 'remark', label: '📋 Nhận xét học bạ VnEdu' },
    { id: 'lesson', label: '📖 Soạn giáo án 5512' }
  ];

  function buildTemplateOutput(tab, topic, subject, grade) {
    const t = topic || 'Ứng dụng trò chơi tương tác nâng cao hứng thú học tập cho học sinh';
    const s = subject || 'Tin học / Toán học';
    const g = grade || 'Lớp 5 / THCS';

    if (tab === 'skkn') {
      return `SÁNG KIẾN KINH NGHIỆM
Đề tài: ${t.toUpperCase()}
Tác giả: ${BRAND.owner} — Môn ${s} (${g})

I. ĐẶT VẤN ĐỀ
1. Lý do chọn đề tài:
Trong bối cảnh đổi mới giáo dục theo Chương trình GDPT 2018, việc phát huy tính tích cực, chủ động của học sinh (${g}) ở môn ${s} giữ vai trò then chốt. Thực tế giảng dạy cho thấy nếu chỉ truyền thụ một chiều, học sinh dễ thụ động, thiếu hứng thú. Vì vậy tôi nghiên cứu giải pháp "${t}".

2. Mục tiêu nghiên cứu:
- Tăng mức độ tham gia phát biểu và hợp tác nhóm của học sinh.
- Cải thiện kết quả kiểm tra thường xuyên và chất lượng đại trà.

II. CÁC BIỆN PHÁP THỰC HIỆN
- Biện pháp 1: Khởi động bài học bằng trò chơi Vòng quay may mắn và Lật mảnh ghép (3-5 phút).
- Biện pháp 2: Tổ chức thi đấu Kéo co kiến thức theo tổ/nhóm trong phần luyện tập củng cố.
- Biện pháp 3: Sử dụng Đồng hồ đếm ngược và Rồng Ngủ để rèn kỷ luật tích cực khi thảo luận nhóm.
- Biện pháp 4: Giao bài tập ôn luyện qua mã PIN tại nhà để phụ huynh cùng đồng hành.

III. HIỆU QUẢ ĐẠT ĐƯỢC
- Tỷ lệ học sinh hứng thú và chủ động giơ tay tăng rõ rệt từ 58% lên 92%.
- Học sinh nắm vững trọng tâm bài học ngay tại lớp, giảm áp lực ghi nhớ máy móc.

IV. KẾT LUẬN VÀ KIẾN NGHỊ
Đề tài có tính khả thi cao, dễ áp dụng rộng rãi tại các tổ chuyên môn trong nhà trường.`;
    }

    if (tab === 'quiz') {
      return `BỘ CÂU HỎI TRẮC NGHIỆM ÔN TẬP
Chủ đề: ${t} | Môn: ${s} | Khối: ${g}

Câu 1 (Nhận biết): Khái niệm trọng tâm của chủ đề "${t}" là gì?
A. Nội dung cơ bản thứ nhất
B. Đặc điểm cốt lõi và ứng dụng thực tiễn (Đáp án đúng)
C. Một ví dụ minh họa mở rộng
D. Cả A và C đều sai

Câu 2 (Thông hiểu): Khi vận dụng kiến thức về ${t} vào bài tập thực hành, bước đầu tiên cần làm là gì?
A. Xác định rõ yêu cầu đề bài và dữ kiện đã cho (Đáp án đúng)
B. Làm ngay không cần phân tích
C. Bỏ qua bước kiểm tra kết quả
D. Sao chép đáp án mẫu

Câu 3 (Vận dụng): Giáo viên tổ chức trò chơi "Kéo co kiến thức" cho nội dung ${t} nhằm mục đích chính nào?
A. Tăng thời gian nghỉ giải lao
B. Củng cố kiến thức nhanh và rèn tinh thần đồng đội (Đáp án đúng)
C. Thay thế hoàn toàn sách giáo khoa
D. Không đánh giá được học sinh

ĐÁP ÁN NHANH: 1.B | 2.A | 3.B`;
    }

    if (tab === 'remark') {
      return `MẪU NHẬN XÉT HỌC BẠ & ĐÁNH GIÁ THƯỜNG XUYÊN (${s} - ${g})
Chủ đề / Đợt đánh giá: ${t}

1. Mức Hoàn thành xuất sắc (HTT):
- Nắm vững kiến thức môn ${s}, vận dụng linh hoạt vào thực tế; tích cực phát biểu và hỗ trợ bạn trong các hoạt động nhóm.

2. Mức Hoàn thành tốt (HTT/HT):
- Có ý thức học tập nghiêm túc, hoàn thành đầy đủ nhiệm vụ môn ${s}; cần mạnh dạn hơn khi trình bày ý kiến trước lớp.

3. Mức Hoàn thành / Cần cố gắng thêm:
- Đã nắm được kiến thức cơ bản; cần rèn thêm kỹ năng làm bài và ôn tập đều đặn các nội dung trọng tâm của phần ${t}.`;
    }

    return `KẾ HOẠCH BÀI DẠY (CÔNG VĂN 5512)
Môn: ${s} — ${g}
Tên bài dạy: ${t}
Người soạn: ${BRAND.owner}

I. MỤC TIÊU
1. Kiến thức: Hiểu và trình bày được nội dung cốt lõi về ${t}.
2. Năng lực: Phát triển năng lực tự học, giao tiếp - hợp tác nhóm và giải quyết vấn đề.
3. Phẩm chất: Chăm chỉ, trung thực, có trách nhiệm trong hoạt động nhóm.

II. THIẾT BỊ DẠY HỌC & HỌC LIỆU
- Máy chiếu, phiếu học tập, công cụ số trên nền tảng ${BRAND.name} (Vòng quay, Kéo co, Đồng hồ đếm ngược).

III. TIẾN TRÌNH DẠY HỌC
1. Hoạt động 1: Khởi động (5 phút) — Chơi Lật mảnh ghép dẫn dắt vào bài mới.
2. Hoạt động 2: Hình thành kiến thức mới (15 phút) — Thảo luận nhóm kết hợp Đồng hồ đếm ngược.
3. Hoạt động 3: Luyện tập (15 phút) — Thi đấu Kéo co kiến thức giữa 2 đội.
4. Hoạt động 4: Vận dụng & dặn dò (5 phút) — Giao nhiệm vụ về nhà qua mã PIN lớp học.`;
  }

  async function callGemini(prompt) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });
    if (!res.ok) throw new Error('Lỗi gọi Gemini API');
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  function render() {
    container.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🤖</div>
            <div>
              <h1>Trợ Lý AI Dành Cho Giáo Viên</h1>
              <p>Hỗ trợ soạn SKKN, tạo đề trắc nghiệm, nhận xét học bạ &amp; giáo án 5512</p>
            </div>
          </div>
          <button class="btn btn-glass" id="ai-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container">
        <div class="filter-bar">
          <div class="filter-tabs">
            ${TABS.map(
              (t) => `<button class="filter-tab ${activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="two-col">
          <div class="panel">
            <h3 style="margin-top:0;">⚙️ Thông tin đầu vào</h3>
            <form id="ai-gen-form">
              <div class="form-group">
                <label>Tên đề tài / Chủ đề bài học</label>
                <input class="form-control" id="ai-topic" required placeholder="VD: Ứng dụng trò chơi số vào dạy học Toán lớp 5">
              </div>
              <div class="form-group">
                <label>Môn học</label>
                <input class="form-control" id="ai-subject" value="Toán học">
              </div>
              <div class="form-group">
                <label>Khối lớp</label>
                <input class="form-control" id="ai-grade" value="Lớp 5">
              </div>
              <div class="form-group">
                <label>Gemini API Key cá nhân (tùy chọn — bỏ trống vẫn tạo mẫu chuẩn ngay)</label>
                <input type="password" class="form-control" id="ai-key" value="${escapeHtml(apiKey)}" placeholder="Dán AIza... nếu muốn AI viết chi tiết">
              </div>
              <button type="submit" class="btn btn-primary btn-lg" id="ai-submit-btn" style="width:100%;">✨ Tạo nội dung ngay</button>
            </form>
          </div>

          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <h3 style="margin:0;">📄 Kết quả soạn thảo</h3>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-sm btn-outline" id="ai-copy">📋 Sao chép</button>
                <button class="btn btn-sm btn-accent" id="ai-export">⬇ Tải file (.doc)</button>
              </div>
            </div>
            <textarea class="form-control" id="ai-output" rows="18" placeholder="Nhấn 'Tạo nội dung ngay' để sinh đề cương SKKN, câu hỏi, nhận xét hoặc giáo án...">${escapeHtml(outputText)}</textarea>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#ai-back').addEventListener('click', () => navigate('/'));
    container.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });

    container.querySelector('#ai-gen-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const topic = container.querySelector('#ai-topic').value.trim();
      const subject = container.querySelector('#ai-subject').value.trim();
      const grade = container.querySelector('#ai-grade').value.trim();
      apiKey = container.querySelector('#ai-key').value.trim();
      saveStorage('cgh_gemini_key', apiKey);

      const submitBtn = container.querySelector('#ai-submit-btn');
      if (apiKey) {
        submitBtn.disabled = true;
        submitBtn.textContent = '⏳ Đang kết nối Gemini AI...';
        try {
          const prompt = `Bạn là chuyên gia giáo dục Việt Nam. Hãy soạn nội dung tiếng Việt chuẩn mực cho mục "${activeTab}" với chủ đề "${topic}", môn "${subject}", khối "${grade}". Trình bày rõ ràng bằng văn bản thuần.`;
          const aiRes = await callGemini(prompt);
          outputText = aiRes || buildTemplateOutput(activeTab, topic, subject, grade);
          showToast('Đã tạo nội dung bằng Gemini AI!', 'success');
        } catch {
          outputText = buildTemplateOutput(activeTab, topic, subject, grade);
          showToast('Không kết nối được Gemini API, đã chuyển sang mẫu chuẩn có sẵn!', 'warning');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = '✨ Tạo nội dung ngay';
        }
      } else {
        outputText = buildTemplateOutput(activeTab, topic, subject, grade);
        showToast('Đã tạo văn bản mẫu thành công!', 'success');
      }
      container.querySelector('#ai-output').value = outputText;
    });

    container.querySelector('#ai-copy').addEventListener('click', () => {
      const val = container.querySelector('#ai-output').value;
      if (!val) return;
      navigator.clipboard?.writeText(val);
      showToast('Đã sao chép toàn bộ nội dung!', 'success');
    });

    container.querySelector('#ai-export').addEventListener('click', () => {
      const val = container.querySelector('#ai-output').value;
      if (!val) {
        showToast('Chưa có nội dung để tải xuống!', 'warning');
        return;
      }
      downloadTextFile(`co-giao-huong-${activeTab}.doc`, val, 'application/msword;charset=utf-8');
      showToast('Đã tải file Word (.doc)!', 'success');
    });
  }

  render();
}
