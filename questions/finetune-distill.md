# Fine-tuning

## kd-001 | transfer
Vì sao fine-tune một model pretrained thường tốt hơn train từ đầu khi có ít dữ liệu?
+ Model đã học sẵn biểu diễn chung, chỉ cần điều chỉnh cho task mới :: Pretraining trên dữ liệu khổng lồ đã học ngữ pháp, ngữ nghĩa hoặc cạnh, kết cấu ảnh.
- Model pretrained có ít tham số hơn nên khó overfit, và cần ít bộ nhớ GPU hơn khi train :: Số tham số như nhau với cùng kiến trúc.
- Model pretrained đã biết sẵn nhãn của task mới :: Lớp classification mới được khởi tạo ngẫu nhiên.
- Fine-tuning không cần dữ liệu có nhãn :: Fine-tune cho classification vẫn cần nhãn.

## kd-002 | freeze
Bạn đóng băng encoder pretrained và chỉ train classification head. Khi nào cách này hợp lý?
+ Khi có ít dữ liệu và task gần với dữ liệu pretrain :: Ít tham số học nên khó overfit, lại nhanh vì có thể tính sẵn feature. Đây còn gọi là linear probing.
- Khi có nhiều dữ liệu và task rất khác dữ liệu pretrain :: Khi đó nên fine-tune toàn bộ, vì feature cũ không đủ phù hợp.
- Khi muốn đạt chất lượng cao nhất bất kể chi phí :: Fine-tune toàn bộ thường cho chất lượng cao hơn nếu đủ dữ liệu.
- Khi encoder chưa từng được pretrain :: Feature ngẫu nhiên bị đóng băng thì gần như vô dụng.

## kd-003 | ft-lr
Learning rate thường dùng khi fine-tune toàn bộ BERT nằm trong khoảng nào?
+ 2e-5 đến 5e-5 :: Khoảng khuyến nghị của bài báo BERT. Đủ nhỏ để không phá trọng số pretrained.
- 1e-1 đến 1e-2 :: Mức của SGD train từ đầu cho CNN. Sẽ phá hỏng model pretrained ngay.
- 1e-9 đến 1e-8 :: Quá nhỏ, model gần như không thay đổi.
- 1 đến 10 :: Chắc chắn phân kỳ.
> Classification head mới khởi tạo có thể dùng learning rate lớn hơn encoder (ví dụ 1e-3), qua parameter groups của optimizer.

## kd-013 | catastrophic
Catastrophic forgetting khi fine-tune là gì, và giảm bằng cách nào?
+ Model quên khả năng cũ khi học task mới; giảm bằng learning rate nhỏ, trộn dữ liệu cũ, LoRA :: Trọng số bị kéo hết về task mới. Giữ nguyên trọng số gốc (LoRA) hoặc nhắc lại dữ liệu cũ sẽ hạn chế điều đó.
- Model quên task mới sau vài epoch; giảm bằng learning rate lớn và train lâu hơn :: Ngược chiều, và learning rate lớn làm quên nhanh hơn.
- Model mất trọng số khi lưu checkpoint; giảm bằng cách lưu thường xuyên hơn :: Đó là lỗi vận hành, không phải khái niệm này.
- Model quên các token đầu chuỗi dài; giảm bằng context window lớn hơn :: Đó là vấn đề về ngữ cảnh, không phải fine-tuning.

# Ý tưởng distillation

## kd-004 | kd-idea
Knowledge distillation là gì?
+ Train model nhỏ (student) bắt chước output của model lớn (teacher) :: Student học từ phân phối xác suất của teacher, thường kèm nhãn thật.
- Cắt bỏ các trọng số nhỏ của model lớn để nó nhẹ hơn :: Đó là pruning.
- Giảm độ chính xác số học của trọng số từ fp32 xuống int8 sau khi model đã train xong :: Đó là quantization.
- Trộn trọng số của nhiều model lớn thành một model :: Đó là model merging.

## kd-005 | soft-labels
Soft label của teacher chứa thông tin gì mà nhãn one-hot không có?
+ Mức độ giống nhau giữa các lớp :: Ví dụ ảnh chó: "sói" 0,1 còn "ô tô" 0,0001. Hinton gọi đây là "dark knowledge".
- Nhãn đúng tuyệt đối, không có sai sót :: Teacher vẫn sai được, và student sẽ học theo lỗi đó.
- Trọng số bên trong của từng lớp teacher :: Soft label chỉ là output, không chứa trọng số.
- Số mẫu của từng lớp trong tập train :: Có thể ảnh hưởng gián tiếp, nhưng đó không phải thông tin chính.

