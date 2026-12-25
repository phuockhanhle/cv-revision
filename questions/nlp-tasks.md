# Embedding và độ tương đồng

## nlp-001 | embedding
Embedding của văn bản là gì?
+ Vector số dày đặc, trong đó văn bản gần nghĩa thì nằm gần nhau :: Nhờ vậy có thể so sánh ngữ nghĩa bằng khoảng cách hoặc cosine.
- Vector thưa đếm số lần xuất hiện của từng từ :: Đó là bag-of-words.
- Mã định danh duy nhất của từng văn bản :: Đó là ID hoặc hash, không mang ý nghĩa.
- Bản nén của văn bản, giải nén ra được nguyên văn khi cần đọc lại nội dung :: Embedding mất thông tin, không khôi phục nguyên văn được.

## nlp-002 | tfidf
TF-IDF cho điểm cao nhất với loại từ nào?
+ Xuất hiện nhiều trong tài liệu này, nhưng hiếm trong cả tập :: TF thưởng tần suất trong tài liệu, IDF giảm điểm từ phổ biến như "là", "the".
- Xuất hiện nhiều trong tất cả các tài liệu, tức là các từ phổ biến nhất :: IDF gần 0 nên điểm thấp.
- Xuất hiện đúng một lần trong cả tập :: IDF cao nhưng TF rất thấp.
- Dài nhất và có nhiều ký tự nhất :: TF-IDF không xét độ dài từ.

## nlp-003 | static-contextual
Word2Vec và BERT khác nhau thế nào với từ "bank" trong "river bank" và "bank account"?
+ Word2Vec cho cùng một vector, BERT cho hai vector khác nhau :: Word2Vec là embedding tĩnh theo từ. BERT tính theo ngữ cảnh của câu.
- Word2Vec cho hai vector khác nhau, BERT cho cùng một vector :: Đảo ngược.
- Cả hai cho cùng một vector, vì cùng một từ :: BERT phụ thuộc ngữ cảnh.
- Cả hai cho hai vector khác nhau, vì khác câu :: Word2Vec chỉ là bảng tra, không xét câu.

## nlp-004 | cosine
Hai embedding đã chuẩn hoá L2 (norm = 1). Quan hệ giữa cosine similarity, dot product và khoảng cách Euclid?
+ Cosine bằng dot product, và cả ba cho cùng một thứ hạng :: ‖a − b‖² = 2 − 2·a·b, nên khoảng cách nhỏ nhất ứng với dot product lớn nhất.
- Cosine bằng dot product, nhưng Euclid cho thứ hạng khác :: Với norm = 1, Euclid là hàm giảm của dot product nên thứ hạng giống nhau.
- Cả ba cho ba thứ hạng khác nhau :: Chỉ có thể khi vector chưa chuẩn hoá.
- Cosine bằng Euclid, còn dot product thì khác :: Cosine và Euclid là hai đại lượng khác nhau.

## nlp-007 | sentence-bert
Vì sao dùng Sentence-BERT (bi-encoder) để tìm câu giống nhau trong 100.000 câu, thay vì đưa từng cặp vào BERT?
+ Mỗi câu chỉ encode một lần, sau đó chỉ so vector :: 100.000 lần forward thay vì khoảng 5 tỷ cặp. Cross-encoder chính xác hơn nhưng không mở rộng được.
- Sentence-BERT luôn chính xác hơn cross-encoder trên từng cặp :: Thường ngược lại: cross-encoder chính xác hơn vì các token hai câu tương tác trực tiếp.
- BERT không nhận được hai câu cùng lúc :: BERT nhận được, dùng [SEP] để ngăn cách.
- Sentence-BERT không cần train, chỉ cần lấy [CLS] :: Nó được fine-tune bằng siamese network. [CLS] thô cho kết quả kém.

