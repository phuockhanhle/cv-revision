# CLIP, OCR, logo recognition

## mm-001 | 1 | clip-basic
CLIP gồm những thành phần nào?
+ Một image encoder và một text encoder, cùng chiếu vào một không gian chung :: Ảnh và câu mô tả khớp nhau thì có vector gần nhau.
- Một image encoder và một decoder sinh câu mô tả :: Đó là model captioning.
- Một encoder duy nhất nhận ảnh ghép với văn bản :: Đó là kiểu cross-encoder/fusion.
- Một text encoder và một model sinh ảnh từ văn bản, được train nối tiếp nhau :: Đó là text-to-image. Nhiều model như vậy dùng CLIP làm một bộ phận.

## mm-002 | 1 | zero-shot
Dùng CLIP để phân loại ảnh "zero-shot" thế nào?
+ Viết mỗi lớp thành một câu, chọn câu có embedding gần ảnh nhất :: Ví dụ "a photo of the Eiffel Tower". Không cần train thêm cho lớp mới.
- Fine-tune CLIP trên vài ảnh của mỗi lớp rồi dự đoán :: Đó là few-shot.
- Đưa ảnh vào CLIP và đọc lớp softmax có sẵn 1.000 lớp :: CLIP không có lớp phân loại cố định.
- Tìm ảnh giống nhất trong tập train rồi lấy nhãn của nó để làm kết quả dự đoán :: Đó là kNN trên ảnh, cần có ảnh đã gán nhãn.

## mm-003 | 1 | contrastive
Contrastive learning trong CLIP học gì từ một batch N cặp ảnh–văn bản?
+ Kéo N cặp đúng lại gần, đẩy N² − N cặp sai ra xa :: Ma trận N×N độ tương đồng, đường chéo là cặp đúng. Loss là cross-entropy theo hàng và theo cột.
- Kéo mọi cặp trong batch lại gần nhau như nhau :: Mọi vector sẽ sụp về một điểm (collapse).
- Đoán từ bị che trong câu, dựa vào ảnh :: Đó là masked language modeling đa phương thức.
- Tái tạo lại ảnh gốc từ embedding của văn bản :: Đó là mục tiêu sinh ảnh, CLIP không làm.
@ https://arxiv.org/abs/2103.00020

## mm-004 | 1 | ocr-stages
Pipeline OCR cổ điển gồm hai bước chính nào?
+ Phát hiện vùng chữ, rồi nhận dạng chữ trong từng vùng :: Detection trả về box, recognition đổi mỗi box thành chuỗi ký tự.
- Nhận dạng ngôn ngữ, rồi dịch sang tiếng Anh để tìm kiếm được :: Đó là bước sau OCR nếu cần.
- Tăng độ phân giải, rồi nén lại ảnh :: Tiền xử lý có thể giúp, nhưng không phải hai bước chính.
- Phân loại ảnh, rồi sinh câu mô tả ảnh :: Đó là captioning.

## mm-005 | 2 | clip-temperature
Tham số temperature trong loss của CLIP có vai trò gì?
+ Điều chỉnh độ "nhọn" của softmax trên các độ tương đồng :: Cosine chỉ nằm trong [−1, 1], nên phải nhân với hệ số lớn để softmax phân biệt được. CLIP học tham số này.
- Điều chỉnh độ ngẫu nhiên khi sinh văn bản :: CLIP không sinh văn bản.
- Điều chỉnh learning rate theo số epoch :: Đó là scheduler.
- Điều chỉnh tỷ lệ giữa ảnh và văn bản trong batch :: Luôn là 1:1 theo cặp.

## mm-006 | 2 | large-batch
Vì sao contrastive learning thường hưởng lợi từ batch lớn?
+ Mỗi mẫu có nhiều negative hơn trong cùng một bước :: Batch N cho N−1 negative mỗi mẫu. Nhiều negative thì bài toán phân biệt khó và nhiều thông tin hơn.
- Mỗi mẫu có nhiều positive hơn trong cùng một bước :: Vẫn chỉ có một cặp đúng cho mỗi mẫu.
- Batch lớn làm giảm tổng bộ nhớ GPU cần dùng :: Ngược lại, tốn bộ nhớ hơn nhiều.
- Batch lớn loại bỏ nhu cầu dùng temperature :: Hai thứ độc lập.
> Gradient accumulation KHÔNG thay được batch lớn ở đây, vì negative chỉ lấy trong từng micro-batch. Cần kỹ thuật như GradCache.

