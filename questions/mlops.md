# ONNX và tối ưu inference

## ops-001 | onnx
ONNX là gì?
+ Định dạng mở để lưu model, chạy được ngoài framework đã train :: Train bằng PyTorch, export sang ONNX, chạy bằng ONNX Runtime từ C#, C++, Java...
- Framework để train model thay cho PyTorch, tối ưu hơn cho nhiều GPU :: ONNX chủ yếu để trao đổi và inference.
- Dịch vụ cloud để deploy model :: ONNX là định dạng file.
- Thuật toán nén model xuống 4-bit :: ONNX Runtime có công cụ quantize, nhưng ONNX không phải thuật toán nén.

## ops-007 | onnx-parity
Sau khi convert PyTorch sang ONNX, việc bắt buộc phải làm?
+ So output của hai bản trên cùng input, với một dung sai nhỏ :: Kiểm tra cả nhiều độ dài chuỗi và batch size, vì lỗi hay nằm ở dynamic axes. Sau đó so metric cuối.
- Train lại vài epoch bằng ONNX Runtime :: Không cần, trọng số được giữ nguyên.
- Kiểm tra file ONNX nhỏ hơn file PyTorch, vì ONNX đã loại bỏ các phép tính thừa :: Kích thước gần như nhau, không nói lên đúng sai.
- Đổi mọi phép tính sang int8 :: Quantization là bước tuỳ chọn, làm sau.

## ops-008 | dynamic-axes
Export BERT sang ONNX với input mẫu dài 128 mà không khai báo dynamic axes. Hậu quả?
+ Model chỉ nhận đúng kích thước đã export :: Phải khai báo batch và sequence là chiều động, nếu không câu dài 200 sẽ lỗi.
- Model nhận mọi kích thước, chỉ chậm hơn :: Shape bị cố định trong graph.
- Model bị giảm accuracy trên câu ngắn :: Vấn đề là lỗi shape, không phải accuracy.
- Export thất bại ngay lập tức :: Export thường vẫn thành công, nên lỗi chỉ lộ ra khi chạy.

## ops-009 | quantize-type
Theo tài liệu ONNX Runtime, nên chọn quantization nào cho transformer và cho CNN?
+ Dynamic cho transformer, static cho CNN :: Dynamic tính tham số lượng tử của activation lúc chạy. Static tính trước bằng dữ liệu calibration.
- Static cho transformer, dynamic cho CNN :: Đảo ngược khuyến nghị.
- Dynamic cho cả hai, vì không cần dữ liệu calibration :: Dynamic dễ làm hơn, nhưng static thường nhanh hơn cho CNN.
- Không loại nào, phải quantization-aware training :: QAT chỉ là bước tiếp theo khi hai cách trên không đạt accuracy.
> Tốc độ chỉ tăng rõ khi CPU có lệnh int8 như VNNI. CPU cũ có thể còn chậm đi.
@ https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html

## ops-018 | latency-throughput
Tăng batch size khi serve model trên GPU ảnh hưởng thế nào?
+ Throughput tăng, latency mỗi request cũng tăng :: GPU được dùng hiệu quả hơn, nhưng request phải chờ gom batch và chờ cả batch xong. Dynamic batching đặt thời gian chờ tối đa vài ms.
- Throughput tăng, latency mỗi request giảm :: Chỉ giảm khi hệ thống đang quá tải và hàng đợi chiếm phần lớn thời gian.
- Throughput giảm, latency mỗi request tăng :: Throughput thường tăng tới khi GPU bão hoà hoặc hết bộ nhớ.
- Cả hai không đổi, vì GPU xử lý song song :: Có đổi, và đây là đánh đổi chính khi serve model.

