# Thiết lập quy trình quầy thu ngân, pha chế và chống gian lận thất thoát

> **Nhóm chuyên môn:** F&B, Nhà hàng, Khách sạn & Du lịch | **Kho độc lập:** `vbc-official/fnb-bar-cashier-anti-fraud` | **Giấy phép:** MIT

Xây dựng quy trình kiểm soát nội bộ chặt chẽ giữa quầy thu ngân, pha chế/bếp và phục vụ, bịt kín các lỗ hổng gian lận phổ biến như hủy hóa đơn, thu tiền không nhập POS, rút ruột định lượng hoặc tráo nguyên liệu.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Thiết lập quy trình quầy thu ngân, pha chế và chống gian lận thất thoát** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Chủ quán không trực tiếp có mặt tại cửa hàng thường xuyên và cần hệ thống vận hành tự kiểm soát chống thất thoát.
- Phát hiện chênh lệch tiền mặt cuối ca, tồn kho đồ uống (bia, nước ngọt, cà phê, rượu) bị hụt bất thường hoặc tỷ lệ hủy bill cao.
- Thiết lập quy trình bàn giao ca, kiểm quỹ và phân quyền phần mềm POS trước khi khai trương cửa hàng mới.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `fnb-bar-cashier-anti-fraud` để thực hiện: Thiết lập quy trình quầy thu ngân, pha chế và chống gian lận thất thoát."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Thiết lập quy trình quầy thu ngân, pha chế và chống gian lận thất thoát."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Thiết lập quy trình quầy thu ngân, pha chế và chống gian lận thất thoát."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Nguyên tắc phân tách nhiệm vụ (Segregation of Duties) trong kiểm soát nội bộ (COSO Framework).
- Quy trình kiểm soát chu trình tiền mặt (Cash Handling SOP) và đối soát POS - Két tiền - Kho.
- Quy định về hóa đơn điện tử khởi tạo từ máy tính tiền theo Nghị định 123/2020/NĐ-CP và Thông tư 78/2021/TT-BTC.

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Phần mềm POS & phân quyền** | Tính năng phân quyền nhân viên, nhật ký hủy món/hủy bill (Void/Cancel Log) và kết nối máy in bếp/bar. |
| **Danh mục hàng dễ thất thoát** | Các mặt hàng đếm theo đơn vị (bia chai/lon, nước đóng chai) hoặc định lượng đắt tiền (rượu mạnh, cà phê hạt, topping). |
| **Hệ thống camera giám sát** | Vị trí góc quay camera tại quầy thu ngân, két tiền, quầy pha chế và cửa kho. |
| **Định mức quỹ tiền lẻ đầu ca** | Số tiền mặt cố định (Float Cash) giao cho thu ngân đầu mỗi ca làm việc. |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Phần mềm POS & phân quyền": "<Tính năng phân quyền nhân viên, nhật ký hủy món/>",
  "Danh mục hàng dễ thất thoát": "<Các mặt hàng đếm theo đơn vị (bia chai/lon, nước>",
  "Hệ thống camera giám sát": "<Vị trí góc quay camera tại quầy thu ngân, két ti>",
  "Định mức quỹ tiền lẻ đầu ca": "<Số tiền mặt cố định (Float Cash) giao cho thu ng>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Phân quyền chặt chẽ trên phần mềm POS và khóa tính năng nhạy cảm
  - Cấm nhân viên thu ngân tự ý xóa món đã gửi xuống bếp/bar (Void), giảm giá (Discount) hoặc mở két tiền thủ công; mọi thao tác này phải có mã PIN hoặc thẻ từ của Quản lý ca.
  - Thiết lập quy tắc bắt buộc: Bếp và Bar chỉ ra món khi có phiếu in từ máy in POS (hoặc màn hình KDS), tuyệt đối không làm món theo lời nói miệng.

