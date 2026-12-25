# Self-attention

## tf-001 | attention
Trong self-attention, ba ma trận Q, K, V đến từ đâu?
+ Từ cùng một chuỗi input, qua ba phép chiếu tuyến tính khác nhau :: Query hỏi "tôi cần gì", Key nói "tôi có gì", Value là nội dung được lấy ra. Cả ba phép chiếu đều được học.
- Từ ba chuỗi input khác nhau, qua cùng một phép chiếu :: Cross-attention cũng chỉ có hai nguồn (Q từ decoder, K và V từ encoder).
- Q từ input, còn K và V là hằng số được tra bảng :: K và V được tính từ input, không cố định.
- Từ cùng một chuỗi input, sao chép nguyên không biến đổi, rồi nhân với trọng số cố định :: Không có phép chiếu thì attention chỉ là độ tương đồng thô, không học được quan hệ.

## tf-002 | scaling
Vì sao chia cho √d_k trong scaled dot-product attention?
+ Để tích vô hướng không quá lớn, khiến softmax bão hoà :: Nếu q và k có phương sai 1, thì q·k có phương sai d_k. Giá trị lớn làm softmax gần one-hot, gradient gần 0.
- Để tổng các trọng số attention bằng 1 :: Softmax đã đảm bảo điều đó, dù có chia hay không.
- Để giảm số phép tính từ O(n²) xuống O(n) khi chuỗi đầu vào rất dài :: Phép chia không đổi độ phức tạp.
- Để vector output có norm bằng đúng 1 :: Không có chuẩn hoá norm ở bước này.

## tf-003 | complexity
Độ phức tạp của self-attention theo độ dài chuỗi n là gì?
+ O(n²) :: Mỗi token tính điểm với mọi token khác. Đây là lý do giới hạn 512 token của BERT không dễ nới rộng.
- O(n) :: Đó là của FFN (từng token độc lập) hoặc RNN.
- O(n log n) :: Đó là của một số biến thể gần đúng như Reformer.
- O(n³) :: Quá cao: ma trận điểm chỉ có n×n phần tử.

## tf-009 | padding-mask
Attention mask cho padding dùng để làm gì?
+ Ngăn model chú ý tới token [PAD] :: Điểm của [PAD] được đặt thành −∞ trước softmax nên trọng số bằng 0.
- Ngăn model nhìn thấy các token ở tương lai :: Đó là causal mask của decoder.
- Che ngẫu nhiên token để model học đoán lại :: Đó là masking của MLM.
- Cắt chuỗi dài hơn giới hạn của model :: Đó là truncation.

## tf-010 | multi-head
BERT-base có hidden 768 và 12 head. Mỗi head làm việc với bao nhiêu chiều, và tăng số head có tăng tham số không?
+ 64 chiều, và số tham số gần như không đổi :: 768/12 = 64. Q, K, V vẫn là các ma trận 768×768, chỉ được chia nhỏ theo head.
- 768 chiều, và số tham số tăng 12 lần :: Mỗi head không dùng toàn bộ 768 chiều, mà chia nhau.
- 64 chiều, và số tham số tăng 12 lần :: Số chiều đúng, nhưng tổng tham số giữ nguyên.
- 768 chiều, và số tham số gần như không đổi :: Nếu mỗi head đều 768 chiều thì tham số phải tăng.

## tf-016 | causal-mask
Vì sao decoder cần causal mask khi train?
+ Để token không nhìn thấy đáp án ở phía sau :: Train song song trên cả chuỗi, nên không có mask thì model chỉ việc copy token kế tiếp.
- Để giảm một nửa bộ nhớ của ma trận attention :: Ma trận n×n vẫn được tính đủ trong cài đặt thông thường.
- Để bỏ qua các token padding ở cuối chuỗi :: Đó là padding mask.
- Để model học được theo cả hai chiều :: Ngược lại, causal mask ép model chỉ nhìn một chiều.

## tf-021 | attn-compute
Điểm attention trước softmax của một token với 3 token là [2, 2, −∞]. Trọng số sau softmax?
+ [0,5; 0,5; 0] :: −∞ cho e^−∞ = 0. Đây chính là cách mask hoạt động.
- [0,33; 0,33; 0,33] :: Bỏ quên mask.
- [1; 1; 0] :: Chưa chuẩn hoá tổng về 1.
- [0,47; 0,47; 0,06] :: Đó là khi mask bằng 0 thay vì −∞: token bị che vẫn lọt vào.

