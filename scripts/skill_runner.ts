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
  "id": "453",
  "slug": "aia-rag-internal-sop-assistant",
  "title": "Xây dựng Trợ lý AI nội bộ (RAG) tra cứu quy trình SOP và chính sách công ty",
  "description": "Thiết kế hệ thống RAG (Retrieval-Augmented Generation) tra cứu quy trình SOP, sổ tay nhân viên và chính sách nội bộ có phân quyền truy cập theo phòng ban, trích dẫn chính xác tên tài liệu/mục và từ chối trả lời khi thiếu căn cứ.",
  "category": "AI Agent, Tự động hóa & BI Dữ liệu",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Kho tài liệu nguồn & Ma trận phân quyền",
      "detail": "Danh sách thư mục Drive/Notion/Confluence, định dạng file (PDF, DOCX, MD) và quyền xem theo từng nhóm nhân sự."
    },
    {
      "field": "Quy ước phiên bản & Hiệu lực tài liệu",
      "detail": "Cách nhận biết tài liệu còn hiệu lực hay đã lỗi thời (metadata status, ngày ban hành, version)."
    },
    {
      "field": "Kênh giao diện người dùng (UI)",
      "detail": "Slack Bot, Microsoft Teams, Telegram nội bộ hoặc Web Chat nội bộ công ty."
    },
    {
      "field": "Bộ câu hỏi kiểm chuẩn (Golden Q&A Set)",
      "detail": "30-50 câu hỏi thực tế kèm đáp án đúng và tài liệu nguồn để đo lường độ chính xác trước khi mở rộng."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Làm sạch, gắn metadata và phân mảnh (Chunking) tài liệu",
      "actions": [
        "Chuyển đổi tài liệu PDF/DOCX/Notion sang Markdown giữ nguyên cấu trúc tiêu đề (H1/H2/H3) và bảng biểu để không làm đứt ngữ cảnh bảng quy định.",
        "Chia nhỏ (chunking) theo ranh giới mục (section-aware) với kích thước 400-800 token, chồng lấn 10-15% và gắn metadata: doc_id, title, department_acl, version, updated_at."
      ]
    },
    {
      "stepTitle": "Thiết lập Vector Store và tìm kiếm lai (Hybrid Search + Rerank)",
      "actions": [
        "Lưu embedding vào Vector Database (Qdrant, pgvector hoặc Pinecone) có hỗ trợ lọc metadata trước khi tìm kiếm (pre-filtering theo department_acl và status='active').",
        "Kết hợp tìm kiếm ngữ nghĩa (Dense Vector) với tìm kiếm từ khóa (BM25/Sparse) để bắt chính xác mã biểu mẫu (ví dụ BM-HR-02), sau đó dùng Reranker chọn top 5 đoạn tốt nhất."
      ]
    },
    {
      "stepTitle": "Thiết kế Prompt kiểm soát trích dẫn và chống bịa đặt",
      "actions": [
        "Cấu hình System Prompt yêu cầu mô hình chỉ sử dụng thông tin trong Context được cung cấp; nếu không đủ thông tin phải trả lời rõ 'Không tìm thấy trong tài liệu hiện hành' và hướng dẫn liên hệ bộ phận phụ trách.",
        "Bắt buộc đầu ra phải kèm khối 'Nguồn tham chiếu' ghi rõ Tên tài liệu, Mục/Trang và Ngày cập nhật."
      ]
    },
    {
      "stepTitle": "Xây dựng luồng đồng bộ tự động khi SOP thay đổi",
      "actions": [
        "Thiết lập webhook hoặc lịch quét định kỳ phát hiện file mới/chỉnh sửa/xóa để re-index đúng file đó thay vì index lại toàn bộ kho.",
        "Đánh dấu lưu trữ (archive) các bản SOP cũ để chatbot không trả lời nhầm quy định đã hết hiệu lực."
      ]
    },
    {
      "stepTitle": "Đánh giá bằng bộ Golden Q&A và thu thập phản hồi",
      "actions": [
        "Chạy đánh giá tự động trên 30-50 câu hỏi chuẩn để đo Context Recall và Faithfulness trước khi triển khai cho nhân viên.",
        "Thêm nút Thumbs Up/Down trên giao diện chat để ghi nhận câu hỏi trả lời chưa tốt và bổ sung tài liệu SOP còn thiếu."
      ]
    }
  ],
  "rules": [
    "Quy tắc Pre-filtering bảo mật: Filter(department_acl IN user.roles AND status == 'active') PHẢI thực thi ở tầng Vector DB trước khi trả context cho LLM.",
    "Ngưỡng từ chối trả lời: Nếu điểm tương đồng/rerank cao nhất < ngưỡng tin cậy (ví dụ 0.35), hệ thống trả lời 'Chưa có thông tin chính thức' thay vì đoán.",
    "Quy tắc cập nhật: Thời gian trễ đồng bộ từ lúc sửa SOP đến lúc Chatbot cập nhật <= 24 giờ (hoặc tức thì qua webhook)."
  ],
  "pitfalls": [
    "Cắt văn bản (chunking) mù quáng theo số ký tự cố định làm tách đôi bảng mức phụ cấp hoặc danh sách điều kiện, dẫn đến AI trả lời thiếu ý.",
    "Không lọc tài liệu hết hiệu lực khiến Chatbot lấy cả quy chế năm cũ lẫn năm mới rồi trộn lẫn câu trả lời.",
    "Bỏ qua phân quyền ACL khiến nhân viên thường có thể hỏi được chính sách lương thưởng nội bộ của cấp quản lý."
  ],
  "checklist": [
    "Kiến trúc pipeline Ingestion (Parser -> Section Chunker -> Metadata Tagging -> Vector DB).",
    "Cấu hình Hybrid Search + Reranker và bộ lọc phân quyền RBAC.",
    "System Prompt chuẩn chống bịa đặt kèm định dạng trích dẫn nguồn bắt buộc.",
    "Báo cáo kết quả đánh giá trên bộ 30+ câu hỏi Golden Q&A (độ chính xác trích dẫn và tỷ lệ từ chối đúng)."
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
