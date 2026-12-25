# Transformer, BERT, tokenization

## tf-001 | 1 | attention
Trong self-attention, ba ma trận Q, K, V đến từ đâu?
+ Từ cùng một chuỗi input, qua ba phép chiếu tuyến tính khác nhau :: Query hỏi "tôi cần gì", Key nói "tôi có gì", Value là nội dung được lấy ra. Cả ba phép chiếu đều được học.
- Từ ba chuỗi input khác nhau, qua cùng một phép chiếu :: Cross-attention cũng chỉ có hai nguồn (Q từ decoder, K và V từ encoder).
- Q từ input, còn K và V là hằng số được tra bảng :: K và V được tính từ input, không cố định.
- Từ cùng một chuỗi input, sao chép nguyên không biến đổi, rồi nhân với trọng số cố định :: Không có phép chiếu thì attention chỉ là độ tương đồng thô, không học được quan hệ.

## tf-002 | 1 | scaling
Vì sao chia cho √d_k trong scaled dot-product attention?
+ Để tích vô hướng không quá lớn, khiến softmax bão hoà :: Nếu q và k có phương sai 1, thì q·k có phương sai d_k. Giá trị lớn làm softmax gần one-hot, gradient gần 0.
- Để tổng các trọng số attention bằng 1 :: Softmax đã đảm bảo điều đó, dù có chia hay không.
- Để giảm số phép tính từ O(n²) xuống O(n) khi chuỗi đầu vào rất dài :: Phép chia không đổi độ phức tạp.
- Để vector output có norm bằng đúng 1 :: Không có chuẩn hoá norm ở bước này.

## tf-003 | 1 | complexity
Độ phức tạp của self-attention theo độ dài chuỗi n là gì?
+ O(n²) :: Mỗi token tính điểm với mọi token khác. Đây là lý do giới hạn 512 token của BERT không dễ nới rộng.
- O(n) :: Đó là của FFN (từng token độc lập) hoặc RNN.
- O(n log n) :: Đó là của một số biến thể gần đúng như Reformer.
- O(n³) :: Quá cao: ma trận điểm chỉ có n×n phần tử.

## tf-004 | 1 | positional
Vì sao transformer cần positional encoding?
+ Self-attention không biết thứ tự token :: Hoán vị input thì output hoán vị theo y hệt. Không có thông tin vị trí, "chó cắn người" và "người cắn chó" giống nhau.
- Self-attention chỉ nhìn được các token liền kề :: Ngược lại, nó nhìn được toàn bộ chuỗi trong một lớp.
- Để các chuỗi có độ dài khác nhau thành bằng nhau :: Đó là việc của padding.
- Để đánh dấu ranh giới giữa các câu trong input :: BERT dùng [SEP] và segment embedding cho việc đó.
> BERT dùng learned absolute embedding (nên bị giới hạn 512). Nhiều LLM hiện đại dùng RoPE, mã hoá vị trí tương đối bằng phép xoay Q và K.

## tf-005 | 1 | encoder-decoder
BERT và GPT khác nhau thế nào về kiến trúc?
+ BERT là encoder nhìn hai chiều, GPT là decoder chỉ nhìn về trước :: BERT hợp với hiểu văn bản (phân loại, trích xuất). GPT dùng causal mask nên hợp với sinh văn bản.
- BERT là decoder nhìn một chiều, GPT là encoder nhìn hai chiều :: Đảo ngược.
- BERT dùng attention, GPT dùng mạng hồi quy (RNN) :: Cả hai đều là transformer.
- BERT có cả encoder và decoder, GPT chỉ có encoder :: Có cả hai là T5, BART hoặc transformer gốc.

## tf-006 | 1 | mlm
BERT được pretrain bằng masked language modeling (MLM). Model phải làm gì?
+ Đoán lại các token bị che, dựa vào ngữ cảnh hai bên :: Khoảng 15% token được chọn. Trong đó 80% thay bằng [MASK], 10% thay token ngẫu nhiên, 10% giữ nguyên.
- Đoán token tiếp theo, chỉ dựa vào ngữ cảnh bên trái :: Đó là causal language modeling của GPT.
- Đoán nhãn chủ đề của cả đoạn văn :: Đó là fine-tuning có nhãn, không phải pretraining.
- Sắp xếp lại đúng thứ tự các từ bị xáo trộn :: Gần với mục tiêu denoising của BART.

## tf-007 | 1 | subword
Vì sao dùng subword tokenization (WordPiece, BPE, SentencePiece) thay vì chia theo từ?
+ Xử lý được từ lạ bằng cách ghép các mảnh nhỏ, vocab vẫn vừa phải :: Từ hiếm bị tách thành mảnh đã biết thay vì thành [UNK].
- Mỗi từ luôn thành đúng một token nên chuỗi ngắn hơn và attention tính nhanh hơn :: Đó là chia theo từ. Subword thường cho nhiều token hơn số từ.
- Loại bỏ hoàn toàn nhu cầu có vocabulary :: Vẫn có vocab, thường 30.000–250.000 mảnh.
- Giữ nguyên nghĩa ngữ pháp của từng âm tiết :: Mảnh được chọn theo thống kê, không theo ngôn ngữ học.
> XLM-RoBERTa dùng SentencePiece với vocab khoảng 250.000, vì phải phủ 100 ngôn ngữ và không giả định có dấu cách giữa các từ.

