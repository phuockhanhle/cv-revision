# MLOps: ONNX, MLflow, DVC, CI/CD, Terraform, monitoring

## ops-001 | 1 | onnx
ONNX là gì?
+ Định dạng mở để lưu model, chạy được ngoài framework đã train :: Train bằng PyTorch, export sang ONNX, chạy bằng ONNX Runtime từ C#, C++, Java...
- Framework để train model thay cho PyTorch, tối ưu hơn cho nhiều GPU :: ONNX chủ yếu để trao đổi và inference.
- Dịch vụ cloud để deploy model :: ONNX là định dạng file.
- Thuật toán nén model xuống 4-bit :: ONNX Runtime có công cụ quantize, nhưng ONNX không phải thuật toán nén.

## ops-002 | 1 | ci-cd
CI và CD khác nhau thế nào?
+ CI tự động build và test mỗi thay đổi, CD tự động đưa bản đạt yêu cầu ra môi trường :: Continuous delivery cần người bấm nút cuối. Continuous deployment thì tự động hoàn toàn.
- CI tự động đưa bản mới ra môi trường, CD tự động build và test trên môi trường đó :: Đảo ngược.
- CI dành cho backend, CD dành cho frontend :: Áp dụng cho mọi loại phần mềm.
- CI chạy trên cloud, CD chạy trên máy cá nhân :: Không phân chia theo nơi chạy.

## ops-003 | 1 | mlflow
MLflow Tracking giúp gì khi bạn train nhiều model?
+ Ghi lại tham số, metric và file kết quả của từng lần chạy để so sánh :: Trả lời được "model tốt nhất tháng trước dùng learning rate nào?".
- Tự chọn hyperparameter tốt nhất bằng cách thử nhiều cấu hình rồi tự dừng sớm :: Đó là Optuna hoặc Ray Tune. MLflow ghi lại kết quả của chúng.
- Chia dữ liệu lớn ra nhiều GPU :: Đó là DDP/FSDP.
- Gán nhãn dữ liệu tự động :: Không có chức năng đó.
> Model Registry của MLflow quản lý phiên bản model và alias như "champion", để production biết phải nạp bản nào.

## ops-004 | 1 | dvc
DVC giải quyết vấn đề gì mà Git không làm tốt?
+ Quản lý phiên bản dữ liệu và model lớn, Git chỉ giữ file con trỏ nhỏ :: File `.dvc` chứa hash. Dữ liệu thật nằm ở S3, Azure Blob hoặc nơi khác.
- Quản lý phiên bản code Python :: Git làm rất tốt việc này.
- Đồng bộ thời gian thực giữa nhiều người như Google Docs trên cùng một dataset :: DVC làm việc theo commit.
- Mã hoá dữ liệu nhạy cảm trước khi commit :: DVC không phải công cụ mã hoá.

## ops-005 | 1 | iac
Terraform dùng để làm gì?
+ Khai báo hạ tầng bằng code, rồi tạo và cập nhật theo khai báo đó :: Có review, lịch sử và tái tạo được môi trường. Gọi là Infrastructure as Code.
- Chạy và điều phối container trên nhiều máy :: Đó là Kubernetes.
- Cài phần mềm và cấu hình bên trong máy chủ đã có, từng máy một qua SSH :: Đó là thế mạnh của Ansible.
- Theo dõi metric và gửi cảnh báo :: Đó là Prometheus, Grafana.

## ops-006 | 1 | drift
Data drift là gì?
+ Phân phối dữ liệu đầu vào ở production thay đổi so với lúc train :: Ví dụ xuất hiện hashtag mới, ngôn ngữ mới. P(x) đổi, có thể làm model kém đi.
- Quan hệ giữa đầu vào và nhãn thay đổi :: Đó là concept drift: P(y|x) đổi.
- Trọng số model tự thay đổi theo thời gian khi phục vụ quá nhiều request liên tục :: Trọng số cố định sau khi deploy.
- Dữ liệu bị mất khi truyền qua mạng :: Đó là lỗi hạ tầng.

## ops-007 | 2 | onnx-parity
Sau khi convert PyTorch sang ONNX, việc bắt buộc phải làm?
+ So output của hai bản trên cùng input, với một dung sai nhỏ :: Kiểm tra cả nhiều độ dài chuỗi và batch size, vì lỗi hay nằm ở dynamic axes. Sau đó so metric cuối.
- Train lại vài epoch bằng ONNX Runtime :: Không cần, trọng số được giữ nguyên.
- Kiểm tra file ONNX nhỏ hơn file PyTorch, vì ONNX đã loại bỏ các phép tính thừa :: Kích thước gần như nhau, không nói lên đúng sai.
- Đổi mọi phép tính sang int8 :: Quantization là bước tuỳ chọn, làm sau.

