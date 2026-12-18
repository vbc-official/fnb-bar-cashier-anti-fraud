#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="307"
SKILL_SLUG="fnb-bar-cashier-anti-fraud"
REPO_URL="https://github.com/vbc-official/fnb-bar-cashier-anti-fraud.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Phần mềm POS & phân quyền" "Tính năng phân quyền nhân viên, nhật ký hủy món/hủy bill (Void/Cancel Log) và kết nối máy in bếp/bar."
  printf '  - %s: %s\n' "Danh mục hàng dễ thất thoát" "Các mặt hàng đếm theo đơn vị (bia chai/lon, nước đóng chai) hoặc định lượng đắt tiền (rượu mạnh, cà phê hạt, topping)."
  printf '  - %s: %s\n' "Hệ thống camera giám sát" "Vị trí góc quay camera tại quầy thu ngân, két tiền, quầy pha chế và cửa kho."
  printf '  - %s: %s\n' "Định mức quỹ tiền lẻ đầu ca" "Số tiền mặt cố định (Float Cash) giao cho thu ngân đầu mỗi ca làm việc."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Ma trận phân quyền phần mềm POS cho 4 cấp (Phục vụ, Thu ngân, Quản lý ca, Chủ quán)."
  printf '%s\n' "2. [ ] Biên bản kiểm quỹ và bàn giao ca thu ngân (Cashier Shift Handover Form)."
  printf '%s\n' "3. [ ] Quy định kiểm soát quầy Bar và quy trình ra món bắt buộc qua phiếu in POS."
  printf '%s\n' "4. [ ] Checklist đọc báo cáo bất thường POS hằng ngày dành cho chủ quán (5 phút mỗi tối)."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
