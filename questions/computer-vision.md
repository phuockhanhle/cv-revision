# Convolution và kích thước

## cv-001 | conv
Vì sao CNN hợp với ảnh hơn mạng fully connected?
+ Dùng chung trọng số theo vị trí, và mỗi neuron chỉ nhìn một vùng nhỏ :: Ít tham số hơn rất nhiều và nhận ra cùng một mẫu ở mọi vị trí trong ảnh.
- Không cần activation phi tuyến giữa các lớp nên train nhanh hơn và ít bị overfit hơn :: CNN vẫn cần, nếu không thì chỉ là một phép lọc tuyến tính.
- Xử lý được ảnh mà không cần dữ liệu train :: Vẫn phải học các bộ lọc từ dữ liệu.
- Luôn cho kết quả giống nhau khi xoay ảnh :: CNN có tính tương đương với tịnh tiến, không bất biến với phép xoay.

## cv-002 | output-size
Input 224×224, kernel 3×3, stride 2, padding 1. Kích thước output?
+ 112×112 :: ⌊(224 + 2·1 − 3)/2⌋ + 1 = ⌊111,5⌋ + 1 = 112.
- 224×224 :: Đó là với stride 1.
- 111×111 :: Đó là khi không có padding: ⌊221/2⌋ + 1 = 111.
- 113×113 :: Làm tròn lên thay vì làm tròn xuống.
> Công thức: ⌊(n + 2p − k)/s⌋ + 1.

## cv-003 | conv-params
Lớp conv 3×3, 64 kênh vào, 128 kênh ra, có bias. Bao nhiêu tham số?
+ 73.856 :: (3·3·64 + 1)·128 = 577·128 = 73.856. Không phụ thuộc kích thước ảnh.
- 73.728 :: Quên bias (thiếu 128).
- 1.280 :: Quên nhân với số kênh vào: (3·3 + 1)·128.
- 8.192 :: Quên kích thước kernel: 64·128.

## cv-004 | pooling
Global average pooling ở cuối CNN có tác dụng gì?
+ Biến mỗi feature map thành một số, bỏ được lớp dense khổng lồ :: Giảm tham số, giảm overfit, và cho phép ảnh đầu vào có kích thước khác nhau.
- Phóng to feature map về đúng kích thước ảnh gốc :: Đó là upsampling, dùng trong segmentation.
- Giữ lại vị trí chính xác của vật thể trong ảnh :: Ngược lại, nó bỏ hết thông tin không gian.
- Chọn ra kênh quan trọng nhất và bỏ các kênh còn lại để giảm chi phí tính toán :: Mọi kênh đều được giữ, mỗi kênh thành một số.

## cv-008 | receptive-field
Hai lớp conv 3×3 chồng nhau (stride 1) có receptive field bằng một lớp nào, và lợi ích là gì?
+ 5×5, ít tham số hơn và thêm một lần phi tuyến :: 2·9 = 18 so với 25 trọng số (mỗi cặp kênh). Đây là ý tưởng của VGG.
- 6×6, ít tham số hơn và thêm một lần phi tuyến :: Receptive field là 3 + 2 = 5, không phải 3 + 3.
- 9×9, nhiều tham số hơn nhưng chính xác hơn :: 9×9 cần bốn lớp 3×3.
- 3×3, cùng tham số nhưng sâu hơn :: Receptive field có tăng khi chồng lớp.

## cv-009 | conv1x1
Convolution 1×1 dùng để làm gì trong Inception và ResNet bottleneck?
+ Giảm hoặc tăng số kênh, giảm chi phí trước lớp conv lớn :: Nó là tổ hợp tuyến tính theo kênh tại từng vị trí. Giảm 256 xuống 64 kênh trước conv 3×3 tiết kiệm rất nhiều.
- Tăng receptive field mà không thêm tham số :: Kernel 1×1 không mở rộng vùng nhìn. Dilated conv mới làm vậy.
- Giảm một nửa chiều rộng và chiều cao của feature map :: Cần stride hoặc pooling. 1×1 stride 1 giữ nguyên kích thước.
- Chuẩn hoá các kênh về cùng mean và variance :: Đó là normalization.