## ops-021 | graph-opt
ONNX Runtime tối ưu đồ thị cho BERT bằng cách nào ngoài quantization?
+ Gộp nhiều node thành một, ví dụ Attention, LayerNorm, GELU :: Cùng với constant folding. Các phép gộp này phụ thuộc execution provider.
- Bỏ bớt các lớp transformer ít ảnh hưởng tới kết quả nhất :: Đó là pruning, làm đổi kết quả.
- Train lại vài bước để trọng số khớp với phần cứng đích :: ORT inference không train.
- Chuyển model sang mã Python tối ưu rồi biên dịch lại :: ORT chạy bằng C++, không sinh Python.

## ops-022 | ort-threads
Chạy 4 process ONNX Runtime trên máy 16 core mà không chỉnh gì. Vấn đề?
+ Mỗi process mở số thread theo số core, 64 thread tranh 16 core :: Đặt `intra_op_num_threads = 4`. Trong container phải đặt theo CPU limit.
- Mỗi process chỉ dùng một core nên 12 core còn lại bị rảnh :: Mặc định ORT dùng nhiều core.
- Bốn process không thể cùng đọc một file model `.onnx` :: Đọc cùng lúc được.
- ONNX Runtime tự chia đều core giữa các process đang chạy :: Các process không biết về nhau.

## ops-023 | quant-math
Lượng tử hoá bất đối xứng uint8 cho khoảng [−1, 3]. Scale và zero point?
+ Scale ≈ 0,0157, zero point = 64 :: s = 4/255; z = round(1/s) = round(63,75) = 64. Số thực = s·(q − z).
- Scale ≈ 0,0235, zero point = 0 :: Đó là đối xứng int8: 3/127.
- Scale ≈ 63,75, zero point = 1 :: Đảo tử và mẫu.
- Scale ≈ 0,0157, zero point = 128 :: 128 chỉ đúng khi khoảng đối xứng quanh 0.

## ops-024 | per-channel
Per-channel quantization tốt hơn per-tensor khi nào?
+ Khi các kênh của trọng số có khoảng giá trị rất khác nhau :: Mỗi kênh có scale riêng. Per-tensor bị kênh lớn nhất chi phối, kênh nhỏ mất hết độ phân giải.
- Khi model có ít hơn 10 kênh và chạy trên CPU đời rất cũ :: Không phải tiêu chí.
- Khi activation, chứ không phải trọng số, cần được lượng tử hoá :: Per-channel thường áp cho trọng số.
- Khi muốn file model nhỏ hơn nữa so với cách per-tensor :: File lớn hơn chút vì có nhiều scale.

## ops-025 | dyn-batch
Dynamic batching với batch tối đa 32, chờ tối đa 10 ms. Lúc 2 giờ sáng chỉ có 1 request/giây thì sao?
+ Mỗi request chờ đủ 10 ms rồi chạy một mình :: Chi phí thêm bị chặn ở 10 ms. Lúc tải cao, batch đầy trước 10 ms nên gần như không phải chờ.
- Mỗi request chờ 32 giây cho tới khi batch đủ số lượng :: Có thời gian chờ tối đa nên không bị vậy.
- Request bị từ chối vì batch không đủ kích thước tối thiểu :: 32 là mức tối đa, không phải tối thiểu.
- Server nhân bản request thành 32 bản để lấp đầy batch :: Không nhân bản.

# MLflow, DVC, tái lập

## ops-003 | mlflow
MLflow Tracking giúp gì khi bạn train nhiều model?
+ Ghi lại tham số, metric và file kết quả của từng lần chạy để so sánh :: Trả lời được "model tốt nhất tháng trước dùng learning rate nào?".
- Tự chọn hyperparameter tốt nhất bằng cách thử nhiều cấu hình rồi tự dừng sớm :: Đó là Optuna hoặc Ray Tune. MLflow ghi lại kết quả của chúng.
- Chia dữ liệu lớn ra nhiều GPU :: Đó là DDP/FSDP.
- Gán nhãn dữ liệu tự động :: Không có chức năng đó.
> Model Registry của MLflow quản lý phiên bản model và alias như "champion", để production biết phải nạp bản nào.

