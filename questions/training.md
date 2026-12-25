# Vòng lặp train cơ bản

## tr-001 | epoch
Tập train có 10.000 mẫu, batch size 100. Một epoch có bao nhiêu bước cập nhật trọng số?
+ 100 :: 10.000 / 100 = 100 bước. Epoch là một lượt đi qua toàn bộ dữ liệu.
- 10.000 :: Đó là khi batch size bằng 1.
- 1 :: Đó là khi dùng full-batch gradient descent.
- 1.000.000 :: Nhân thay vì chia.

## tr-002 | activation
Vì sao mạng neural cần activation phi tuyến giữa các lớp?
+ Nếu không, nhiều lớp tuyến tính gộp lại vẫn chỉ là một lớp tuyến tính :: W2(W1·x) = (W2·W1)·x. Độ sâu trở nên vô ích.
- Nếu không, output sẽ vượt ra ngoài khoảng [0, 1] nên không đọc được như xác suất :: Chỉ lớp cuối của classifier mới cần giới hạn, và ReLU cũng không giới hạn.
- Nếu không, gradient sẽ luôn bằng 0 :: Mạng tuyến tính vẫn có gradient và vẫn train được, chỉ là yếu.
- Nếu không, không thể dùng mini-batch :: Hai việc không liên quan.

## tr-004 | learning-rate
Loss dao động mạnh rồi thành NaN ngay những bước đầu. Việc nên thử đầu tiên?
+ Giảm learning rate :: Bước nhảy quá lớn làm loss phân kỳ. Đây là nguyên nhân phổ biến nhất.
- Tăng số epoch :: Loss đã NaN thì train thêm cũng không hồi phục.
- Tăng kích thước model :: Model lớn hơn thường còn kém ổn định hơn.
- Bỏ bước chuẩn hoá dữ liệu :: Dữ liệu không chuẩn hoá làm bùng nổ dễ xảy ra hơn.
> Các bước tiếp theo: gradient clipping, warmup, kiểm tra dữ liệu có NaN hoặc log(0), kiểm tra tràn số ở fp16.

## tr-007 | training-loop
Trong vòng lặp train PyTorch, quên gọi `optimizer.zero_grad()` thì sao?
+ Gradient cộng dồn qua các bước, cập nhật bị sai :: `backward()` cộng vào `.grad` chứ không ghi đè.
- Gradient bằng 0 nên model không học được gì :: Ngược lại, gradient ngày càng lớn.
- PyTorch báo lỗi và dừng chương trình :: Không có lỗi nào. Đây là lỗi thầm lặng.
- Trọng số được khởi tạo lại sau mỗi bước :: zero_grad chỉ liên quan tới gradient, không đụng tới trọng số.
> Tính chất cộng dồn này chính là cơ sở của gradient accumulation.

## tr-017 | debugging
Training loss không giảm chút nào. Bước chẩn đoán hữu ích nhất?
+ Thử overfit một batch rất nhỏ, tắt regularization :: Pipeline đúng thì loss phải về gần 0. Nếu không, lỗi nằm ở code, nhãn, loss hoặc learning rate, chứ không phải ở dữ liệu ít.
- Thu thập thêm dữ liệu và train lại từ đầu :: Tốn kém và không giúp nếu có bug.
- Thêm dropout và weight decay mạnh hơn :: Regularization làm model khớp train khó hơn.
- Chạy hyperparameter search trên 100 cấu hình :: Tìm kiếm trên một pipeline có bug là lãng phí.
> Các bug hay gặp: nhãn lệch với input sau khi shuffle, softmax hai lần, quên zero_grad, lớp bị đóng băng ngoài ý muốn, learning rate sai bậc độ lớn.

## tr-025 | backprop
Backpropagation tính gradient theo thứ tự nào và vì sao?
+ Từ loss ngược về input, để dùng lại đạo hàm của lớp sau :: Reverse-mode autodiff: một lần backward cho gradient theo mọi tham số, tốn khoảng vài lần forward.
- Từ input tới loss, để dùng lại activation của lớp trước :: Đó là forward-mode, chỉ hiệu quả khi có ít input và nhiều output.
- Mọi lớp cùng lúc và độc lập, nhờ GPU tính song song :: Gradient lớp trước phụ thuộc lớp sau.
- Từng tham số một, bằng cách nhích nhẹ rồi đo lại loss :: Đó là numerical gradient, tốn một forward cho mỗi tham số.

## tr-026 | grad-check
Kiểm tra gradient tự viết bằng sai phân hữu hạn. Công thức nên dùng?
+ [f(x+h) − f(x−h)] / 2h, với fp64 :: Sai số O(h²). Dùng fp64 vì fp32 nhiễu làm tròn quá lớn. Trong PyTorch có `torch.autograd.gradcheck`.
- [f(x+h) − f(x)] / h, với h nhỏ nhất mà máy biểu diễn được :: h quá nhỏ làm sai số làm tròn lấn át, và sai số cắt là O(h).
- [f(x+h) − f(x−h)] / h, với fp16 để chạy cho nhanh :: Thiếu hệ số 2, và fp16 quá thô.
- [f(x+h) + f(x−h) − 2f(x)] / h² với fp64 :: Đó là đạo hàm bậc hai.

