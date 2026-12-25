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

## cv-021 | depthwise
Conv 3×3, 128 kênh vào, 128 kênh ra (không bias). Thay bằng depthwise separable thì tham số giảm từ 147.456 xuống?
+ 17.536 :: Depthwise 3·3·128 = 1.152, pointwise 128·128 = 16.384. Giảm khoảng 8,4 lần.
- 1.152 :: Chỉ có phần depthwise, chưa trộn kênh.
- 16.384 :: Chỉ có phần pointwise.
- 73.728 :: Giảm một nửa không theo công thức nào ở đây.

## cv-022 | flops-conv
Conv 3×3, 64 → 64 kênh, output 56×56. Số phép nhân-cộng (MAC)?
+ Khoảng 116 triệu :: 3·3·64·64·56·56 = 36.864 × 3.136.
- Khoảng 36.864 :: Đó là số tham số, chưa nhân số vị trí.
- Khoảng 1,8 triệu :: Quên nhân với số kênh ra (64).
- Khoảng 116 tỷ :: Sai ba bậc độ lớn.

## cv-023 | rf-compute
Conv 3×3 stride 2, rồi conv 3×3 stride 1. Receptive field của một điểm ở lớp sau?
+ 7×7 :: RF = 3 + (3 − 1)·2 = 7. Stride của lớp trước nhân vào mức mở rộng.
- 5×5 :: Đó là khi cả hai có stride 1.
- 9×9 :: Tính thừa một bước stride.
- 6×6 :: Cộng 3 + 3.

## cv-024 | dilated
Conv 3×3 với dilation 2 có vùng phủ hiệu dụng và số trọng số là?
+ 5×5 và 9 trọng số :: k_eff = k + (k−1)(d−1) = 5. Dùng nhiều trong segmentation để giữ độ phân giải.
- 5×5 và 25 trọng số :: Đó là conv 5×5 thường.
- 6×6 và 9 trọng số :: Nhân kernel với dilation.
- 3×3 và 9 trọng số :: Đó là dilation 1.

## cv-025 | transposed
Ảnh sinh ra có hoạ tiết bàn cờ (checkerboard). Nguyên nhân và cách sửa phổ biến?
+ Transposed conv có kernel không chia hết cho stride; dùng resize rồi conv :: Các ô chồng lấp không đều nhau (Odena et al., 2016).
- Batch size quá nhỏ làm batch norm không ổn định; tăng batch lên :: Gây nhiễu khác, không tạo mẫu bàn cờ.
- Learning rate quá thấp nên ảnh chưa hội tụ; tăng learning rate :: Hoạ tiết vẫn còn khi đã hội tụ.
- Ảnh đầu vào bị nén JPEG; phải lưu lại tập train ở dạng PNG :: JPEG tạo khối 8×8, không phải mẫu xen kẽ.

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

## cv-026 | inceptionv3-factor
InceptionV3 thay conv 7×7 bằng 1×7 rồi 7×1. Với C kênh, tham số giảm bao nhiêu?
+ Từ 49C² còn 14C², khoảng 3,5 lần :: Receptive field giữ nguyên, thêm được một lần phi tuyến.
- Từ 49C² còn 7C², đúng 7 lần :: Quên là có hai lớp.
- Từ 49C² còn 27C², khoảng 1,8 lần :: Đó là ba lớp 3×3.
- Không giảm, chỉ tính nhanh hơn trên GPU :: Có giảm tham số thật.

## cv-027 | resnet-bottleneck
Khối bottleneck của ResNet-50 (256 kênh vào) có ba conv nào?
+ 1×1 xuống 64, 3×3 giữ 64, 1×1 lên 256 :: Conv 3×3 đắt chỉ chạy trên 64 kênh. Tham số khoảng 70 nghìn, so với 1,2 triệu nếu dùng hai conv 3×3 ở 256 kênh.
- 3×3 xuống 64, 1×1 giữ 64, 3×3 lên 256 :: Đặt conv đắt ở chỗ nhiều kênh.
- 1×1 lên 1024, 3×3 depthwise, 1×1 xuống 256 :: Đó là inverted bottleneck của MobileNetV2.
- 7×7 giữ 256, 1×1 lên 1024, 1×1 xuống 256 :: Đó gần với khối ConvNeXt (7×7 depthwise).