## ops-004 | dvc
DVC giải quyết vấn đề gì mà Git không làm tốt?
+ Quản lý phiên bản dữ liệu và model lớn, Git chỉ giữ file con trỏ nhỏ :: File `.dvc` chứa hash. Dữ liệu thật nằm ở S3, Azure Blob hoặc nơi khác.
- Quản lý phiên bản code Python :: Git làm rất tốt việc này.
- Đồng bộ thời gian thực giữa nhiều người như Google Docs trên cùng một dataset :: DVC làm việc theo commit.
- Mã hoá dữ liệu nhạy cảm trước khi commit :: DVC không phải công cụ mã hoá.

## ops-017 | reproducibility
Muốn tái lập chính xác một model đã train 6 tháng trước, cần lưu những gì?
+ Commit của code, phiên bản dữ liệu, cấu hình, phiên bản thư viện và seed :: Thiếu một thứ là không tái lập được. Lockfile hoặc image Docker giữ môi trường.
- Chỉ cần file trọng số cuối cùng :: Đủ để chạy, không đủ để tạo lại hay giải thích.
- Chỉ cần notebook đã dùng để train :: Notebook không ghi dữ liệu nào, thư viện nào.
- Chỉ cần seed, vì seed quyết định mọi thứ, kể cả thứ tự dữ liệu và cách khởi tạo trọng số :: Seed vô nghĩa nếu dữ liệu hoặc thư viện khác đi.

## ops-026 | mlflow-alias
Production nạp `models:/classifier@champion`. Muốn đưa phiên bản 7 lên thay phiên bản 5?
+ Trỏ alias `champion` sang phiên bản 7 :: Code không đổi. Rollback là trỏ lại về 5. Dạng cố định phiên bản là `models:/classifier/7`.
- Xoá phiên bản 5 để MLflow tự lấy phiên bản mới nhất :: Mất đường rollback, và alias không tự nhảy.
- Đổi tên phiên bản 7 thành phiên bản 5 trong registry :: Số phiên bản không đổi được.
- Sửa code production thành `models:/classifier/latest-7` :: Không phải cú pháp hợp lệ.
@ https://mlflow.org/docs/latest/ml/model-registry/

## ops-027 | mlflow-parts
MLflow Tracking lưu metric và file model ở hai nơi nào?
+ Backend store (database) và artifact store (S3, Azure Blob) :: Tham số, metric, tag vào database. File lớn vào object storage.
- Git repository và Docker registry của cùng một dự án :: MLflow chỉ ghi lại commit hash.
- Cả hai nằm trong một file CSV ở thư mục đang chạy :: Mặc định cục bộ dùng database hoặc thư mục `mlruns`, không phải một CSV.
- Bộ nhớ của tracking server và trình duyệt của người dùng :: Sẽ mất khi restart.

## ops-028 | dvc-flow
Đồng nghiệp clone repo có file `data.csv.dvc` nhưng không thấy `data.csv`. Phải làm gì?
+ `dvc pull` :: Git chỉ có file `.dvc` chứa hash. Dữ liệu thật tải từ remote storage, cần quyền truy cập.
- `git pull --all` :: Dữ liệu không nằm trong Git.
- `dvc init` :: Tạo dự án DVC mới, repo đã có rồi.
- `git lfs fetch` :: DVC không dùng Git LFS.

## ops-029 | dvc-repro
`dvc repro` chạy lại những stage nào trong `dvc.yaml`?
+ Chỉ stage có dependency đã đổi, và các stage phụ thuộc vào nó :: So hash trong `dvc.lock`. Khai báo thiếu `deps` thì DVC không biết để chạy lại.
- Luôn chạy lại tất cả các stage theo thứ tự từ đầu tới cuối :: Đó là khi thêm `--force`.
- Chỉ stage cuối cùng, vì các stage trước đã có kết quả sẵn :: Phụ thuộc vào cái gì thay đổi.
- Chỉ stage được sửa gần nhất theo thời gian lưu của file :: Dựa vào hash, không dựa vào thời gian.