## nlp-008 | mean-pooling
Khi mean pooling các token để ra embedding câu, lỗi phổ biến là gì?
+ Tính cả token padding vào trung bình :: Embedding của cùng một câu sẽ đổi theo câu dài nhất trong batch. Phải nhân với attention mask và chia cho số token thật.
- Bỏ token [CLS] ra khỏi phép trung bình :: Có hay không có [CLS] ảnh hưởng rất nhỏ.
- Lấy trung bình ở lớp cuối thay vì lớp đầu :: Lớp cuối là lựa chọn phổ biến và hợp lý.
- Chuẩn hoá L2 sau khi lấy trung bình :: Đó là bước nên làm nếu dùng dot product.

## nlp-019 | word2vec-neg
Skip-gram với negative sampling train cái gì?
+ Phân biệt cặp (từ, ngữ cảnh) thật với cặp ghép ngẫu nhiên :: Thay softmax trên cả vocab bằng vài phép logistic. Từ negative được lấy theo tần suất mũ 0,75.
- Đoán từ bị che dựa trên toàn bộ câu ở cả hai phía :: Đó là MLM.
- Đoán từ ở giữa từ trung bình các từ ngữ cảnh quanh nó :: Đó là CBOW.
- Phân tích ma trận đồng xuất hiện thành tích hai ma trận :: Đó là GloVe/LSA.

## nlp-020 | fasttext
FastText xử lý từ chưa thấy lúc train thế nào?
+ Cộng vector của các n-gram ký tự trong từ đó :: Hữu ích với ngôn ngữ biến hình và lỗi chính tả. Word2Vec thì không có vector cho từ lạ.
- Trả vector bằng 0, giống Word2Vec với từ ngoài vocab :: FastText hơn Word2Vec ở chính điểm này.
- Tìm từ gần nhất theo khoảng cách Levenshtein rồi dùng vector đó :: Không có bước tra từ gần giống.
- Chạy một mạng BERT nhỏ để suy ra nghĩa từ ngữ cảnh :: FastText là embedding tĩnh.

## nlp-021 | sbert-loss
MultipleNegativesRankingLoss trong sentence-transformers cần dữ liệu dạng nào?
+ Chỉ cần cặp câu tương đồng, câu khác trong batch làm negative :: Vì vậy batch lớn tốt hơn, và phải tránh hai cặp cùng nghĩa trong một batch.
- Cặp câu kèm điểm tương đồng liên tục từ 0 tới 5 :: Đó là CosineSimilarityLoss trên STS.
- Bộ ba câu có nhãn quan hệ entailment, neutral, contradiction :: Đó là SoftmaxLoss trên NLI.
- Câu đơn lẻ không nhãn, và model tự đoán chủ đề của câu :: Không phải contrastive có cặp.

## nlp-022 | simcse
SimCSE không giám sát tạo cặp positive bằng cách nào?
+ Đưa cùng một câu qua model hai lần, với dropout khác nhau :: Hai embedding hơi khác nhau của cùng một câu là một cặp positive.
- Dịch câu sang ngôn ngữ khác rồi lấy bản dịch làm cặp :: Đó là cặp song ngữ, cần model dịch.
- Lấy hai câu đứng liền nhau trong cùng một đoạn văn bản :: Đó là ý tưởng của Skip-Thought/NSP.
- Thay ngẫu nhiên vài từ bằng từ đồng nghĩa trong từ điển :: Đó là augmentation rời rạc, bài báo cho thấy kém hơn.

## nlp-023 | anisotropy
Embedding câu lấy từ BERT chưa fine-tune: cosine giữa hai câu bất kỳ thường rất cao (ví dụ 0,8). Vì sao?
+ Vector dồn về một vùng hẹp của không gian (anisotropy) :: Vì vậy cosine kém phân biệt. Contrastive learning hoặc whitening làm vector trải đều hơn.
- Mọi câu tiếng Anh đều có nghĩa gần giống nhau với BERT :: Vấn đề là hình học của không gian, không phải nghĩa.
- Cosine của vector 768 chiều luôn lớn hơn 0,8 theo toán học :: Vector ngẫu nhiên nhiều chiều có cosine gần 0.
- BERT đã chuẩn hoá L2 nên mọi vector đều trùng nhau :: BERT không chuẩn hoá L2, và cùng norm không có nghĩa là trùng.