## tf-022 | mask-after
Vì sao mask phải áp TRƯỚC softmax chứ không nhân 0 SAU softmax?
+ Nhân 0 sau softmax làm tổng trọng số nhỏ hơn 1 :: Token bị che vẫn "ăn" mất một phần xác suất, kể cả làm lộ thông tin tương lai qua mẫu số.
- Nhân 0 sau softmax làm gradient của Q thành vô hạn :: Gradient vẫn hữu hạn.
- Softmax chỉ nhận được ma trận vuông không có số 0 :: Không có giới hạn đó.
- Áp mask sau softmax tốn bộ nhớ gấp đôi khi train :: Chi phí gần như nhau.

## tf-023 | shapes
Batch 8, chuỗi 128, hidden 768, 12 head. Tensor điểm attention có shape nào?
+ (8, 12, 128, 128) :: Mỗi head có một ma trận n×n. Q có shape (8, 12, 128, 64).
- (8, 128, 768, 768) :: Attention là giữa các token, không giữa các chiều hidden.
- (8, 12, 64, 64) :: 64 là số chiều mỗi head, không phải số token.
- (8, 128, 12, 64) :: Đó là Q trước khi transpose.

## tf-024 | output-proj
Sau khi ghép 12 head lại, vì sao còn cần ma trận W_O?
+ Trộn thông tin giữa các head :: Không có nó, mỗi head chỉ ghi vào 64 chiều cố định của mình.
- Đưa output về đúng độ dài chuỗi ban đầu của input :: Độ dài chuỗi không đổi qua attention.
- Chuẩn hoá output về mean 0, variance 1 cho lớp sau :: Đó là LayerNorm.
- Thêm phi tuyến để attention học được hàm phức tạp :: W_O là tuyến tính.

## tf-025 | cross-attn
Trong decoder của T5, cross-attention lấy Q, K, V từ đâu?
+ Q từ decoder, K và V từ output của encoder :: Decoder hỏi, encoder trả lời. K và V chỉ cần tính một lần cho cả quá trình sinh.
- Q và K từ encoder, V từ decoder ở bước trước đó :: Khi đó trọng số không phụ thuộc trạng thái decoder.
- Q từ encoder, K và V từ decoder ở bước hiện tại :: Đảo vai trò.
- Cả ba từ decoder, encoder chỉ dùng để khởi tạo :: Đó là self-attention.

## tf-026 | attn-explain
Vì sao trọng số attention không nên coi là "lời giải thích" của model?
+ Trọng số khác hẳn vẫn có thể cho cùng dự đoán :: Jain & Wallace (2019). Còn có residual, nhiều lớp và V. Dùng gradient hoặc ablation để kiểm chứng.
- Trọng số attention luôn đều nhau ở mọi model đã train xong :: Chúng thường rất lệch, nhiều khi dồn vào [SEP].
- Trọng số attention được lấy ngẫu nhiên ở mỗi lần chạy :: Chúng deterministic khi eval.
- Trọng số attention chỉ tồn tại lúc train, inference thì không có :: Có ở cả hai.

# Vị trí, kiến trúc, tham số

## tf-004 | positional
Vì sao transformer cần positional encoding?
+ Self-attention không biết thứ tự token :: Hoán vị input thì output hoán vị theo y hệt. Không có thông tin vị trí, "chó cắn người" và "người cắn chó" giống nhau.
- Self-attention chỉ nhìn được các token liền kề :: Ngược lại, nó nhìn được toàn bộ chuỗi trong một lớp.
- Để các chuỗi có độ dài khác nhau thành bằng nhau :: Đó là việc của padding.
- Để đánh dấu ranh giới giữa các câu trong input :: BERT dùng [SEP] và segment embedding cho việc đó.
> BERT dùng learned absolute embedding (nên bị giới hạn 512). Nhiều LLM hiện đại dùng RoPE, mã hoá vị trí tương đối bằng phép xoay Q và K.

## tf-005 | encoder-decoder
BERT và GPT khác nhau thế nào về kiến trúc?
+ BERT là encoder nhìn hai chiều, GPT là decoder chỉ nhìn về trước :: BERT hợp với hiểu văn bản (phân loại, trích xuất). GPT dùng causal mask nên hợp với sinh văn bản.
- BERT là decoder nhìn một chiều, GPT là encoder nhìn hai chiều :: Đảo ngược.
- BERT dùng attention, GPT dùng mạng hồi quy (RNN) :: Cả hai đều là transformer.
- BERT có cả encoder và decoder, GPT chỉ có encoder :: Có cả hai là T5, BART hoặc transformer gốc.

