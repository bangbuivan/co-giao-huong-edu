/**
 * Catalog data, pricing tiers, and built-in Vietnamese classroom presets
 * for Cô giáo: Hương platform.
 */

export const BRAND = {
  name: 'Cô giáo: Hương',
  shortTag: 'Giáo viên Đổi mới',
  owner: 'Cô giáo Hương',
  tagline: 'Trò chơi dạy học, công cụ AI và hơn thế nữa',
  description:
    'Nền tảng dành cho giáo viên các cấp, cung cấp các công cụ dạy học thông minh, trò chơi tương tác và trợ lý AI giúp tiết học sôi động, hiệu quả.',
  email: 'lienhe@cogiaohuong.edu.vn',
  location: 'Việt Nam'
};

export const TOOLS_CATALOG = [
  {
    id: 'wheel-quiz',
    title: 'Vòng Quay - Đua Vịt',
    category: 'games',
    icon: '🎡',
    iconBg: '#fef3c7',
    badge: 'Chơi ngay',
    badgeClass: 'badge-live',
    live: true,
    route: '/wheel-quiz',
    description: 'Quay vòng quay may mắn hoặc đua vịt ngẫu nhiên để gọi học sinh kết hợp trả lời trắc nghiệm vui nhộn.'
  },
  {
    id: 'tug-of-war',
    title: 'Kéo Co Kiến Thức',
    category: 'games',
    icon: '🪢',
    iconBg: '#fee2e2',
    badge: 'Chơi ngay',
    badgeClass: 'badge-live',
    live: true,
    route: '/tug-of-war-game',
    description: 'Hai đội Xanh - Đỏ thi đấu trả lời câu hỏi nhanh để kéo dây giành chiến thắng đầy sôi động.'
  },
  {
    id: 'flip-puzzle',
    title: 'Trò Chơi Lật Mảnh Ghép',
    category: 'games',
    icon: '🧩',
    iconBg: '#e0e7ff',
    badge: 'Chơi ngay',
    badgeClass: 'badge-live',
    live: true,
    route: '/flip-puzzle-game',
    description: 'Học sinh trả lời câu hỏi để mở từng mảnh ghép và đoán từ khóa bí mật ẩn phía sau.'
  },
  {
    id: 'flashcard',
    title: 'Thẻ Lật (Flashcard)',
    category: 'games',
    icon: '🃏',
    iconBg: '#d1fae5',
    badge: 'Chơi ngay',
    badgeClass: 'badge-live',
    live: true,
    route: '/flashcard',
    description: 'Ôn tập từ vựng, công thức, khái niệm bằng thẻ lật 3D kèm thống kê tiến độ đã thuộc.'
  },
  {
    id: 'class-timer',
    title: 'Đồng Hồ Đếm Ngược',
    category: 'utilities',
    icon: '⏱️',
    iconBg: '#dbeafe',
    badge: 'Chạy ngay',
    badgeClass: 'badge-live',
    live: true,
    route: '/class-timer',
    description: 'Nhiều giao diện đồng hồ vui nhộn chiếu lên lớp: Cổ điển, Bom hẹn giờ, Tên lửa, Đồng hồ cát.'
  },
  {
    id: 'noise-tracker',
    title: 'Rồng Ngủ - Quản Lý Tiếng Ồn',
    category: 'utilities',
    icon: '🐉',
    iconBg: '#fce7f3',
    badge: 'Chạy ngay',
    badgeClass: 'badge-live',
    live: true,
    route: '/noise-tracker',
    description: 'Rồng ngủ ngoan khi lớp yên tĩnh và thức giấc cảnh báo khi độ ồn vượt ngưỡng qua micro.'
  },
  {
    id: 'ai-tools',
    title: 'Công Cụ AI Giáo Viên',
    category: 'ai',
    icon: '🤖',
    iconBg: '#ede9fe',
    badge: 'Tương tác',
    badgeClass: 'badge-ai',
    live: true,
    route: '/ai-tools',
    description: 'Soạn SKKN, biện pháp GVG, nhận xét học bạ VnEdu, tạo câu hỏi trắc nghiệm & giáo án 5512.'
  },
  {
    id: 'student-join',
    title: 'Tham Gia Lớp Học (Mã PIN)',
    category: 'utilities',
    icon: '🎮',
    iconBg: '#ccfbf1',
    badge: 'Chạy ngay',
    badgeClass: 'badge-live',
    live: true,
    route: '/thamgia',
    description: 'Học sinh nhập mã PIN 6 số để làm bài kiểm tra nhanh, xem điểm và bảng xếp hạng tức thì.'
  },
  {
    id: 'teaching-materials',
    title: 'Kho Học Liệu Cộng Đồng',
    category: 'utilities',
    icon: '📚',
    iconBg: '#e0f2fe',
    badge: 'Mở kho',
    badgeClass: 'badge-live',
    live: true,
    route: '/teaching-materials',
    description: 'Bộ câu hỏi mẫu Toán, Ngữ văn, Tiếng Anh, Lịch sử, KHTN dùng ngay cho các trò chơi.'
  },
  {
    id: 'interactive-video',
    title: 'Video Tương Tác',
    category: 'games',
    icon: '🎬',
    iconBg: '#ffedd5',
    badge: 'Mô tả & Mẫu',
    badgeClass: 'badge-pro',
    live: false,
    description: 'Tạo bài giảng video có câu hỏi trắc nghiệm bật lên tự động tại các mốc thời gian quy định.',
    guideSteps: [
      'Chọn video bài giảng từ YouTube hoặc tệp MP4.',
      'Đánh dấu mốc thời gian (ví dụ 01:30, 03:45) và gắn câu hỏi trắc nghiệm.',
      'Học sinh xem đến mốc sẽ tạm dừng để trả lời trước khi xem tiếp.'
    ]
  },
  {
    id: 'interactive-image',
    title: 'Ảnh Tương Tác',
    category: 'games',
    icon: '🖼️',
    iconBg: '#f3e8ff',
    badge: 'Mô tả & Mẫu',
    badgeClass: 'badge-pro',
    live: false,
    description: 'Đặt các điểm chạm (hotspot) lên bản đồ, sơ đồ giải phẫu hoặc tranh minh họa kèm câu hỏi.',
    guideSteps: [
      'Tải lên sơ đồ tư duy, bản đồ địa lý hoặc tranh cấu tạo sinh học.',
      'Chạm vào từng vị trí để thêm ghi chú hoặc câu hỏi kiểm tra.',
      'Chiếu lên bảng tương tác cho học sinh lên chạm và giải đáp.'
    ]
  },
  {
    id: 'panorama-museum',
    title: 'Phòng Tranh 3D & 360°',
    category: 'games',
    icon: '🏛️',
    iconBg: '#e0f2fe',
    badge: 'Mô tả & Mẫu',
    badgeClass: 'badge-pro',
    live: false,
    description: 'Triển lãm sản phẩm học tập của học sinh trong không gian phòng tranh 3D hoặc ảnh toàn cảnh 360°.',
    guideSteps: [
      'Tạo phòng trưng bày chủ đề (Mỹ thuật, Lịch sử địa phương, STEM).',
      'Tải ảnh sản phẩm của từng nhóm học sinh lên khung tranh ảo.',
      'Cả lớp cùng tham quan và bình chọn tác phẩm ấn tượng.'
    ]
  },
  {
    id: 'crossword',
    title: 'Giải Ô Chữ - Khóa Bí Mật',
    category: 'games',
    icon: '🔤',
    iconBg: '#fef9c3',
    badge: 'Mô tả & Mẫu',
    badgeClass: 'badge-pro',
    live: false,
    description: 'Tạo bảng ô chữ hàng ngang và từ khóa hàng dọc giúp củng cố kiến thức cuối tiết học.',
    guideSteps: [
      'Nhập từ khóa hàng dọc và danh sách gợi ý từng hàng ngang.',
      'Học sinh chọn số hàng ngang, đọc gợi ý và điền đáp án.',
      'Gợi ý dùng ngay tính năng Lật Mảnh Ghép để tổ chức tương tự trên lớp.'
    ]
  },
  {
    id: 'hand-slash',
    title: 'Chém Hoa Quả / Nghiêng Đầu AI',
    category: 'games',
    icon: '✋',
    iconBg: '#fce7f3',
    badge: 'AI Camera',
    badgeClass: 'badge-ai',
    live: false,
    description: 'Nhận diện cử chỉ tay hoặc nghiêng đầu qua camera để học sinh vận động chọn đáp án đúng.',
    guideSteps: [
      'Bật camera máy tính chiếu lên màn hình lớn.',
      'Học sinh giơ tay chém đáp án hoặc nghiêng đầu trái/phải để chọn A/B.',
      'Phù hợp hoạt động khởi động 3-5 phút đầu giờ.'
    ]
  },
  {
    id: 'paper-mode',
    title: 'Chế Độ Giấy (Quét Thẻ A/B/C/D)',
    category: 'utilities',
    icon: '📄',
    iconBg: '#fef3c7',
    badge: 'Beta',
    badgeClass: 'badge-beta',
    live: false,
    description: 'Quét thẻ giấy in sẵn của học sinh bằng camera để chấm trắc nghiệm cả lớp không cần điện thoại.',
    guideSteps: [
      'In bộ thẻ mã QR A/B/C/D phát cho mỗi học sinh đầu năm.',
      'Học sinh giơ thẻ theo cạnh đáp án muốn chọn.',
      'Giáo viên quét một lượt qua lớp để tổng hợp tỷ lệ đúng sai ngay lập tức.'
    ]
  },
  {
    id: 'ai-exam',
    title: 'AI Tạo Đề Thi & Ma Trận 7991',
    category: 'ai',
    icon: '📝',
    iconBg: '#ede9fe',
    badge: 'AI',
    badgeClass: 'badge-ai',
    live: true,
    route: '/ai-tools',
    description: 'Xây dựng ma trận, bản đặc tả và đề kiểm tra trắc nghiệm - tự luận theo chuẩn chương trình mới.'
  },
  {
    id: 'mind-map',
    title: 'Sơ Đồ Tư Duy & Hành Trình Học Tập',
    category: 'utilities',
    icon: '🧠',
    iconBg: '#dcfce7',
    badge: 'Mô tả & Mẫu',
    badgeClass: 'badge-pro',
    live: false,
    description: 'Hệ thống hóa kiến thức bài học theo nhánh trực quan và chặng thử thách cho học sinh.',
    guideSteps: [
      'Xác định chủ đề trung tâm và 3-5 nhánh ý chính.',
      'Gắn bài tập củng cố ở cuối mỗi chặng.',
      'Xuất ảnh hoặc chiếu trực tiếp khi tổng kết bài.'
    ]
  },
  {
    id: 'zombie-defense',
    title: 'Chặn Zombie & Đoàn Tàu Tri Thức',
    category: 'games',
    icon: '🚂',
    iconBg: '#fee2e2',
    badge: 'Mô tả & Mẫu',
    badgeClass: 'badge-pro',
    live: false,
    description: 'Trò chơi nối toa tàu theo chuỗi kiến thức và phòng thủ trả lời nhanh trước khi hết giờ.',
    guideSteps: [
      'Chuẩn bị bộ 8-12 câu hỏi trắc nghiệm theo mức độ tăng dần.',
      'Chia lớp thành các nhóm thi đua ghi điểm phòng thủ.',
      'Có thể dùng Kéo Co Kiến Thức để thi đấu đối kháng trực tiếp.'
    ]
  }
];

