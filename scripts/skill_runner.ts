import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