## tr-027 | shuffle
Quên shuffle tập train được sắp theo lớp. Hiện tượng thường thấy?
+ Loss dao động theo chu kỳ, model thiên về lớp vừa thấy :: Mỗi batch chỉ có một lớp nên gradient bị lệch. BatchNorm cũng nhận thống kê sai.
- Loss giảm đều hơn, vì mỗi lớp được học dứt điểm từng cái :: Model quên lớp trước khi học lớp sau.
- Không ảnh hưởng, vì mỗi epoch vẫn thấy đủ mọi mẫu :: Thứ tự quan trọng với SGD.
- GPU hết bộ nhớ, vì các mẫu cùng lớp có kích thước giống nhau :: Không liên quan tới bộ nhớ.

# Optimizer

## tr-008 | adam
Adam khác SGD thường ở điểm nào?
+ Learning rate thích ứng theo từng tham số, dùng trung bình động của gradient và gradient² :: Momentum bậc 1 làm mượt hướng, bậc 2 chuẩn hoá độ lớn theo từng tham số.
- Learning rate cố định, dùng gradient của toàn bộ tập dữ liệu mỗi bước để hướng cập nhật không còn nhiễu :: Adam vẫn dùng mini-batch.
- Learning rate thích ứng theo từng lớp, dùng ma trận Hessian đầy đủ :: Hessian là của phương pháp bậc hai. Adam chỉ dùng gradient bậc nhất.
- Không cần learning rate, vì tự tìm bước nhảy tối ưu :: Adam vẫn cần learning rate và khá nhạy với nó.

## tr-009 | adamw
Vì sao thường dùng AdamW thay vì Adam + L2 khi train transformer?
+ AdamW tách weight decay khỏi gradient, nên mức decay không bị chia theo độ lớn gradient :: Với Adam + L2, số hạng phạt đi qua bước chuẩn hoá thích ứng, nên tham số có gradient lớn bị decay ít hơn ý muốn.
- AdamW không dùng momentum, nên tốn ít bộ nhớ hơn :: AdamW vẫn lưu cả hai moment như Adam.
- AdamW tự động điều chỉnh learning rate theo warmup nên không cần chọn scheduler hay learning rate ban đầu :: Warmup do scheduler đảm nhận.
- AdamW áp dụng L1 thay cho L2 để trọng số thưa hơn :: Decay của AdamW vẫn là w ← w − lr·λ·w, không tạo nghiệm thưa.
> Thường không áp dụng weight decay cho bias và LayerNorm.

## tr-028 | momentum
SGD momentum 0,9 trong vùng gradient không đổi g. Bước nhảy hiệu dụng tiến tới bao nhiêu?
+ 10 · lr · g :: Tổng cấp số nhân 1/(1 − 0,9). Vì vậy đổi momentum lên 0,99 phải giảm lr khoảng 10 lần.
- 0,9 · lr · g :: Đó chỉ là phần giữ lại của một bước.
- 1,9 · lr · g :: Đó là bước thứ hai.
- lr · g :: Đó là SGD không momentum.

## tr-029 | adam-bias
Vì sao Adam chia m và v cho (1 − βᵗ)?
+ m và v khởi tạo bằng 0 nên bị lệch về 0 ở các bước đầu :: Với β₂ = 0,999, bước 1 có v = 0,001·g². Chia cho 1 − β₂ᵗ khôi phục đúng g².
- Để learning rate giảm dần về 0 khi số bước t tăng lên :: 1 − βᵗ tiến tới 1, không phải lịch giảm lr.
- Để tránh chia cho 0 khi gradient của tham số bằng 0 :: Đó là vai trò của ε.
- Để phạt những tham số có giá trị tuyệt đối quá lớn :: Đó là weight decay.

## tr-030 | adam-first
Ở bước đầu tiên, Adam (lr = 1e-3) thay đổi mỗi tham số khoảng bao nhiêu?
+ Khoảng 1e-3, bất kể gradient lớn hay nhỏ :: Sau bias correction, m̂/√v̂ = g/|g| = ±1. Vì vậy warmup rất quan trọng khi fine-tune.
- Tỷ lệ thuận với gradient, có thể rất lớn hoặc rất nhỏ :: Đó là SGD.
- Gần bằng 0, vì m và v đều được khởi tạo bằng 0 :: Bias correction bù lại điều đó.
- Đúng 1e-8, bằng giá trị ε mặc định trong công thức :: ε chỉ chống chia cho 0.