## kd-006 | temperature
Tăng temperature T trong distillation có tác dụng gì?
+ Làm phân phối phẳng hơn, lộ rõ quan hệ giữa các lớp xác suất thấp :: softmax(z/T) với T > 1. Với T = 1, teacher tự tin cho phân phối gần one-hot, gần như không có thông tin thêm.
- Làm phân phối nhọn hơn, nhấn mạnh lớp đúng :: Đó là khi T < 1.
- Làm learning rate hiệu dụng lớn hơn, hội tụ nhanh hơn mà không cần chỉnh scheduler :: T làm gradient nhỏ đi, vì vậy mới phải nhân bù.
- Làm output của student ngẫu nhiên hơn lúc inference :: Inference dùng T = 1. T của distillation chỉ dùng khi train.

## kd-007 | t-squared
Vì sao loss distillation thường được nhân với T²?
+ Gradient của soft target co lại khoảng 1/T², nhân bù để cân với hard loss :: Nếu không, đổi T sẽ vô tình đổi luôn tỷ trọng giữa hai loss.
- Để xác suất sau softmax vẫn có tổng bằng 1 dù số lớp của bài toán rất lớn :: Softmax luôn có tổng bằng 1 với mọi T.
- Để student có số lớp gấp T² lần teacher :: Không liên quan tới kiến trúc.
- Để loss luôn dương khi dùng KL divergence :: KL luôn ≥ 0 sẵn rồi.
> Loss tổng thường dùng: L = α · T² · KL(teacher_T ‖ student_T) + (1 − α) · CE(nhãn thật, student).

# Distill attention và kiến trúc student

## kd-008 | attention-distill
Ngoài logits, distill cả attention map của teacher giúp gì?
+ Student học cả cách teacher liên hệ các token, không chỉ kết quả cuối :: Tín hiệu giám sát trung gian giúp lớp sâu của student nhỏ học dễ hơn (TinyBERT, MiniLM).
- Student không cần tính attention lúc inference vì đã học thuộc attention map của teacher :: Student vẫn tự tính attention của mình.
- Student có thể dùng tokenizer khác với teacher :: Ngược lại, khác tokenizer thì attention map không khớp vị trí.
- Teacher không cần chạy khi train student :: Teacher vẫn phải chạy forward để có attention map.

## kd-009 | layer-mapping
Teacher 12 lớp, student 6 lớp. Distill attention thì ghép lớp thế nào là hợp lý?
+ Ghép lớp i của student với lớp 2i của teacher :: Ánh xạ đều giữ được tiến trình từ đặc trưng nông tới sâu. Lớp cuối khớp lớp cuối.
- Ghép 6 lớp của student với 6 lớp đầu của teacher :: Student sẽ bỏ lỡ các biểu diễn sâu gắn với task.
- Ghép mọi lớp của student với lớp 1 của teacher :: Lớp 1 chủ yếu là thông tin bề mặt.
- Không thể distill khi số lớp khác nhau :: Làm được, chỉ cần định nghĩa ánh xạ.
> Nếu hidden size khác nhau, cần thêm phép chiếu tuyến tính để so hidden state. Attention map thì không phụ thuộc hidden size, chỉ cần khớp số head (hoặc lấy trung bình theo head).

## kd-010 | distilbert
DistilBERT so với BERT-base thế nào, theo bài báo gốc?
+ Nhỏ hơn 40%, nhanh hơn 60%, giữ khoảng 97% khả năng hiểu ngôn ngữ :: Có 6 lớp thay vì 12, được distill ngay từ giai đoạn pretraining.
- Nhỏ hơn 90%, nhanh hơn 10 lần, giữ khoảng 60% khả năng :: Quá khác số liệu công bố.
- Cùng kích thước, nhanh hơn 60% nhờ quantization :: DistilBERT giảm số lớp chứ không quantize.
- Nhỏ hơn 40%, nhưng chậm hơn vì phải chạy cả teacher :: Teacher chỉ dùng lúc train.
> Triple loss: masked LM, distillation trên soft target, và cosine giữa hidden state.
@ https://arxiv.org/abs/1910.01108

## kd-011 | student-init
Khởi tạo student thế nào thường cho kết quả tốt hơn khi dữ liệu ít?
+ Copy một số lớp từ teacher :: DistilBERT lấy cách một lớp của BERT. Student bắt đầu từ điểm đã biết ngôn ngữ.
- Khởi tạo toàn bộ bằng 0 :: Không phá được đối xứng, model không học được.
- Khởi tạo ngẫu nhiên, vì tránh được lỗi của teacher :: Train được, nhưng cần nhiều dữ liệu và bước train hơn. Lợi thế là tự do chọn kiến trúc.
- Copy riêng lớp classification của teacher :: Chỉ có head thì encoder vẫn chưa biết gì.
> Train student từ đầu hợp lý khi kiến trúc khác hẳn teacher (hidden nhỏ hơn, vocab khác) và có nhiều dữ liệu không nhãn để distill.

# Distillation trong thực tế