## mm-007 | 2 | prompt-ensemble
Dùng "a photo of the {landmark}, a famous place in {city}" thay cho chỉ tên địa danh giúp gì cho CLIP?
+ Câu giống dữ liệu CLIP được train hơn, và bớt mơ hồ :: Dữ liệu train là câu mô tả ảnh trên web, hiếm khi chỉ có một từ. Lấy trung bình nhiều mẫu câu (prompt ensembling) còn tốt hơn.
- Câu dài hơn nên text encoder chạy nhanh hơn :: Câu dài không làm nhanh hơn.
- CLIP chỉ nhận câu có ít nhất năm từ :: Không có giới hạn tối thiểu. Giới hạn tối đa là 77 token.
- Câu dài làm image encoder chú ý đúng vùng hơn :: Hai encoder độc lập, text không ảnh hưởng tới image encoder.

## mm-008 | 2 | unknown-class
Ảnh một toà nhà bình thường vẫn bị CLIP gán vào "Eiffel Tower" vì đó là lớp gần nhất. Cách xử lý?
+ Đặt ngưỡng tương đồng và thêm các prompt "không phải địa danh" :: Softmax/argmax luôn chọn một lớp. Cần cho phép trả lời "không biết" và hiệu chỉnh ngưỡng trên validation.
- Thêm thật nhiều địa danh vào danh sách lớp, để luôn có một lớp thật gần với ảnh :: Tăng khả năng có lớp gần hơn, nhưng vẫn luôn ép chọn một.
- Tăng temperature của softmax lên cao :: Đổi độ tự tin, không đổi lớp được chọn.
- Chỉ dùng ảnh có độ phân giải cao :: Không giải quyết việc ảnh nằm ngoài các lớp.

## mm-009 | 2 | retrieval-scale
Có 50.000 địa danh, cần tìm địa danh khớp với từng ảnh. Cách làm hiệu quả?
+ Tính sẵn embedding của 50.000 câu, mỗi ảnh chỉ encode một lần rồi tìm gần nhất :: Text embedding không phụ thuộc ảnh nên lưu lại được. Có thể dùng thêm index ANN.
- Với mỗi ảnh, chạy lại text encoder trên cả 50.000 câu rồi lấy câu có điểm cao nhất :: Lãng phí: kết quả giống hệt nhau mỗi lần.
- Train classifier 50.000 lớp từ đầu :: Cần ảnh gán nhãn cho mọi địa danh, và phải train lại khi thêm địa danh.
- Chia 50.000 câu thành nhiều prompt rất dài :: CLIP giới hạn 77 token và chỉ ra một vector mỗi câu.

## mm-010 | 2 | ctc
CTC loss trong nhận dạng chữ giải quyết vấn đề gì?
+ Không biết ký tự nào ứng với vị trí nào trong ảnh :: CTC cộng xác suất của mọi cách căn chỉnh, dùng ký hiệu blank, nên chỉ cần nhãn là chuỗi chữ.
- Không biết ngôn ngữ của văn bản trong ảnh để chọn đúng bảng chữ cái :: CTC không nhận diện ngôn ngữ.
- Ảnh có độ phân giải quá thấp để đọc :: Đó là việc của tiền xử lý hoặc super-resolution.
- Chữ trong ảnh bị xoay theo nhiều góc :: Bước detection hoặc rectification xử lý chuyện này.
> CTC giả định các bước độc lập nhau khi biết input. Model attention/transformer (như TrOCR) bỏ được giả định này.