## tr-031 | adam-memory
Model 1 tỷ tham số, trọng số và gradient fp32, optimizer Adam. Bộ nhớ khi train, chưa tính activation?
+ 16 GB :: 4 byte × (trọng số + gradient + m + v) = 16 byte mỗi tham số.
- 4 GB :: Chỉ tính trọng số, đủ cho inference.
- 8 GB :: Thiếu m và v của Adam.
- 12 GB :: Đó là SGD momentum (trọng số, gradient, một moment).

## tr-032 | param-groups
Weight decay thường được tắt cho bias và tham số của LayerNorm. Vì sao?
+ Chúng ít gây overfit, và kéo về 0 làm sai lệch thang chuẩn hoá :: γ của LayerNorm bị kéo về 0 sẽ làm teo tín hiệu. Trong PyTorch phải tách thành hai param group.
- Chúng không có gradient, nên weight decay không áp dụng được :: Chúng có gradient và vẫn được học.
- Chúng đã được chuẩn hoá sẵn nên luôn có norm bằng đúng 1 :: Tham số γ, β không bị ràng buộc norm.
- Optimizer AdamW báo lỗi nếu áp decay lên tensor 1 chiều :: Không báo lỗi, nên dễ quên.

# Learning rate và batch size

## tr-010 | batch-size
Tăng batch size từ 32 lên 256 thường cần điều chỉnh gì?
+ Tăng learning rate, thường kèm warmup :: Gradient ít nhiễu hơn và số bước mỗi epoch giảm 8 lần. Quy tắc phổ biến: tăng tuyến tính với SGD, hoặc theo căn bậc hai với Adam.
- Giảm learning rate, vì gradient lớn hơn 8 lần :: Loss lấy trung bình trên batch nên gradient không lớn hơn 8 lần.
- Giảm số epoch đi 8 lần để giữ số bước :: Giảm epoch làm số bước còn ít hơn nữa.
- Không cần gì, vì kết quả luôn giống nhau :: Giữ nguyên learning rate thường làm hội tụ chậm hơn tính theo epoch.

## tr-011 | grad-accumulation
GPU chỉ chứa được batch 8 nhưng bạn muốn batch hiệu dụng 32. Cách làm đúng?
+ Chia loss cho 4, backward 4 lần rồi mới step một lần :: Gradient cộng dồn qua 4 micro-batch bằng gradient trung bình của batch 32.
- Backward 4 lần rồi step, không cần chỉnh loss :: Gradient lớn gấp 4, tương đương tăng learning rate gấp 4 (với SGD).
- Step sau mỗi micro-batch, rồi lấy trung bình trọng số :: Đó là 4 bước cập nhật nhỏ, không phải một bước batch 32.
- Nhân learning rate với 4 và giữ batch 8 :: Batch hiệu dụng vẫn là 8, chỉ có bước nhảy lớn hơn.
> Lưu ý: BatchNorm vẫn tính thống kê trên từng micro-batch 8 mẫu. LayerNorm thì không bị ảnh hưởng.

## tr-013 | warmup
Learning rate warmup giải quyết vấn đề gì khi train transformer?
+ Những bước đầu, thống kê của Adam còn nhiễu nên bước lớn dễ làm hỏng model :: Tăng dần learning rate từ gần 0 cho phép các moment ổn định. Khi fine-tune, warmup còn bảo vệ trọng số pretrained.
- Những bước đầu, GPU chưa đạt xung nhịp tối đa nên tính chậm :: Không liên quan tới phần cứng.
- Những bước cuối, model cần learning rate lớn để thoát cực tiểu nông và tìm được nghiệm tốt hơn :: Warmup là ở đầu. Ở cuối thường decay về 0.
- Những bước đầu, dữ liệu chưa được trộn ngẫu nhiên đủ :: Shuffle làm từ đầu mỗi epoch, không cần warmup.

## tr-033 | cosine
Cosine schedule, lr max 1e-3, min 0, T bước. Learning rate ở giữa chừng (T/2)?
+ 5e-4 :: ½·lr·(1 + cos(π/2)) = ½·lr. Giảm chậm ở đầu và cuối, nhanh nhất ở giữa.
- 7,1e-4 :: Đó là cos(π/4), dùng sai pha.
- 1e-3 :: Chưa giảm: đó là lúc bắt đầu.
- 0 :: Đó là lúc kết thúc.

## tr-034 | lr-finder
Learning rate range test làm gì?
+ Tăng lr dần theo từng batch, chọn lr trước chỗ loss bắt đầu bùng nổ :: Thường chọn nơi loss giảm dốc nhất, nhỏ hơn điểm phân kỳ khoảng 3–10 lần.
- Train đủ epoch với nhiều lr khác nhau rồi so validation loss :: Đó là grid search, tốn hơn rất nhiều.
- Giảm lr xuống 10 lần mỗi khi validation loss ngừng giảm :: Đó là ReduceLROnPlateau.
- Dùng Hessian để tính ra chính xác lr tối ưu ở mỗi bước :: Quá đắt với mạng lớn.