## tf-008 | 1 | cls-token
Fine-tune BERT cho text classification: cách lấy vector đại diện cho cả câu thường dùng?
+ Lấy hidden state cuối của token [CLS], hoặc trung bình các token :: Sau đó thêm một lớp linear ra số lớp. Mean pooling phải bỏ qua token padding.
- Lấy embedding đầu vào của token đầu tiên có nghĩa trong câu, bỏ qua các lớp sau :: Embedding đầu vào chưa có ngữ cảnh.
- Lấy output của token [SEP] ở lớp đầu tiên :: Lớp đầu tiên hầu như chưa tổng hợp được thông tin.
- Lấy tổng các positional embedding :: Vị trí không chứa nội dung câu.
> [CLS] của BERT chưa fine-tune thường KHÔNG phải embedding câu tốt. Vì vậy mới có Sentence-BERT.

## tf-009 | 1 | padding-mask
Attention mask cho padding dùng để làm gì?
+ Ngăn model chú ý tới token [PAD] :: Điểm của [PAD] được đặt thành −∞ trước softmax nên trọng số bằng 0.
- Ngăn model nhìn thấy các token ở tương lai :: Đó là causal mask của decoder.
- Che ngẫu nhiên token để model học đoán lại :: Đó là masking của MLM.
- Cắt chuỗi dài hơn giới hạn của model :: Đó là truncation.

## tf-010 | 2 | multi-head
BERT-base có hidden 768 và 12 head. Mỗi head làm việc với bao nhiêu chiều, và tăng số head có tăng tham số không?
+ 64 chiều, và số tham số gần như không đổi :: 768/12 = 64. Q, K, V vẫn là các ma trận 768×768, chỉ được chia nhỏ theo head.
- 768 chiều, và số tham số tăng 12 lần :: Mỗi head không dùng toàn bộ 768 chiều, mà chia nhau.
- 64 chiều, và số tham số tăng 12 lần :: Số chiều đúng, nhưng tổng tham số giữ nguyên.
- 768 chiều, và số tham số gần như không đổi :: Nếu mỗi head đều 768 chiều thì tham số phải tăng.

## tf-011 | 2 | parameters
Trong một lớp BERT-base (hidden 768, FFN 3072), phần nào nhiều tham số nhất?
+ Feed-forward network :: 2 × 768 × 3072 ≈ 4,7 triệu.
- Multi-head attention :: 4 × 768 × 768 ≈ 2,4 triệu (Q, K, V và output), khoảng một nửa FFN.
- LayerNorm :: Chỉ 2 × 768 mỗi LayerNorm, không đáng kể.
- Residual connection :: Phép cộng, không có tham số nào.
> 12 lớp × ~7,1 triệu ≈ 85 triệu, cộng embedding ≈ 23,8 triệu, ra khoảng 110 triệu tham số của BERT-base.

## tf-012 | 2 | xlmr-embedding
XLM-RoBERTa-base có khoảng 278 triệu tham số, trong khi BERT-base khoảng 110 triệu, dù cùng 12 lớp và hidden 768. Phần chênh lệch chủ yếu ở đâu?
+ Ma trận embedding của vocab 250.000 token :: 250.002 × 768 ≈ 192 triệu, tức khoảng 70% model. BERT chỉ có 30.522 × 768 ≈ 23 triệu.
- Mỗi ngôn ngữ có một bộ attention riêng :: Mọi ngôn ngữ dùng chung toàn bộ encoder, không có language embedding.
- FFN của XLM-R rộng gấp ba lần :: FFN vẫn là 3072.
- XLM-R có thêm một decoder 12 lớp :: XLM-R chỉ có encoder.
> Hệ quả: giảm số lớp từ 12 xuống 6 không giảm nhiều kích thước model đa ngôn ngữ. Muốn nhỏ thật phải xử lý cả embedding: cắt vocab, giảm chiều hoặc factorize.
@ https://arxiv.org/abs/1911.02116

## tf-013 | 2 | roberta
RoBERTa cải tiến BERT chủ yếu bằng cách nào?
+ Train lâu hơn trên nhiều dữ liệu hơn, bỏ NSP, masking động :: Kiến trúc giữ nguyên. Bài học là BERT gốc chưa được train đủ.
- Thêm decoder để vừa hiểu vừa sinh văn bản :: RoBERTa vẫn chỉ là encoder.
- Thay attention bằng convolution để chạy nhanh hơn trên các chuỗi văn bản dài :: Attention không đổi.
- Dùng chung trọng số giữa các lớp để giảm tham số :: Đó là ALBERT.