# Kiến trúc CNN

## cv-010 | inception
Ý tưởng chính của Inception module?
+ Chạy song song nhiều kích thước kernel rồi ghép kênh lại :: Bắt được mẫu ở nhiều tỷ lệ trong cùng một lớp. InceptionV3 còn tách 5×5 thành hai 3×3, và n×n thành 1×n rồi n×1.
- Cộng input vào output để gradient truyền thẳng, bỏ qua các lớp ở giữa :: Đó là residual connection của ResNet.
- Tách riêng lọc không gian và trộn kênh :: Đó là depthwise separable conv của MobileNet/Xception.
- Chia ảnh thành patch rồi đưa qua attention :: Đó là Vision Transformer.
> InceptionResNet kết hợp cả hai: các nhánh song song cộng với residual connection.

## cv-011 | batchnorm-inference
BatchNorm khi inference dùng mean và variance nào?
+ Trung bình động đã tích luỹ lúc train :: Nhờ vậy output của một ảnh không phụ thuộc các ảnh khác. Phải bật `model.eval()`.
- Thống kê của batch đang chạy :: Đó là hành vi lúc train. Với batch 1 kết quả sẽ rất tệ.
- Luôn là mean 0 và variance 1 :: Đó là kết quả sau chuẩn hoá, không phải thống kê được dùng.
- Thống kê của tập test, tính trước khi chạy :: Sẽ là leakage, và không khả thi ở production.
> Fine-tune với batch nhỏ: thường giữ BatchNorm ở eval mode (đóng băng thống kê).

## cv-017 | flops
Đổi backbone từ 55,9 triệu xuống 23,9 triệu tham số. Latency có giảm đúng 2,3 lần không?
+ Không chắc, vì latency phụ thuộc FLOPs, bộ nhớ và cài đặt từng phép tính :: Conv ở độ phân giải cao có ít tham số mà nhiều phép tính. Phải đo trên phần cứng đích.
- Có, vì thời gian tính tỷ lệ thuận với số tham số trên mọi loại phần cứng và mọi kiến trúc :: Không đúng với conv: trọng số được dùng lại ở mọi vị trí.
- Không, vì latency chỉ phụ thuộc kích thước ảnh :: Kích thước ảnh ảnh hưởng, nhưng kiến trúc cũng vậy.
- Có, nhưng chỉ khi chạy trên GPU :: GPU càng khó đoán hơn vì mức độ song song hoá.

# Vision Transformer

## cv-012 | vit-data
Vision Transformer train từ đầu trên vài chục nghìn ảnh thường thua CNN. Vì sao?
+ ViT có ít inductive bias về ảnh, nên cần nhiều dữ liệu để tự học :: CNN có sẵn tính cục bộ và tương đương tịnh tiến. ViT chỉ vượt lên khi pretrain rất lớn hoặc augmentation mạnh.
- ViT có quá ít tham số để học được ảnh phức tạp, nên bị underfitting trên tập dữ liệu nhỏ :: ViT-Base có khoảng 86 triệu tham số, nhiều hơn ResNet-50.
- ViT không xử lý được ảnh màu :: Patch gồm cả ba kênh màu.
- ViT chỉ chạy được trên TPU :: Chạy bình thường trên GPU.
> Khi ít dữ liệu, dùng ViT đã pretrain (ImageNet-21k, DINO, CLIP) rồi fine-tune.

## cv-013 | vit-tokens
ViT-B/16 với ảnh 224×224 có bao nhiêu token đầu vào?
+ 197 :: (224/16)² = 196 patch, cộng 1 token [CLS].
- 196 :: Quên token [CLS].
- 50.176 :: Đó là số pixel (224²).
- 14 :: Đó là số patch trên một chiều.
> Giảm patch từ 16 xuống 8 làm số token tăng 4 lần, và chi phí attention tăng khoảng 16 lần.