## tr-035 | large-batch-gap
Batch rất lớn đôi khi tổng quát hoá kém hơn. Giải thích thường gặp?
+ Ít nhiễu gradient nên dễ rơi vào cực tiểu nhọn :: Nhiễu của batch nhỏ có tác dụng như regularization. Tăng lr theo batch và train đủ bước thu hẹp phần lớn khoảng cách.
- Gradient trung bình bị chia cho batch size nên gần bằng 0 :: Trung bình không làm gradient về 0.
- GPU làm tròn số nhiều hơn khi cộng quá nhiều mẫu cùng lúc :: Sai số này không đáng kể.
- Mỗi epoch model chỉ thấy một phần dữ liệu trong tập train :: Vẫn thấy đủ, chỉ ít bước cập nhật hơn.

## tr-036 | warmup-ratio
100.000 mẫu, batch 32, tích luỹ 2, train 3 epoch, warmup 10%. Bao nhiêu bước warmup?
+ Khoảng 469 :: 100.000/64 ≈ 1.562 bước mỗi epoch, × 3 ≈ 4.687 bước optimizer, 10% ≈ 469.
- Khoảng 937 :: Quên gradient accumulation: scheduler đếm bước optimizer, không đếm batch.
- Khoảng 156 :: Chỉ tính 10% của một epoch.
- Khoảng 4.687 :: Đó là tổng số bước.

# Normalization, khởi tạo, activation

## tr-003 | relu
Ưu điểm chính của ReLU so với sigmoid ở các lớp ẩn?
+ Gradient bằng 1 ở phần dương nên ít bị vanishing gradient :: Đạo hàm sigmoid tối đa 0,25 và gần 0 khi bão hoà. Nhân qua nhiều lớp thì gradient biến mất.
- Output luôn nằm giữa 0 và 1 nên dễ đọc như xác suất :: Đó là sigmoid. ReLU không bị chặn trên.
- Khả vi ở mọi điểm nên tối ưu ổn định hơn :: ReLU không khả vi tại 0, trong khi sigmoid thì trơn.
- Không bao giờ có neuron nào bị "chết" :: Ngược lại, "dying ReLU" là nhược điểm của nó: neuron luôn âm thì gradient luôn 0.
> Transformer thường dùng GELU hoặc SwiGLU, là các biến thể trơn hơn.

## tr-012 | norm
Vì sao transformer dùng LayerNorm thay vì BatchNorm?
+ LayerNorm chuẩn hoá trong từng token, không phụ thuộc batch hay độ dài chuỗi :: BatchNorm cần thống kê qua batch: nhiễu khi batch nhỏ và rắc rối với padding.
- LayerNorm có nhiều tham số hơn nên biểu diễn mạnh hơn :: Số tham số tương đương (scale và shift).
- LayerNorm chỉ hoạt động lúc train nên inference nhanh hơn :: LayerNorm chạy y hệt lúc train và inference. BatchNorm mới khác nhau giữa hai chế độ.
- LayerNorm chuẩn hoá qua các mẫu trong batch nên ổn định hơn khi batch nhỏ và chuỗi có padding :: Đó là mô tả của BatchNorm.
> Pre-LN (norm trước attention/FFN) train ổn định hơn Post-LN của transformer gốc, nên phổ biến ở model hiện đại.

## tr-015 | residual
Residual connection (y = x + F(x)) giúp train mạng sâu vì sao?
+ Gradient có đường truyền thẳng qua phép cộng, không bị nhân nhỏ dần :: ∂y/∂x = 1 + F'(x). Ngoài ra, lớp chỉ cần học phần chênh lệch so với hàm đồng nhất.
- Số tham số giảm một nửa nhờ dùng chung trọng số giữa các lớp có cùng kích thước :: Phép cộng tắt không giảm tham số của F.
- Activation luôn dương nên ReLU không bị chết :: x + F(x) có thể âm.
- Output được chuẩn hoá về mean 0 và variance 1 :: Đó là việc của normalization.

## tr-019 | init
Khởi tạo mọi trọng số bằng 0 thì sao?
+ Các neuron trong cùng lớp học y hệt nhau :: Không phá được đối xứng: mọi neuron nhận cùng gradient và mãi giống nhau (hoặc gradient bằng 0 luôn).
- Model hội tụ nhanh hơn vì bắt đầu từ điểm trung lập :: Model gần như không học được gì hữu ích.
- Loss ban đầu thành vô hạn nên không train được :: Loss ban đầu hữu hạn, khoảng ln(K) với softmax.
- Không sao, miễn là bias khởi tạo khác nhau :: Chỉ bias khác nhau vẫn không đủ, vì gradient về lớp trước đi qua trọng số bằng 0.
> Xavier/Glorot hợp với tanh, He/Kaiming hợp với ReLU: chọn phương sai để tín hiệu không phình ra hay co lại qua các lớp.

