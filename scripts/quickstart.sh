#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="453"
SKILL_SLUG="aia-rag-internal-sop-assistant"
REPO_URL="https://github.com/vbc-official/aia-rag-internal-sop-assistant.git"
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
  printf '  - %s: %s\n' "Kho tài liệu nguồn & Ma trận phân quyền" "Danh sách thư mục Drive/Notion/Confluence, định dạng file (PDF, DOCX, MD) và quyền xem theo từng nhóm nhân sự."
  printf '  - %s: %s\n' "Quy ước phiên bản & Hiệu lực tài liệu" "Cách nhận biết tài liệu còn hiệu lực hay đã lỗi thời (metadata status, ngày ban hành, version)."
  printf '  - %s: %s\n' "Kênh giao diện người dùng (UI)" "Slack Bot, Microsoft Teams, Telegram nội bộ hoặc Web Chat nội bộ công ty."
  printf '  - %s: %s\n' "Bộ câu hỏi kiểm chuẩn (Golden Q&A Set)" "30-50 câu hỏi thực tế kèm đáp án đúng và tài liệu nguồn để đo lường độ chính xác trước khi mở rộng."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Kiến trúc pipeline Ingestion (Parser -> Section Chunker -> Metadata Tagging -> Vector DB)."
  printf '%s\n' "2. [ ] Cấu hình Hybrid Search + Reranker và bộ lọc phân quyền RBAC."
  printf '%s\n' "3. [ ] System Prompt chuẩn chống bịa đặt kèm định dạng trích dẫn nguồn bắt buộc."
  printf '%s\n' "4. [ ] Báo cáo kết quả đánh giá trên bộ 30+ câu hỏi Golden Q&A (độ chính xác trích dẫn và tỷ lệ từ chối đúng)."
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