## tf-011 | parameters
Trong một lớp BERT-base (hidden 768, FFN 3072), phần nào nhiều tham số nhất?
+ Feed-forward network :: 2 × 768 × 3072 ≈ 4,7 triệu.
- Multi-head attention :: 4 × 768 × 768 ≈ 2,4 triệu (Q, K, V và output), khoảng một nửa FFN.
- LayerNorm :: Chỉ 2 × 768 mỗi LayerNorm, không đáng kể.
- Residual connection :: Phép cộng, không có tham số nào.
> 12 lớp × ~7,1 triệu ≈ 85 triệu, cộng embedding ≈ 23,8 triệu, ra khoảng 110 triệu tham số của BERT-base.

## tf-027 | sinusoidal
Sinusoidal positional encoding có ưu điểm gì so với learned embedding?
+ Không có tham số, và tính được cho vị trí dài hơn lúc train :: Dù vậy chất lượng ở độ dài chưa từng thấy vẫn thường giảm.
- Luôn cho kết quả tốt hơn hẳn trên mọi loại task NLP :: Bài báo gốc cho thấy hai cách gần như nhau.
- Mã hoá được cả nghĩa của từ lẫn vị trí của từ đó :: Chỉ mã hoá vị trí.
- Giúp bỏ hẳn phần padding ra khỏi chuỗi đầu vào :: Không liên quan tới padding.

## tf-028 | rope
RoPE đưa thông tin vị trí vào đâu?
+ Xoay vector Q và K theo góc tỷ lệ với vị trí :: Tích Q·K khi đó chỉ phụ thuộc hiệu vị trí. V không bị xoay.
- Cộng vector vị trí vào embedding ở lớp đầu tiên :: Đó là absolute positional embedding.
- Cộng một số bias theo khoảng cách vào điểm attention :: Đó là ALiBi hoặc bias tương đối của T5.
- Nhân vector V với một hệ số giảm dần theo vị trí :: RoPE không đụng tới V.

## tf-029 | pre-post-ln
Pre-LN và Post-LN khác nhau ở công thức nào?
+ Pre-LN: x + F(LN(x)); Post-LN: LN(x + F(x)) :: Pre-LN giữ nhánh residual "sạch" nên gradient truyền tốt, ít cần warmup. BERT gốc dùng Post-LN.
- Pre-LN: LN(x + F(x)); Post-LN: x + F(LN(x)) :: Đảo ngược.
- Pre-LN: LN(x) + F(x); Post-LN: x + LN(F(x)) :: Post-LN chuẩn hoá cả tổng, không chỉ F(x).
- Pre-LN: F(LN(x)); Post-LN: LN(F(x)), cả hai bỏ residual :: Cả hai đều có residual.

## tf-030 | swiglu
FFN dạng SwiGLU trong LLM hiện đại có gì khác FFN của BERT?
+ Có cổng nhân: W₂(Swish(W₁x) ⊙ W₃x) :: Ba ma trận thay vì hai, nên chiều ẩn thường giảm còn 8/3·d để giữ số tham số.
- Có thêm attention cục bộ bên trong mỗi lớp FFN :: FFN xử lý từng token độc lập.
- Bỏ hẳn lớp mở rộng 4d, chỉ còn một ma trận d × d :: Vẫn mở rộng chiều.
- Dùng chung trọng số FFN cho tất cả các lớp của mạng :: Đó là ý tưởng của ALBERT.

## tf-031 | tied
Weight tying giữa embedding input và lớp output (LM head) để làm gì?
+ Giảm tham số bằng cách dùng chung một ma trận vocab × d :: Với vocab 30.522 × 768 tiết kiệm ~23 triệu tham số, và thường không hại chất lượng.
- Bắt buộc, vì softmax không tính được khi hai ma trận khác nhau :: Nhiều LLM lớn không tie.
- Giúp token output luôn trùng với token input tương ứng :: Không ép như vậy.
- Tăng tốc attention, vì Q và K được lấy thẳng từ embedding :: Không liên quan tới Q, K.

# Tokenization