# Train và đánh giá

## cv-005 | augmentation
Với bài toán đánh giá CHẤT LƯỢNG ảnh (mờ, nhiễu), augmentation nào nguy hiểm nhất?
+ Thêm Gaussian blur ngẫu nhiên mà giữ nguyên nhãn :: Ảnh nét được làm mờ nhưng vẫn mang nhãn "tốt", tức là dạy sai chính điều cần học.
- Lật ngang ảnh ngẫu nhiên :: An toàn, chất lượng ảnh không đổi khi lật.
- Xáo trộn thứ tự ảnh trong mỗi epoch và đổi nhãn theo thứ tự mới :: Đó là shuffle, luôn nên làm.
- Lật ngang ảnh rồi chuẩn hoá pixel :: Cả hai bước đều không đổi độ nét hay nhiễu.
> Nguyên tắc: augmentation phải giữ nguyên nhãn. Phép nào "giữ nhãn" phụ thuộc vào task.

## cv-018 | reframe
Vì sao đổi từ regression điểm thẩm mỹ sang classification 3 lớp có thể tốt hơn cho sản phẩm?
+ Khớp với quyết định của sản phẩm, và bớt nhạy với nhãn dồn về giữa :: Sản phẩm cần chọn/chờ/loại. Chia lớp cân bằng buộc model phân biệt hai đầu thay vì đoán trung bình.
- Classification luôn chính xác hơn regression trên cùng dữ liệu :: Không có quy luật đó. Chia lớp còn làm mất thông tin thứ tự.
- Classification không cần nhãn do người gán :: Nhãn lớp vẫn được suy ra từ điểm do người chấm.
- Cross-entropy tính nhanh hơn MSE nhiều lần :: Chi phí của loss không đáng kể so với model.
> Nhược điểm: ngưỡng chia tuỳ ý, hai ảnh 4,9 và 5,1 thành khác lớp. Ordinal regression là lựa chọn ở giữa.

## cv-019 | domain-gap
Model train trên ảnh nghệ thuật (AVA) đạt 0,81 trên AVA nhưng chỉ khoảng 0,54 trên tập gồm cả ảnh đời thường. Cách sửa tốt nhất?
+ Thêm ảnh đời thường vào tập train và định nghĩa lại nhãn cho nhất quán :: Đây là domain gap. Dữ liệu train phải phủ phân phối sẽ gặp khi dùng thật.
- Tăng độ sâu của model và giữ nguyên dữ liệu :: Model lớn hơn không tạo ra thông tin về loại ảnh chưa thấy.
- Train lâu hơn trên AVA cho tới khi loss gần 0, sau đó chỉ tinh chỉnh ngưỡng phân lớp :: Càng khớp chặt vào AVA, khoảng cách càng lớn.
- Chỉ đánh giá trên AVA để kết quả ổn định :: Che vấn đề, người dùng vẫn gặp lỗi.

## cv-020 | detection
mAP@0.5 trong object detection (hoặc logo detection) tính thế nào?
+ Trung bình average precision theo lớp, box đúng khi IoU ≥ 0,5 :: Với mỗi lớp, xếp dự đoán theo độ tự tin, vẽ đường PR và lấy diện tích, rồi trung bình qua các lớp.
- Trung bình IoU của mọi box, chỉ tính box có độ tự tin ≥ 0,5 :: 0,5 là ngưỡng IoU, không phải ngưỡng confidence.
- Accuracy của lớp được đoán, trên các ảnh có ít nhất 0,5 vật thể :: Không có khái niệm này.
- Precision tại recall bằng 0,5, lấy trung bình qua các ảnh :: Gần với một điểm trên đường PR, không phải mAP.
> COCO mAP lấy trung bình thêm qua các ngưỡng IoU từ 0,5 tới 0,95.

