# CLIP: cách hoạt động

## mm-001 | clip-basic
CLIP gồm những thành phần nào?
+ Một image encoder và một text encoder, cùng chiếu vào một không gian chung :: Ảnh và câu mô tả khớp nhau thì có vector gần nhau.
- Một image encoder và một decoder sinh câu mô tả :: Đó là model captioning.
- Một encoder duy nhất nhận ảnh ghép với văn bản :: Đó là kiểu cross-encoder/fusion.
- Một text encoder và một model sinh ảnh từ văn bản, được train nối tiếp nhau :: Đó là text-to-image. Nhiều model như vậy dùng CLIP làm một bộ phận.

## mm-003 | contrastive
Contrastive learning trong CLIP học gì từ một batch N cặp ảnh–văn bản?
+ Kéo N cặp đúng lại gần, đẩy N² − N cặp sai ra xa :: Ma trận N×N độ tương đồng, đường chéo là cặp đúng. Loss là cross-entropy theo hàng và theo cột.
- Kéo mọi cặp trong batch lại gần nhau như nhau :: Mọi vector sẽ sụp về một điểm (collapse).
- Đoán từ bị che trong câu, dựa vào ảnh :: Đó là masked language modeling đa phương thức.
- Tái tạo lại ảnh gốc từ embedding của văn bản :: Đó là mục tiêu sinh ảnh, CLIP không làm.
@ https://arxiv.org/abs/2103.00020

## mm-005 | clip-temperature
Tham số temperature trong loss của CLIP có vai trò gì?
+ Điều chỉnh độ "nhọn" của softmax trên các độ tương đồng :: Cosine chỉ nằm trong [−1, 1], nên phải nhân với hệ số lớn để softmax phân biệt được. CLIP học tham số này.
- Điều chỉnh độ ngẫu nhiên khi sinh văn bản :: CLIP không sinh văn bản.
- Điều chỉnh learning rate theo số epoch :: Đó là scheduler.
- Điều chỉnh tỷ lệ giữa ảnh và văn bản trong batch :: Luôn là 1:1 theo cặp.

## mm-006 | large-batch
Vì sao contrastive learning thường hưởng lợi từ batch lớn?
+ Mỗi mẫu có nhiều negative hơn trong cùng một bước :: Batch N cho N−1 negative mỗi mẫu. Nhiều negative thì bài toán phân biệt khó và nhiều thông tin hơn.
- Mỗi mẫu có nhiều positive hơn trong cùng một bước :: Vẫn chỉ có một cặp đúng cho mỗi mẫu.
- Batch lớn làm giảm tổng bộ nhớ GPU cần dùng :: Ngược lại, tốn bộ nhớ hơn nhiều.
- Batch lớn loại bỏ nhu cầu dùng temperature :: Hai thứ độc lập.
> Gradient accumulation KHÔNG thay được batch lớn ở đây, vì negative chỉ lấy trong từng micro-batch. Cần kỹ thuật như GradCache.

## mm-013 | modality-gap
Trong không gian CLIP, cosine giữa ảnh và câu mô tả ĐÚNG thường chỉ khoảng 0,25–0,35. Nên hiểu thế nào?
+ Bình thường, chỉ nên so tương đối và đặt ngưỡng trên dữ liệu thật :: Vector ảnh và vector chữ nằm ở hai vùng tách biệt (modality gap). Không so được với cosine giữa hai câu hay hai ảnh.
- Model bị hỏng, cặp đúng phải có cosine trên 0,9 nếu model được train đủ tốt :: Loss contrastive chỉ cần cặp đúng cao hơn cặp sai.
- Cần chuẩn hoá L2 lần nữa để tăng cosine :: Cosine đã chuẩn hoá sẵn, làm lại không đổi gì.
- Ảnh có chất lượng thấp nên phải thay ảnh khác :: Mức này gặp ở cả ảnh tốt.

