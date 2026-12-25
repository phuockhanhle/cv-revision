# Train deep learning model

## tr-001 | 1 | epoch
Tập train có 10.000 mẫu, batch size 100. Một epoch có bao nhiêu bước cập nhật trọng số?
+ 100 :: 10.000 / 100 = 100 bước. Epoch là một lượt đi qua toàn bộ dữ liệu.
- 10.000 :: Đó là khi batch size bằng 1.
- 1 :: Đó là khi dùng full-batch gradient descent.
- 1.000.000 :: Nhân thay vì chia.

## tr-002 | 1 | activation
Vì sao mạng neural cần activation phi tuyến giữa các lớp?
+ Nếu không, nhiều lớp tuyến tính gộp lại vẫn chỉ là một lớp tuyến tính :: W2(W1·x) = (W2·W1)·x. Độ sâu trở nên vô ích.
- Nếu không, output sẽ vượt ra ngoài khoảng [0, 1] nên không đọc được như xác suất :: Chỉ lớp cuối của classifier mới cần giới hạn, và ReLU cũng không giới hạn.
- Nếu không, gradient sẽ luôn bằng 0 :: Mạng tuyến tính vẫn có gradient và vẫn train được, chỉ là yếu.
- Nếu không, không thể dùng mini-batch :: Hai việc không liên quan.

## tr-003 | 1 | relu
Ưu điểm chính của ReLU so với sigmoid ở các lớp ẩn?
+ Gradient bằng 1 ở phần dương nên ít bị vanishing gradient :: Đạo hàm sigmoid tối đa 0,25 và gần 0 khi bão hoà. Nhân qua nhiều lớp thì gradient biến mất.
- Output luôn nằm giữa 0 và 1 nên dễ đọc như xác suất :: Đó là sigmoid. ReLU không bị chặn trên.
- Khả vi ở mọi điểm nên tối ưu ổn định hơn :: ReLU không khả vi tại 0, trong khi sigmoid thì trơn.
- Không bao giờ có neuron nào bị "chết" :: Ngược lại, "dying ReLU" là nhược điểm của nó: neuron luôn âm thì gradient luôn 0.
> Transformer thường dùng GELU hoặc SwiGLU, là các biến thể trơn hơn.

## tr-004 | 1 | learning-rate
Loss dao động mạnh rồi thành NaN ngay những bước đầu. Việc nên thử đầu tiên?
+ Giảm learning rate :: Bước nhảy quá lớn làm loss phân kỳ. Đây là nguyên nhân phổ biến nhất.
- Tăng số epoch :: Loss đã NaN thì train thêm cũng không hồi phục.
- Tăng kích thước model :: Model lớn hơn thường còn kém ổn định hơn.
- Bỏ bước chuẩn hoá dữ liệu :: Dữ liệu không chuẩn hoá làm bùng nổ dễ xảy ra hơn.
> Các bước tiếp theo: gradient clipping, warmup, kiểm tra dữ liệu có NaN hoặc log(0), kiểm tra tràn số ở fp16.

## tr-005 | 1 | dropout
Dropout hoạt động thế nào khi inference?
+ Bị tắt, mọi neuron đều được dùng :: Với inverted dropout, activation đã được chia cho (1−p) lúc train nên inference không cần chỉnh gì.
- Vẫn tắt ngẫu nhiên các neuron như khi train :: Nếu quên `model.eval()` thì điều này xảy ra, và kết quả sẽ khác nhau mỗi lần chạy.
- Tắt cố định các neuron ít quan trọng nhất :: Đó là pruning.
- Tăng gấp đôi trọng số để bù cho lúc train :: Dropout gốc nhân trọng số với (1−p) lúc test. Không có bước tăng gấp đôi.