## tr-037 | bn-ln-axes
Tensor (N, C, H, W). BatchNorm tính mean trên các trục nào?
+ N, H, W: mỗi kênh có một mean riêng :: LayerNorm tính trên C, H, W của từng mẫu. InstanceNorm chỉ trên H, W.
- C, H, W: mỗi mẫu có một mean riêng :: Đó là LayerNorm.
- H, W: mỗi mẫu và mỗi kênh có một mean riêng :: Đó là InstanceNorm.
- C: mỗi vị trí điểm ảnh có một mean riêng :: Đó gần với LayerNorm theo kênh trong ConvNeXt.

## tr-038 | bn-conv-bias
Vì sao conv đứng ngay trước BatchNorm thường đặt `bias=False`?
+ BatchNorm trừ mean nên bias bị triệt tiêu, và đã có β thay thế :: Giữ lại chỉ tốn tham số và bộ nhớ.
- Bias làm BatchNorm chia cho 0 khi batch có một mẫu :: Vấn đề batch 1 đến từ variance, không phải bias.
- Conv không hỗ trợ bias khi kernel lớn hơn 1×1 :: Có hỗ trợ, mặc định `bias=True`.
- Bias làm gradient của BatchNorm bị nhân đôi khi backward :: Không có hiện tượng đó.

## tr-039 | he-init
He initialization cho lớp có 512 input, dùng ReLU. Độ lệch chuẩn của trọng số?
+ 0,0625 :: √(2/512) = √0,0039. Hệ số 2 bù cho việc ReLU bỏ mất một nửa tín hiệu.
- 0,0442 :: √(1/512), là Xavier khi fan_in = fan_out.
- 0,0039 :: Đó là phương sai, chưa lấy căn.
- 1,0000 :: Quá lớn, tín hiệu sẽ phình khoảng 16 lần qua mỗi lớp.

## tr-040 | rmsnorm
RMSNorm (dùng trong Llama) khác LayerNorm thế nào?
+ Chỉ chia cho căn trung bình bình phương, không trừ mean, không bias :: Ít phép tính hơn mà chất lượng tương đương trong thực nghiệm.
- Chỉ trừ mean, không chia cho độ lệch chuẩn của vector :: Ngược lại.
- Tính thống kê trên cả batch thay vì trên từng token :: Đó là BatchNorm.
- Thêm một ma trận học được để xoay vector sau khi chuẩn hoá :: Không có ma trận xoay.

## tr-041 | gelu
GELU(x) được định nghĩa thế nào?
+ x · Φ(x), với Φ là CDF của phân phối chuẩn :: Trơn, cho giá trị âm nhỏ khi x hơi âm, xấp xỉ ReLU khi |x| lớn.
- max(0, x), có thêm một hệ số dốc nhỏ ở phần âm :: Đó là Leaky ReLU.
- x · sigmoid(x), không có tham số học thêm nào :: Đó là SiLU/Swish.
- log(1 + eˣ), luôn dương với mọi giá trị x :: Đó là Softplus.

# Regularization và ổn định

## tr-005 | dropout
Dropout hoạt động thế nào khi inference?
+ Bị tắt, mọi neuron đều được dùng :: Với inverted dropout, activation đã được chia cho (1−p) lúc train nên inference không cần chỉnh gì.
- Vẫn tắt ngẫu nhiên các neuron như khi train :: Nếu quên `model.eval()` thì điều này xảy ra, và kết quả sẽ khác nhau mỗi lần chạy.
- Tắt cố định các neuron ít quan trọng nhất :: Đó là pruning.
- Tăng gấp đôi trọng số để bù cho lúc train :: Dropout gốc nhân trọng số với (1−p) lúc test. Không có bước tăng gấp đôi.

## tr-014 | exploding
Gradient clipping theo global norm làm gì?
+ Co toàn bộ gradient theo cùng tỷ lệ khi norm vượt ngưỡng, giữ nguyên hướng :: g ← g · (c/‖g‖) nếu ‖g‖ > c. Chống bước nhảy đột ngột do gradient bùng nổ.
- Cắt từng phần tử gradient về khoảng [−c, c], giữ nguyên độ lớn của cả vector gradient :: Đó là clip by value, và nó làm đổi hướng gradient.
- Bỏ qua cả bước cập nhật khi norm vượt ngưỡng :: Clipping vẫn cập nhật. GradScaler mới bỏ bước khi gặp inf/NaN.
- Tăng gradient nhỏ lên để chống vanishing gradient :: Clipping chỉ giảm, không bao giờ tăng.