## mm-016 | clip-loss-code
Đoạn nào tính đúng loss của CLIP? (I, T đã chuẩn hoá L2, shape N×d)
+ `L = s*I@T.T; (CE(L, arange(N)) + CE(L.T, arange(N)))/2` :: Cross-entropy hai chiều: ảnh tìm chữ và chữ tìm ảnh. Nhãn đúng là chỉ số trên đường chéo.
- `L = s*I@T.T; CE(L, ones(N))` :: Nhãn `ones` nói rằng mọi ảnh đều khớp với câu số 1.
- `L = s*I*T; BCE(L.sum(1), arange(N))` :: Chỉ có tích từng cặp đúng, không có negative.
- `L = s*T@T.T; (CE(L, arange(N)) + CE(L.T, arange(N)))/2` :: So chữ với chữ, không có ảnh.

## mm-017 | logit-scale
CLIP khởi tạo temperature τ = 0,07, tức nhân cosine với khoảng bao nhiêu, và chặn trên ở đâu?
+ Khoảng 14,3, chặn ở 100 :: 1/0,07 ≈ 14,3. Tham số được học dưới dạng log và bị chặn để train ổn định.
- Khoảng 0,07, chặn ở 1 :: Phải lấy nghịch đảo của τ.
- Khoảng 2,66, chặn ở 4,6 :: Đó là giá trị ln: ln(14,3) ≈ 2,66 và ln(100) ≈ 4,6.
- Khoảng 100, không chặn :: 100 là mức chặn trên.

## mm-018 | siglip
SigLIP thay softmax của CLIP bằng sigmoid trên từng cặp. Lợi ích?
+ Không cần chuẩn hoá trên toàn batch, nên tiết kiệm bộ nhớ và chạy tốt cả khi batch nhỏ :: Mỗi cặp (ảnh, chữ) là một bài toán nhị phân độc lập.
- Bỏ được text encoder, chỉ cần image encoder và một bảng nhãn cố định cho từng lớp ảnh :: Vẫn có hai encoder.
- Cho phép một ảnh khớp nhiều câu mà không cần negative nào khi train nữa :: Vẫn dùng các cặp sai làm negative.
- Tăng độ phân giải ảnh đầu vào mà không làm tăng chi phí tính toán của encoder :: Không liên quan tới độ phân giải.

## mm-019 | clip-text-limit
Câu mô tả 120 token đưa vào CLIP gốc thì sao?
+ Phần sau 77 token bị cắt, hoặc báo lỗi nếu không bật truncate :: Context gồm cả token đầu và cuối, nên còn 75 token nội dung.
- Model tự chia câu thành hai rồi lấy trung bình embedding :: Phải tự làm bước đó.
- Model tự tóm tắt câu lại cho vừa với giới hạn 77 token :: CLIP không sinh văn bản.
- Không sao, vì text encoder dùng RoPE nên không giới hạn độ dài :: CLIP dùng learned positional embedding.

## mm-020 | clip-pool
Text encoder của CLIP gốc lấy embedding câu từ đâu?
+ Hidden state tại token kết thúc câu [EOT] :: Text encoder là transformer có causal mask, nên token cuối đã thấy cả câu.
- Hidden state tại token [CLS] đứng ở đầu câu :: Với causal mask, token đầu không thấy gì phía sau. Đó là cách của BERT.
- Trung bình hidden state của tất cả các token trong câu :: Là lựa chọn của một số biến thể khác.
- Embedding của danh từ đầu tiên tìm được ở trong câu :: Không có bước phân tích từ loại.

# CLIP: cách dùng