## nlp-024 | matryoshka
Matryoshka embedding cho phép làm gì?
+ Cắt lấy vài trăm chiều đầu mà vẫn giữ phần lớn chất lượng :: Loss được tính cùng lúc ở nhiều độ dài (ví dụ 768, 256, 64). Cắt xong phải chuẩn hoá L2 lại.
- Ghép embedding của nhiều model thành một vector dài hơn :: Đó là concatenation.
- Khôi phục văn bản gốc từ embedding qua từng lớp giải mã :: Embedding không giải mã được như vậy.
- Lưu embedding ở dạng nhị phân để giảm bộ nhớ 32 lần :: Đó là binary quantization. Hai cách kết hợp được.

# Keyphrase extraction

## nlp-005 | keyphrase-types
Extractive và generative keyphrase extraction khác nhau thế nào?
+ Extractive chỉ lấy cụm từ có trong văn bản, generative có thể tạo cụm mới :: Extractive không thể "bịa" cụm từ, nhưng bỏ lỡ chủ đề không được viết ra nguyên văn.
- Extractive tạo cụm từ mới, generative chỉ lấy cụm có trong văn bản :: Đảo ngược.
- Extractive cần nhãn, generative thì không cần nhãn :: Cả hai đều có biến thể có giám sát và không giám sát.
- Extractive dùng cho văn bản ngắn, generative dùng cho văn bản dài :: Độ dài không phải tiêu chí phân biệt.

## nlp-009 | f1-at-k
Tài liệu có 5 keyphrase đúng. Model trả top 10, trong đó 4 cụm đúng. F1@10 là bao nhiêu?
+ 0,53 :: P@10 = 4/10 = 0,4 và R@10 = 4/5 = 0,8. F1 = 2·0,4·0,8/1,2 ≈ 0,533.
- 0,80 :: Đó là recall@10.
- 0,40 :: Đó là precision@10.
- 0,60 :: Đó là trung bình cộng của P và R, không phải trung bình điều hoà.
> F1@k bị chặn trên: với 5 nhãn, P@10 không thể quá 0,5 nên F1@10 tối đa khoảng 0,67. So sánh giữa các dataset phải lưu ý điều này.

## nlp-010 | joint-loss
Một model keyphrase train cùng lúc hai head: classification (cụm này có phải keyphrase?) và ranking bằng pairwise hinge loss. Hinge loss làm gì?
+ Phạt khi điểm của keyphrase không cao hơn cụm khác ít nhất một margin :: max(0, margin − s⁺ + s⁻). Chỉ quan tâm thứ tự tương đối, không quan tâm xác suất tuyệt đối.
- Phạt khi xác suất của keyphrase khác với nhãn 0/1 trong dữ liệu train, bất kể thứ tự :: Đó là cross-entropy của head classification.
- Phạt khi keyphrase nằm quá xa đầu văn bản :: Hinge loss không xét vị trí.
- Phạt khi hai keyphrase có nội dung trùng nhau :: Đó là việc của bước lọc trùng (diversity), không phải loss này.
> Khi margin đã đạt, gradient bằng 0: cặp dễ không đóng góp vào việc học.

## nlp-012 | aggregation
Gộp điểm keyphrase từ nhiều đoạn bằng tổng (sum) hay lớn nhất (max) khác nhau thế nào?
+ Sum ưu tiên cụm lặp lại ở nhiều đoạn, max ưu tiên cụm có một lần điểm rất cao :: Sum hợp khi sự lặp lại nói lên chủ đề, nhưng thiên về tài liệu dài và phần chồng lấp.
- Sum ưu tiên cụm có một lần điểm rất cao, max ưu tiên cụm lặp lại nhiều :: Đảo ngược.
- Hai cách luôn cho cùng thứ hạng, chỉ khác thang điểm :: Thứ hạng có thể khác nhau rõ rệt.
- Sum chỉ dùng được khi các đoạn không chồng lấp :: Vẫn dùng được, chỉ cần để ý cụm bị đếm hai lần.