## tf-007 | subword
Vì sao dùng subword tokenization (WordPiece, BPE, SentencePiece) thay vì chia theo từ?
+ Xử lý được từ lạ bằng cách ghép các mảnh nhỏ, vocab vẫn vừa phải :: Từ hiếm bị tách thành mảnh đã biết thay vì thành [UNK].
- Mỗi từ luôn thành đúng một token nên chuỗi ngắn hơn và attention tính nhanh hơn :: Đó là chia theo từ. Subword thường cho nhiều token hơn số từ.
- Loại bỏ hoàn toàn nhu cầu có vocabulary :: Vẫn có vocab, thường 30.000–250.000 mảnh.
- Giữ nguyên nghĩa ngữ pháp của từng âm tiết :: Mảnh được chọn theo thống kê, không theo ngôn ngữ học.
> XLM-RoBERTa dùng SentencePiece với vocab khoảng 250.000, vì phải phủ 100 ngôn ngữ và không giả định có dấu cách giữa các từ.

## tf-012 | xlmr-embedding
XLM-RoBERTa-base có khoảng 278 triệu tham số, trong khi BERT-base khoảng 110 triệu, dù cùng 12 lớp và hidden 768. Phần chênh lệch chủ yếu ở đâu?
+ Ma trận embedding của vocab 250.000 token :: 250.002 × 768 ≈ 192 triệu, tức khoảng 70% model. BERT chỉ có 30.522 × 768 ≈ 23 triệu.
- Mỗi ngôn ngữ có một bộ attention riêng :: Mọi ngôn ngữ dùng chung toàn bộ encoder, không có language embedding.
- FFN của XLM-R rộng gấp ba lần :: FFN vẫn là 3072.
- XLM-R có thêm một decoder 12 lớp :: XLM-R chỉ có encoder.
> Hệ quả: giảm số lớp từ 12 xuống 6 không giảm nhiều kích thước model đa ngôn ngữ. Muốn nhỏ thật phải xử lý cả embedding: cắt vocab, giảm chiều hoặc factorize.
@ https://arxiv.org/abs/1911.02116

## tf-017 | wordpiece-labels
Làm NER với BERT, từ "Compiègne" bị tách thành 3 subword. Gán nhãn thế nào?
+ Gán nhãn cho subword đầu, các subword còn lại đặt −100 để loss bỏ qua :: −100 là `ignore_index` mặc định của CrossEntropyLoss. Khi đánh giá phải gộp về cấp từ.
- Bỏ những câu có từ bị tách ra khỏi tập train, vì nhãn của chúng không còn chính xác :: Sẽ mất phần lớn dữ liệu, nhất là tên riêng.
- Gán nhãn "O" cho mọi subword sau subword đầu :: Dạy model rằng phần sau của thực thể không phải thực thể.
- Lấy nhãn trung bình của các subword :: Nhãn là category, không lấy trung bình được.

## tf-032 | bpe
BPE học vocab bằng cách nào?
+ Lặp lại việc gộp cặp ký hiệu liền nhau xuất hiện nhiều nhất :: Bắt đầu từ ký tự hoặc byte. Lúc dùng, áp các phép gộp theo đúng thứ tự đã học.
- Lặp lại việc tách từ hiếm nhất thành hai nửa bằng nhau :: Không có bước tách như vậy.
- Bắt đầu từ vocab lớn rồi bỏ dần token ít làm giảm likelihood nhất :: Đó là Unigram LM (dùng trong SentencePiece của XLM-R).
- Gộp cặp làm tăng likelihood của tập train nhiều nhất :: Đó là tiêu chí của WordPiece.

## tf-033 | wordpiece-notation
Trong BERT, `playing` thành `play`, `##ing`. Dấu `##` nghĩa là gì?
+ Mảnh nối tiếp vào mảnh trước, không phải đầu từ :: SentencePiece làm ngược lại: `▁` đánh dấu mảnh bắt đầu một từ.
- Mảnh bị che, model phải đoán lại lúc pretraining :: Token bị che là [MASK].
- Mảnh hiếm, không có embedding riêng trong vocab :: Mọi mảnh trong vocab đều có embedding.
- Mảnh thuộc ngôn ngữ khác với từ đứng ngay trước nó :: Không liên quan tới ngôn ngữ.