## tr-006 | 1 | train-eval
Trong PyTorch, `model.eval()` và `torch.no_grad()` khác nhau thế nào?
+ eval() đổi hành vi dropout và batch norm, no_grad() tắt việc lưu gradient :: Inference đúng cần cả hai. Thiếu eval() thì kết quả sai, thiếu no_grad() thì tốn bộ nhớ.
- eval() tắt việc lưu gradient, no_grad() đổi hành vi dropout và batch norm :: Đảo ngược hai chức năng.
- Hai cái giống nhau, chỉ cần gọi một trong hai :: eval() vẫn xây đồ thị tính toán. no_grad() vẫn để dropout chạy.
- eval() dùng cho CPU, no_grad() dùng cho GPU :: Không liên quan tới thiết bị.

## tr-007 | 1 | training-loop
Trong vòng lặp train PyTorch, quên gọi `optimizer.zero_grad()` thì sao?
+ Gradient cộng dồn qua các bước, cập nhật bị sai :: `backward()` cộng vào `.grad` chứ không ghi đè.
- Gradient bằng 0 nên model không học được gì :: Ngược lại, gradient ngày càng lớn.
- PyTorch báo lỗi và dừng chương trình :: Không có lỗi nào. Đây là lỗi thầm lặng.
- Trọng số được khởi tạo lại sau mỗi bước :: zero_grad chỉ liên quan tới gradient, không đụng tới trọng số.
> Tính chất cộng dồn này chính là cơ sở của gradient accumulation.

## tr-008 | 2 | adam
Adam khác SGD thường ở điểm nào?
+ Learning rate thích ứng theo từng tham số, dùng trung bình động của gradient và gradient² :: Momentum bậc 1 làm mượt hướng, bậc 2 chuẩn hoá độ lớn theo từng tham số.
- Learning rate cố định, dùng gradient của toàn bộ tập dữ liệu mỗi bước để hướng cập nhật không còn nhiễu :: Adam vẫn dùng mini-batch.
- Learning rate thích ứng theo từng lớp, dùng ma trận Hessian đầy đủ :: Hessian là của phương pháp bậc hai. Adam chỉ dùng gradient bậc nhất.
- Không cần learning rate, vì tự tìm bước nhảy tối ưu :: Adam vẫn cần learning rate và khá nhạy với nó.

## tr-009 | 2 | adamw
Vì sao thường dùng AdamW thay vì Adam + L2 khi train transformer?
+ AdamW tách weight decay khỏi gradient, nên mức decay không bị chia theo độ lớn gradient :: Với Adam + L2, số hạng phạt đi qua bước chuẩn hoá thích ứng, nên tham số có gradient lớn bị decay ít hơn ý muốn.
- AdamW không dùng momentum, nên tốn ít bộ nhớ hơn :: AdamW vẫn lưu cả hai moment như Adam.
- AdamW tự động điều chỉnh learning rate theo warmup nên không cần chọn scheduler hay learning rate ban đầu :: Warmup do scheduler đảm nhận.
- AdamW áp dụng L1 thay cho L2 để trọng số thưa hơn :: Decay của AdamW vẫn là w ← w − lr·λ·w, không tạo nghiệm thưa.
> Thường không áp dụng weight decay cho bias và LayerNorm.

## tr-010 | 2 | batch-size
Tăng batch size từ 32 lên 256 thường cần điều chỉnh gì?
+ Tăng learning rate, thường kèm warmup :: Gradient ít nhiễu hơn và số bước mỗi epoch giảm 8 lần. Quy tắc phổ biến: tăng tuyến tính với SGD, hoặc theo căn bậc hai với Adam.
- Giảm learning rate, vì gradient lớn hơn 8 lần :: Loss lấy trung bình trên batch nên gradient không lớn hơn 8 lần.
- Giảm số epoch đi 8 lần để giữ số bước :: Giảm epoch làm số bước còn ít hơn nữa.
- Không cần gì, vì kết quả luôn giống nhau :: Giữ nguyên learning rate thường làm hội tụ chậm hơn tính theo epoch.

