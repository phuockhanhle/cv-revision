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

## kd-019 | llrd
Layer-wise learning rate decay (hệ số 0,9) khi fine-tune BERT 12 lớp nghĩa là gì?
+ Lớp càng gần input thì learning rate càng nhỏ :: Lớp thứ k tính từ trên xuống dùng lr · 0,9ᵏ. Lớp thấp chứa đặc trưng chung nên thay đổi ít.
- Lớp càng gần output thì learning rate càng nhỏ dần :: Ngược lại: lớp trên cần đổi nhiều nhất cho task mới.
- Learning rate của mọi lớp giảm 10% sau mỗi epoch :: Đó là lịch giảm theo thời gian, không theo lớp.
- Mỗi lớp được đóng băng lần lượt sau mỗi 10% số bước :: Đó gần với gradual (un)freezing.

## kd-020 | gradual-unfreeze
Gradual unfreezing (ULMFiT) làm gì?
+ Mở khoá dần từ lớp cuối xuống lớp đầu qua các epoch :: Tránh gradient lớn từ head còn ngẫu nhiên làm hỏng lớp thấp.
- Mở khoá dần từ lớp embedding lên tới lớp cuối cùng :: Ngược chiều.
- Đóng băng dần các lớp đã hội tụ để train nhanh hơn :: Đó là FreezeOut hoặc layer freezing.
- Thêm dần từng lớp mới vào model qua mỗi giai đoạn :: Đó là progressive growing/stacking.

## kd-021 | head-first
Vì sao đôi khi train head vài trăm bước với encoder đóng băng rồi mới fine-tune toàn bộ (LP-FT)?
+ Head ngẫu nhiên tạo gradient lớn, làm méo đặc trưng tốt của encoder :: Kumar et al. (2022) cho thấy cách này giữ hiệu năng ngoài phân phối tốt hơn fine-tune thẳng.
- Encoder cần thời gian để nạp hết trọng số vào GPU :: Nạp trọng số xong trước khi train.
- Head không thể học được khi encoder cũng đang thay đổi :: Học được, đó là fine-tuning thông thường.
- Optimizer chỉ hỗ trợ một nhóm tham số tại một thời điểm :: Optimizer hỗ trợ nhiều param group.

## kd-022 | seq-overfit
Fine-tune BERT trên 1.000 mẫu, các seed khác nhau cho kết quả rất chênh lệch. Nguyên nhân hay gặp và cách giảm?
+ Tối ưu không ổn định; dùng warmup, bias correction và nhiều bước hơn :: Mosbach et al. (2021): nhiều lần chạy hỏng là do vanishing gradient lúc đầu, không phải do overfit.
- Tokenizer chia token ngẫu nhiên; cố định bằng cách tắt subword :: WordPiece là deterministic.
- Dữ liệu ít nên model luôn underfit; tăng kích thước model lên :: BERT thừa sức khớp 1.000 mẫu.
- Dropout bị tắt khi train; phải bật lại bằng model.eval() :: eval() mới là lệnh tắt dropout.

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

## kd-023 | t-compute
Logit teacher là [4, 2, 0]. Với T = 2, xác suất của lớp đầu khoảng bao nhiêu (T = 1 là 0,87)?
+ 0,67 :: softmax([2, 1, 0]) = e²/(e² + e + 1) = 7,39/11,11 ≈ 0,665. Phẳng hơn, hai lớp sau rõ hơn.
- 0,87 :: Đó là T = 1, chưa chia.
- 0,98 :: Đó là khi nhân đôi logit (T = 0,5).
- 0,33 :: Đó là phân phối đều, khi T rất lớn.

## kd-024 | kl-direction
`F.kl_div(input, target)` trong PyTorch cho distillation cần truyền gì?
+ input là log-prob của student, target là prob của teacher :: Dùng `log_softmax(s/T)` và `softmax(t/T)`, với `reduction="batchmean"`. Mặc định "mean" chia cho cả số lớp nên loss quá nhỏ.
- input là prob của teacher, target là log-prob của student :: Đảo vai trò, kết quả sai mà không báo lỗi.
- input là logit của student, target là logit của teacher :: Hàm không tự lấy softmax.
- input là prob của student, target là nhãn one-hot thật :: Đó sẽ là cross-entropy, và thiếu log.

## kd-025 | mse-logits
Distill bằng MSE trên logit liên hệ thế nào với KL có temperature?
+ KL khi T rất lớn thì xấp xỉ MSE trên logit đã trừ mean :: Hinton chứng minh điều này. MSE đơn giản, không cần chọn T, nhưng ép student khớp cả những logit rất âm.
- MSE trên logit tương đương KL khi T tiến về 0 :: T → 0 cho phân phối one-hot.
- Hai loss luôn giống hệt nhau với mọi giá trị của T :: Chỉ gần nhau ở giới hạn T lớn.
- MSE chỉ dùng được khi teacher và student cùng số lớp mạng :: Chỉ cần cùng số lớp đầu ra.