## nlp-013 | stemming
Stemming và lemmatization khác nhau thế nào?
+ Stemming cắt đuôi theo quy tắc, lemmatization đưa về dạng từ điển :: "studies" → "studi" (stem) và "study" (lemma). Stemming nhanh hơn, lemmatization chính xác hơn.
- Stemming đưa về dạng từ điển, lemmatization cắt đuôi theo quy tắc :: Đảo ngược.
- Stemming dùng cho tiếng Anh, lemmatization dùng cho tiếng Pháp :: Cả hai có cho nhiều ngôn ngữ.
- Stemming tách từ thành subword, lemmatization ghép subword lại :: Đó là việc của tokenizer.

## nlp-016 | domain-generalization
Train riêng trên từng dataset cho kết quả tốt trên chính nó nhưng kém trên dataset khác. Train gộp thì ổn định hơn. Vì sao?
+ Model đơn lẻ học đặc điểm riêng của dataset, dữ liệu đa dạng buộc nó học quy luật chung :: Phong cách nhãn, độ dài, vị trí keyphrase là "đường tắt" riêng từng tập.
- Train gộp có nhiều tham số hơn nên biểu diễn tốt hơn, nên ghi nhớ được nhiều quy luật của từng tập cùng lúc :: Kiến trúc như nhau, số tham số không đổi.
- Train riêng lẻ luôn bị underfitting vì thiếu epoch :: Kết quả tốt trên chính nó chứng tỏ không underfit.
- Train gộp làm rò rỉ dữ liệu test giữa các dataset :: Không, miễn là chia train/test đúng trong từng dataset.
> Khi gộp dataset lệch kích thước (260.000 so với 500), cần cân nhắc cách lấy mẫu để dataset lớn không lấn át.

## nlp-017 | position-bias
Keyphrase trong tin tức và bài báo khoa học thường nằm ở đầu tài liệu. Tận dụng điều này có rủi ro gì?
+ Kém đi trên loại tài liệu không theo cấu trúc đó :: Trọng số vị trí là một prior học từ tập đánh giá. Email, biên bản họp hoặc hợp đồng có thể khác, nên cần kiểm tra lại.
- Model không thể trích cụm từ ở cuối tài liệu nữa :: Chỉ tăng trọng số đoạn đầu, cụm ở cuối vẫn có thể được chọn.
- Latency tăng gấp đôi vì phải xử lý đoạn đầu hai lần :: Chỉ nhân điểm số, không chạy lại model.
- Không có rủi ro, vì mọi văn bản đều nói ý chính trước :: Giả định này sai với nhiều loại văn bản.

## nlp-025 | jointkpe-ngram
Model keyphrase xét mọi n-gram tới 5 từ trong đoạn 512 từ. Khoảng bao nhiêu ứng viên?
+ Khoảng 2.550 :: 512 + 511 + 510 + 509 + 508 = 2.550. Vì vậy lớp chấm điểm phải nhẹ.
- 512 :: Chỉ đếm unigram.
- Khoảng 131.000 :: Đó là mọi đoạn con ở mọi độ dài (512·513/2).
- 5 :: Đó là số độ dài khác nhau.

## nlp-026 | cnn-ngram
Dùng CNN kernel size n trên hidden state của BERT để tạo biểu diễn n-gram. Vì sao hợp lý?
+ Mỗi vị trí của kernel n gộp đúng n token liền nhau :: Một bộ kernel cho mỗi n từ 1 tới 5, chạy song song và dùng chung trọng số ở mọi vị trí.
- CNN nhìn được toàn bộ tài liệu nên bù cho giới hạn của BERT :: CNN chỉ nhìn cục bộ. Ngữ cảnh rộng đến từ BERT.
- CNN tự đếm được tần suất xuất hiện của n-gram trong bài :: Phải gộp riêng các lần xuất hiện (ví dụ max pooling).
- BERT không cho ra vector ở từng token nên phải dùng CNN :: BERT cho một vector mỗi token.

