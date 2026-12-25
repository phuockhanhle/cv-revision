# Tensor

## pt-001 | view-reshape
`x.t().view(-1)` báo lỗi nhưng `x.t().reshape(-1)` chạy được. Vì sao?
+ `view` cần bộ nhớ liền mạch, `reshape` tự copy khi cần :: `t()`/`transpose` chỉ đổi stride. Có thể gọi `.contiguous().view(-1)`.
- `view` chỉ dùng cho tensor 1 chiều, `reshape` cho mọi chiều :: Cả hai dùng cho mọi số chiều.
- `view` không nhận −1, còn `reshape` thì tự suy ra kích thước :: Cả hai nhận −1.
- `view` chỉ chạy trên CPU, `reshape` chạy được cả trên GPU :: Không liên quan tới thiết bị.

## pt-002 | broadcast
`pred` shape (32, 1), `y` shape (32). `((pred - y)**2).mean()` tính cái gì?
+ Trung bình trên ma trận 32×32, sai âm thầm :: Broadcasting ghép mọi pred với mọi y. Model học ra giá trị trung bình. Phải `pred.squeeze(1)`.
- Trung bình trên 32 phần tử, đúng như ý muốn :: Chỉ khi hai shape giống nhau.
- Lỗi, vì hai shape (32, 1) và (32) không khớp nhau :: Hợp lệ theo luật broadcasting. `F.mse_loss` cũng chỉ cảnh báo.
- Trung bình trên 64 phần tử, do hai tensor được nối lại :: Broadcasting không nối.

## pt-003 | transpose-view
Tensor (B, n, d). Tách head: `x.view(B, n, h, d//h).transpose(1, 2)`. Vì sao không viết thẳng `x.view(B, h, n, d//h)`?
+ `view` thẳng trộn lẫn dữ liệu của các token :: Shape đúng nhưng nội dung sai, không báo lỗi. `view` chỉ chia lại theo thứ tự bộ nhớ.
- `view` thẳng báo lỗi, vì tổng số phần tử không khớp nhau :: Tổng khớp nên không báo lỗi.
- `view` thẳng tốn gấp đôi bộ nhớ, vì phải copy toàn bộ :: `view` không copy.
- Hai cách giống hệt nhau, `transpose` chỉ để code dễ đọc :: Nội dung khác nhau.

## pt-004 | from-numpy
`t = torch.from_numpy(a)`, rồi `a[0] = 5`. Giá trị `t[0]`?
+ 5, vì hai bên dùng chung bộ nhớ :: `torch.tensor(a)` thì copy. Chú ý NumPy mặc định float64, model cần float32.
- Giá trị cũ, vì tensor luôn là một bản sao riêng :: Đó là `torch.tensor(a)`.
- Lỗi, vì mảng NumPy bị khoá sau khi chuyển đổi :: Không khoá.
- 0, vì tensor bị vô hiệu khi mảng gốc thay đổi :: Không có cơ chế đó.

## pt-005 | cat-stack
Có 4 tensor shape (3, 5). `torch.stack` và `torch.cat` theo dim 0 cho shape nào?
+ (4, 3, 5) và (12, 5) :: `stack` thêm chiều mới, `cat` nối theo chiều có sẵn.
- (12, 5) và (4, 3, 5) :: Đảo ngược.
- (4, 3, 5) và (4, 3, 5) :: `cat` không thêm chiều.
- (3, 20) và (12, 5) :: (3, 20) là `cat` theo dim 1.

## pt-006 | squeeze
Vì sao `x.squeeze()` không tham số dễ gây bug khi batch cuối chỉ có 1 mẫu?
+ Nó bỏ luôn cả chiều batch :: (1, 1) thành () thay vì (1,). Luôn ghi rõ chiều: `squeeze(1)` hoặc `squeeze(-1)`.
- Nó nhân đôi mẫu duy nhất để batch có đủ kích thước :: Không nhân mẫu.
- Nó chuyển tensor về CPU khi tensor còn ít phần tử :: Không đổi thiết bị.
- Nó báo lỗi khi có một chiều nào đó lớn hơn 1 :: Bỏ qua các chiều lớn hơn 1.

# Autograd