## tr-018 | monitoring
Validation loss bắt đầu tăng nhưng validation accuracy vẫn tăng nhẹ. Giải thích hợp lý?
+ Model ngày càng quá tự tin ở các mẫu sai, dù vẫn đúng thêm vài mẫu :: Cross-entropy phạt rất nặng dự đoán sai mà tự tin, còn accuracy chỉ đếm đúng/sai. Đây là dấu hiệu mất calibration.
- Có bug chắc chắn, vì hai cái phải luôn đi cùng nhau trong một pipeline được viết đúng :: Hai metric đo hai thứ khác nhau nên có thể tách nhau.
- Tập validation bị lẫn vào tập train :: Leakage làm cả hai cùng đẹp lên.
- Learning rate đang bằng 0 nên model không đổi :: Model không đổi thì cả hai đứng yên.
> Chọn checkpoint theo metric mà sản phẩm cần. Nếu dùng xác suất để ra quyết định thì chọn theo loss.

## tr-020 | ddp
Trong PyTorch, DistributedDataParallel (DDP) đồng bộ các GPU bằng cách nào?
+ Mỗi GPU giữ một bản model, gradient được lấy trung bình (all-reduce) mỗi bước :: Các bản sao bắt đầu giống nhau và áp cùng gradient, nên luôn giống nhau.
- Mỗi GPU giữ một phần model, activation được truyền qua lại giữa các GPU :: Đó là model/pipeline parallelism, dùng khi model không vừa một GPU.
- Một GPU chính giữ model, các GPU khác gửi dữ liệu thô về cho nó :: Gần với DataParallel cũ, vốn bị nghẽn ở GPU chính.
- Mỗi GPU train độc lập, trọng số được lấy trung bình cuối mỗi epoch :: Đó là kiểu local SGD / federated averaging.
> Nhớ dùng DistributedSampler và gọi `set_epoch(epoch)`, nếu không mỗi epoch sẽ lặp lại cùng thứ tự.

## tr-022 | seeds
Bạn train 5 seed và thấy F1 dao động 0,3 điểm. Cải tiến mới tăng 0,2 điểm với 1 seed. Kết luận nào hợp lý?
+ Chưa kết luận được, cần chạy cải tiến với nhiều seed :: Mức tăng nhỏ hơn dao động giữa các seed. So sánh trung bình và độ lệch trên cùng tập seed.
- Cải tiến có hiệu quả, vì điểm cao hơn trung bình cũ :: Một seed may mắn cũng cho kết quả này.
- Cải tiến vô dụng, vì tăng chưa tới 1 điểm :: 0,2 điểm vẫn có thể thật và có giá trị, chỉ là chưa chứng minh được.
- Nên cố định một seed duy nhất cho mọi thí nghiệm :: Giúp tái lập, nhưng khiến bạn tối ưu cho sự may mắn của seed đó.

## tr-042 | dropout-scale
Inverted dropout với p = 0,1. Các neuron còn lại lúc train được nhân với?
+ 1/0,9 ≈ 1,11 :: Giữ nguyên kỳ vọng, nên inference không cần chỉnh.
- 0,9 :: Đó là cách của dropout gốc, áp dụng lúc test.
- 1,0 :: Không nhân thì kỳ vọng lúc train và test lệch nhau.
- 10 :: Đó là 1/p, nhầm giữa p và 1 − p.

## tr-043 | clip-order
Dùng AMP với GradScaler và gradient clipping. Thứ tự đúng?
+ backward → unscale_ → clip_grad_norm_ → step → update :: Không unscale trước thì bạn đang clip gradient đã bị nhân hệ số, ngưỡng thành vô nghĩa.
- backward → clip_grad_norm_ → unscale_ → step → update :: Clip trên gradient còn scale.
- unscale_ → backward → clip_grad_norm_ → update → step :: Chưa backward thì chưa có gradient.
- clip_grad_norm_ → backward → step → unscale_ → update :: Clip trước backward không có tác dụng.

## tr-044 | ema
EMA của trọng số (decay 0,999) dùng để làm gì?
+ Đánh giá và deploy bản trung bình, ít nhiễu hơn bước cuối :: Bản EMA thường tốt hơn chút ít. Khoảng 1/(1 − 0,999) = 1.000 bước gần nhất có ảnh hưởng chính.
- Thay cho optimizer, để không cần tính gradient nữa :: Vẫn train bình thường, EMA chỉ là bản sao đi theo.
- Tăng tốc độ train khoảng 1.000 lần nhờ bỏ qua bước nhỏ :: Không tăng tốc, còn tốn thêm bộ nhớ.
- Làm trơn dữ liệu đầu vào trước khi đưa qua model :: EMA ở đây áp lên trọng số.

## tr-045 | ddp-lr
Chuyển từ 1 GPU sang 4 GPU với DDP, giữ batch 32 mỗi GPU. Điều gì đổi?
+ Batch tổng thành 128, số bước mỗi epoch giảm 4 lần :: Phải xem lại lr, warmup và tổng số bước.
- Batch tổng vẫn là 32, mỗi GPU xử lý 8 mẫu :: Đó là khi bạn tự chia batch size cho 4.
- Batch tổng thành 128, số bước mỗi epoch giữ nguyên :: DistributedSampler chia dữ liệu nên số bước giảm.
- Gradient được cộng lại nên phải chia lr cho đúng 4 :: DDP lấy trung bình gradient, không cộng.