## tf-034 | fertility
Cùng một nội dung, văn bản tiếng Thái hoặc Miến Điện thường tốn nhiều token hơn tiếng Anh. Hệ quả với model đa ngôn ngữ?
+ Bị cắt sớm hơn ở 512 token, và chậm, đắt hơn :: Do vocab được học chủ yếu từ ngôn ngữ nhiều dữ liệu. Phải xem tỷ lệ bị truncate theo từng ngôn ngữ.
- Chính xác hơn, vì model có nhiều token để xem xét hơn :: Mảnh vụn mang ít nghĩa hơn.
- Không có hệ quả, vì chi phí tính theo số ký tự gốc :: Chi phí tính theo token.
- Bắt buộc phải train một tokenizer riêng cho mỗi ngôn ngữ :: Khi đó mất vocab chung. Thường chỉ cần tính tới trong thiết kế.

## tf-035 | normalization
Cùng chữ "é" nhưng tokenizer cho ra token khác nhau giữa hai nguồn dữ liệu. Nguyên nhân?
+ Unicode: một bên là 1 ký tự (NFC), bên kia là e + dấu (NFD) :: Chuẩn hoá NFC hoặc NFKC trước khi tokenize. Tiếng Việt gặp lỗi này rất nhiều.
- Tokenizer có yếu tố ngẫu nhiên nên mỗi lần chạy mỗi khác :: Tokenizer là deterministic (trừ BPE-dropout).
- Một bên dùng font chữ khác khi lưu văn bản ra file :: Font không nằm trong văn bản thuần.
- Model đã cập nhật embedding của ký tự này sau khi train :: Tokenizer không phụ thuộc embedding.

# BERT, RoBERTa, XLM-R

## tf-006 | mlm
BERT được pretrain bằng masked language modeling (MLM). Model phải làm gì?
+ Đoán lại các token bị che, dựa vào ngữ cảnh hai bên :: Khoảng 15% token được chọn. Trong đó 80% thay bằng [MASK], 10% thay token ngẫu nhiên, 10% giữ nguyên.
- Đoán token tiếp theo, chỉ dựa vào ngữ cảnh bên trái :: Đó là causal language modeling của GPT.
- Đoán nhãn chủ đề của cả đoạn văn :: Đó là fine-tuning có nhãn, không phải pretraining.
- Sắp xếp lại đúng thứ tự các từ bị xáo trộn :: Gần với mục tiêu denoising của BART.

## tf-008 | cls-token
Fine-tune BERT cho text classification: cách lấy vector đại diện cho cả câu thường dùng?
+ Lấy hidden state cuối của token [CLS], hoặc trung bình các token :: Sau đó thêm một lớp linear ra số lớp. Mean pooling phải bỏ qua token padding.
- Lấy embedding đầu vào của token đầu tiên có nghĩa trong câu, bỏ qua các lớp sau :: Embedding đầu vào chưa có ngữ cảnh.
- Lấy output của token [SEP] ở lớp đầu tiên :: Lớp đầu tiên hầu như chưa tổng hợp được thông tin.
- Lấy tổng các positional embedding :: Vị trí không chứa nội dung câu.
> [CLS] của BERT chưa fine-tune thường KHÔNG phải embedding câu tốt. Vì vậy mới có Sentence-BERT.

## tf-013 | roberta
RoBERTa cải tiến BERT chủ yếu bằng cách nào?
+ Train lâu hơn trên nhiều dữ liệu hơn, bỏ NSP, masking động :: Kiến trúc giữ nguyên. Bài học là BERT gốc chưa được train đủ.
- Thêm decoder để vừa hiểu vừa sinh văn bản :: RoBERTa vẫn chỉ là encoder.
- Thay attention bằng convolution để chạy nhanh hơn trên các chuỗi văn bản dài :: Attention không đổi.
- Dùng chung trọng số giữa các lớp để giảm tham số :: Đó là ALBERT.

## tf-014 | crosslingual
Fine-tune XLM-R chỉ trên dữ liệu tiếng Anh, rồi chạy trên tiếng Đức vẫn khá tốt. Hiện tượng này là gì?
+ Zero-shot cross-lingual transfer :: Pretraining chung làm các câu cùng nghĩa ở nhiều ngôn ngữ nằm gần nhau trong không gian biểu diễn.
- Few-shot in-context learning :: In-context learning là đưa ví dụ vào prompt của LLM.
- Catastrophic forgetting :: Đó là quên kiến thức cũ khi học cái mới, một hiện tượng xấu.
- Back-translation :: Đó là kỹ thuật tăng dữ liệu bằng dịch qua dịch lại.
> Kết quả giảm khi ngôn ngữ xa tiếng Anh hoặc ít dữ liệu pretrain. Thêm một ít dữ liệu ngôn ngữ đích thường giúp nhiều.