## cv-028 | se
Squeeze-and-Excitation block làm gì?
+ Tính một trọng số cho mỗi kênh từ global average pooling :: Hai lớp FC nhỏ rồi sigmoid, nhân lại vào feature map. Thêm khoảng 10% tham số ở ResNet-50.
- Tính một trọng số cho mỗi vị trí không gian trên ảnh :: Đó là spatial attention.
- Bỏ những kênh có trọng số nhỏ để model chạy nhanh hơn :: Đó là channel pruning.
- Nén ảnh đầu vào rồi khôi phục lại ở lớp cuối cùng :: Đó là autoencoder.

## cv-029 | efficientnet
Compound scaling của EfficientNet mở rộng những chiều nào cùng lúc?
+ Độ sâu, độ rộng và độ phân giải, theo tỷ lệ cố định :: d = αᵠ, w = βᵠ, r = γᵠ với α·β²·γ² ≈ 2. Tăng riêng một chiều sẽ nhanh bão hoà.
- Batch size, learning rate và số epoch, theo tỷ lệ cố định :: Đó là siêu tham số train.
- Kích thước kernel, stride và padding ở mỗi lớp của mạng :: Không phải các chiều được scale.
- Số nhánh song song, số nhóm và số kênh của mỗi nhánh :: Đó là hướng của ResNeXt.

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

## cv-030 | patch-embed
Patch embedding của ViT-B/16 thường được cài đặt bằng phép nào?
+ Conv 16×16, stride 16, ra 768 kênh :: Tương đương trải phẳng patch 16·16·3 = 768 số rồi nhân ma trận 768×768.
- Conv 3×3, stride 1, ra 768 kênh, rồi max pooling 16×16 :: Pooling làm mất thông tin trong patch.
- Average pooling 16×16 rồi lặp lại giá trị 768 lần :: Mất hết chi tiết trong patch.
- Bảng tra embedding với mỗi màu là một token riêng :: Pixel không phải token rời rạc.

## cv-031 | pos-interp
Fine-tune ViT-B/16 từ 224 lên 384 pixel. Phải xử lý gì với positional embedding?
+ Nội suy 2D từ lưới 14×14 lên 24×24 :: Token [CLS] tách riêng, không nội suy. Chuỗi tăng từ 197 lên 577 token.
- Không cần xử lý, vì ViT không phụ thuộc vào vị trí patch :: Learned embedding có đúng 197 vị trí.
- Thêm padding bằng 0 cho 380 vị trí mới phát sinh ở cuối :: Vị trí mới không có nghĩa, và lưới 2D bị lệch.
- Khởi tạo lại ngẫu nhiên toàn bộ rồi train từ đầu cho đủ :: Bỏ phí thông tin đã học.

## cv-032 | swin
Swin Transformer giảm chi phí attention thế nào mà các vùng vẫn trao đổi thông tin?
+ Attention trong từng cửa sổ, lớp sau dịch cửa sổ đi nửa ô :: Chi phí tuyến tính theo số patch. Có thêm cấu trúc phân cấp gộp patch như CNN.
- Attention toàn cục nhưng chỉ ở lớp đầu và lớp cuối cùng :: Không phải thiết kế của Swin.
- Mỗi patch chỉ nhìn các patch trên cùng một hàng và một cột :: Đó là axial attention.
- Chọn ngẫu nhiên một tập patch để tính attention mỗi lớp :: Không phải Swin.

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

## cv-033 | normalize
Vì sao phải dùng đúng mean/std của ImageNet khi fine-tune model pretrained trên ImageNet?
+ Lớp đầu đã học với phân phối input đó :: Lệch chuẩn hoá thì activation lệch theo. Inception dùng [−1, 1], ResNet của torchvision dùng mean 0,485/0,456/0,406.
- Mean và std của ImageNet đúng cho mọi ảnh trên thế giới :: Nó chỉ là thống kê của ImageNet.
- PyTorch sẽ báo lỗi khi ảnh có giá trị nằm ngoài [0, 1] :: Không có lỗi nào, chỉ kém đi âm thầm.
- Chuẩn hoá giúp ảnh có cùng kích thước trước khi gom batch :: Đó là resize/crop.