## nlp-027 | dup-occurrence
Cùng một cụm từ xuất hiện 6 lần trong đoạn văn. JointKPE xử lý điểm của nó thế nào?
+ Lấy điểm cao nhất trong các lần xuất hiện :: Max pooling theo cụm từ. Cộng dồn sẽ thiên vị cụm lặp nhiều.
- Giữ cả 6 điểm và trả về 6 kết quả giống hệt nhau :: Danh sách sẽ đầy cụm trùng lặp.
- Chỉ tính lần xuất hiện đầu tiên và bỏ qua phần còn lại :: Lần đầu chưa chắc có ngữ cảnh tốt nhất.
- Chia điểm cho 6 để phạt cụm từ bị lặp lại quá nhiều :: Phạt chính những cụm quan trọng.

## nlp-028 | yake-rake
Phương pháp không giám sát nào dựa trên đồ thị đồng xuất hiện của từ?
+ TextRank :: Từ là nút, cạnh nối các từ cùng cửa sổ, chấm bằng PageRank.
- YAKE :: Dựa trên đặc trưng thống kê: vị trí, viết hoa, tần suất, độ lan toả.
- KeyBERT :: So cosine giữa embedding của cụm từ và của cả tài liệu.
- TF-IDF :: Dựa trên tần suất, không có đồ thị.

## nlp-029 | mmr
Top keyphrase toàn cụm gần giống nhau ("neural network", "neural networks", "deep neural network"). MMR xử lý thế nào?
+ Trừ điểm cụm giống với những cụm đã được chọn :: MMR = λ·sim(cụm, tài liệu) − (1−λ)·max sim(cụm, đã chọn). λ nhỏ thì đa dạng hơn.
- Gộp các cụm giống nhau thành một rồi cộng điểm của chúng :: Đó là khử trùng lặp bằng stemming hoặc clustering.
- Chọn ngẫu nhiên một cụm trong mỗi nhóm có điểm gần nhau :: MMR deterministic.
- Tăng số kết quả trả về để có chỗ cho những cụm khác :: Không loại được cụm trùng.

## nlp-030 | exact-match-eval
Chấm keyphrase bằng exact match sau khi stemming. Hạn chế chính?
+ Cụm đúng nghĩa nhưng khác từ vẫn bị tính là sai :: "ML" và "machine learning". Ngoài ra nhãn của tác giả thường thiếu, nên F1 thực tế bị đánh giá thấp.
- Cụm sai vẫn được tính đúng nếu có cùng số từ với nhãn :: Phải trùng từng stem.
- Không tính được khi tài liệu có nhiều hơn 10 keyphrase :: Tính được với mọi số lượng.
- Stemming làm mọi cụm từ trở nên giống hệt nhau :: Stemming chỉ gộp biến thể của cùng một từ.

# Văn bản dài

## nlp-011 | sliding-window
Xử lý tài liệu dài bằng sliding window có overlap. Overlap có tác dụng gì?
+ Tránh cắt đôi cụm từ hoặc mất ngữ cảnh ở ranh giới đoạn :: Thông tin ở ranh giới sẽ nằm trọn trong ít nhất một đoạn. Đổi lại phải tính nhiều đoạn hơn.
- Giảm tổng số đoạn cần đưa qua model :: Overlap làm tăng số đoạn.
- Tăng số token mà model nhìn được trong một lần, vượt qua giới hạn 512 :: Mỗi đoạn vẫn tối đa 512 token.
- Đảm bảo mỗi cụm từ chỉ xuất hiện đúng một lần :: Ngược lại, cụm trong phần chồng lấp xuất hiện hai lần, phải gộp điểm.

## nlp-031 | window-count
Tài liệu 2.000 từ, cửa sổ 400 từ, overlap 100 từ. Cần bao nhiêu cửa sổ?
+ 7 :: Bước nhảy 300. ⌈(2.000 − 400)/300⌉ + 1 = ⌈5,33⌉ + 1 = 7.
- 5 :: Đó là khi không overlap.
- 20 :: Đó là 2.000/100, nhầm overlap với bước nhảy.
- 6 :: Quên phần dư ở cuối tài liệu.

