export function createDossiers(now = Date.now()) {
  return [
    {
      _id: 'himass', playerName: 'Himass', initials: 'HM', caseId: 'SIM-HIM-001', teamLabel: 'Đội mô phỏng A',
      category: 'Xem xét tính tương xứng', sanctionDays: 90, deadlineEpochMs: now + 6 * 3600000,
      summary: 'Bài tập giả định: so sánh một mức xử lý 90 ngày với các khung tham chiếu mô phỏng. Không mô tả vi phạm hay quyết định có thật về tuyển thủ.',
      ruleRef: 'Quy tắc minh họa §4.2',
      comparisons: [
        { id: 'baseline', label: 'Khung cơ sở mẫu', referenceDays: 30, rationale: 'Mốc giả định cho bài tập so sánh, không phải án lệ.' },
        { id: 'aggravated', label: 'Khung tăng nặng mẫu', referenceDays: 60, rationale: 'Mốc giả định có yếu tố tăng nặng.' },
        { id: 'maximum', label: 'Mức trần mẫu', referenceDays: 90, rationale: 'Mức trần minh họa trong bộ dữ liệu này.' },
      ],
      evidence: [
        { id: 'log', title: 'Nhật ký tình huống mẫu', kind: 'LOG MÔ PHỎNG', description: 'Dữ liệu giả định để luyện cách đánh giá nguồn và trình tự sự kiện.' },
        { id: 'policy', title: 'Bảng mức xử lý minh họa', kind: 'QUY TẮC MẪU', description: 'Các mốc 30 / 60 / 90 ngày chỉ phục vụ phép tính trong bài.' },
      ],
      timeline: [
        { id: 'review', title: 'Mở hồ sơ mô phỏng', detail: 'Tạo tình huống và bộ tài liệu học tập.' },
        { id: 'notice', title: 'Thông báo mức xử lý mẫu', detail: 'Mức 90 ngày được dùng làm đầu vào so sánh.' },
        { id: 'appeal', title: 'Cửa sổ kháng nghị đang mở', detail: 'Hạn được neo theo timestamp khi seed hoặc khởi tạo demo.' },
      ],
    },
    {
      _id: 'tanvuu', playerName: 'TanVuu', initials: 'TV', caseId: 'SIM-TAN-002', teamLabel: 'Đội mô phỏng B',
      category: 'Xem xét quy trình', sanctionDays: 45, deadlineEpochMs: now + 24 * 3600000,
      summary: 'Bài tập giả định: đánh giá một mức xử lý 45 ngày và yêu cầu bổ sung thông tin về quy trình. Tất cả dữ liệu là mô phỏng, không khẳng định sự kiện thật.',
      ruleRef: 'Quy tắc minh họa §5.1',
      comparisons: [
        { id: 'baseline', label: 'Khung cơ sở mẫu', referenceDays: 30, rationale: 'Mốc chung giả định của bài tập.' },
        { id: 'procedural', label: 'Khung quy trình mẫu', referenceDays: 45, rationale: 'Mức tham chiếu minh họa cho cùng nhóm tình huống.' },
        { id: 'aggravated', label: 'Khung tăng nặng mẫu', referenceDays: 60, rationale: 'Mốc giả định có yếu tố tăng nặng.' },
      ],
      evidence: [
        { id: 'notice', title: 'Thông báo quy trình mẫu', kind: 'VĂN BẢN MÔ PHỎNG', description: 'Luyện cách xác định bước thông báo và quyền giải trình.' },
        { id: 'statement', title: 'Bản giải trình minh họa', kind: 'GIẢI TRÌNH MẪU', description: 'Mô tả giả định, không phải phát ngôn của tuyển thủ.' },
      ],
      timeline: [
        { id: 'review', title: 'Mở hồ sơ mô phỏng', detail: 'Tạo bộ dữ liệu quy trình minh họa.' },
        { id: 'notice', title: 'Ghi nhận mức xử lý mẫu', detail: 'Mức 45 ngày được dùng làm đầu vào so sánh.' },
        { id: 'appeal', title: 'Tiếp nhận ý kiến', detail: 'Cửa sổ minh họa mở 24 giờ kể từ lúc khởi tạo.' },
      ],
    },
  ]
}