export const PRICING_PLANS = [
  {
    id: 'free',
    name: 'Gói Miễn Phí',
    price: '0₫',
    unit: '/ mãi mãi',
    badge: 'Dùng thử ngay',
    featured: false,
    description: 'Trải nghiệm các trò chơi lớp học và tiện ích cơ bản hoàn toàn miễn phí.',
    features: [
      '✅ Vòng quay may mắn & Đua vịt không giới hạn',
      '✅ Kéo co kiến thức & Lật mảnh ghép mẫu',
      '✅ Đồng hồ đếm ngược 4 chủ đề lớp học',
      '✅ Thẻ lật Flashcard & Quản lý tiếng ồn',
      '✅ Tham gia lớp học bằng mã PIN demo'
    ],
    cta: 'Dùng miễn phí ngay'
  },
  {
    id: 'fullgame',
    name: 'Gói FullGame — Trọn bộ Tương tác',
    price: '200.000₫',
    unit: '/ năm',
    badge: 'Được ưa chuộng nhất',
    featured: true,
    description: 'Mở khóa toàn bộ 20+ trò chơi tương tác, lưu trữ đám mây và báo cáo chi tiết từng học sinh.',
    features: [
      '👑 Mở khóa không giới hạn 20+ trò chơi dạy học',
      '👑 Lưu danh sách nhiều lớp học & ngân hàng đề',
      '👑 Xuất báo cáo kết quả học sinh ra Excel',
      '👑 Tùy chỉnh âm thanh, hình ảnh & thương hiệu lớp',
      '👑 Hỗ trợ kỹ thuật 1-1 từ đội ngũ Cô giáo Hương'
    ],
    cta: 'Đăng ký gói FullGame'
  },
  {
    id: 'fullai',
    name: 'Gói FullAI — Trợ lý Chuyên môn',
    price: '250.000₫',
    unit: '/ năm',
    badge: 'Tiết kiệm 80% thời gian',
    featured: false,
    description: 'Trọn bộ trợ lý AI hỗ trợ soạn SKKN, biện pháp GVG, đề thi ma trận 7991 và nhận xét học bạ.',
    features: [
      '🤖 AI viết Sáng kiến kinh nghiệm (SKKN) chuyên sâu',
      '🤖 AI soạn Biện pháp Giáo viên giỏi các cấp',
      '🤖 Tạo đề thi + ma trận + đặc tả chuẩn BGD',
      '🤖 Viết nhận xét học bạ hàng loạt nhanh chóng',
      '🤖 Xuất file Word (.doc/.docx) chuẩn Nghị định 30'
    ],
    cta: 'Đăng ký gói FullAI'
  }
];