## tf-036 | bert-input
Embedding đầu vào của BERT là tổng của ba thành phần nào?
+ Token, vị trí và segment :: Segment A/B phân biệt hai câu trong cặp. RoBERTa và XLM-R không dùng segment.
- Token, vị trí và ngôn ngữ :: Language embedding là của XLM (bản cũ), XLM-R đã bỏ.
- Token, từ loại và vị trí :: BERT không dùng nhãn từ loại.
- Token, ký tự và segment :: Embedding ký tự là của ELMo/CharacterBERT.

## tf-037 | mlm-prob
Chuỗi 200 token, MLM 15% của BERT. Trung bình bao nhiêu token bị thay bằng [MASK], và loss tính trên bao nhiêu token?
+ 24 bị thay bằng [MASK], loss trên 30 :: 15% × 200 = 30 được chọn, 80% trong đó thành [MASK]. Loss tính trên cả 30, gồm cả token giữ nguyên và token thay ngẫu nhiên.
- 30 bị thay bằng [MASK], loss trên 30 :: Quên tỷ lệ 80/10/10.
- 24 bị thay bằng [MASK], loss trên 24 :: Loss tính trên mọi token được chọn.
- 30 bị thay bằng [MASK], loss trên 200 :: Token không được chọn không có loss.

## tf-038 | electra
ELECTRA pretrain khác BERT thế nào?
+ Phân biệt token nào đã bị một model nhỏ thay thế :: Loss tính trên mọi token thay vì 15%, nên học hiệu quả hơn với cùng chi phí.
- Đoán token bị che bằng cách sinh lần lượt từ trái sang phải :: Đó là kiểu autoregressive.
- Đoán thứ tự đúng của các câu trong một đoạn văn bị xáo :: Đó là sentence ordering (ALBERT có biến thể).
- Dịch câu sang ngôn ngữ khác rồi dịch ngược trở lại :: Đó là back-translation.

## tf-039 | xlmr-sampling
Khi pretrain XLM-R, dữ liệu các ngôn ngữ rất lệch được lấy mẫu với α = 0,3. Tác dụng?
+ Tăng tỷ trọng ngôn ngữ ít dữ liệu so với tỷ lệ gốc :: Xác suất tỷ lệ với nᵅ. α = 1 giữ nguyên độ lệch, α = 0 là chia đều.
- Chỉ dùng 30% ngôn ngữ có nhiều dữ liệu nhất để train :: Mọi ngôn ngữ đều được dùng.
- Che 30% token thay vì 15% ở các ngôn ngữ hiếm dữ liệu :: α không phải tỷ lệ mask.
- Giảm learning rate còn 30% với những ngôn ngữ ít dữ liệu :: Không có learning rate theo ngôn ngữ.

## tf-040 | adapt
Domain-adaptive pretraining (tiếp tục MLM trên văn bản mạng xã hội) nên làm khi nào?
+ Có nhiều văn bản không nhãn, và từ vựng khác xa dữ liệu pretrain :: Gururangan et al. (2020), "Don't Stop Pretraining". Làm trước khi fine-tune có nhãn.
- Có nhiều nhãn, và miền dữ liệu giống hệt Wikipedia :: Khi đó lợi ích rất nhỏ.
- Chỉ có vài trăm câu, để tránh phải gán thêm nhãn mới :: Quá ít văn bản để MLM có ích.
- Sau khi fine-tune xong, để model nhớ lại kiến thức chung :: Sẽ làm hỏng phần đã fine-tune.

# Văn bản dài và tốc độ

## tf-015 | long-docs
Tài liệu dài 4.000 token, BERT chỉ nhận 512. Cách nào KHÔNG giải quyết được?
+ Tăng `max_length` của tokenizer lên 4.000 :: BERT chỉ có 512 positional embedding, vị trí 513 sẽ gây lỗi index.
- Cắt thành các đoạn chồng lấp rồi gộp kết quả :: Hợp lệ. Phần chồng lấp giữ ngữ cảnh ở ranh giới.
- Dùng model attention thưa như Longformer :: Hợp lệ, nhận được khoảng 4.096 token, đổi lại chậm hơn.
- Chỉ lấy phần đầu và phần cuối tài liệu :: Hợp lệ, là baseline đơn giản khá mạnh cho phân loại.