# Xử lý ảnh cổ điển

## cv-006 | preprocessing
Model chạy tốt trong Python nhưng sai nhiều khi chuyển sang C++ với OpenCV. Nguyên nhân kinh điển?
+ OpenCV đọc ảnh theo thứ tự BGR, model được train với RGB :: `cv::imread` trả BGR. Phải đổi kênh, và dùng đúng cách resize, đúng phép chuẩn hoá như lúc train.
- C++ tính số thực kém chính xác hơn Python nên sai số tích luỹ qua các lớp :: Cả hai dùng cùng chuẩn IEEE 754.
- OpenCV không đọc được ảnh JPEG :: Đọc được bình thường.
- Model phải được train lại bằng C++ :: Trọng số không phụ thuộc ngôn ngữ.
> Đây là training–serving skew. Cách phòng: test so output của hai pipeline trên cùng một bộ ảnh.

## cv-007 | laplacian
Cách cổ điển phổ biến để phát hiện ảnh mờ?
+ Tính phương sai của ảnh sau khi lọc Laplacian :: Laplacian làm nổi các cạnh. Ảnh mờ có ít cạnh sắc nên phương sai thấp.
- Tính độ sáng trung bình của cả ảnh :: Đó liên quan tới phơi sáng, không phải độ nét.
- Đếm số màu khác nhau trong histogram của từng kênh R, G, B :: Số màu không nói lên độ nét.
- Tính tỷ lệ chiều rộng trên chiều cao :: Không liên quan.
> Hạn chế: vùng trời, mặt nước hoặc phông xoá mờ cũng có ít cạnh. Vì vậy cần xét theo vùng, ví dụ quanh điểm lấy nét.

## cv-014 | exposure
Phát hiện ảnh thiếu sáng bằng luminance histogram. Trường hợp nào dễ bị đánh giá sai?
+ Ảnh đêm chụp cố ý, có ít vùng sáng :: Histogram chỉ thấy phân phối độ sáng, không hiểu ý đồ. Đây là lý do chuyển sang model học từ dữ liệu.
- Ảnh chụp ngoài trời, ánh sáng phân bố đều :: Trường hợp này histogram trải đều, dễ đánh giá đúng.
- Ảnh có độ phân giải lớn hơn 10 megapixel :: Chuẩn hoá histogram theo số pixel là xong.
- Ảnh được lưu ở định dạng PNG thay vì JPEG :: Định dạng không đổi histogram.

## cv-015 | jpeg
Dấu hiệu đặc trưng của ảnh JPEG nén quá mạnh?
+ Đường biên của các khối 8×8 lộ ra :: JPEG biến đổi DCT và lượng tử hoá trên từng khối 8×8 độc lập, nên ranh giới bị gián đoạn.
- Các chấm trắng đen rải rác ngẫu nhiên :: Đó là nhiễu salt-and-pepper.
- Toàn ảnh bị nhoè theo một hướng :: Đó là motion blur.
- Ảnh ngả vàng hoặc ngả xanh đều khắp :: Đó là lệch white balance.

## cv-016 | hough
Vì sao có thể dùng Hough transform để phát hiện motion blur?
+ Mờ do chuyển động tạo ra nhiều vệt thẳng cùng hướng :: Hough tìm đường thẳng và góc. Góc của các đường nhất quán gợi ý ảnh bị nhoè theo một hướng.
- Nó khôi phục được ảnh nét từ ảnh bị mờ :: Đó là deconvolution. Hough chỉ phát hiện hình dạng.
- Nó đo năng lượng tần số cao của ảnh :: Đó là phân tích Fourier hoặc Laplacian.
- Nó tách vật thể chuyển động khỏi phông nền bằng cách so hai khung hình :: Đó là optical flow hoặc background subtraction.