export const DEFAULT_STUDENTS = [
  'Nguyễn Minh An',
  'Trần Bảo Châu',
  'Lê Gia Huy',
  'Phạm Ngọc Linh',
  'Hoàng Đức Mạnh',
  'Vũ Thảo Nhi',
  'Đỗ Quang Vinh',
  'Bùi Khánh Vy'
];

export const DEFAULT_TUG_QUESTIONS = [
  {
    q: 'Thủ đô của nước Việt Nam là thành phố nào?',
    options: ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Huế'],
    answer: 1
  },
  {
    q: 'Kết quả của phép tính 15 × 4 + 12 là bao nhiêu?',
    options: ['62', '70', '72', '84'],
    answer: 2
  },
  {
    q: 'Trong câu "Mùa xuân về, hoa đào nở rộ", từ "nở rộ" thuộc từ loại nào?',
    options: ['Danh từ', 'Động từ', 'Tính từ', 'Đại từ'],
    answer: 1
  },
  {
    q: 'Hành tinh nào được mệnh danh là "Hành tinh Đỏ" trong Hệ Mặt Trời?',
    options: ['Sao Kim', 'Sao Hỏa', 'Sao Mộc', 'Sao Thổ'],
    answer: 1
  },
  {
    q: 'Từ tiếng Anh nào có nghĩa là "Giáo viên"?',
    options: ['Student', 'Doctor', 'Teacher', 'Engineer'],
    answer: 2
  },
  {
    q: 'Chiến thắng Điện Biên Phủ diễn ra vào năm nào?',
    options: ['1945', '1954', '1968', '1975'],
    answer: 1
  }
];