## tr-011 | 2 | grad-accumulation
GPU chỉ chứa được batch 8 nhưng bạn muốn batch hiệu dụng 32. Cách làm đúng?
+ Chia loss cho 4, backward 4 lần rồi mới step một lần :: Gradient cộng dồn qua 4 micro-batch bằng gradient trung bình của batch 32.
- Backward 4 lần rồi step, không cần chỉnh loss :: Gradient lớn gấp 4, tương đương tăng learning rate gấp 4 (với SGD).
- Step sau mỗi micro-batch, rồi lấy trung bình trọng số :: Đó là 4 bước cập nhật nhỏ, không phải một bước batch 32.
- Nhân learning rate với 4 và giữ batch 8 :: Batch hiệu dụng vẫn là 8, chỉ có bước nhảy lớn hơn.
> Lưu ý: BatchNorm vẫn tính thống kê trên từng micro-batch 8 mẫu. LayerNorm thì không bị ảnh hưởng.

## tr-012 | 2 | norm
Vì sao transformer dùng LayerNorm thay vì BatchNorm?
+ LayerNorm chuẩn hoá trong từng token, không phụ thuộc batch hay độ dài chuỗi :: BatchNorm cần thống kê qua batch: nhiễu khi batch nhỏ và rắc rối với padding.
- LayerNorm có nhiều tham số hơn nên biểu diễn mạnh hơn :: Số tham số tương đương (scale và shift).
- LayerNorm chỉ hoạt động lúc train nên inference nhanh hơn :: LayerNorm chạy y hệt lúc train và inference. BatchNorm mới khác nhau giữa hai chế độ.
- LayerNorm chuẩn hoá qua các mẫu trong batch nên ổn định hơn khi batch nhỏ và chuỗi có padding :: Đó là mô tả của BatchNorm.
> Pre-LN (norm trước attention/FFN) train ổn định hơn Post-LN của transformer gốc, nên phổ biến ở model hiện đại.

## tr-013 | 2 | warmup
Learning rate warmup giải quyết vấn đề gì khi train transformer?
+ Những bước đầu, thống kê của Adam còn nhiễu nên bước lớn dễ làm hỏng model :: Tăng dần learning rate từ gần 0 cho phép các moment ổn định. Khi fine-tune, warmup còn bảo vệ trọng số pretrained.
- Những bước đầu, GPU chưa đạt xung nhịp tối đa nên tính chậm :: Không liên quan tới phần cứng.
- Những bước cuối, model cần learning rate lớn để thoát cực tiểu nông và tìm được nghiệm tốt hơn :: Warmup là ở đầu. Ở cuối thường decay về 0.
- Những bước đầu, dữ liệu chưa được trộn ngẫu nhiên đủ :: Shuffle làm từ đầu mỗi epoch, không cần warmup.

## tr-014 | 2 | exploding
Gradient clipping theo global norm làm gì?
+ Co toàn bộ gradient theo cùng tỷ lệ khi norm vượt ngưỡng, giữ nguyên hướng :: g ← g · (c/‖g‖) nếu ‖g‖ > c. Chống bước nhảy đột ngột do gradient bùng nổ.
- Cắt từng phần tử gradient về khoảng [−c, c], giữ nguyên độ lớn của cả vector gradient :: Đó là clip by value, và nó làm đổi hướng gradient.
- Bỏ qua cả bước cập nhật khi norm vượt ngưỡng :: Clipping vẫn cập nhật. GradScaler mới bỏ bước khi gặp inf/NaN.
- Tăng gradient nhỏ lên để chống vanishing gradient :: Clipping chỉ giảm, không bao giờ tăng.

## tr-015 | 2 | residual
Residual connection (y = x + F(x)) giúp train mạng sâu vì sao?
+ Gradient có đường truyền thẳng qua phép cộng, không bị nhân nhỏ dần :: ∂y/∂x = 1 + F'(x). Ngoài ra, lớp chỉ cần học phần chênh lệch so với hàm đồng nhất.
- Số tham số giảm một nửa nhờ dùng chung trọng số giữa các lớp có cùng kích thước :: Phép cộng tắt không giảm tham số của F.
- Activation luôn dương nên ReLU không bị chết :: x + F(x) có thể âm.
- Output được chuẩn hoá về mean 0 và variance 1 :: Đó là việc của normalization.