## kd-012 | unlabeled
Ưu điểm lớn của distillation khi thiếu nhãn là gì?
+ Teacher gán soft label cho dữ liệu không nhãn, nên có thể dùng rất nhiều dữ liệu :: Dữ liệu transfer set nên giống phân phối production: đúng ngôn ngữ, đúng nguồn.
- Student không cần dữ liệu nào, chỉ cần trọng số teacher, nhờ tái tạo lại được input từ trọng số :: Có hướng data-free distillation, nhưng cách thông thường vẫn cần input.
- Nhãn của teacher luôn chính xác hơn nhãn con người :: Không đúng nói chung, teacher có lỗi có hệ thống.
- Student không thể overfit vì không thấy nhãn thật :: Vẫn overfit được vào transfer set.

## kd-016 | kd-fail
Student nhỏ hơn 4 lần đạt gần bằng teacher trên trung bình, nhưng tệ hơn nhiều ở lớp hiếm. Cách xử lý hợp lý?
+ Thêm dữ liệu cho lớp hiếm vào transfer set và theo dõi metric từng lớp :: Student có ít năng lực nên ưu tiên lớp phổ biến. Transfer set cân bằng hơn sẽ kéo nó lại.
- Tăng temperature lên rất cao, ví dụ 100 :: Phân phối gần đều, mất hết tín hiệu phân biệt lớp.
- Bỏ hoàn toàn nhãn thật và chỉ dùng soft label :: Teacher có thể cũng yếu ở lớp hiếm. Bỏ nhãn thật là mất tín hiệu sửa lỗi.
- Dừng train sớm để student không overfit lớp hiếm và giữ nguyên transfer set như hiện tại :: Lớp hiếm thường học chậm hơn, dừng sớm làm tệ hơn.

## kd-017 | multi-stage
Vì sao nhiều pipeline distill theo giai đoạn: hidden state/attention trước, logits sau?
+ Giai đoạn đầu dạy biểu diễn chung, giai đoạn sau tinh chỉnh cho task :: Loss trung gian và loss task có thể kéo gradient về hai hướng. Tách ra giúp ổn định và dễ theo dõi.
- Giai đoạn đầu không cần GPU nên tiết kiệm chi phí :: Cả hai giai đoạn đều chạy teacher và student.
- Vì logits của teacher chỉ có sau khi student train xong và hội tụ hoàn toàn :: Teacher đã train xong từ trước, logits có sẵn.
- Vì framework không cho cộng nhiều loss cùng lúc :: Cộng nhiều loss là việc rất bình thường.

## kd-018 | compress-choice
Classifier BERT quá chậm trên CPU. Thứ tự thử hợp lý, từ rẻ tới đắt?
+ ONNX Runtime + dynamic padding → quantization int8 → distillation :: Hai bước đầu không cần train lại và thường tăng tốc đáng kể. Distillation hiệu quả nhất nhưng tốn công nhất.
- Distillation → quantization int8 → ONNX Runtime + dynamic padding :: Bắt đầu bằng cách tốn nhất khi chưa biết cách rẻ có đủ không.
- Train model lớn hơn → pruning → ONNX Runtime :: Model lớn hơn đi ngược mục tiêu.
- Tăng batch size → tăng max_length → quantization int8 :: Tăng max_length làm chậm hơn. Batch lớn giúp throughput nhưng có thể tăng latency.

# LoRA và QLoRA

## kd-014 | lora
LoRA fine-tune model bằng cách nào?
+ Đóng băng trọng số gốc, học thêm tích hai ma trận hạng thấp :: W' = W + B·A với hạng r nhỏ (như 8 hoặc 16). Số tham số học thường dưới 1%.
- Chỉ train các lớp cuối, đóng băng các lớp đầu :: Đó là partial freezing.
- Xoá các trọng số nhỏ rồi train lại phần còn lại :: Đó là pruning.
- Train một model nhỏ rồi cộng output với model lớn ở lớp cuối cùng :: Đó gần với ensemble hoặc proxy tuning.
> B khởi tạo bằng 0 nên lúc đầu model y hệt bản gốc. Sau khi train có thể gộp B·A vào W, nên không thêm latency.

## kd-015 | qlora
QLoRA khác LoRA ở điểm nào?
+ Trọng số gốc bị đóng băng được lưu ở 4-bit, adapter vẫn train ở độ chính xác cao hơn :: Giảm mạnh bộ nhớ, nên fine-tune được model lớn trên một GPU.
- Adapter được lưu ở 4-bit, trọng số gốc vẫn ở fp32 :: Đảo ngược. Adapter rất nhỏ nên quantize nó không tiết kiệm được gì.
- Dùng hạng r lớn gấp bốn lần LoRA thường :: Hạng r là lựa chọn độc lập.
- Chỉ dùng được sau khi model đã train xong, cho inference, vì trọng số 4-bit không thể truyền gradient qua được :: QLoRA chính là phương pháp để train.