## cv-034 | resize-method
Accuracy giảm 1–2 điểm khi đổi từ PIL sang OpenCV để resize ảnh. Vì sao?
+ `cv2.resize` bilinear không khử răng cưa khi thu nhỏ, PIL thì có :: Trong OpenCV nên dùng `INTER_AREA` khi thu nhỏ. Tốt nhất là giữ đúng một cách resize từ train tới serve.
- `cv2.resize` nhận kích thước (rộng, cao) nên ảnh luôn bị xoay 90 độ :: Thứ tự đúng là (rộng, cao), nhưng nhầm thì ảnh bị méo, không xoay.
- PIL đọc ảnh ở dạng BGR nên màu của ảnh luôn bị đảo :: PIL đọc RGB. OpenCV mới là BGR.
- OpenCV nén lại ảnh thành JPEG sau mỗi lần resize :: Không nén lại.

## cv-035 | mixup
Mixup với λ = 0,7 trộn ảnh mèo và chó. Nhãn mới là gì?
+ 0,7 mèo và 0,3 chó :: Ảnh cũng là 0,7·mèo + 0,3·chó theo pixel. CutMix thì dán một vùng và chia nhãn theo diện tích.
- Mèo, vì ảnh mèo chiếm tỷ trọng lớn hơn :: Nhãn cũng phải được trộn.
- Một lớp thứ ba dành riêng cho ảnh trộn :: Không thêm lớp mới.
- 0,5 mèo và 0,5 chó, bất kể λ là bao nhiêu :: Phải theo λ.

## cv-036 | iou-compute
Box A = (0, 0, 10, 10), box B = (5, 5, 15, 15). IoU?
+ 0,14 :: Giao 5×5 = 25, hợp 100 + 100 − 25 = 175. 25/175 ≈ 0,143.
- 0,25 :: Chia giao cho diện tích một box.
- 0,13 :: Chia cho 200, quên trừ phần giao.
- 0,50 :: Tỷ lệ chồng theo một chiều.

## cv-037 | nms
Non-maximum suppression làm gì, và lỗi điển hình với vật đứng sát nhau?
+ Giữ box điểm cao, bỏ box cùng lớp có IoU cao với nó; dễ bỏ nhầm vật bên cạnh :: Soft-NMS giảm điểm thay vì bỏ hẳn.
- Giữ box lớn nhất, bỏ mọi box nhỏ hơn; dễ bỏ nhầm vật ở xa :: NMS xếp theo điểm, không theo kích thước.
- Gộp trung bình mọi box chồng nhau; dễ tạo ra box nằm lệch :: Đó là Weighted Box Fusion.
- Bỏ mọi box có điểm dưới 0,5; dễ bỏ nhầm vật bị che khuất :: Đó là lọc theo ngưỡng confidence.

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

## cv-038 | log-filter
Vì sao làm mờ Gaussian trước khi áp Laplacian (LoG)?
+ Laplacian là đạo hàm bậc hai nên khuếch đại nhiễu rất mạnh :: σ quyết định cỡ chi tiết được giữ. DoG là xấp xỉ rẻ của LoG.
- Laplacian chỉ chạy được trên ảnh có độ tương phản thấp :: Không có điều kiện đó.
- Gaussian làm ảnh sáng đều hơn để ngưỡng cố định hoạt động :: Đó gần với cân bằng sáng.
- Gaussian chuyển ảnh màu sang ảnh xám trước khi xử lý :: Đó là `cvtColor`.

