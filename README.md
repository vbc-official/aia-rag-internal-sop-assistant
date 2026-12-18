# Xây dựng Trợ lý AI nội bộ (RAG) tra cứu quy trình SOP và chính sách công ty

> **Nhóm chuyên môn:** AI Agent, Tự động hóa & BI Dữ liệu | **Kho độc lập:** `vbc-official/aia-rag-internal-sop-assistant` | **Giấy phép:** MIT

Thiết kế hệ thống RAG (Retrieval-Augmented Generation) tra cứu quy trình SOP, sổ tay nhân viên và chính sách nội bộ có phân quyền truy cập theo phòng ban, trích dẫn chính xác tên tài liệu/mục và từ chối trả lời khi thiếu căn cứ.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Xây dựng Trợ lý AI nội bộ (RAG) tra cứu quy trình SOP và chính sách công ty** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Nhân viên mới và các phòng ban thường xuyên hỏi HR/Vận hành những câu lặp lại về quy trình nghỉ phép, thanh toán, quy định công tác hoặc hướng dẫn nghiệp vụ.
- Tài liệu SOP nằm rải rác trên Google Drive, Notion, PDF, DOCX khiến việc tìm kiếm thủ công mất nhiều thời gian và dễ dùng nhầm phiên bản cũ.
- Doanh nghiệp muốn triển khai Chatbot tra cứu nội bộ nhưng yêu cầu tuyệt đối không bịa đặt chính sách và phải bảo mật phân quyền theo phòng ban.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `aia-rag-internal-sop-assistant` để thực hiện: Xây dựng Trợ lý AI nội bộ (RAG) tra cứu quy trình SOP và chính sách công ty."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Xây dựng Trợ lý AI nội bộ (RAG) tra cứu quy trình SOP và chính sách công ty."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Xây dựng Trợ lý AI nội bộ (RAG) tra cứu quy trình SOP và chính sách công ty."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Kiến trúc RAG chuẩn doanh nghiệp: Hybrid Search (Vector + BM25 Keyword) kết hợp Reranking để đảm bảo độ chính xác với mã hiệu và thuật ngữ nội bộ.
- Nguyên tắc kiểm soát truy cập tài liệu (Document-level ACL / RBAC): người dùng chỉ được truy xuất đoạn văn bản thuộc phòng ban/cấp bậc được cấp phép.
- Chính sách trích dẫn bắt buộc (Grounded Generation): mọi câu trả lời về quy định phải kèm tên tài liệu, phiên bản và số mục/trang.

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Kho tài liệu nguồn & Ma trận phân quyền** | Danh sách thư mục Drive/Notion/Confluence, định dạng file (PDF, DOCX, MD) và quyền xem theo từng nhóm nhân sự. |
| **Quy ước phiên bản & Hiệu lực tài liệu** | Cách nhận biết tài liệu còn hiệu lực hay đã lỗi thời (metadata status, ngày ban hành, version). |
| **Kênh giao diện người dùng (UI)** | Slack Bot, Microsoft Teams, Telegram nội bộ hoặc Web Chat nội bộ công ty. |
| **Bộ câu hỏi kiểm chuẩn (Golden Q&A Set)** | 30-50 câu hỏi thực tế kèm đáp án đúng và tài liệu nguồn để đo lường độ chính xác trước khi mở rộng. |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Kho tài liệu nguồn & Ma trận phân quyền": "<Danh sách thư mục Drive/Notion/Confluence, định >",
  "Quy ước phiên bản & Hiệu lực tài liệu": "<Cách nhận biết tài liệu còn hiệu lực hay đã lỗi >",
  "Kênh giao diện người dùng (UI)": "<Slack Bot, Microsoft Teams, Telegram nội bộ hoặc>",
  "Bộ câu hỏi kiểm chuẩn (Golden Q&A Set)": "<30-50 câu hỏi thực tế kèm đáp án đúng và tài liệ>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Làm sạch, gắn metadata và phân mảnh (Chunking) tài liệu
  - Chuyển đổi tài liệu PDF/DOCX/Notion sang Markdown giữ nguyên cấu trúc tiêu đề (H1/H2/H3) và bảng biểu để không làm đứt ngữ cảnh bảng quy định.
  - Chia nhỏ (chunking) theo ranh giới mục (section-aware) với kích thước 400-800 token, chồng lấn 10-15% và gắn metadata: doc_id, title, department_acl, version, updated_at.