## ops-008 | 2 | dynamic-axes
Export BERT sang ONNX với input mẫu dài 128 mà không khai báo dynamic axes. Hậu quả?
+ Model chỉ nhận đúng kích thước đã export :: Phải khai báo batch và sequence là chiều động, nếu không câu dài 200 sẽ lỗi.
- Model nhận mọi kích thước, chỉ chậm hơn :: Shape bị cố định trong graph.
- Model bị giảm accuracy trên câu ngắn :: Vấn đề là lỗi shape, không phải accuracy.
- Export thất bại ngay lập tức :: Export thường vẫn thành công, nên lỗi chỉ lộ ra khi chạy.

## ops-009 | 2 | quantize-type
Theo tài liệu ONNX Runtime, nên chọn quantization nào cho transformer và cho CNN?
+ Dynamic cho transformer, static cho CNN :: Dynamic tính tham số lượng tử của activation lúc chạy. Static tính trước bằng dữ liệu calibration.
- Static cho transformer, dynamic cho CNN :: Đảo ngược khuyến nghị.
- Dynamic cho cả hai, vì không cần dữ liệu calibration :: Dynamic dễ làm hơn, nhưng static thường nhanh hơn cho CNN.
- Không loại nào, phải quantization-aware training :: QAT chỉ là bước tiếp theo khi hai cách trên không đạt accuracy.
> Tốc độ chỉ tăng rõ khi CPU có lệnh int8 như VNNI. CPU cũ có thể còn chậm đi.
@ https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html

## ops-010 | 2 | training-serving-skew
Training–serving skew là gì?
+ Dữ liệu được xử lý khác nhau giữa lúc train và lúc phục vụ :: Ví dụ train có lowercase mà API thì không. Cách phòng: dùng chung một đoạn code tiền xử lý, và test so khớp.
- Model ở production cũ hơn model vừa train do chưa kịp deploy bản mới :: Đó là vấn đề phiên bản (staleness).
- Thời gian train dài hơn thời gian phục vụ :: Không phải nghĩa của thuật ngữ.
- Dữ liệu người dùng thay đổi dần theo mùa :: Đó là data drift. Skew có ngay từ ngày đầu.

## ops-011 | 2 | deployment-strategies
Shadow deployment khác canary thế nào?
+ Shadow: model mới chạy song song nhưng không trả kết quả cho người dùng :: Canary cho một phần nhỏ người dùng nhận kết quả thật của model mới.
- Shadow: một phần nhỏ người dùng nhận kết quả của model mới, có theo dõi metric :: Đó là canary.
- Shadow: chuyển toàn bộ traffic sang model mới một lần :: Đó là blue-green.
- Shadow: chạy model mới trên dữ liệu cũ đã lưu :: Đó là backtesting offline.
> Shadow an toàn nhất nhưng tốn gấp đôi tài nguyên và không đo được phản ứng của người dùng.

## ops-012 | 2 | tf-state
Terraform state file là gì, và nên để ở đâu khi làm việc nhóm?
+ Bản ghi tài nguyên Terraform đang quản lý; để ở remote backend có khoá :: Ví dụ Azure Storage. Khoá tránh hai người apply cùng lúc. State có thể chứa bí mật nên không commit vào Git.
- Bản sao lưu của code hạ tầng; commit thẳng vào Git :: Code là file `.tf`. State không nên nằm trong Git.
- Log của lần chạy gần nhất; xoá sau mỗi lần apply :: Xoá state thì Terraform quên hết tài nguyên đã tạo.
- File cấu hình biến môi trường; mỗi người giữ một bản riêng để không ghi đè lên nhau :: Mỗi người một state sẽ gây tạo trùng và xung đột.

## ops-013 | 2 | tf-plan
Vì sao luôn đọc `terraform plan` trước `apply`?
+ Để thấy tài nguyên nào bị tạo, sửa hoặc xoá rồi tạo lại :: Đổi một thuộc tính nhỏ có thể gây "forces replacement", tức là xoá database.
- Để Terraform tải provider về máy :: Đó là `terraform init`.
- Để kiểm tra chi phí hàng tháng :: Cần công cụ khác như Infracost.
- Để định dạng lại code cho đúng chuẩn, trước khi commit lên repo chung :: Đó là `terraform fmt`.

## ops-014 | 2 | ci-ml
CI cho dự án ML nên có gì ngoài unit test thông thường?
+ Test tiền xử lý, và ngưỡng metric tối thiểu trên một tập cố định :: Chặn merge nếu metric tụt quá mức cho phép. Kèm smoke test: load model và dự đoán một mẫu.
- Train lại toàn bộ model lớn ở mỗi commit :: Quá chậm và đắt. Chỉ train trên tập rất nhỏ để kiểm tra pipeline.
- Chỉ cần kiểm tra code chạy không lỗi cú pháp :: Model có thể chạy bình thường mà cho kết quả vô nghĩa.
- Test trên dữ liệu production thật của người dùng để kết quả sát thực tế nhất :: Rủi ro về quyền riêng tư, và kết quả không ổn định.