# CI/CD và GitHub Actions

## ops-002 | ci-cd
CI và CD khác nhau thế nào?
+ CI tự động build và test mỗi thay đổi, CD tự động đưa bản đạt yêu cầu ra môi trường :: Continuous delivery cần người bấm nút cuối. Continuous deployment thì tự động hoàn toàn.
- CI tự động đưa bản mới ra môi trường, CD tự động build và test trên môi trường đó :: Đảo ngược.
- CI dành cho backend, CD dành cho frontend :: Áp dụng cho mọi loại phần mềm.
- CI chạy trên cloud, CD chạy trên máy cá nhân :: Không phân chia theo nơi chạy.

## ops-014 | ci-ml
CI cho dự án ML nên có gì ngoài unit test thông thường?
+ Test tiền xử lý, và ngưỡng metric tối thiểu trên một tập cố định :: Chặn merge nếu metric tụt quá mức cho phép. Kèm smoke test: load model và dự đoán một mẫu.
- Train lại toàn bộ model lớn ở mỗi commit :: Quá chậm và đắt. Chỉ train trên tập rất nhỏ để kiểm tra pipeline.
- Chỉ cần kiểm tra code chạy không lỗi cú pháp :: Model có thể chạy bình thường mà cho kết quả vô nghĩa.
- Test trên dữ liệu production thật của người dùng để kết quả sát thực tế nhất :: Rủi ro về quyền riêng tư, và kết quả không ổn định.

## ops-016 | gha
Trong GitHub Actions, cách an toàn hơn để deploy lên Azure so với lưu mật khẩu service principal?
+ OIDC federated credentials, token ngắn hạn cấp cho từng lần chạy :: Không có bí mật dài hạn nào để lộ hay phải xoay vòng.
- Commit file credentials đã mã hoá base64 vào repo riêng tư, chỉ nhóm mới có quyền đọc :: Base64 không phải mã hoá.
- In mật khẩu ra log để dễ kiểm tra khi lỗi :: Lộ cho mọi người đọc được log.
- Dùng chung một mật khẩu cho mọi repo của công ty :: Lộ một nơi là lộ tất cả.

## ops-030 | gha-structure
Trong GitHub Actions, hai job trong cùng workflow chạy thế nào và chia sẻ file ra sao?
+ Song song, trên máy riêng; dùng artifact để chuyển file :: Thêm `needs:` để chạy tuần tự. Các step trong cùng job mới dùng chung filesystem.
- Tuần tự, trên cùng một máy; file có sẵn cho job sau :: Đó là các step trong một job.
- Song song, trên cùng một máy; phải khoá file khi ghi :: Mỗi job có runner riêng.
- Tuần tự, trên máy riêng; GitHub tự đồng bộ thư mục làm việc :: Không tự đồng bộ.

## ops-031 | pin-actions
Vì sao nên ghim action bên thứ ba theo commit SHA thay vì tag `v3`?
+ Tag có thể bị trỏ sang code độc hại :: Đã xảy ra với `tj-actions/changed-files` (tháng 3/2025). Action chạy với token và secret của bạn.
- Tag `v3` chỉ tồn tại 30 ngày rồi tự động hết hạn :: Tag không tự hết hạn.
- Dùng SHA giúp workflow chạy nhanh hơn vì không phải clone :: Vẫn phải tải về.
- GitHub tính thêm phí cho action được gọi bằng tag :: Không có phí đó.

## ops-032 | pr-target
`pull_request_target` kết hợp checkout code của PR từ fork nguy hiểm vì sao?
+ Code lạ được chạy trong ngữ cảnh có secret và quyền ghi :: `pull_request` từ fork thì không có secret. Đây là lỗ hổng "pwn request" kinh điển.
- Workflow sẽ chạy vô hạn vì mỗi lần chạy lại tạo ra PR mới :: Không tạo PR mới.
- Code của PR sẽ được merge tự động vào nhánh main ngay :: Không tự merge.
- Runner của GitHub bị khoá vì vi phạm giới hạn số phút :: Không phải vấn đề chính.