## mm-002 | zero-shot
Dùng CLIP để phân loại ảnh "zero-shot" thế nào?
+ Viết mỗi lớp thành một câu, chọn câu có embedding gần ảnh nhất :: Ví dụ "a photo of the Eiffel Tower". Không cần train thêm cho lớp mới.
- Fine-tune CLIP trên vài ảnh của mỗi lớp rồi dự đoán :: Đó là few-shot.
- Đưa ảnh vào CLIP và đọc lớp softmax có sẵn 1.000 lớp :: CLIP không có lớp phân loại cố định.
- Tìm ảnh giống nhất trong tập train rồi lấy nhãn của nó để làm kết quả dự đoán :: Đó là kNN trên ảnh, cần có ảnh đã gán nhãn.

## mm-007 | prompt-ensemble
Dùng "a photo of the {landmark}, a famous place in {city}" thay cho chỉ tên địa danh giúp gì cho CLIP?
+ Câu giống dữ liệu CLIP được train hơn, và bớt mơ hồ :: Dữ liệu train là câu mô tả ảnh trên web, hiếm khi chỉ có một từ. Lấy trung bình nhiều mẫu câu (prompt ensembling) còn tốt hơn.
- Câu dài hơn nên text encoder chạy nhanh hơn :: Câu dài không làm nhanh hơn.
- CLIP chỉ nhận câu có ít nhất năm từ :: Không có giới hạn tối thiểu. Giới hạn tối đa là 77 token.
- Câu dài làm image encoder chú ý đúng vùng hơn :: Hai encoder độc lập, text không ảnh hưởng tới image encoder.

## mm-008 | unknown-class
Ảnh một toà nhà bình thường vẫn bị CLIP gán vào "Eiffel Tower" vì đó là lớp gần nhất. Cách xử lý?
+ Đặt ngưỡng tương đồng và thêm các prompt "không phải địa danh" :: Softmax/argmax luôn chọn một lớp. Cần cho phép trả lời "không biết" và hiệu chỉnh ngưỡng trên validation.
- Thêm thật nhiều địa danh vào danh sách lớp, để luôn có một lớp thật gần với ảnh :: Tăng khả năng có lớp gần hơn, nhưng vẫn luôn ép chọn một.
- Tăng temperature của softmax lên cao :: Đổi độ tự tin, không đổi lớp được chọn.
- Chỉ dùng ảnh có độ phân giải cao :: Không giải quyết việc ảnh nằm ngoài các lớp.

## mm-009 | retrieval-scale
Có 50.000 địa danh, cần tìm địa danh khớp với từng ảnh. Cách làm hiệu quả?
+ Tính sẵn embedding của 50.000 câu, mỗi ảnh chỉ encode một lần rồi tìm gần nhất :: Text embedding không phụ thuộc ảnh nên lưu lại được. Có thể dùng thêm index ANN.
- Với mỗi ảnh, chạy lại text encoder trên cả 50.000 câu rồi lấy câu có điểm cao nhất :: Lãng phí: kết quả giống hệt nhau mỗi lần.
- Train classifier 50.000 lớp từ đầu :: Cần ảnh gán nhãn cho mọi địa danh, và phải train lại khi thêm địa danh.
- Chia 50.000 câu thành nhiều prompt rất dài :: CLIP giới hạn 77 token và chỉ ra một vector mỗi câu.

## mm-014 | clip-weakness
CLIP thường yếu ở loại câu hỏi nào?
+ Đếm số lượng và quan hệ không gian giữa các vật :: "Mèo trên bàn" và "bàn trên mèo" cho điểm gần nhau. Contrastive loss ở cấp cả câu ít buộc model học cấu trúc.
- Nhận ra khái niệm phổ biến như chó, xe, núi :: Đây là điểm mạnh của nó.
- Phân biệt ảnh chụp với tranh vẽ :: CLIP khá tốt với phong cách ảnh.
- Xếp hạng ảnh theo một mô tả ngắn :: Đây chính là cách dùng phổ biến nhất.