export const DEFAULT_PUZZLE_SETS = [
  {
    id: 'van-mieu',
    title: 'Di tích lịch sử nổi tiếng tại Hà Nội',
    keyword: 'VĂN MIẾU QUỐC TỬ GIÁM',
    hint: 'Trường đại học đầu tiên của nước ta (gồm 5 chữ)',
    themeBg: 'linear-gradient(135deg, #b91c1c, #ea580c)',
    icon: '🏯',
    questions: [
      { q: 'Ai là người sáng lập triều đại nhà Lý?', a: 'Lý Thái Tổ (Lý Công Uẩn)' },
      { q: 'Kinh thành Thăng Long được dời đô vào năm nào?', a: 'Năm 1010' },
      { q: 'Hình tượng gắn liền với truyền thống hiếu học ở Văn Miếu?', a: 'Bia Tiến sĩ trên lưng Rùa' },
      { q: 'Công trình biểu tượng của Thủ đô nằm ở Văn Miếu?', a: 'Khuê Văn Các' },
      { q: 'Vị thầy giáo mẫu mực được thờ tại Quốc Tử Giám?', a: 'Chu Văn An' },
      { q: 'Ngày Nhà giáo Việt Nam là ngày nào?', a: 'Ngày 20 tháng 11' }
    ]
  },
  {
    id: 'he-mat-troi',
    title: 'Khoa học tự nhiên: Vũ trụ quanh ta',
    keyword: 'TRÁI ĐẤT',
    hint: 'Ngôi nhà chung của loài người (2 chữ)',
    themeBg: 'linear-gradient(135deg, #0f172a, #2563eb)',
    icon: '🌍',
    questions: [
      { q: 'Ngôi sao ở trung tâm Hệ Mặt Trời là gì?', a: 'Mặt Trời' },
      { q: 'Vệ tinh tự nhiên duy nhất của Trái Đất?', a: 'Mặt Trăng' },
      { q: 'Khí chiếm tỷ lệ nhiều nhất trong khí quyển (78%)?', a: 'Nitơ (Nitrogen)' },
      { q: 'Quá trình cây xanh tạo ra oxi nhờ ánh sáng gọi là gì?', a: 'Quang hợp' },
      { q: 'Trái Đất quay một vòng quanh Mặt Trời mất khoảng bao lâu?', a: '365 ngày (1 năm)' },
      { q: 'Đại dương lớn nhất trên Trái Đất?', a: 'Thái Bình Dương' }
    ]
  }
];