## kd-026 | ml-kd
Distill classifier multi-label (sigmoid từng nhãn) thì dùng loss gì cho soft target?
+ BCE trên từng nhãn, với xác suất sigmoid của teacher làm target :: Mỗi nhãn là một phân phối Bernoulli riêng. Có thể chia logit cho T trước sigmoid.
- KL trên softmax của toàn bộ nhãn, như bài toán multi-class :: Softmax ép các nhãn cạnh tranh, sai bản chất bài toán.
- Hinge loss giữa nhãn cao nhất của teacher và của student :: Mất thông tin xác suất mềm.
- MSE giữa số nhãn dương của teacher và số của student :: Chỉ khớp số lượng, không biết nhãn nào.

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

## kd-027 | tinybert-loss
TinyBERT distill những gì từ teacher?
+ Embedding, hidden state, attention và logit :: Chia hai giai đoạn: distill tổng quát trên văn bản không nhãn, rồi distill theo task. Khác hidden size thì thêm phép chiếu tuyến tính.
- Chỉ logit ở lớp cuối cùng, giống như Hinton (2015) :: Đó là distillation cổ điển.
- Chỉ attention của lớp cuối cùng, bỏ qua các lớp khác :: Đó gần với MiniLM.
- Chỉ ma trận trọng số Q, K, V sao chép từ teacher sang :: Kích thước khác nhau nên không copy thẳng được.

## kd-028 | minilm
MiniLM distill cái gì, và vì sao linh hoạt hơn TinyBERT?
+ Attention và quan hệ value–value của lớp cuối, không cần khớp từng lớp :: Student có số lớp và hidden size tuỳ ý. MiniLMv2 bỏ luôn ràng buộc số head.
- Hidden state của mọi lớp, nên không cần dùng tới attention :: Khớp mọi lớp thì kém linh hoạt hơn.
- Chỉ logit của MLM, nên dùng được với mọi loại tokenizer :: MiniLM không dựa vào logit.
- Gradient của teacher theo input, nên không cần dữ liệu nào :: Vẫn cần dữ liệu để chạy forward.

## kd-029 | attn-loss-pad
Khi tính loss MSE giữa attention map của teacher và student, cần làm gì với token padding?
+ Che cả hàng và cột của padding trước khi lấy trung bình :: Nếu không, batch có nhiều padding sẽ làm loãng loss và dạy student khớp phần vô nghĩa.
- Không cần làm gì, vì softmax đã cho padding bằng 0 ở mọi chỗ :: Cột padding bằng 0, nhưng hàng của padding (query là pad) vẫn có giá trị.
- Thay padding bằng token [MASK] ở cả teacher và student :: Làm đổi hẳn input của hai model.
- Đặt attention của padding thành 1 để tổng các hàng bằng nhau :: Tạo tín hiệu giả.

## kd-030 | size-multilingual
Teacher XLM-R-base (12 lớp, 278 triệu tham số). Student 6 lớp nhưng vẫn giữ embedding 250.000 × 768. Nhỏ hơn bao nhiêu lần?
+ Khoảng 1,2 lần :: Bỏ 6 × 7,1 ≈ 43 triệu, còn ~235 triệu. Muốn nhỏ 4 lần phải giảm cả hidden size hoặc vocab.
- Đúng 2 lần, vì số lớp giảm đi một nửa :: Embedding chiếm ~70% tham số và không đổi.
- Khoảng 4 lần, vì attention tăng theo bình phương số lớp :: Tham số tăng tuyến tính theo số lớp.
- Khoảng 1,9 lần, giống DistilBERT so với BERT :: BERT có embedding nhỏ hơn 8 lần nên tỷ lệ khác. (DistilBERT nhỏ hơn khoảng 1,7 lần.)
> Tuy vậy tốc độ vẫn tăng gần 2 lần: embedding chỉ là tra bảng, thời gian nằm ở các lớp transformer.

## kd-031 | vocab-trim
Cắt vocab của XLM-R về các token thật sự xuất hiện trong dữ liệu có rủi ro gì?
+ Token hiếm hoặc ngôn ngữ mới thành <unk> :: Lợi: giảm mạnh kích thước mà các lớp transformer không đổi. Phải ánh xạ lại ID và lưu cùng tokenizer.
- Model phải train lại từ đầu, vì attention bị thay đổi :: Attention không phụ thuộc kích thước vocab.
- Tốc độ inference chậm đi, vì tra bảng nhỏ kém hiệu quả :: Tra bảng nhỏ không chậm hơn.
- Độ dài tối đa của chuỗi giảm theo tỷ lệ vocab bị cắt :: Độ dài do positional embedding quyết định.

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