## tf-014 | 2 | crosslingual
Fine-tune XLM-R chỉ trên dữ liệu tiếng Anh, rồi chạy trên tiếng Đức vẫn khá tốt. Hiện tượng này là gì?
+ Zero-shot cross-lingual transfer :: Pretraining chung làm các câu cùng nghĩa ở nhiều ngôn ngữ nằm gần nhau trong không gian biểu diễn.
- Few-shot in-context learning :: In-context learning là đưa ví dụ vào prompt của LLM.
- Catastrophic forgetting :: Đó là quên kiến thức cũ khi học cái mới, một hiện tượng xấu.
- Back-translation :: Đó là kỹ thuật tăng dữ liệu bằng dịch qua dịch lại.
> Kết quả giảm khi ngôn ngữ xa tiếng Anh hoặc ít dữ liệu pretrain. Thêm một ít dữ liệu ngôn ngữ đích thường giúp nhiều.

## tf-015 | 2 | long-docs
Tài liệu dài 4.000 token, BERT chỉ nhận 512. Cách nào KHÔNG giải quyết được?
+ Tăng `max_length` của tokenizer lên 4.000 :: BERT chỉ có 512 positional embedding, vị trí 513 sẽ gây lỗi index.
- Cắt thành các đoạn chồng lấp rồi gộp kết quả :: Hợp lệ. Phần chồng lấp giữ ngữ cảnh ở ranh giới.
- Dùng model attention thưa như Longformer :: Hợp lệ, nhận được khoảng 4.096 token, đổi lại chậm hơn.
- Chỉ lấy phần đầu và phần cuối tài liệu :: Hợp lệ, là baseline đơn giản khá mạnh cho phân loại.

## tf-016 | 2 | causal-mask
Vì sao decoder cần causal mask khi train?
+ Để token không nhìn thấy đáp án ở phía sau :: Train song song trên cả chuỗi, nên không có mask thì model chỉ việc copy token kế tiếp.
- Để giảm một nửa bộ nhớ của ma trận attention :: Ma trận n×n vẫn được tính đủ trong cài đặt thông thường.
- Để bỏ qua các token padding ở cuối chuỗi :: Đó là padding mask.
- Để model học được theo cả hai chiều :: Ngược lại, causal mask ép model chỉ nhìn một chiều.

## tf-017 | 2 | wordpiece-labels
Làm NER với BERT, từ "Compiègne" bị tách thành 3 subword. Gán nhãn thế nào?
+ Gán nhãn cho subword đầu, các subword còn lại đặt −100 để loss bỏ qua :: −100 là `ignore_index` mặc định của CrossEntropyLoss. Khi đánh giá phải gộp về cấp từ.
- Bỏ những câu có từ bị tách ra khỏi tập train, vì nhãn của chúng không còn chính xác :: Sẽ mất phần lớn dữ liệu, nhất là tên riêng.
- Gán nhãn "O" cho mọi subword sau subword đầu :: Dạy model rằng phần sau của thực thể không phải thực thể.
- Lấy nhãn trung bình của các subword :: Nhãn là category, không lấy trung bình được.

## tf-018 | 3 | padding-latency
Vì sao độ dài chuỗi ảnh hưởng tới latency batch inference BERT, kể cả khi hầu hết câu đều ngắn?
+ Mọi câu trong batch bị pad theo câu dài nhất :: Một câu 512 token kéo cả batch lên 512. Sắp xếp theo độ dài (bucketing) và dynamic padding giảm mạnh phần tính thừa.
- Model luôn tính đủ 512 vị trí bất kể input :: Chỉ đúng nếu bạn dùng `padding="max_length"`.
- Câu ngắn phải chạy lại nhiều lần để đủ độ dài :: Không có cơ chế đó.
- Tokenizer chậm hơn theo bình phương độ dài câu :: Tokenizer gần như tuyến tính. Phần bình phương nằm ở attention.

## tf-019 | 3 | flash-attention
FlashAttention tăng tốc attention bằng cách nào?
+ Tính chính xác theo từng khối để giảm đọc/ghi bộ nhớ GPU :: Tránh ghi cả ma trận n×n ra bộ nhớ chậm. Kết quả giống hệt, bộ nhớ tuyến tính theo n, số phép tính vẫn O(n²).
- Tính gần đúng bằng cách bỏ các điểm attention nhỏ rồi dồn phần còn lại vào một khối :: Đó là sparse attention. FlashAttention là exact.
- Lượng tử hoá Q, K, V xuống int8 trước khi nhân :: Đó là quantization, một kỹ thuật khác.
- Dùng chung K và V giữa mọi head để ít tham số hơn :: Đó là multi-query attention.

## tf-020 | 3 | gqa
Grouped-query attention (GQA) chủ yếu nhằm giảm cái gì?
+ Kích thước KV cache khi sinh văn bản :: Nhiều head query dùng chung một cặp K, V nên cache nhỏ hơn và ít nghẽn băng thông bộ nhớ hơn.
- Số lớp transformer cần thiết để đạt cùng chất lượng :: GQA không đổi độ sâu của model.
- Độ phức tạp theo độ dài chuỗi, từ O(n²) xuống O(n) :: Vẫn là O(n²).
- Kích thước vocabulary của tokenizer :: Không liên quan.
> MHA: mỗi head có K, V riêng. MQA: tất cả dùng chung một. GQA nằm ở giữa.