### Bước 2: Thiết lập Vector Store và tìm kiếm lai (Hybrid Search + Rerank)
  - Lưu embedding vào Vector Database (Qdrant, pgvector hoặc Pinecone) có hỗ trợ lọc metadata trước khi tìm kiếm (pre-filtering theo department_acl và status='active').
  - Kết hợp tìm kiếm ngữ nghĩa (Dense Vector) với tìm kiếm từ khóa (BM25/Sparse) để bắt chính xác mã biểu mẫu (ví dụ BM-HR-02), sau đó dùng Reranker chọn top 5 đoạn tốt nhất.

### Bước 3: Thiết kế Prompt kiểm soát trích dẫn và chống bịa đặt
  - Cấu hình System Prompt yêu cầu mô hình chỉ sử dụng thông tin trong Context được cung cấp; nếu không đủ thông tin phải trả lời rõ 'Không tìm thấy trong tài liệu hiện hành' và hướng dẫn liên hệ bộ phận phụ trách.
  - Bắt buộc đầu ra phải kèm khối 'Nguồn tham chiếu' ghi rõ Tên tài liệu, Mục/Trang và Ngày cập nhật.

### Bước 4: Xây dựng luồng đồng bộ tự động khi SOP thay đổi
  - Thiết lập webhook hoặc lịch quét định kỳ phát hiện file mới/chỉnh sửa/xóa để re-index đúng file đó thay vì index lại toàn bộ kho.
  - Đánh dấu lưu trữ (archive) các bản SOP cũ để chatbot không trả lời nhầm quy định đã hết hiệu lực.

### Bước 5: Đánh giá bằng bộ Golden Q&A và thu thập phản hồi
  - Chạy đánh giá tự động trên 30-50 câu hỏi chuẩn để đo Context Recall và Faithfulness trước khi triển khai cho nhân viên.
  - Thêm nút Thumbs Up/Down trên giao diện chat để ghi nhận câu hỏi trả lời chưa tốt và bổ sung tài liệu SOP còn thiếu.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Quy tắc Pre-filtering bảo mật: Filter(department_acl IN user.roles AND status == 'active') PHẢI thực thi ở tầng Vector DB trước khi trả context cho LLM.
- Ngưỡng từ chối trả lời: Nếu điểm tương đồng/rerank cao nhất < ngưỡng tin cậy (ví dụ 0.35), hệ thống trả lời 'Chưa có thông tin chính thức' thay vì đoán.
- Quy tắc cập nhật: Thời gian trễ đồng bộ từ lúc sửa SOP đến lúc Chatbot cập nhật <= 24 giờ (hoặc tức thì qua webhook).

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Cắt văn bản (chunking) mù quáng theo số ký tự cố định làm tách đôi bảng mức phụ cấp hoặc danh sách điều kiện, dẫn đến AI trả lời thiếu ý.
- [!] Không lọc tài liệu hết hiệu lực khiến Chatbot lấy cả quy chế năm cũ lẫn năm mới rồi trộn lẫn câu trả lời.
- [!] Bỏ qua phân quyền ACL khiến nhân viên thường có thể hỏi được chính sách lương thưởng nội bộ của cấp quản lý.

### Checklist đầu ra bắt buộc
- [ ] Kiến trúc pipeline Ingestion (Parser -> Section Chunker -> Metadata Tagging -> Vector DB).
- [ ] Cấu hình Hybrid Search + Reranker và bộ lọc phân quyền RBAC.
- [ ] System Prompt chuẩn chống bịa đặt kèm định dạng trích dẫn nguồn bắt buộc.
- [ ] Báo cáo kết quả đánh giá trên bộ 30+ câu hỏi Golden Q&A (độ chính xác trích dẫn và tỷ lệ từ chối đúng).

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/aia-rag-internal-sop-assistant.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\aia-rag-internal-sop-assistant` (Windows) hoặc `~/.gemini/config/plugins/aia-rag-internal-sop-assistant` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/aia-rag-internal-sop-assistant/` vào `.agents/skills/aia-rag-internal-sop-assistant` hoặc `.claude/skills/aia-rag-internal-sop-assistant`.

### Cấu trúc tệp trong Repository
```text
aia-rag-internal-sop-assistant/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/aia-rag-internal-sop-assistant/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
