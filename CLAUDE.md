# Hướng dẫn cho Claude: mở rộng bộ câu hỏi

App trắc nghiệm tĩnh, không có bước build. Muốn thêm câu hỏi thì chỉ sửa file text trong `questions/`.

## Thêm câu vào chủ đề có sẵn

Mở `questions/<chủ-đề>.md`, thêm một khối theo mẫu:

```
## ret-022 | 2 | tag-ngan
Nội dung câu hỏi?
+ Đáp án đúng :: Vì sao đúng.
- Lựa chọn sai :: Vì sao sai, hoặc nó thật ra là khái niệm nào.
- Lựa chọn sai :: ...
- Lựa chọn sai :: ...
> Ghi nhớ: ý mở rộng (không bắt buộc)
@ https://nguon-goc (không bắt buộc)
```

- Level: 1 cơ bản, 2 trung bình, 3 nâng cao. Trong file, câu xếp theo level tăng dần.
- **Không đổi và không dùng lại id đã có.** Tiến độ và câu sai của người dùng được lưu theo id. Câu mới lấy số tiếp theo, kể cả khi chèn vào giữa file.
- App tự xáo trộn thứ tự lựa chọn, nên không viết "cả A và B" hay "tất cả các ý trên".
- Hỗ trợ `code`, **đậm** và khối ``` trong nội dung câu hỏi.

## Thêm chủ đề mới

1. Tạo `questions/<id>.md`.
2. Thêm một dòng vào `questions/topics.json`. `id` phải trùng tên file.

Không phải sửa code hay service worker.

## Tiêu chuẩn của một câu tốt

- Hỏi kiến thức, không hỏi về bối cảnh dự án của người dùng.
- Lựa chọn sai phải là hiểu lầm có thật, và phần lý do nói rõ hiểu lầm đó.
- Độ dài các lựa chọn tương đương nhau. `check.mjs` báo tỷ lệ câu có đáp án đúng dài nhất, giữ dưới 40%.
- Tiếng Việt, giữ thuật ngữ tiếng Anh. Câu tính toán phải được tính lại bằng code.
- Số liệu, giá trị mặc định, hành vi của thư viện: kiểm tra ở tài liệu gốc và gắn link `@`.

## Trước khi push

`node tools/check.mjs` phải báo "Không có lỗi". CI cũng chạy lệnh này và chặn deploy nếu có lỗi.

## Khi CV thay đổi

CV và case study nằm ở repo `phuockhanhle/phuockhanhle.github.io`: `public/cv/*.pdf` và `src/app/work/projects/*.mdx`. Đọc lại, so với bảng dưới, thêm phần còn thiếu, rồi cập nhật bảng.

| Trong CV | Chủ đề |
|---|---|
| Hierarchical classification, F1, dữ liệu nhiễu | `classification`, `training`, `ml-basics` |
| XLM-RoBERTa, BERT, DistilBERT | `transformer` |
| Distillation logits và attention, fine-tuning, frozen encoder | `finetune-distill` |
| Keyphrase extraction, sliding window, clustering | `nlp-tasks` |
| digiKam: InceptionV3, ViT, blur/noise/exposure/compression, OpenCV | `computer-vision` |
| CLIP geolocation, OCR, logo | `clip-multimodal` |
| Elasticsearch, BM25, dense, hybrid, Cohere rerank, RAG | `retrieval` |
| Agent harness, skills, context, tool calling, PydanticAI | `agents`, `llm` |
| LLM-as-a-judge, benchmark, Langfuse | `llm-eval`, `stats` |
| Python, asyncio, FastAPI, Pydantic | `python-api` |
| Docker, Kubernetes (AKS) | `docker-k8s` |
| ONNX Runtime, MLflow, DVC, GitHub Actions, Terraform | `mlops` |

Chưa có câu hỏi: C++/Qt, C#, PyTorch Lightning, TensorFlow/Keras, SQL, thuật toán (coding interview), ML system design.

## Cấu trúc code

- `parse.js`: đọc định dạng câu hỏi, dùng chung cho app và `check.mjs`.
- `app.js`: toàn bộ giao diện và logic. Tiến độ ở `localStorage['cv-revision.v1']`.
- `sw.js`: có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu.