## nlp-032 | offset
Cắt tài liệu thành các đoạn 512 token bằng Hugging Face tokenizer. Tham số nào giúp ánh xạ dự đoán về đúng vị trí ký tự?
+ `return_offsets_mapping=True`, kèm `return_overflowing_tokens` :: Cho (start, end) theo ký tự của từng token. Chỉ có ở fast tokenizer. `stride` là số token chồng lấp.
- `padding="max_length"`, kèm `truncation=True` cho mọi đoạn :: Chỉ điều khiển độ dài.
- `add_special_tokens=False`, kèm cộng dồn độ dài các token :: Cộng độ dài token sai khi có `##`, khoảng trắng hoặc chuẩn hoá Unicode.
- `return_token_type_ids=True`, kèm số thứ tự của từng đoạn :: Đó là segment ID.

# Clustering

## nlp-006 | kmeans
k-means lặp lại hai bước nào?
+ Gán điểm vào tâm gần nhất, rồi tính lại tâm bằng trung bình cụm :: Lặp tới khi không đổi. Mỗi bước không làm tăng tổng bình phương khoảng cách trong cụm.
- Gộp hai cụm gần nhất, rồi tính lại khoảng cách giữa các cụm :: Đó là agglomerative clustering.
- Tìm điểm có nhiều hàng xóm, rồi mở rộng cụm từ điểm đó :: Đó là DBSCAN.
- Tính xác suất thuộc cụm, rồi cập nhật mean và covariance :: Đó là EM cho Gaussian mixture. k-means là phiên bản gán cứng.

## nlp-014 | choose-k
Không biết trước số cụm và dữ liệu có nhiều điểm nhiễu. Thuật toán nào phù hợp?
+ HDBSCAN :: Tìm cụm theo mật độ, tự xác định số cụm và gán nhãn nhiễu (−1) cho điểm lạc.
- k-means :: Phải cho trước k, và ép mọi điểm nhiễu vào một cụm.
- Gaussian mixture model :: Cũng cần số thành phần, và giả định cụm hình ellipse.
- k-nearest neighbors :: Đó là thuật toán có giám sát, không phải clustering.
> Pipeline kiểu BERTopic: embedding → UMAP giảm chiều → HDBSCAN → c-TF-IDF để đặt tên cụm.

## nlp-015 | silhouette
Silhouette score gần 1 nghĩa là gì?
+ Điểm nằm gần cụm của mình và xa cụm lân cận :: s = (b − a)/max(a, b), với a là khoảng cách trung bình trong cụm, b là tới cụm gần nhất khác.
- Điểm nằm đúng ở ranh giới giữa hai cụm :: Đó là khi s gần 0.
- Điểm có khả năng bị gán sai cụm :: Đó là khi s âm.
- Cụm khớp hoàn toàn với nhãn thật :: Silhouette không dùng nhãn. So với nhãn thì dùng ARI hoặc NMI.

## nlp-018 | multilingual-clusters
Clustering 1 triệu embedding tin mạng xã hội cho ra các cụm theo NGÔN NGỮ thay vì theo chủ đề. Nên làm gì?
+ Dùng embedding đa ngôn ngữ được căn chỉnh theo nghĩa, hoặc cluster trong từng ngôn ngữ :: Model chưa căn chỉnh thì ngôn ngữ là hướng biến thiên lớn nhất. Model train với cặp câu song ngữ kéo câu cùng nghĩa lại gần.
- Tăng số cụm k cho tới khi các chủ đề tách ra, rồi gộp thủ công các cụm trùng chủ đề ở những ngôn ngữ khác nhau :: Sẽ được cụm chủ đề, nhưng bị nhân bản theo từng ngôn ngữ.
- Chuyển từ cosine sang khoảng cách Euclid :: Với vector chuẩn hoá, hai cái cho thứ hạng giống nhau.
- Xoá hết stop word rồi tính lại embedding :: Ngôn ngữ vẫn lộ ra ở mọi từ còn lại.