### Bước 2: Thiết lập quy trình thanh toán minh bạch và giao ca 2 bên (Blind Drop)
  - Áp dụng quy trình xuất hóa đơn tạm tính trước khi thu tiền và in hóa đơn thanh toán ngay sau khi nhận tiền; đặt biển thông báo 'Quý khách được miễn phí nếu không nhận được hóa đơn'.
  - Thực hiện kiểm tiền giao ca theo nguyên tắc đếm tiền thực tế trước khi đối chiếu với báo cáo POS (Blind Cash Count), ghi nhận chênh lệch vào biên bản bàn giao ca có chữ ký 2 bên.

### Bước 3: Kiểm soát quầy Bar/Pha chế bằng định mức và kiểm kho mù
  - Trang bị dụng cụ đong chuẩn (Jigger, cân tiểu ly, máy định lượng đường/trà) tại quầy bar và gắn camera góc rộng nhìn rõ thao tác pha chế và két tiền.
  - Kiểm đếm hàng đóng chai/lon (bia, nước ngọt) và nguyên liệu chủ chốt cuối mỗi ngày, đối chiếu trực tiếp với số lượng đã bán trên POS.

### Bước 4: Giám sát báo cáo bất thường (Exception Report) hằng ngày
  - Kiểm tra báo cáo POS hằng ngày tập trung vào các chỉ số: Số lần mở két không có hóa đơn (No-sale), Tổng giá trị hủy/tặng món, Hóa đơn tách/gộp bàn và Thanh toán tiền mặt vs Chuyển khoản.
  - Kiểm tra ngẫu nhiên camera đối chiếu với thời điểm xảy ra thao tác hủy bill hoặc mở két bất thường.

### Bước 5: Quy định chế tài xử lý vi phạm và kiểm kê kho đột xuất
  - Ban hành nội quy lao động quy định rõ mức xử lý khi thu tiền không nhập máy, tự ý mang hàng ngoài vào bán hoặc gian lận hóa đơn.
  - Tổ chức kiểm kê kho đột xuất (Spot Check) không báo trước 2 lần/tháng cho các mặt hàng giá trị cao.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Tiền mặt phải nộp cuối ca = Tiền quỹ đầu ca (Float) + Doanh thu tiền mặt trên POS - Chi tiêu vặt có chứng từ được duyệt.
- Ngưỡng chênh lệch két tiền cho phép: 0 đồng (mọi khoản thiếu/thừa > 20.000đ đều phải giải trình và ghi biên bản).
- Chênh lệch tồn kho hàng đếm (Variance) = Tồn đầu ca + Nhập trong ca - Xuất bán trên POS - Tồn cuối ca thực tế.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Cho phép thu ngân kiêm luôn vai trò Quản lý có quyền tự hủy hóa đơn, tự áp mã giảm giá VIP mà không cần xác nhận của chủ quán.
- [!] Để nhân viên dùng tài khoản ngân hàng cá nhân nhận tiền chuyển khoản của khách khi mạng lỗi hoặc máy quẹt thẻ trục trặc.
- [!] Bếp/Bar vẫn nhận order bằng miệng của nhân viên phục vụ quen thân mà không qua phiếu in POS.

### Checklist đầu ra bắt buộc
- [ ] Ma trận phân quyền phần mềm POS cho 4 cấp (Phục vụ, Thu ngân, Quản lý ca, Chủ quán).
- [ ] Biên bản kiểm quỹ và bàn giao ca thu ngân (Cashier Shift Handover Form).
- [ ] Quy định kiểm soát quầy Bar và quy trình ra món bắt buộc qua phiếu in POS.
- [ ] Checklist đọc báo cáo bất thường POS hằng ngày dành cho chủ quán (5 phút mỗi tối).

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/fnb-bar-cashier-anti-fraud.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\fnb-bar-cashier-anti-fraud` (Windows) hoặc `~/.gemini/config/plugins/fnb-bar-cashier-anti-fraud` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/fnb-bar-cashier-anti-fraud/` vào `.agents/skills/fnb-bar-cashier-anti-fraud` hoặc `.claude/skills/fnb-bar-cashier-anti-fraud`.

### Cấu trúc tệp trong Repository
```text
fnb-bar-cashier-anti-fraud/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/fnb-bar-cashier-anti-fraud/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