## ops-033 | image-tag
Vì sao không nên deploy image với tag `latest`?
+ Không biết đang chạy bản nào, và các Pod có thể chạy bản khác nhau :: Dùng git SHA làm tag. Rollback khi đó chỉ là đổi tag.
- Tag `latest` không pull được từ registry riêng tư của công ty :: Pull được bình thường.
- Tag `latest` luôn trỏ tới bản cũ nhất có trong registry :: Nó chỉ là tên mặc định, trỏ tới bản được push với tag đó gần nhất.
- Kubernetes từ chối tạo Pod nếu image có tag là `latest` :: Không từ chối, chỉ đổi `imagePullPolicy` mặc định thành Always.

# Terraform

## ops-005 | iac
Terraform dùng để làm gì?
+ Khai báo hạ tầng bằng code, rồi tạo và cập nhật theo khai báo đó :: Có review, lịch sử và tái tạo được môi trường. Gọi là Infrastructure as Code.
- Chạy và điều phối container trên nhiều máy :: Đó là Kubernetes.
- Cài phần mềm và cấu hình bên trong máy chủ đã có, từng máy một qua SSH :: Đó là thế mạnh của Ansible.
- Theo dõi metric và gửi cảnh báo :: Đó là Prometheus, Grafana.

## ops-012 | tf-state
Terraform state file là gì, và nên để ở đâu khi làm việc nhóm?
+ Bản ghi tài nguyên Terraform đang quản lý; để ở remote backend có khoá :: Ví dụ Azure Storage. Khoá tránh hai người apply cùng lúc. State có thể chứa bí mật nên không commit vào Git.
- Bản sao lưu của code hạ tầng; commit thẳng vào Git :: Code là file `.tf`. State không nên nằm trong Git.
- Log của lần chạy gần nhất; xoá sau mỗi lần apply :: Xoá state thì Terraform quên hết tài nguyên đã tạo.
- File cấu hình biến môi trường; mỗi người giữ một bản riêng để không ghi đè lên nhau :: Mỗi người một state sẽ gây tạo trùng và xung đột.

## ops-013 | tf-plan
Vì sao luôn đọc `terraform plan` trước `apply`?
+ Để thấy tài nguyên nào bị tạo, sửa hoặc xoá rồi tạo lại :: Đổi một thuộc tính nhỏ có thể gây "forces replacement", tức là xoá database.
- Để Terraform tải provider về máy :: Đó là `terraform init`.
- Để kiểm tra chi phí hàng tháng :: Cần công cụ khác như Infracost.
- Để định dạng lại code cho đúng chuẩn, trước khi commit lên repo chung :: Đó là `terraform fmt`.

## ops-034 | count-foreach
Dùng `count` với list 3 phần tử, xoá phần tử ĐẦU. Terraform làm gì?
+ Các phần tử sau bị dồn index, nên bị sửa hoặc tạo lại :: `for_each` với key ổn định thì chỉ xoá đúng một tài nguyên.
- Chỉ xoá đúng tài nguyên thứ nhất, hai cái còn lại giữ nguyên :: Đó là hành vi của `for_each`.
- Báo lỗi, vì không được thay đổi độ dài của list trong count :: Được thay đổi.
- Không làm gì cho tới khi chạy `terraform refresh` bằng tay :: `plan` đã thấy thay đổi.

## ops-035 | tf-drift
Có người sửa tay tài nguyên trên Azure Portal. Lần `terraform plan` tới sẽ cho thấy gì?
+ Đề xuất đưa tài nguyên về đúng như trong code :: Đó là configuration drift. Hoặc cập nhật code theo thay đổi, hoặc apply để ghi đè.
- Không thấy gì, vì Terraform chỉ so code với state file :: Plan có refresh trạng thái thật trước.
- Tự động sửa code Terraform cho khớp với thay đổi trên Portal :: Không tự sửa code.
- Xoá tài nguyên đó khỏi state rồi tạo thêm một cái mới :: Chỉ khi thay đổi buộc phải thay thế.