## nlp-033 | kmeans-init
k-means++ cải tiến bước nào của k-means?
+ Khởi tạo tâm: chọn tâm mới với xác suất tỷ lệ bình phương khoảng cách :: Tâm ban đầu rải xa nhau, nên ít rơi vào nghiệm cục bộ tệ và hội tụ nhanh hơn.
- Gán điểm: mỗi điểm thuộc nhiều cụm với các mức độ khác nhau :: Đó là soft/fuzzy clustering.
- Cập nhật tâm: dùng median thay cho mean để bền với outlier :: Đó là k-medians.
- Chọn k: tự tăng số cụm cho tới khi inertia không giảm nữa :: Vẫn phải cho trước k.

## nlp-034 | kmeans-cosine
Muốn cluster embedding theo cosine bằng k-means thông thường (Euclid) thì làm gì?
+ Chuẩn hoá L2 mọi vector trước khi chạy :: Với vector đơn vị, ‖a−b‖² = 2 − 2cos. Đúng hơn nữa là spherical k-means, chuẩn hoá cả tâm.
- Trừ mỗi vector cho giá trị lớn nhất trong vector đó :: Không biến Euclid thành cosine.
- Bình phương từng phần tử của vector trước khi chạy :: Làm mất dấu, méo không gian.
- Không thể làm, bắt buộc phải đổi sang thuật toán DBSCAN :: Chuẩn hoá là đủ.

## nlp-035 | dbscan
Trong DBSCAN, điểm "core" là gì?
+ Có ít nhất `min_samples` điểm trong bán kính `eps`, tính cả nó :: Border point nằm trong eps của một core. Còn lại là nhiễu.
- Nằm gần tâm cụm nhất trong số các điểm của cụm :: DBSCAN không có tâm cụm.
- Có khoảng cách trung bình tới mọi điểm khác nhỏ nhất :: Đó là medoid.
- Được chọn ngẫu nhiên để bắt đầu mở rộng một cụm mới :: Phải thoả điều kiện mật độ.

## nlp-036 | umap-before
Vì sao hay giảm chiều bằng UMAP trước khi chạy HDBSCAN trên embedding 768 chiều?
+ Ở nhiều chiều, mật độ khó phân biệt nên HDBSCAN gán đa số là nhiễu :: Thường giảm còn 5–15 chiều để cluster. 2 chiều chỉ nên dùng để vẽ hình.
- HDBSCAN chỉ nhận dữ liệu hai chiều theo cài đặt của thư viện :: Nhận được nhiều chiều.
- UMAP tự gán nhãn cụm nên HDBSCAN chỉ việc đặt tên cụm :: UMAP không cluster.
- Để khôi phục khoảng cách tuyệt đối đã mất ở embedding gốc :: UMAP không giữ khoảng cách tuyệt đối.

## nlp-037 | cluster-eval
Có nhãn chủ đề cho 500 bài. Metric nào so cụm với nhãn mà không cần khớp tên cụm?
+ Adjusted Rand Index :: Xét từng cặp mẫu có cùng cụm hay không, hiệu chỉnh ngẫu nhiên. NMI cũng dùng được.
- Accuracy tính trực tiếp giữa mã cụm và mã nhãn :: Mã cụm là tuỳ ý, hoán đổi mã làm accuracy vô nghĩa.
- Silhouette score tính trên embedding của 500 bài :: Không dùng nhãn.
- Inertia, tổng bình phương khoảng cách tới tâm cụm :: Không dùng nhãn, và luôn giảm khi tăng k.

## nlp-038 | incremental
Luồng tin mới liên tục, cần gán vào cụm có sẵn mà không chạy lại toàn bộ. Cách đơn giản?
+ So với tâm cụm, gán nếu đủ gần, không thì mở cụm mới :: Cần ngưỡng, cập nhật tâm theo trung bình động, và định kỳ cluster lại để gộp cụm trôi.
- Chạy lại k-means từ đầu với khởi tạo ngẫu nhiên mỗi phút :: Đắt, và mã cụm thay đổi liên tục.
- Gán mọi tin mới vào cụm lớn nhất để cụm luôn ổn định :: Cụm đó sẽ thành thùng rác.
- Đợi đủ một triệu tin mới rồi mới bắt đầu gán lần đầu :: Mất tính thời gian thực.