## ops-015 | 2 | monitoring-nolabel
Production không có nhãn ngay. Theo dõi chất lượng classifier bằng cách nào?
+ Theo dõi phân phối đầu vào và phân phối dự đoán, kèm gán nhãn một mẫu nhỏ định kỳ :: Tỷ lệ một lớp tăng từ 5% lên 30% là tín hiệu rất sớm. Mẫu gán nhãn cho metric thật.
- Chờ tới khi có đủ nhãn rồi mới bắt đầu theo dõi metric, vì không có nhãn thì không thể biết gì về chất lượng :: Có thể mất hàng tháng với model hỏng.
- Theo dõi CPU và RAM của server là đủ :: Hệ thống khoẻ không có nghĩa là dự đoán đúng.
- Chạy lại tập test cũ mỗi ngày :: Model và tập test không đổi nên kết quả không đổi.

## ops-016 | 2 | gha
Trong GitHub Actions, cách an toàn hơn để deploy lên Azure so với lưu mật khẩu service principal?
+ OIDC federated credentials, token ngắn hạn cấp cho từng lần chạy :: Không có bí mật dài hạn nào để lộ hay phải xoay vòng.
- Commit file credentials đã mã hoá base64 vào repo riêng tư, chỉ nhóm mới có quyền đọc :: Base64 không phải mã hoá.
- In mật khẩu ra log để dễ kiểm tra khi lỗi :: Lộ cho mọi người đọc được log.
- Dùng chung một mật khẩu cho mọi repo của công ty :: Lộ một nơi là lộ tất cả.

## ops-017 | 2 | reproducibility
Muốn tái lập chính xác một model đã train 6 tháng trước, cần lưu những gì?
+ Commit của code, phiên bản dữ liệu, cấu hình, phiên bản thư viện và seed :: Thiếu một thứ là không tái lập được. Lockfile hoặc image Docker giữ môi trường.
- Chỉ cần file trọng số cuối cùng :: Đủ để chạy, không đủ để tạo lại hay giải thích.
- Chỉ cần notebook đã dùng để train :: Notebook không ghi dữ liệu nào, thư viện nào.
- Chỉ cần seed, vì seed quyết định mọi thứ, kể cả thứ tự dữ liệu và cách khởi tạo trọng số :: Seed vô nghĩa nếu dữ liệu hoặc thư viện khác đi.

## ops-018 | 3 | latency-throughput
Tăng batch size khi serve model trên GPU ảnh hưởng thế nào?
+ Throughput tăng, latency mỗi request cũng tăng :: GPU được dùng hiệu quả hơn, nhưng request phải chờ gom batch và chờ cả batch xong. Dynamic batching đặt thời gian chờ tối đa vài ms.
- Throughput tăng, latency mỗi request giảm :: Chỉ giảm khi hệ thống đang quá tải và hàng đợi chiếm phần lớn thời gian.
- Throughput giảm, latency mỗi request tăng :: Throughput thường tăng tới khi GPU bão hoà hoặc hết bộ nhớ.
- Cả hai không đổi, vì GPU xử lý song song :: Có đổi, và đây là đánh đổi chính khi serve model.

## ops-019 | 3 | retrain
Drift detector báo động ở 1 trên 200 feature. Nên retrain ngay không?
+ Chưa, trước hết xem drift có ảnh hưởng tới dự đoán hoặc metric không :: Kiểm tra 200 feature thì vài cái vượt ngưỡng do ngẫu nhiên là bình thường. Cũng có thể là lỗi ở pipeline dữ liệu.
- Có, mọi drift đều làm giảm chất lượng model, nên retrain càng sớm thì càng tốt :: Nhiều drift vô hại. Retrain trên dữ liệu lỗi còn làm tệ hơn.
- Có, và xoá feature đó khỏi model :: Có thể đó là feature quan trọng nhất.
- Chưa, vì drift không bao giờ cần xử lý :: Drift ở feature quan trọng hoặc kéo dài thì phải xử lý.

## ops-020 | 3 | rollback
Model mới lên production làm metric kinh doanh giảm. Điều kiện nào giúp rollback trong vài phút?
+ Model có phiên bản trong registry, và đổi phiên bản bằng cấu hình :: Bản cũ vẫn còn và tương thích schema đầu vào. Không cần build lại hay train lại.
- Train lại model cũ từ dữ liệu gốc :: Mất nhiều giờ hoặc nhiều ngày.
- Luôn ghi đè file model cũ để tiết kiệm chỗ :: Khi đó không còn gì để quay lại.
- Sửa trực tiếp file trong container đang chạy, rồi restart process bên trong nó :: Mất khi Pod restart, và không ai biết đã sửa gì.