## pt-007 | leaf
Vì sao `.grad` của một tensor trung gian (không phải leaf) là None sau backward?
+ PyTorch chỉ giữ gradient của leaf để tiết kiệm bộ nhớ :: Gọi `t.retain_grad()` trước backward nếu cần xem.
- Tensor trung gian không tham gia vào việc tính gradient :: Gradient vẫn đi qua nó, chỉ là không được lưu.
- Phải gọi `backward()` hai lần thì gradient mới xuất hiện :: Lần hai sẽ báo lỗi vì đồ thị đã giải phóng.
- Tensor trung gian luôn có `requires_grad=False` :: Nó kế thừa `requires_grad=True`.

## pt-008 | backward-twice
"Trying to backward through the graph a second time". Nguyên nhân thường gặp trong vòng lặp train?
+ Giữ lại tensor còn gắn đồ thị từ bước trước :: Ví dụ hidden state của RNN. Sửa bằng `.detach()`. `retain_graph=True` thường chỉ che lỗi và gây phình bộ nhớ.
- Quên gọi `optimizer.zero_grad()` ở đầu mỗi vòng lặp :: Chỉ làm gradient cộng dồn, không báo lỗi này.
- Learning rate quá lớn làm đồ thị tính toán bị vỡ :: lr không ảnh hưởng đồ thị.
- Batch cuối cùng nhỏ hơn các batch trước đó trong epoch :: Không gây lỗi này.

## pt-009 | loss-item
`total += loss` trong vòng lặp train làm bộ nhớ GPU tăng dần. Vì sao?
+ `total` giữ cả đồ thị tính toán của mọi bước :: Dùng `loss.item()` hoặc `loss.detach()`.
- `total` là số Python nên bị copy lên GPU ở mỗi bước :: Ngược lại, vấn đề là nó là tensor.
- Phép cộng tạo ra một bản sao mới của toàn bộ model :: Không copy model.
- Garbage collector của Python bị tắt trong lúc train :: Không bị tắt.

## pt-010 | detach-nograd
`x.detach()` khác `with torch.no_grad()` thế nào?
+ `detach` cắt một tensor khỏi đồ thị; `no_grad` không ghi đồ thị cho cả khối :: `detach` dùng chung bộ nhớ với x. `inference_mode` còn nhanh hơn `no_grad`.
- `detach` tạo bản sao độc lập trên CPU; `no_grad` tạo bản sao trên GPU :: Không cái nào copy.
- `detach` xoá gradient đã tính; `no_grad` đặt gradient về bằng 0 :: Đó là `zero_grad`.
- `detach` chỉ dùng khi inference; `no_grad` chỉ dùng khi train model :: Thường ngược lại.

## pt-011 | freeze-correct
Đóng băng encoder: cách nào đủ?
+ `requires_grad_(False)` cho tham số, và để encoder ở `eval()` :: Chỉ tắt gradient thì dropout và thống kê BatchNorm vẫn chạy.
- Chỉ cần `encoder.eval()`, vì eval tắt luôn việc cập nhật :: `eval()` không tắt gradient, optimizer vẫn cập nhật.
- Đặt `lr=0` cho encoder là đủ, và còn tiết kiệm bộ nhớ :: Vẫn tính gradient nên không tiết kiệm, và BatchNorm vẫn đổi.
- Xoá encoder khỏi `state_dict` trước khi bắt đầu train :: Không liên quan tới gradient.

## pt-012 | set-to-none
`zero_grad(set_to_none=True)` (mặc định hiện nay) khác đặt về 0 ở đâu?
+ Optimizer bỏ qua hẳn tham số có grad None :: Với grad = 0, AdamW vẫn áp weight decay và momentum. None còn đỡ tốn bộ nhớ.
- Tham số có grad None bị xoá khỏi model sau bước đó :: Tham số vẫn còn.
- Grad None làm `backward()` lần sau báo lỗi thiếu bộ nhớ :: `backward` tạo lại grad.
- Không khác gì, chỉ là cách viết mới của cùng một việc :: Hành vi của optimizer khác nhau.

# nn.Module và loss

## pt-013 | modulelist
`self.layers = [nn.Linear(8, 8) for _ in range(6)]` trong `__init__`. Lỗi gì?
+ Các lớp không được đăng ký, optimizer và `.to(device)` bỏ sót :: Dùng `nn.ModuleList`. Dấu hiệu: `model.parameters()` thiếu, loss không giảm.
- Python báo lỗi, vì list không chứa được module của PyTorch :: Không báo lỗi.
- Cả 6 lớp dùng chung trọng số vì được tạo trong vòng lặp :: Mỗi lần tạo một lớp mới.
- Các lớp chạy song song với nhau thay vì chạy lần lượt :: Thứ tự chạy do `forward` quyết định.