## tr-016 | 2 | mixed-precision
Mixed precision với fp16 cần loss scaling. Vì sao?
+ Gradient nhỏ có thể bị làm tròn về 0 trong fp16 :: Nhân loss lên trước khi backward, rồi chia gradient lại trước khi step. fp16 có số mũ 5 bit nên khoảng biểu diễn hẹp.
- Loss lớn làm model hội tụ nhanh hơn nên cần ít epoch hơn :: Hệ số được chia ra lại, nên không đổi hướng hay độ lớn cập nhật.
- fp16 chỉ biểu diễn được số nguyên :: fp16 là số thực dấu phẩy động.
- GPU yêu cầu loss phải lớn hơn 1 :: Không có yêu cầu như vậy.
> bf16 có số mũ 8 bit như fp32 nên thường không cần loss scaling, đổi lại độ chính xác phần thập phân thấp hơn.

## tr-017 | 2 | debugging
Training loss không giảm chút nào. Bước chẩn đoán hữu ích nhất?
+ Thử overfit một batch rất nhỏ, tắt regularization :: Pipeline đúng thì loss phải về gần 0. Nếu không, lỗi nằm ở code, nhãn, loss hoặc learning rate, chứ không phải ở dữ liệu ít.
- Thu thập thêm dữ liệu và train lại từ đầu :: Tốn kém và không giúp nếu có bug.
- Thêm dropout và weight decay mạnh hơn :: Regularization làm model khớp train khó hơn.
- Chạy hyperparameter search trên 100 cấu hình :: Tìm kiếm trên một pipeline có bug là lãng phí.
> Các bug hay gặp: nhãn lệch với input sau khi shuffle, softmax hai lần, quên zero_grad, lớp bị đóng băng ngoài ý muốn, learning rate sai bậc độ lớn.

## tr-018 | 2 | monitoring
Validation loss bắt đầu tăng nhưng validation accuracy vẫn tăng nhẹ. Giải thích hợp lý?
+ Model ngày càng quá tự tin ở các mẫu sai, dù vẫn đúng thêm vài mẫu :: Cross-entropy phạt rất nặng dự đoán sai mà tự tin, còn accuracy chỉ đếm đúng/sai. Đây là dấu hiệu mất calibration.
- Có bug chắc chắn, vì hai cái phải luôn đi cùng nhau trong một pipeline được viết đúng :: Hai metric đo hai thứ khác nhau nên có thể tách nhau.
- Tập validation bị lẫn vào tập train :: Leakage làm cả hai cùng đẹp lên.
- Learning rate đang bằng 0 nên model không đổi :: Model không đổi thì cả hai đứng yên.
> Chọn checkpoint theo metric mà sản phẩm cần. Nếu dùng xác suất để ra quyết định thì chọn theo loss.

## tr-019 | 2 | init
Khởi tạo mọi trọng số bằng 0 thì sao?
+ Các neuron trong cùng lớp học y hệt nhau :: Không phá được đối xứng: mọi neuron nhận cùng gradient và mãi giống nhau (hoặc gradient bằng 0 luôn).
- Model hội tụ nhanh hơn vì bắt đầu từ điểm trung lập :: Model gần như không học được gì hữu ích.
- Loss ban đầu thành vô hạn nên không train được :: Loss ban đầu hữu hạn, khoảng ln(K) với softmax.
- Không sao, miễn là bias khởi tạo khác nhau :: Chỉ bias khác nhau vẫn không đủ, vì gradient về lớp trước đi qua trọng số bằng 0.
> Xavier/Glorot hợp với tanh, He/Kaiming hợp với ReLU: chọn phương sai để tín hiệu không phình ra hay co lại qua các lớp.