## mm-015 | landmark-eval
Đánh giá hệ thống đoán địa điểm từ ảnh mạng xã hội. Thiết kế nào phản ánh đúng thực tế nhất?
+ Tập test có cả ảnh không chứa địa danh, đo precision ở mức recall chấp nhận được :: Phần lớn ảnh thật không có địa danh. Nếu chỉ test trên ảnh địa danh, tỷ lệ báo sai bị giấu đi.
- Tập test chỉ có ảnh địa danh rõ nét, đo top-1 accuracy :: Đo khả năng phân biệt giữa các địa danh, không đo báo nhầm.
- Tập test lấy từ ảnh du lịch chuyên nghiệp, đo cosine trung bình của các cặp khớp nhau :: Khác phân phối thật, và cosine không phải metric chất lượng.
- Không cần tập test, vì CLIP là zero-shot :: Zero-shot nghĩa là không cần train, chứ vẫn phải đánh giá.

## mm-021 | linear-probe
Có 50 ảnh có nhãn cho mỗi lớp. Trước khi fine-tune toàn bộ CLIP, nên thử gì?
+ Logistic regression trên image embedding đã đóng băng :: Linear probe rẻ và mạnh. Đặt cạnh zero-shot để biết nhãn giúp được bao nhiêu.
- Train lại CLIP từ đầu trên đúng số ảnh đang có đó :: Cần hàng trăm triệu cặp.
- Tăng số prompt lên hàng nghìn câu cho mỗi lớp ảnh :: Bỏ phí nhãn đang có.
- Đổi text encoder sang một BERT đa ngôn ngữ bất kỳ :: Không gian embedding không còn khớp với ảnh.

## mm-022 | prompt-ens-how
Prompt ensembling trong CLIP lấy trung bình ở đâu?
+ Trung bình các text embedding đã chuẩn hoá, rồi chuẩn hoá lại :: Chỉ tính một lần mỗi lớp nên không tốn thêm khi chạy. Bài báo dùng 80 mẫu câu cho ImageNet.
- Trung bình xác suất sau softmax, tính riêng cho từng câu một :: Chạy được nhưng tốn hơn, và không phải cách của bài báo.
- Ghép 80 câu thành một câu dài rồi đưa vào text encoder :: Vượt giới hạn 77 token.
- Lấy câu có điểm cao nhất, bỏ hết những câu còn lại :: Đó là max, dễ bị một câu lạ chi phối.

## mm-023 | geo-multi
Ảnh khớp với cả "Eiffel Tower, Paris" và "Eiffel Tower replica, Las Vegas". Cách giảm nhầm hợp lý?
+ Kết hợp tín hiệu khác: text của bài đăng, OCR, metadata, bối cảnh :: Bản sao trông gần như giống hệt. Ảnh một mình không đủ thông tin.
- Tăng độ phân giải prompt bằng cách thêm nhiều tính từ :: Không thêm thông tin phân biệt thật.
- Luôn chọn địa danh có tên ngắn hơn trong danh sách :: Tuỳ tiện.
- Xoá mọi bản sao khỏi danh sách để không bao giờ nhầm :: Khi đó ảnh ở Las Vegas luôn bị gán nhầm thành Paris.

## mm-024 | typographic
Dán tờ giấy ghi "iPod" lên quả táo, CLIP phân loại thành iPod. Hiện tượng này là gì?
+ Typographic attack: CLIP đọc được chữ trong ảnh và tin nó :: Dữ liệu web có nhiều ảnh kèm chữ khớp với mô tả. Ảnh có chữ (meme, quảng cáo) cần cẩn thận.
- Overfitting: CLIP đã học thuộc đúng tấm ảnh này lúc train :: Xảy ra với cả ảnh mới.
- Domain shift: CLIP chưa bao giờ thấy ảnh chụp quả táo :: Không có tờ giấy thì CLIP nhận ra táo.
- Modality gap: vector ảnh nằm quá xa vector chữ trong không gian :: Đó là chuyện khoảng cách giữa hai loại vector.

# OCR