# Bộ nhớ và tốc độ

## tr-006 | train-eval
Trong PyTorch, `model.eval()` và `torch.no_grad()` khác nhau thế nào?
+ eval() đổi hành vi dropout và batch norm, no_grad() tắt việc lưu gradient :: Inference đúng cần cả hai. Thiếu eval() thì kết quả sai, thiếu no_grad() thì tốn bộ nhớ.
- eval() tắt việc lưu gradient, no_grad() đổi hành vi dropout và batch norm :: Đảo ngược hai chức năng.
- Hai cái giống nhau, chỉ cần gọi một trong hai :: eval() vẫn xây đồ thị tính toán. no_grad() vẫn để dropout chạy.
- eval() dùng cho CPU, no_grad() dùng cho GPU :: Không liên quan tới thiết bị.

## tr-016 | mixed-precision
Mixed precision với fp16 cần loss scaling. Vì sao?
+ Gradient nhỏ có thể bị làm tròn về 0 trong fp16 :: Nhân loss lên trước khi backward, rồi chia gradient lại trước khi step. fp16 có số mũ 5 bit nên khoảng biểu diễn hẹp.
- Loss lớn làm model hội tụ nhanh hơn nên cần ít epoch hơn :: Hệ số được chia ra lại, nên không đổi hướng hay độ lớn cập nhật.
- fp16 chỉ biểu diễn được số nguyên :: fp16 là số thực dấu phẩy động.
- GPU yêu cầu loss phải lớn hơn 1 :: Không có yêu cầu như vậy.
> bf16 có số mũ 8 bit như fp32 nên thường không cần loss scaling, đổi lại độ chính xác phần thập phân thấp hơn.

## tr-021 | memory
Khi train, bộ nhớ GPU dùng cho những gì mà lúc inference không cần?
+ Activation trung gian, gradient và trạng thái của optimizer :: Adam thêm 2 giá trị mỗi tham số. Activation cần giữ lại để backward, thường là phần lớn nhất khi chuỗi dài.
- Trọng số model, KV cache và tokenizer :: Trọng số cần ở cả hai. KV cache là của inference sinh văn bản.
- Chỉ có nhãn và learning rate của mỗi mẫu trong batch đang được xử lý :: Những thứ này không đáng kể.
- Bản sao fp64 của toàn bộ trọng số :: Không có bản sao như vậy.
> Gradient checkpointing bỏ bớt activation và tính lại lúc backward: giảm bộ nhớ, đổi lại tốn thêm tính toán.

## tr-046 | fp-formats
bf16 khác fp16 thế nào về số bit?
+ bf16 có 8 bit mũ và 7 bit định trị, fp16 có 5 và 10 :: bf16 có khoảng giá trị như fp32 nhưng kém chính xác hơn: ε ≈ 0,0078 so với 0,00098.
- bf16 có 5 bit mũ và 10 bit định trị, fp16 có 8 và 7 :: Đảo ngược.
- bf16 có 16 bit mũ và không có bit định trị nào cả :: Không phải số thực dùng được.
- bf16 có 11 bit mũ và 4 bit định trị, fp16 có 8 và 7 :: 11 bit mũ là của fp64.

## tr-047 | fp16-max
Giá trị lớn nhất fp16 biểu diễn được là bao nhiêu, và hệ quả?
+ 65.504, nên mask attention bằng −1e9 sẽ thành −inf :: Tràn âm trong softmax thường vẫn ổn, nhưng cả hàng −inf thì ra NaN. Nên dùng `torch.finfo(dtype).min`.
- 32.767, nên không lưu được token ID của vocab lớn :: Đó là int16. ID dùng int64.
- 3,4e38, nên không cần quan tâm tới việc tràn số :: Đó là fp32 và bf16.
- 2.048, nên activation của mạng thường bị cắt cụt :: 2.048 là số nguyên lớn nhất mà mọi số nguyên nhỏ hơn đều biểu diễn chính xác.

## tr-048 | checkpointing
Gradient checkpointing chia mạng n lớp thành √n đoạn. Bộ nhớ activation và chi phí?
+ Bộ nhớ khoảng O(√n), thêm khoảng một lần forward :: Chỉ giữ activation ở biên đoạn, tính lại phần trong khi backward. Thường chậm hơn 20–35%.
- Bộ nhớ khoảng O(1), không tốn thêm phép tính nào :: Phải tính lại nên có tốn thêm.
- Bộ nhớ khoảng O(n), nhưng chạy nhanh gấp đôi :: Đó là không checkpoint, và không có tăng tốc.
- Bộ nhớ khoảng O(log n), thêm n lần forward đầy đủ :: Đó là chiến lược đệ quy cực đoan hơn.