## mm-011 | 2 | cer
OCR trả "Meltwoter" cho nhãn "Meltwater". CER và WER bằng bao nhiêu?
+ CER ≈ 0,11 và WER = 1,0 :: 1 ký tự thay thế trên 9 ký tự. Cả từ sai nên WER là 1/1.
- CER = 1,0 và WER ≈ 0,11 :: Đảo ngược hai metric.
- CER ≈ 0,11 và WER ≈ 0,11 :: WER tính theo từ, mà từ duy nhất đã sai.
- CER = 0 và WER = 1,0 :: Có một ký tự sai nên CER khác 0.
> CER = (thay thế + chèn + xoá) / số ký tự của nhãn, tức khoảng cách Levenshtein chuẩn hoá. Có thể lớn hơn 1.

## mm-012 | 2 | logo
Nhận diện logo cho hàng nghìn thương hiệu, thường xuyên thêm thương hiệu mới. Kiến trúc hợp lý?
+ Detector "logo" chung, rồi so embedding của vùng cắt với thư viện logo :: Thêm thương hiệu chỉ cần thêm vài embedding vào index, không phải train lại.
- Classifier softmax với mỗi thương hiệu là một lớp, train lại mỗi khi danh sách thay đổi :: Mỗi lần thêm thương hiệu phải thu dữ liệu và train lại.
- OCR toàn ảnh rồi so khớp tên thương hiệu :: Bỏ lỡ logo không có chữ. Hữu ích như một tín hiệu bổ sung.
- CLIP trên cả ảnh với prompt là tên thương hiệu :: Logo thường rất nhỏ so với ảnh nên embedding toàn ảnh dễ bỏ sót.
> Đây là bài toán open-set/metric learning, giống nhận diện khuôn mặt (ArcFace, triplet loss).

## mm-013 | 3 | modality-gap
Trong không gian CLIP, cosine giữa ảnh và câu mô tả ĐÚNG thường chỉ khoảng 0,25–0,35. Nên hiểu thế nào?
+ Bình thường, chỉ nên so tương đối và đặt ngưỡng trên dữ liệu thật :: Vector ảnh và vector chữ nằm ở hai vùng tách biệt (modality gap). Không so được với cosine giữa hai câu hay hai ảnh.
- Model bị hỏng, cặp đúng phải có cosine trên 0,9 nếu model được train đủ tốt :: Loss contrastive chỉ cần cặp đúng cao hơn cặp sai.
- Cần chuẩn hoá L2 lần nữa để tăng cosine :: Cosine đã chuẩn hoá sẵn, làm lại không đổi gì.
- Ảnh có chất lượng thấp nên phải thay ảnh khác :: Mức này gặp ở cả ảnh tốt.

## mm-014 | 3 | clip-weakness
CLIP thường yếu ở loại câu hỏi nào?
+ Đếm số lượng và quan hệ không gian giữa các vật :: "Mèo trên bàn" và "bàn trên mèo" cho điểm gần nhau. Contrastive loss ở cấp cả câu ít buộc model học cấu trúc.
- Nhận ra khái niệm phổ biến như chó, xe, núi :: Đây là điểm mạnh của nó.
- Phân biệt ảnh chụp với tranh vẽ :: CLIP khá tốt với phong cách ảnh.
- Xếp hạng ảnh theo một mô tả ngắn :: Đây chính là cách dùng phổ biến nhất.

## mm-015 | 3 | landmark-eval
Đánh giá hệ thống đoán địa điểm từ ảnh mạng xã hội. Thiết kế nào phản ánh đúng thực tế nhất?
+ Tập test có cả ảnh không chứa địa danh, đo precision ở mức recall chấp nhận được :: Phần lớn ảnh thật không có địa danh. Nếu chỉ test trên ảnh địa danh, tỷ lệ báo sai bị giấu đi.
- Tập test chỉ có ảnh địa danh rõ nét, đo top-1 accuracy :: Đo khả năng phân biệt giữa các địa danh, không đo báo nhầm.
- Tập test lấy từ ảnh du lịch chuyên nghiệp, đo cosine trung bình của các cặp khớp nhau :: Khác phân phối thật, và cosine không phải metric chất lượng.
- Không cần tập test, vì CLIP là zero-shot :: Zero-shot nghĩa là không cần train, chứ vẫn phải đánh giá.