## kd-032 | teacher-mode
Khi train student, teacher phải được đặt ở trạng thái nào?
+ `eval()` và chạy trong `torch.no_grad()` :: Dropout của teacher phải tắt để target ổn định, và không tốn bộ nhớ lưu đồ thị.
- `train()` để dropout tạo thêm đa dạng cho target :: Target nhiễu, trừ khi bạn cố ý làm vậy.
- `eval()` nhưng vẫn giữ gradient để tinh chỉnh teacher :: Teacher thường cố định. Giữ gradient rất tốn bộ nhớ.
- `train()` và `no_grad()` để tiết kiệm bộ nhớ GPU :: Dropout vẫn chạy, target vẫn nhiễu.

## kd-033 | cache-logits
Lưu sẵn logit của teacher ra đĩa thay vì chạy teacher mỗi bước. Đánh đổi là gì?
+ Nhanh hơn nhiều, nhưng không dùng được augmentation ngẫu nhiên :: Logit chỉ đúng cho input đã lưu. Attention map thì quá lớn để lưu.
- Nhanh hơn, nhưng student luôn overfit vào logit cố định :: Teacher cố định cho cùng logit dù chạy lại hay đọc từ đĩa.
- Chậm hơn, vì đọc đĩa lâu hơn chạy teacher trên GPU :: Thường ngược lại, logit rất nhỏ.
- Không có đánh đổi nào, luôn nên lưu cả attention của mọi lớp :: 12 lớp × 12 head × 512² số cho mỗi mẫu là quá lớn.

## kd-034 | student-beats
Student đôi khi tốt hơn teacher trên test. Có hợp lý không?
+ Có, soft label có tác dụng regularization và lọc bớt nhãn nhiễu :: Self-distillation (cùng kiến trúc) cũng thường tăng nhẹ kết quả (Born-Again Networks).
- Không, student bị chặn trên tuyệt đối bởi độ chính xác của teacher :: Student còn học từ nhãn thật và có thể tổng quát hoá khác đi.
- Có, nhưng chỉ khi student có nhiều tham số hơn teacher :: Xảy ra cả khi student bằng hoặc nhỏ hơn.
- Không, đó luôn là dấu hiệu dữ liệu test bị rò rỉ vào train :: Nên kiểm tra, nhưng không phải lúc nào cũng vậy.

## kd-035 | agreement
Ngoài F1 so với nhãn thật, metric nào cho biết student bắt chước teacher tốt tới đâu?
+ Tỷ lệ đồng ý (agreement) và KL với teacher trên dữ liệu không nhãn :: Tính được theo từng ngôn ngữ mà không cần gán nhãn, nên hợp để tìm chỗ student yếu.
- Số bước train cần để loss của student giảm một nửa :: Đo tốc độ hội tụ, không đo độ giống.
- Tỷ lệ tham số của student trên tham số của teacher :: Đo mức nén.
- Khoảng cách L2 giữa trọng số student và trọng số teacher :: Kiến trúc khác nhau nên không so trọng số được.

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

## kd-036 | lora-params
Ma trận W 4096 × 4096, LoRA hạng r = 8. Bao nhiêu tham số học, và bằng bao nhiêu phần của W?
+ 65.536, khoảng 0,39% :: A: 8 × 4096, B: 4096 × 8. Tổng 2 × 32.768 so với 16,8 triệu.
- 32.768, khoảng 0,20% :: Chỉ đếm một trong hai ma trận.
- 134 triệu, gấp 8 lần W :: Nhân r với cả W.
- 64, gần như bằng 0 :: Đó là r².

## kd-037 | lora-alpha
Trong LoRA, `lora_alpha` = 32 và r = 8 nghĩa là gì?
+ Phần cập nhật B·A được nhân với 32/8 = 4 :: Scale α/r giúp đổi r mà không phải chỉnh lại learning rate nhiều.
- 32 lớp đầu được gắn adapter, mỗi adapter có hạng 8 :: Lớp nào được gắn là do `target_modules`.
- Dropout của adapter là 8/32 = 25% khi train :: Dropout đặt riêng bằng `lora_dropout`.
- Learning rate của adapter lớn hơn 32 lần learning rate gốc :: Trọng số gốc bị đóng băng, không có learning rate.

## kd-038 | lora-targets
Áp dụng LoRA để fine-tune classifier. Ngoài adapter, phần nào bắt buộc phải train đầy đủ?
+ Lớp classification head, vì nó được khởi tạo ngẫu nhiên :: Trong PEFT khai báo ở `modules_to_save`. Quên phần này thì head giữ nguyên giá trị ngẫu nhiên hoặc không được lưu.
- Embedding của toàn bộ vocab, vì task mới dùng từ mới :: Chỉ cần khi thêm token đặc biệt.
- Mọi LayerNorm, vì thống kê của chúng phụ thuộc vào batch :: LayerNorm không dùng thống kê batch.
- Không phần nào, adapter đủ khả năng thay cho mọi lớp :: Head ngẫu nhiên không học thì output vô nghĩa.