## cv-039 | canny
Hai ngưỡng trong Canny edge detector dùng thế nào?
+ Trên ngưỡng cao là cạnh; ở giữa chỉ giữ nếu nối với cạnh mạnh :: Hysteresis giúp cạnh liền mạch mà không nhận thêm nhiễu.
- Dưới ngưỡng thấp là cạnh ngang; trên ngưỡng cao là cạnh dọc :: Hướng cạnh đến từ gradient x và y.
- Ngưỡng thấp dùng cho ảnh tối; ngưỡng cao dùng cho ảnh sáng :: Cả hai dùng cùng lúc trên một ảnh.
- Lấy trung bình của hai ngưỡng làm ngưỡng cắt duy nhất :: Khi đó mất ý nghĩa của hysteresis.

## cv-040 | hough-params
Hough transform biểu diễn đường thẳng bằng (ρ, θ) thay vì y = ax + b. Vì sao?
+ Đường thẳng đứng có hệ số a vô hạn :: ρ = x·cosθ + y·sinθ luôn hữu hạn. Mỗi điểm cạnh bỏ phiếu cho một đường cong trong không gian (ρ, θ).
- Tính nhanh hơn, vì không cần dùng tới hàm lượng giác :: Ngược lại, có dùng sin và cos.
- Biểu diễn được cả đường cong và đường tròn trong ảnh :: Hình tròn cần tham số khác (a, b, r).
- Không cần bước phát hiện cạnh trước khi bỏ phiếu :: Vẫn thường chạy Canny trước.

## cv-041 | luminance
Công thức độ chói phổ biến 0,299R + 0,587G + 0,114B. Vì sao G nặng nhất?
+ Mắt người nhạy nhất với màu lục :: Trung bình cộng ba kênh cho ảnh xám không khớp với cảm nhận sáng tối.
- Cảm biến máy ảnh chỉ ghi được màu lục, hai màu kia là suy ra :: Mảng Bayer có 50% ô lục, nhưng vẫn ghi cả ba.
- Kênh G của JPEG được nén ít nhất nên chính xác nhất :: JPEG nén trên YCbCr, không trên RGB.
- Màn hình hiển thị màu lục tối hơn hai màu còn lại :: Ngược lại, màu lục trông sáng nhất.

## cv-042 | median-noise
Nhiễu salt-and-pepper nên khử bằng bộ lọc nào?
+ Median filter :: Giá trị cực đoan không ảnh hưởng tới median, và cạnh được giữ tốt.
- Gaussian blur :: Lấy trung bình có trọng số nên đốm trắng đen bị loang ra.
- Laplacian :: Làm nổi nhiễu lên thêm.
- Box blur kích thước lớn :: Vừa loang nhiễu vừa làm mờ cả ảnh.

## cv-043 | cv-dnn
Dùng `cv::dnn::blobFromImage(img, 1/127.5, Size(224,224), Scalar(127.5,127.5,127.5), true)`. Tham số `true` cuối cùng là gì?
+ swapRB: đổi BGR sang RGB :: Công thức là (pixel − mean) × scale, cho ra [−1, 1]. Kết quả có layout NCHW.
- crop: cắt giữa ảnh sau khi resize về 224 :: `crop` là tham số đứng sau swapRB, mặc định false.
- normalize: chia pixel cho độ lệch chuẩn của ảnh :: Không có tham số này, chỉ có scale và mean.
- copy: sao chép dữ liệu để không sửa ảnh gốc :: Hàm luôn tạo blob mới.

## cv-044 | kurtosis
Vì sao kurtosis của ảnh qua bộ lọc band-pass (Haar, DCT) giúp ước lượng nhiễu?
+ Ảnh tự nhiên có kurtosis gần như không đổi giữa các băng; nhiễu làm nó lệch đi :: Thêm nhiễu Gaussian kéo kurtosis về gần 3 ở băng tần cao. Từ độ lệch suy ra phương sai nhiễu.
- Kurtosis đo độ sáng trung bình; ảnh nhiễu thì luôn sáng hơn :: Kurtosis đo độ "nặng đuôi" của phân phối.
- Kurtosis đếm số cạnh; ảnh nhiễu có ít cạnh hơn ảnh sạch :: Không đếm cạnh.
- Ảnh sạch có kurtosis bằng 0; mọi giá trị khác 0 đều là nhiễu :: Ảnh sạch qua lọc có kurtosis cao.