## pt-014 | buffer
Khi nào dùng `register_buffer`?
+ Tensor không học nhưng phải theo model khi `.to()` và khi lưu :: Ví dụ causal mask, bảng RoPE, `running_mean` của BatchNorm. `persistent=False` thì không lưu.
- Tensor học được nhưng cần learning rate riêng biệt :: Đó là `nn.Parameter` với param group.
- Tensor tạm chỉ dùng một lần trong forward rồi bỏ đi :: Dùng biến thường.
- Tensor quá lớn, cần được đẩy ra đĩa cho đỡ tốn RAM :: Không có chức năng đó.

## pt-015 | double-softmax
Thêm `softmax` ở cuối model rồi dùng `nn.CrossEntropyLoss`. Hậu quả?
+ Softmax hai lần, loss không về gần 0 được và học chậm :: Với 3 lớp, đoán đúng tuyệt đối vẫn có loss ≈ 0,55. Không có lỗi nào được báo.
- PyTorch phát hiện và tự bỏ một lần softmax đi :: Không phát hiện.
- Loss luôn bằng 0 vì xác suất đã được chuẩn hoá :: Loss bị chặn dưới lớn hơn 0.
- Báo lỗi, vì CrossEntropyLoss cần số nguyên ở input :: Input là số thực, nhãn mới là số nguyên.

## pt-016 | embedding-pad
`nn.Embedding(V, d, padding_idx=0)` làm gì?
+ Vector ở index 0 bằng 0 và không nhận gradient :: Không tự che attention hay loss, vẫn cần mask riêng.
- Tự thêm số 0 vào cuối chuỗi cho đủ độ dài của batch :: Đó là việc của collate/tokenizer.
- Bỏ mọi token có index 0 khỏi chuỗi trước khi tính :: Độ dài chuỗi không đổi.
- Đặt loss của những vị trí có index 0 về bằng đúng 0 :: Đó là `ignore_index` của loss.

## pt-017 | hooks
Muốn lấy hidden state của lớp thứ 6 mà không sửa code model. Dùng gì?
+ `register_forward_hook` trên lớp đó :: Hook nhận (module, input, output). Nhớ `handle.remove()`. Rất tiện khi distill.
- `register_buffer` để lưu output của lớp vào model :: Buffer không tự bắt output.
- `torch.save` ngay sau khi forward xong để đọc lại file :: Chỉ lưu những gì bạn đã có.
- `model.eval()` để model tự trả về mọi hidden state :: Không đổi output.

# Dữ liệu và DataLoader

## pt-018 | collate
Các câu có độ dài khác nhau, `DataLoader` báo lỗi "stack expects each tensor to be equal size". Sửa ở đâu?
+ Viết `collate_fn` để pad theo câu dài nhất trong batch :: Trả thêm attention mask. Hugging Face có `DataCollatorWithPadding`.
- Tăng `num_workers` để mỗi worker xử lý một độ dài riêng :: Không giải quyết việc ghép batch.
- Bật `drop_last=True` để bỏ những câu có độ dài lẻ :: Chỉ bỏ batch cuối không đủ mẫu.
- Bật `pin_memory=True` để GPU tự pad khi nhận dữ liệu :: Chỉ tăng tốc chuyển sang GPU.

## pt-019 | iterable-workers
`IterableDataset` với `num_workers=4` mà không xử lý gì thêm. Chuyện gì xảy ra?
+ Mỗi mẫu xuất hiện 4 lần :: Mỗi worker có một bản dataset và duyệt hết. Chia phần bằng `get_worker_info()`.
- Dữ liệu tự được chia đều cho 4 worker như Dataset thường :: Chỉ map-style dataset mới được sampler chia.
- Chỉ worker đầu tiên hoạt động, ba worker còn lại ngồi chờ :: Cả 4 đều đọc.
- Báo lỗi, vì IterableDataset không hỗ trợ nhiều worker :: Có hỗ trợ.

## pt-020 | pin-memory
`pin_memory=True` kết hợp `.to(device, non_blocking=True)` giúp gì?
+ Copy CPU → GPU nhanh hơn và chạy bất đồng bộ :: Bộ nhớ ghim không bị swap nên GPU đọc thẳng (DMA) được.
- Giữ toàn bộ dataset trong bộ nhớ GPU suốt quá trình train :: Dataset vẫn ở CPU.
- Ngăn garbage collector xoá các batch đã dùng xong :: Batch vẫn được giải phóng.
- Cho nhiều process cùng ghi vào một tensor mà không cần khoá :: Đó là shared memory.