export const DEFAULT_FLASHCARD_DECKS = [
  {
    id: 'english-classroom',
    title: 'Tiếng Anh Giao Tiếp Lớp Học',
    cards: [
      { front: 'Raise your hand', back: 'Giơ tay phát biểu' },
      { front: 'Work in pairs', back: 'Làm việc theo cặp' },
      { front: 'Pay attention, please', back: 'Xin vui lòng chú ý' },
      { front: 'Submit your assignment', back: 'Nộp bài tập của em' },
      { front: 'Creative thinking', back: 'Tư duy sáng tạo' },
      { front: 'Well done!', back: 'Làm tốt lắm!' }
    ]
  },
  {
    id: 'math-formulas',
    title: 'Công Thức Hình Học Cơ Bản',
    cards: [
      { front: 'Diện tích hình chữ nhật', back: 'S = chiều dài × chiều rộng' },
      { front: 'Diện tích hình tam giác', back: 'S = (đáy × chiều cao) / 2' },
      { front: 'Chu vi hình tròn', back: 'C = 2 × π × r (hoặc d × π)' },
      { front: 'Diện tích hình tròn', back: 'S = π × r²' },
      { front: 'Định lý Py-ta-go', back: 'a² + b² = c² (tam giác vuông)' }
    ]
  }
];

export const TEACHING_MATERIALS = [
  {
    id: 'm1',
    subject: 'Toán học',
    grade: 'Tiểu học & THCS',
    title: 'Bộ câu hỏi Kéo Co Kiến Thức - Phép tính nhanh & Hình học',
    type: 'Trò chơi Kéo Co',
    route: '/tug-of-war-game',
    downloads: 1240
  },
  {
    id: 'm2',
    subject: 'Lịch sử',
    grade: 'THCS & THPT',
    title: 'Lật Mảnh Ghép: Di sản Thăng Long - Hà Nội',
    type: 'Lật Mảnh Ghép',
    route: '/flip-puzzle-game',
    downloads: 980
  },
  {
    id: 'm3',
    subject: 'Tiếng Anh',
    grade: 'Mọi cấp học',
    title: 'Flashcard Từ vựng Giao tiếp Lớp học Tích cực',
    type: 'Thẻ lật Flashcard',
    route: '/flashcard',
    downloads: 1530
  },
  {
    id: 'm4',
    subject: 'Quản lý lớp',
    grade: 'Mọi cấp học',
    title: 'Danh sách gọi tên Vòng Quay May Mắn kèm câu hỏi khởi động',
    type: 'Vòng Quay - Đua Vịt',
    route: '/wheel-quiz',
    downloads: 2150
  },
  {
    id: 'm5',
    subject: 'Chuyên môn GV',
    grade: 'Giáo viên các cấp',
    title: 'Mẫu Sáng Kiến Kinh Nghiệm ứng dụng Game hóa & AI trong giảng dạy',
    type: 'Công cụ AI SKKN',
    route: '/ai-tools',
    downloads: 1875
  }
];