## ops-036 | tf-import
Tài nguyên đã tạo bằng tay, giờ muốn Terraform quản lý. Làm thế nào?
+ Viết code cho nó rồi `import` vào state :: Terraform 1.5+ có khối `import {}`. Chạy plan tới khi không còn thay đổi nào.
- Viết code cho nó rồi `apply`, Terraform sẽ tự nhận ra :: Terraform sẽ cố tạo mới, và báo lỗi trùng tên.
- Xoá tài nguyên cũ, rồi để Terraform tạo lại từ con số 0 :: Có downtime và mất dữ liệu, không cần thiết.
- Chép ID của tài nguyên vào file `terraform.tfvars` :: tfvars chỉ chứa giá trị biến.

# Deploy và giám sát

## ops-006 | drift
Data drift là gì?
+ Phân phối dữ liệu đầu vào ở production thay đổi so với lúc train :: Ví dụ xuất hiện hashtag mới, ngôn ngữ mới. P(x) đổi, có thể làm model kém đi.
- Quan hệ giữa đầu vào và nhãn thay đổi :: Đó là concept drift: P(y|x) đổi.
- Trọng số model tự thay đổi theo thời gian khi phục vụ quá nhiều request liên tục :: Trọng số cố định sau khi deploy.
- Dữ liệu bị mất khi truyền qua mạng :: Đó là lỗi hạ tầng.

## ops-010 | training-serving-skew
Training–serving skew là gì?
+ Dữ liệu được xử lý khác nhau giữa lúc train và lúc phục vụ :: Ví dụ train có lowercase mà API thì không. Cách phòng: dùng chung một đoạn code tiền xử lý, và test so khớp.
- Model ở production cũ hơn model vừa train do chưa kịp deploy bản mới :: Đó là vấn đề phiên bản (staleness).
- Thời gian train dài hơn thời gian phục vụ :: Không phải nghĩa của thuật ngữ.
- Dữ liệu người dùng thay đổi dần theo mùa :: Đó là data drift. Skew có ngay từ ngày đầu.

## ops-011 | deployment-strategies
Shadow deployment khác canary thế nào?
+ Shadow: model mới chạy song song nhưng không trả kết quả cho người dùng :: Canary cho một phần nhỏ người dùng nhận kết quả thật của model mới.
- Shadow: một phần nhỏ người dùng nhận kết quả của model mới, có theo dõi metric :: Đó là canary.
- Shadow: chuyển toàn bộ traffic sang model mới một lần :: Đó là blue-green.
- Shadow: chạy model mới trên dữ liệu cũ đã lưu :: Đó là backtesting offline.
> Shadow an toàn nhất nhưng tốn gấp đôi tài nguyên và không đo được phản ứng của người dùng.

## ops-015 | monitoring-nolabel
Production không có nhãn ngay. Theo dõi chất lượng classifier bằng cách nào?
+ Theo dõi phân phối đầu vào và phân phối dự đoán, kèm gán nhãn một mẫu nhỏ định kỳ :: Tỷ lệ một lớp tăng từ 5% lên 30% là tín hiệu rất sớm. Mẫu gán nhãn cho metric thật.
- Chờ tới khi có đủ nhãn rồi mới bắt đầu theo dõi metric, vì không có nhãn thì không thể biết gì về chất lượng :: Có thể mất hàng tháng với model hỏng.
- Theo dõi CPU và RAM của server là đủ :: Hệ thống khoẻ không có nghĩa là dự đoán đúng.
- Chạy lại tập test cũ mỗi ngày :: Model và tập test không đổi nên kết quả không đổi.