## tr-020 | 3 | ddp
Trong PyTorch, DistributedDataParallel (DDP) đồng bộ các GPU bằng cách nào?
+ Mỗi GPU giữ một bản model, gradient được lấy trung bình (all-reduce) mỗi bước :: Các bản sao bắt đầu giống nhau và áp cùng gradient, nên luôn giống nhau.
- Mỗi GPU giữ một phần model, activation được truyền qua lại giữa các GPU :: Đó là model/pipeline parallelism, dùng khi model không vừa một GPU.
- Một GPU chính giữ model, các GPU khác gửi dữ liệu thô về cho nó :: Gần với DataParallel cũ, vốn bị nghẽn ở GPU chính.
- Mỗi GPU train độc lập, trọng số được lấy trung bình cuối mỗi epoch :: Đó là kiểu local SGD / federated averaging.
> Nhớ dùng DistributedSampler và gọi `set_epoch(epoch)`, nếu không mỗi epoch sẽ lặp lại cùng thứ tự.

## tr-021 | 3 | memory
Khi train, bộ nhớ GPU dùng cho những gì mà lúc inference không cần?
+ Activation trung gian, gradient và trạng thái của optimizer :: Adam thêm 2 giá trị mỗi tham số. Activation cần giữ lại để backward, thường là phần lớn nhất khi chuỗi dài.
- Trọng số model, KV cache và tokenizer :: Trọng số cần ở cả hai. KV cache là của inference sinh văn bản.
- Chỉ có nhãn và learning rate của mỗi mẫu trong batch đang được xử lý :: Những thứ này không đáng kể.
- Bản sao fp64 của toàn bộ trọng số :: Không có bản sao như vậy.
> Gradient checkpointing bỏ bớt activation và tính lại lúc backward: giảm bộ nhớ, đổi lại tốn thêm tính toán.

## tr-022 | 3 | seeds
Bạn train 5 seed và thấy F1 dao động 0,3 điểm. Cải tiến mới tăng 0,2 điểm với 1 seed. Kết luận nào hợp lý?
+ Chưa kết luận được, cần chạy cải tiến với nhiều seed :: Mức tăng nhỏ hơn dao động giữa các seed. So sánh trung bình và độ lệch trên cùng tập seed.
- Cải tiến có hiệu quả, vì điểm cao hơn trung bình cũ :: Một seed may mắn cũng cho kết quả này.
- Cải tiến vô dụng, vì tăng chưa tới 1 điểm :: 0,2 điểm vẫn có thể thật và có giá trị, chỉ là chưa chứng minh được.
- Nên cố định một seed duy nhất cho mọi thí nghiệm :: Giúp tái lập, nhưng khiến bạn tối ưu cho sự may mắn của seed đó.

## tr-023 | 3 | data-quality
Train classifier 100 ngôn ngữ. Metric tổng tốt, nhưng vài ngôn ngữ rất tệ. Bước đầu tiên?
+ Tách metric theo ngôn ngữ, xem số mẫu và chất lượng nhãn của các ngôn ngữ tệ :: Nguyên nhân thường nằm ở dữ liệu: ít mẫu, nhãn dịch máy sai, nhận diện ngôn ngữ nhầm. Phải nhìn mẫu cụ thể.
- Tăng kích thước model để đủ chỗ cho mọi ngôn ngữ :: Có thể giúp nếu là "capacity dilution", nhưng đắt và chưa có bằng chứng.
- Bỏ các ngôn ngữ đó khỏi tập đánh giá :: Giấu vấn đề chứ không sửa.
- Train thêm nhiều epoch cho tới khi mọi ngôn ngữ đều tốt, kể cả những ngôn ngữ có rất ít mẫu :: Không sửa được dữ liệu sai, và dễ overfit ngôn ngữ ít mẫu.

## tr-024 | 3 | gradient-calc
Với softmax + cross-entropy, gradient của loss theo logit z_i là gì?
+ p_i − y_i :: Kết quả gọn vì đạo hàm softmax và log triệt tiêu nhau. Dự đoán đúng hoàn toàn thì gradient bằng 0.
- p_i · (1 − p_i) :: Đó là đạo hàm của sigmoid/softmax theo chính nó, chưa nhân với phần loss.
- −y_i / p_i :: Đó là đạo hàm theo xác suất p_i, chưa truyền qua softmax.
- y_i − p_i :: Sai dấu: đây là hướng cập nhật (âm gradient), không phải gradient.