## tf-018 | padding-latency
Vì sao độ dài chuỗi ảnh hưởng tới latency batch inference BERT, kể cả khi hầu hết câu đều ngắn?
+ Mọi câu trong batch bị pad theo câu dài nhất :: Một câu 512 token kéo cả batch lên 512. Sắp xếp theo độ dài (bucketing) và dynamic padding giảm mạnh phần tính thừa.
- Model luôn tính đủ 512 vị trí bất kể input :: Chỉ đúng nếu bạn dùng `padding="max_length"`.
- Câu ngắn phải chạy lại nhiều lần để đủ độ dài :: Không có cơ chế đó.
- Tokenizer chậm hơn theo bình phương độ dài câu :: Tokenizer gần như tuyến tính. Phần bình phương nằm ở attention.

## tf-019 | flash-attention
FlashAttention tăng tốc attention bằng cách nào?
+ Tính chính xác theo từng khối để giảm đọc/ghi bộ nhớ GPU :: Tránh ghi cả ma trận n×n ra bộ nhớ chậm. Kết quả giống hệt, bộ nhớ tuyến tính theo n, số phép tính vẫn O(n²).
- Tính gần đúng bằng cách bỏ các điểm attention nhỏ rồi dồn phần còn lại vào một khối :: Đó là sparse attention. FlashAttention là exact.
- Lượng tử hoá Q, K, V xuống int8 trước khi nhân :: Đó là quantization, một kỹ thuật khác.
- Dùng chung K và V giữa mọi head để ít tham số hơn :: Đó là multi-query attention.

## tf-020 | gqa
Grouped-query attention (GQA) chủ yếu nhằm giảm cái gì?
+ Kích thước KV cache khi sinh văn bản :: Nhiều head query dùng chung một cặp K, V nên cache nhỏ hơn và ít nghẽn băng thông bộ nhớ hơn.
- Số lớp transformer cần thiết để đạt cùng chất lượng :: GQA không đổi độ sâu của model.
- Độ phức tạp theo độ dài chuỗi, từ O(n²) xuống O(n) :: Vẫn là O(n²).
- Kích thước vocabulary của tokenizer :: Không liên quan.
> MHA: mỗi head có K, V riêng. MQA: tất cả dùng chung một. GQA nằm ở giữa.

## tf-041 | longformer
Longformer giảm chi phí attention bằng cách nào?
+ Mỗi token chỉ nhìn một cửa sổ quanh nó, cộng vài token toàn cục :: O(n·w) thay vì O(n²). [CLS] thường được đặt global attention.
- Chiếu K và V xuống chuỗi ngắn hơn có độ dài cố định :: Đó là Linformer.
- Gom token giống nhau vào cùng bucket bằng hàm băm :: Đó là Reformer (LSH).
- Bỏ hẳn attention ở nửa số lớp để tiết kiệm phép tính :: Không phải cơ chế của Longformer.

## tf-042 | truncate
Phân loại văn bản dài với BERT, Sun et al. (2019) thấy cách cắt nào tốt trên IMDb và Sogou?
+ Lấy 128 token đầu và 382 token cuối :: "head + tail" thắng cả chỉ-đầu lẫn chỉ-cuối trong thí nghiệm của họ. Tổng 510, chừa chỗ cho [CLS] và [SEP].
- Lấy 510 token ngẫu nhiên rải rác trong toàn văn bản :: Phá vỡ câu, không phải cách họ đề xuất.
- Lấy đúng 510 token ở giữa, bỏ phần mở và phần kết :: Phần mở và kết thường chứa ý chính.
- Lấy mỗi câu một token quan trọng nhất theo TF-IDF :: Mất ngữ pháp và ngữ cảnh.

## tf-043 | dyn-padding
8 câu dài [10, 12, 12, 14, 15, 16, 20, 400] vào một batch. Phần padding chiếm bao nhiêu?
+ Khoảng 84% :: 8 × 400 = 3.200 ô, token thật là 499. Tách câu dài ra, 7 câu còn lại chỉ cần 7 × 20 = 140 ô.
- Khoảng 50% :: Nhầm với việc có một nửa số câu ngắn.
- Khoảng 12% :: Đó là 1/8, tỷ lệ câu dài.
- Khoảng 16% :: Đó là phần token thật.