## tr-049 | bottleneck
GPU utilization nhảy lên xuống giữa 0% và 100%. Nguyên nhân thường gặp?
+ GPU chờ dữ liệu: đọc và augment trên CPU quá chậm :: Tăng `num_workers`, bật `pin_memory`, tiền xử lý trước. Kiểm tra bằng cách thử với một batch cố định.
- Learning rate dao động quá mạnh nên GPU phải tính lại :: Giá trị lr không ảnh hưởng tốc độ tính.
- Model quá lớn nên GPU phải nghỉ để giảm nhiệt độ :: Throttle nhiệt làm giảm xung, không về 0% theo chu kỳ.
- Batch size quá lớn nên GPU chỉ chạy một nửa thời gian :: Batch lớn thường làm GPU bận hơn.

# Dữ liệu và thí nghiệm

## tr-023 | data-quality
Train classifier 100 ngôn ngữ. Metric tổng tốt, nhưng vài ngôn ngữ rất tệ. Bước đầu tiên?
+ Tách metric theo ngôn ngữ, xem số mẫu và chất lượng nhãn của các ngôn ngữ tệ :: Nguyên nhân thường nằm ở dữ liệu: ít mẫu, nhãn dịch máy sai, nhận diện ngôn ngữ nhầm. Phải nhìn mẫu cụ thể.
- Tăng kích thước model để đủ chỗ cho mọi ngôn ngữ :: Có thể giúp nếu là "capacity dilution", nhưng đắt và chưa có bằng chứng.
- Bỏ các ngôn ngữ đó khỏi tập đánh giá :: Giấu vấn đề chứ không sửa.
- Train thêm nhiều epoch cho tới khi mọi ngôn ngữ đều tốt, kể cả những ngôn ngữ có rất ít mẫu :: Không sửa được dữ liệu sai, và dễ overfit ngôn ngữ ít mẫu.

## tr-024 | gradient-calc
Với softmax + cross-entropy, gradient của loss theo logit z_i là gì?
+ p_i − y_i :: Kết quả gọn vì đạo hàm softmax và log triệt tiêu nhau. Dự đoán đúng hoàn toàn thì gradient bằng 0.
- p_i · (1 − p_i) :: Đó là đạo hàm của sigmoid/softmax theo chính nó, chưa nhân với phần loss.
- −y_i / p_i :: Đó là đạo hàm theo xác suất p_i, chưa truyền qua softmax.
- y_i − p_i :: Sai dấu: đây là hướng cập nhật (âm gradient), không phải gradient.

## tr-050 | dedup
Trước khi chia train/test cho dữ liệu mạng xã hội, vì sao phải khử trùng lặp gần giống (near-duplicate)?
+ Bài chia sẻ lại nằm ở cả hai tập làm điểm test cao giả :: Dùng MinHash/LSH hoặc embedding để gom nhóm, rồi chia theo nhóm.
- Bài trùng làm tokenizer sinh ra nhiều token lạ hơn :: Trùng lặp không tạo token mới.
- Bài trùng khiến loss của model luôn bằng 0 khi train :: Loss giảm nhanh hơn trên chúng, không phải 0.
- Bài trùng làm vocab của model lớn lên quá giới hạn :: Vocab đã cố định.

## tr-051 | active-learning
Có 1 triệu mẫu chưa nhãn, chỉ gán được 2.000. Uncertainty sampling thuần tuý có nhược điểm gì?
+ Chọn nhiều mẫu giống nhau hoặc mẫu nhiễu, thiếu đa dạng :: Nên kết hợp với đa dạng (cluster rồi chọn trong từng cụm) và một phần mẫu ngẫu nhiên để đánh giá.
- Chỉ chọn các mẫu model đã chắc chắn, nên không học thêm :: Ngược lại, nó chọn mẫu phân vân nhất.
- Cần có nhãn của toàn bộ dữ liệu trước khi chọn được mẫu :: Chỉ cần một model ban đầu.
- Không dùng được với neural network vì không có xác suất :: Softmax cho xác suất, dù calibrate chưa tốt.

## tr-052 | ablation
Bạn đổi cùng lúc tokenizer, loss và learning rate, F1 tăng 1 điểm. Thiếu gì để rút ra kết luận?
+ Ablation: đổi từng yếu tố một, giữ nguyên phần còn lại :: Có thể một thay đổi giúp +2 và một thay đổi hại −1.
- Thêm một thay đổi thứ tư để xem F1 có tăng tiếp không :: Càng khó biết nguyên nhân.
- Train lâu hơn để khẳng định mức tăng không mất đi :: Không tách được đóng góp từng phần.
- Đổi sang metric khác có giá trị tuyệt đối cao hơn :: Không trả lời câu hỏi nhân quả.