## pt-021 | seed-workers
Augmentation dùng `np.random`, `num_workers=4`. Bug kinh điển ở các bản PyTorch cũ?
+ Các worker có cùng seed NumPy nên augmentation bị lặp :: Do fork sao chép trạng thái RNG. Từ PyTorch 1.9 đã tự seed. Vẫn nên dùng `worker_init_fn` nếu dùng thư viện RNG khác.
- Các worker không gọi được NumPy nên bỏ qua augmentation :: Gọi được.
- Augmentation chỉ chạy ở epoch đầu tiên rồi được cache lại :: Không có cache.
- NumPy chậm hơn 4 lần vì bốn worker phải tranh nhau GIL :: Worker là process, không tranh GIL.

# Lưu model, tốc độ, công cụ

## pt-022 | save-resume
Muốn train tiếp từ checkpoint đúng như chưa từng dừng, phải lưu gì ngoài trọng số?
+ Trạng thái optimizer, scheduler, scaler, bước hiện tại và RNG :: Thiếu optimizer thì Adam mất m và v, loss nhảy lên lúc mới chạy lại.
- Chỉ cần learning rate hiện tại, phần còn lại tự tính lại được :: Moment của Adam không tính lại được.
- Toàn bộ dữ liệu của epoch đang chạy dở trước khi dừng :: Lưu vị trí và seed là đủ.
- Đồ thị tính toán của batch cuối cùng trước khi dừng :: Đồ thị được tạo lại ở mỗi forward.

## pt-023 | load-security
`torch.load` với `weights_only=False` trên file tải từ mạng nguy hiểm vì sao?
+ Dùng pickle nên có thể chạy code tuỳ ý :: Từ PyTorch 2.6, `weights_only=True` là mặc định. Định dạng safetensors tránh hẳn vấn đề này.
- File có thể chứa trọng số quá lớn làm hỏng phần cứng GPU :: Trọng số không làm hỏng phần cứng.
- PyTorch gửi trọng số lên server để kiểm tra bản quyền :: Không có việc đó.
- Trọng số sẽ tự động ghi đè lên model đang chạy khác :: Chỉ nạp vào biến bạn chỉ định.

## pt-024 | cuda-timing
Đo thời gian forward trên GPU bằng `time.time()` cho ra 2 ms, quá nhanh. Vì sao?
+ Lệnh CUDA chạy bất đồng bộ, chưa tính xong :: Gọi `torch.cuda.synchronize()` trước khi đọc đồng hồ, và bỏ vài lần chạy đầu để khởi động.
- `time.time()` chỉ có độ phân giải tới giây trên Linux :: Độ phân giải tốt hơn nhiều.
- GPU đã cache kết quả của lần chạy trước với cùng input :: Không cache kết quả.
- `model.eval()` làm model bỏ qua một nửa số lớp khi đo :: eval không bỏ lớp.

## pt-025 | compile
`torch.compile(model)` lần chạy đầu rất chậm, và chậm lại mỗi khi độ dài chuỗi đổi. Vì sao?
+ Biên dịch theo shape, shape mới thì có thể phải biên dịch lại :: Pad theo vài mức cố định (bucket), hoặc dùng `dynamic=True`.
- Model được tải lại từ đĩa mỗi khi có input mới :: Trọng số ở nguyên trong bộ nhớ.
- Compile tắt GPU trong lúc chạy và chuyển sang dùng CPU :: Vẫn dùng GPU.
- Độ dài chuỗi đổi làm toàn bộ trọng số bị khởi tạo lại :: Trọng số không đổi.

## pt-026 | lightning
Trong PyTorch Lightning, phần nào bạn KHÔNG còn phải tự viết?
+ Vòng lặp, zero_grad, backward, step, chuyển thiết bị, DDP :: Bạn viết `training_step` và `configure_optimizers`. Cần kiểm soát hết thì đặt `automatic_optimization=False`.
- Kiến trúc model, loss và cách tính metric trên validation :: Đây chính là phần bạn phải viết.
- Lựa chọn learning rate, batch size và số epoch cần train :: Vẫn do bạn chọn.
- Tiền xử lý dữ liệu, tokenizer và chia tập train/validation :: Vẫn tự viết, có thể đặt trong `LightningDataModule`.