## mm-004 | ocr-stages
Pipeline OCR cổ điển gồm hai bước chính nào?
+ Phát hiện vùng chữ, rồi nhận dạng chữ trong từng vùng :: Detection trả về box, recognition đổi mỗi box thành chuỗi ký tự.
- Nhận dạng ngôn ngữ, rồi dịch sang tiếng Anh để tìm kiếm được :: Đó là bước sau OCR nếu cần.
- Tăng độ phân giải, rồi nén lại ảnh :: Tiền xử lý có thể giúp, nhưng không phải hai bước chính.
- Phân loại ảnh, rồi sinh câu mô tả ảnh :: Đó là captioning.

## mm-010 | ctc
CTC loss trong nhận dạng chữ giải quyết vấn đề gì?
+ Không biết ký tự nào ứng với vị trí nào trong ảnh :: CTC cộng xác suất của mọi cách căn chỉnh, dùng ký hiệu blank, nên chỉ cần nhãn là chuỗi chữ.
- Không biết ngôn ngữ của văn bản trong ảnh để chọn đúng bảng chữ cái :: CTC không nhận diện ngôn ngữ.
- Ảnh có độ phân giải quá thấp để đọc :: Đó là việc của tiền xử lý hoặc super-resolution.
- Chữ trong ảnh bị xoay theo nhiều góc :: Bước detection hoặc rectification xử lý chuyện này.
> CTC giả định các bước độc lập nhau khi biết input. Model attention/transformer (như TrOCR) bỏ được giả định này.

## mm-011 | cer
OCR trả "Meltwoter" cho nhãn "Meltwater". CER và WER bằng bao nhiêu?
+ CER ≈ 0,11 và WER = 1,0 :: 1 ký tự thay thế trên 9 ký tự. Cả từ sai nên WER là 1/1.
- CER = 1,0 và WER ≈ 0,11 :: Đảo ngược hai metric.
- CER ≈ 0,11 và WER ≈ 0,11 :: WER tính theo từ, mà từ duy nhất đã sai.
- CER = 0 và WER = 1,0 :: Có một ký tự sai nên CER khác 0.
> CER = (thay thế + chèn + xoá) / số ký tự của nhãn, tức khoảng cách Levenshtein chuẩn hoá. Có thể lớn hơn 1.

## mm-025 | ctc-decode
CTC ra chuỗi theo bước `h h - e l l - l o o` (`-` là blank). Kết quả sau khi giải mã?
+ hello :: Gộp ký tự lặp liền nhau trước, rồi bỏ blank. Blank giữa hai chữ l giữ được "ll".
- helo :: Gộp cả hai chữ l dù có blank ở giữa.
- hhelllloo :: Chỉ bỏ blank, chưa gộp lặp.
- hello- :: Blank không bao giờ xuất hiện trong kết quả.

## mm-026 | ctc-length
Điều kiện độ dài để CTC loss hữu hạn là gì?
+ Số bước thời gian ≥ độ dài nhãn, cộng thêm số cặp ký tự lặp liền nhau :: "hello" cần ít nhất 6 bước vì "ll" cần một blank ở giữa. Không đủ thì loss = inf (có `zero_infinity`).
- Số bước thời gian phải bằng đúng độ dài của nhãn, không hơn không kém :: Khi đó chẳng cần căn chỉnh.
- Độ dài nhãn phải ≥ số bước thời gian mà model cho ra :: Ngược chiều.
- Không có điều kiện nào, CTC tự cắt bớt nhãn nếu nhãn quá dài :: CTC không cắt nhãn.

## mm-027 | crnn
Kiến trúc CRNN cổ điển cho nhận dạng dòng chữ gồm?
+ CNN trích đặc trưng → BiLSTM theo chiều ngang → CTC :: Feature map được cắt thành các cột, mỗi cột là một bước thời gian.
- BiLSTM đọc pixel → CNN phân loại từng chữ cái → softmax :: Đảo thứ tự, và không cần cắt từng chữ cái.
- CNN phát hiện box từng chữ cái → NMS → ghép theo toạ độ :: Đó là cách nhận dạng từng ký tự kiểu cũ.
- ViT mã hoá ảnh → decoder transformer sinh chữ từng token :: Đó là TrOCR.