## ops-019 | retrain
Drift detector báo động ở 1 trên 200 feature. Nên retrain ngay không?
+ Chưa, trước hết xem drift có ảnh hưởng tới dự đoán hoặc metric không :: Kiểm tra 200 feature thì vài cái vượt ngưỡng do ngẫu nhiên là bình thường. Cũng có thể là lỗi ở pipeline dữ liệu.
- Có, mọi drift đều làm giảm chất lượng model, nên retrain càng sớm thì càng tốt :: Nhiều drift vô hại. Retrain trên dữ liệu lỗi còn làm tệ hơn.
- Có, và xoá feature đó khỏi model :: Có thể đó là feature quan trọng nhất.
- Chưa, vì drift không bao giờ cần xử lý :: Drift ở feature quan trọng hoặc kéo dài thì phải xử lý.

## ops-020 | rollback
Model mới lên production làm metric kinh doanh giảm. Điều kiện nào giúp rollback trong vài phút?
+ Model có phiên bản trong registry, và đổi phiên bản bằng cấu hình :: Bản cũ vẫn còn và tương thích schema đầu vào. Không cần build lại hay train lại.
- Train lại model cũ từ dữ liệu gốc :: Mất nhiều giờ hoặc nhiều ngày.
- Luôn ghi đè file model cũ để tiết kiệm chỗ :: Khi đó không còn gì để quay lại.
- Sửa trực tiếp file trong container đang chạy, rồi restart process bên trong nó :: Mất khi Pod restart, và không ai biết đã sửa gì.

## ops-037 | canary-compare
Canary nhận 5% traffic. So với phiên bản cũ thế nào cho công bằng?
+ So với nhóm đối chứng cùng kích thước, trong cùng khoảng thời gian :: So với toàn bộ 95% còn lại hoặc với tuần trước dễ lẫn yếu tố giờ giấc, cache nóng, số Pod.
- So với số liệu trung bình của phiên bản cũ trong tháng trước :: Traffic đã khác.
- So tổng số lỗi tuyệt đối giữa nhóm 5% và nhóm 95% :: Nhóm lớn luôn có nhiều lỗi hơn.
- Không cần so, chỉ cần canary không bị crash là đạt :: Model có thể sai mà không crash.

## ops-038 | concept-drift-ex
Trường hợp nào là concept drift chứ không phải data drift?
+ Từ "slay" chuyển từ tiêu cực sang tích cực trong bài đăng :: Cùng input x nhưng nhãn y đổi: P(y|x) thay đổi. Chỉ phát hiện được khi có nhãn mới.
- Tỷ lệ bài tiếng Tây Ban Nha tăng từ 5% lên 30% :: P(x) đổi: data drift.
- Độ dài trung bình của bài đăng tăng lên gấp đôi :: P(x) đổi.
- Hệ thống bắt đầu nhận thêm ảnh thay vì chỉ có văn bản :: P(x) đổi, thậm chí là loại input mới.

## ops-039 | slo
SLO 99,9% trong 30 ngày cho phép tổng thời gian lỗi bao lâu?
+ Khoảng 43 phút :: 30 × 24 × 60 × 0,001 = 43,2 phút. Đó là error budget. 99,99% chỉ còn 4,3 phút.
- Khoảng 7 giờ :: Đó là 99%.
- Khoảng 4 phút :: Đó là 99,99%.
- Khoảng 26 giây :: Đó là 99,999%.

## ops-040 | alert-what
Cảnh báo nào nên gọi người trực dậy lúc 3 giờ sáng?
+ Tỷ lệ lỗi người dùng thấy vượt SLO trong 10 phút :: Cảnh báo theo triệu chứng ảnh hưởng tới người dùng. Nguyên nhân thì xem trên dashboard.
- CPU của một Pod vượt 80% trong vòng một phút :: Có thể hoàn toàn bình thường.
- PSI của một feature vượt ngưỡng 0,1 so với tuần trước :: Để sáng xem, không khẩn cấp.
- Một request đơn lẻ mất hơn 2 giây để hoàn thành :: Nhiễu, gây mệt mỏi vì cảnh báo.
