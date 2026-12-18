#!/usr/bin/env python3
"""Python runner and input validator for fnb-bar-cashier-anti-fraud."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "307",
  "slug": "fnb-bar-cashier-anti-fraud",
  "title": "Thiết lập quy trình quầy thu ngân, pha chế và chống gian lận thất thoát",
  "description": "Xây dựng quy trình kiểm soát nội bộ chặt chẽ giữa quầy thu ngân, pha chế/bếp và phục vụ, bịt kín các lỗ hổng gian lận phổ biến như hủy hóa đơn, thu tiền không nhập POS, rút ruột định lượng hoặc tráo nguyên liệu.",
  "category": "F&B, Nhà hàng, Khách sạn & Du lịch",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Phần mềm POS & phân quyền",
      "detail": "Tính năng phân quyền nhân viên, nhật ký hủy món/hủy bill (Void/Cancel Log) và kết nối máy in bếp/bar."
    },
    {
      "field": "Danh mục hàng dễ thất thoát",
      "detail": "Các mặt hàng đếm theo đơn vị (bia chai/lon, nước đóng chai) hoặc định lượng đắt tiền (rượu mạnh, cà phê hạt, topping)."
    },
    {
      "field": "Hệ thống camera giám sát",
      "detail": "Vị trí góc quay camera tại quầy thu ngân, két tiền, quầy pha chế và cửa kho."
    },
    {
      "field": "Định mức quỹ tiền lẻ đầu ca",
      "detail": "Số tiền mặt cố định (Float Cash) giao cho thu ngân đầu mỗi ca làm việc."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Phân quyền chặt chẽ trên phần mềm POS và khóa tính năng nhạy cảm",
      "actions": [
        "Cấm nhân viên thu ngân tự ý xóa món đã gửi xuống bếp/bar (Void), giảm giá (Discount) hoặc mở két tiền thủ công; mọi thao tác này phải có mã PIN hoặc thẻ từ của Quản lý ca.",
        "Thiết lập quy tắc bắt buộc: Bếp và Bar chỉ ra món khi có phiếu in từ máy in POS (hoặc màn hình KDS), tuyệt đối không làm món theo lời nói miệng."
      ]
    },
    {
      "stepTitle": "Thiết lập quy trình thanh toán minh bạch và giao ca 2 bên (Blind Drop)",
      "actions": [
        "Áp dụng quy trình xuất hóa đơn tạm tính trước khi thu tiền và in hóa đơn thanh toán ngay sau khi nhận tiền; đặt biển thông báo 'Quý khách được miễn phí nếu không nhận được hóa đơn'.",
        "Thực hiện kiểm tiền giao ca theo nguyên tắc đếm tiền thực tế trước khi đối chiếu với báo cáo POS (Blind Cash Count), ghi nhận chênh lệch vào biên bản bàn giao ca có chữ ký 2 bên."
      ]
    },
    {
      "stepTitle": "Kiểm soát quầy Bar/Pha chế bằng định mức và kiểm kho mù",
      "actions": [
        "Trang bị dụng cụ đong chuẩn (Jigger, cân tiểu ly, máy định lượng đường/trà) tại quầy bar và gắn camera góc rộng nhìn rõ thao tác pha chế và két tiền.",
        "Kiểm đếm hàng đóng chai/lon (bia, nước ngọt) và nguyên liệu chủ chốt cuối mỗi ngày, đối chiếu trực tiếp với số lượng đã bán trên POS."
      ]
    },
    {
      "stepTitle": "Giám sát báo cáo bất thường (Exception Report) hằng ngày",
      "actions": [
        "Kiểm tra báo cáo POS hằng ngày tập trung vào các chỉ số: Số lần mở két không có hóa đơn (No-sale), Tổng giá trị hủy/tặng món, Hóa đơn tách/gộp bàn và Thanh toán tiền mặt vs Chuyển khoản.",
        "Kiểm tra ngẫu nhiên camera đối chiếu với thời điểm xảy ra thao tác hủy bill hoặc mở két bất thường."
      ]
    },
    {
      "stepTitle": "Quy định chế tài xử lý vi phạm và kiểm kê kho đột xuất",
      "actions": [
        "Ban hành nội quy lao động quy định rõ mức xử lý khi thu tiền không nhập máy, tự ý mang hàng ngoài vào bán hoặc gian lận hóa đơn.",
        "Tổ chức kiểm kê kho đột xuất (Spot Check) không báo trước 2 lần/tháng cho các mặt hàng giá trị cao."
      ]
    }
  ],
  "rules": [
    "Tiền mặt phải nộp cuối ca = Tiền quỹ đầu ca (Float) + Doanh thu tiền mặt trên POS - Chi tiêu vặt có chứng từ được duyệt.",
    "Ngưỡng chênh lệch két tiền cho phép: 0 đồng (mọi khoản thiếu/thừa > 20.000đ đều phải giải trình và ghi biên bản).",
    "Chênh lệch tồn kho hàng đếm (Variance) = Tồn đầu ca + Nhập trong ca - Xuất bán trên POS - Tồn cuối ca thực tế."
  ],
  "pitfalls": [
    "Cho phép thu ngân kiêm luôn vai trò Quản lý có quyền tự hủy hóa đơn, tự áp mã giảm giá VIP mà không cần xác nhận của chủ quán.",
    "Để nhân viên dùng tài khoản ngân hàng cá nhân nhận tiền chuyển khoản của khách khi mạng lỗi hoặc máy quẹt thẻ trục trặc.",
    "Bếp/Bar vẫn nhận order bằng miệng của nhân viên phục vụ quen thân mà không qua phiếu in POS."
  ],
  "checklist": [
    "Ma trận phân quyền phần mềm POS cho 4 cấp (Phục vụ, Thu ngân, Quản lý ca, Chủ quán).",
    "Biên bản kiểm quỹ và bàn giao ca thu ngân (Cashier Shift Handover Form).",
    "Quy định kiểm soát quầy Bar và quy trình ra món bắt buộc qua phiếu in POS.",
    "Checklist đọc báo cáo bất thường POS hằng ngày dành cho chủ quán (5 phút mỗi tối)."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