## mm-028 | ocr-preproc
OCR kém trên ảnh chụp màn hình chữ nhỏ. Bước tiền xử lý thường hiệu quả nhất?
+ Phóng to để chữ cao khoảng 30 pixel trở lên :: Phần lớn engine được train ở cỡ đó. Sau đó mới tới tăng tương phản, chỉnh nghiêng.
- Làm mờ Gaussian mạnh để bỏ hết nhiễu trước khi đọc :: Chữ nhỏ sẽ mất nét.
- Thu nhỏ ảnh xuống 224×224 cho giống lúc train classifier :: Chữ càng nhỏ và méo.
- Chuyển ảnh sang JPEG chất lượng thấp để chạy nhanh hơn :: Thêm nhiễu quanh nét chữ.

# Logo và metric learning

## mm-012 | logo
Nhận diện logo cho hàng nghìn thương hiệu, thường xuyên thêm thương hiệu mới. Kiến trúc hợp lý?
+ Detector "logo" chung, rồi so embedding của vùng cắt với thư viện logo :: Thêm thương hiệu chỉ cần thêm vài embedding vào index, không phải train lại.
- Classifier softmax với mỗi thương hiệu là một lớp, train lại mỗi khi danh sách thay đổi :: Mỗi lần thêm thương hiệu phải thu dữ liệu và train lại.
- OCR toàn ảnh rồi so khớp tên thương hiệu :: Bỏ lỡ logo không có chữ. Hữu ích như một tín hiệu bổ sung.
- CLIP trên cả ảnh với prompt là tên thương hiệu :: Logo thường rất nhỏ so với ảnh nên embedding toàn ảnh dễ bỏ sót.
> Đây là bài toán open-set/metric learning, giống nhận diện khuôn mặt (ArcFace, triplet loss).

## mm-029 | triplet
Triplet loss: d(a, p) = 0,4, d(a, n) = 0,5, margin 0,2. Loss bằng bao nhiêu?
+ 0,1 :: max(0, 0,4 − 0,5 + 0,2). Đây là semi-hard negative: xa hơn positive nhưng vẫn trong margin.
- 0,0 :: Chỉ khi negative xa hơn positive ít nhất 0,2.
- 0,3 :: Cộng nhầm dấu.
- −0,1 :: Loss không âm.

## mm-030 | arcface
ArcFace thêm margin vào đâu?
+ Vào góc giữa embedding và tâm của lớp đúng: cos(θ + m) :: Buộc các embedding cùng lớp co lại chặt hơn. Lúc dùng thì bỏ lớp phân loại, chỉ so cosine.
- Vào norm của embedding, để vector lớp đúng luôn dài hơn :: Embedding được chuẩn hoá L2.
- Vào learning rate của lớp đúng trong mỗi lần cập nhật :: Không liên quan tới learning rate.
- Vào ngưỡng quyết định khi so hai ảnh lúc inference :: Margin chỉ dùng khi train.

## mm-031 | open-set-metric
Hệ nhận logo phải trả "không biết" với thương hiệu lạ. Metric nào hợp?
+ Recall ở một mức false positive cố định trên logo lạ :: Phải có logo lạ trong tập test. Accuracy trên thương hiệu đã biết không cho thấy lỗi nhận nhầm.
- Top-1 accuracy trên những thương hiệu có sẵn trong thư viện :: Đó là closed-set.
- mAP của detector tính trên lớp chung "logo" duy nhất :: Chỉ đo việc tìm thấy logo, không đo nhận đúng hãng.
- Thời gian trung bình để tìm hàng xóm gần nhất trong index :: Đó là latency.
