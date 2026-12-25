# Hướng dẫn cho Claude: mở rộng bộ câu hỏi

App Android (APK) hiển thị trang web nằm sẵn trong app. Muốn thêm câu hỏi thì chỉ sửa file text trong `questions/`.

## Thêm câu vào chủ đề có sẵn

Mỗi file `questions/<chủ-đề>.md` chia thành các mục `# Tên mục`. Thêm một khối vào đúng mục:

```
# BM25 và Elasticsearch

## ret-022 | tag-ngan
Nội dung câu hỏi?
+ Đáp án đúng :: Vì sao đúng.
- Lựa chọn sai :: Vì sao sai, hoặc nó thật ra là khái niệm nào.
- Lựa chọn sai :: ...
- Lựa chọn sai :: ...
> Ghi nhớ: ý mở rộng (không bắt buộc)
@ https://nguon-goc (không bắt buộc)
```

- Không phân mức độ khó dễ (người dùng yêu cầu bỏ). Xếp câu theo mục kiến thức, trong mục đi từ khái niệm tới chi tiết.
- **Không đổi và không dùng lại id đã có.** Tiến độ và câu sai của người dùng được lưu theo id. Câu mới lấy số tiếp theo của tiền tố đó, kể cả khi chèn vào giữa file.
- App tự xáo trộn thứ tự lựa chọn, nên không viết "cả A và B" hay "tất cả các ý trên".
- Hỗ trợ `code`, **đậm** và khối ``` trong nội dung câu hỏi.

## Thêm chủ đề mới

1. Tạo `questions/<id>.md`.
2. Thêm một dòng vào `questions/topics.json`. `id` phải trùng tên file.

Không phải sửa code.

## Tiêu chuẩn của một câu tốt

- Hỏi kiến thức, không hỏi về bối cảnh dự án của người dùng.
- Đi vào chi tiết: cơ chế, công thức, tham số, giá trị mặc định, đọc code, tính tay. Tránh câu định nghĩa chung chung.
- Lựa chọn sai phải là hiểu lầm có thật, và phần lý do nói rõ hiểu lầm đó.
- Độ dài các lựa chọn tương đương nhau. `check.mjs` báo tỷ lệ câu có đáp án đúng dài nhất, giữ dưới 40%.
- Tiếng Việt, giữ thuật ngữ tiếng Anh. Câu tính toán phải được tính lại bằng code.
- Số liệu, giá trị mặc định, hành vi của thư viện: kiểm tra ở tài liệu gốc và gắn link `@`.

## Trước khi push

`node tools/check.mjs` phải báo "Không có lỗi". CI cũng chạy lệnh này và không phát hành APK nếu có lỗi.

## Khi CV thay đổi

CV và case study nằm ở repo `phuockhanhle/phuockhanhle.github.io`: `public/cv/*.pdf` và `src/app/work/projects/*.mdx`. Đọc lại, so với bảng dưới, thêm phần còn thiếu, rồi cập nhật bảng.

| Trong CV | Chủ đề |
|---|---|
| Hierarchical classification, F1, dữ liệu nhiễu | `classification`, `training`, `ml-basics` |
| XLM-RoBERTa, BERT, DistilBERT | `transformer` |
| PyTorch, PyTorch Lightning | `pytorch` |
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

Chưa có câu hỏi: C++/Qt, C#, TensorFlow/Keras, SQL, thuật toán (coding interview), ML system design.

## Phát hành

- Push lên `main`: `.github/workflows/apk.yml` kiểm tra câu hỏi, build APK và tạo Release mới.
- **Câu hỏi mới không cần cài lại app.** App tải `questions/` từ nhánh `main` khi có mạng và dùng từ lần mở sau. Chỉ khi đổi code thì người dùng mới phải cài APK mới.
- Vì vậy app cũ phải đọc được câu hỏi mới: đừng đổi định dạng file câu hỏi nếu không thật cần.
- Không đưa app lên GitHub Pages (người dùng không muốn).
- `android/debug.keystore` là khoá ký công khai kiểu debug. Không được thay, nếu không bản mới sẽ không cài đè được và người dùng mất tiến độ.

## Cấu trúc code

- `parse.js`: đọc định dạng câu hỏi, dùng chung cho app và `check.mjs`.
- `app.js`: toàn bộ giao diện và logic. Tiến độ ở `localStorage['cv-revision.v1']`.
- `android/`: vỏ WebView (`src/MainActivity.java`) và `build.sh`, đóng gói bằng Android SDK, không dùng Gradle.
