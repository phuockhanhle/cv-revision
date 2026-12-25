# Embeddings, keyphrase extraction, clustering

## nlp-001 | 1 | embedding
Embedding của văn bản là gì?
+ Vector số dày đặc, trong đó văn bản gần nghĩa thì nằm gần nhau :: Nhờ vậy có thể so sánh ngữ nghĩa bằng khoảng cách hoặc cosine.
- Vector thưa đếm số lần xuất hiện của từng từ :: Đó là bag-of-words.
- Mã định danh duy nhất của từng văn bản :: Đó là ID hoặc hash, không mang ý nghĩa.
- Bản nén của văn bản, giải nén ra được nguyên văn khi cần đọc lại nội dung :: Embedding mất thông tin, không khôi phục nguyên văn được.

## nlp-002 | 1 | tfidf
TF-IDF cho điểm cao nhất với loại từ nào?
+ Xuất hiện nhiều trong tài liệu này, nhưng hiếm trong cả tập :: TF thưởng tần suất trong tài liệu, IDF giảm điểm từ phổ biến như "là", "the".
- Xuất hiện nhiều trong tất cả các tài liệu, tức là các từ phổ biến nhất :: IDF gần 0 nên điểm thấp.
- Xuất hiện đúng một lần trong cả tập :: IDF cao nhưng TF rất thấp.
- Dài nhất và có nhiều ký tự nhất :: TF-IDF không xét độ dài từ.

## nlp-003 | 1 | static-contextual
Word2Vec và BERT khác nhau thế nào với từ "bank" trong "river bank" và "bank account"?
+ Word2Vec cho cùng một vector, BERT cho hai vector khác nhau :: Word2Vec là embedding tĩnh theo từ. BERT tính theo ngữ cảnh của câu.
- Word2Vec cho hai vector khác nhau, BERT cho cùng một vector :: Đảo ngược.
- Cả hai cho cùng một vector, vì cùng một từ :: BERT phụ thuộc ngữ cảnh.
- Cả hai cho hai vector khác nhau, vì khác câu :: Word2Vec chỉ là bảng tra, không xét câu.

## nlp-004 | 1 | cosine
Hai embedding đã chuẩn hoá L2 (norm = 1). Quan hệ giữa cosine similarity, dot product và khoảng cách Euclid?
+ Cosine bằng dot product, và cả ba cho cùng một thứ hạng :: ‖a − b‖² = 2 − 2·a·b, nên khoảng cách nhỏ nhất ứng với dot product lớn nhất.
- Cosine bằng dot product, nhưng Euclid cho thứ hạng khác :: Với norm = 1, Euclid là hàm giảm của dot product nên thứ hạng giống nhau.
- Cả ba cho ba thứ hạng khác nhau :: Chỉ có thể khi vector chưa chuẩn hoá.
- Cosine bằng Euclid, còn dot product thì khác :: Cosine và Euclid là hai đại lượng khác nhau.

## nlp-005 | 1 | keyphrase-types
Extractive và generative keyphrase extraction khác nhau thế nào?
+ Extractive chỉ lấy cụm từ có trong văn bản, generative có thể tạo cụm mới :: Extractive không thể "bịa" cụm từ, nhưng bỏ lỡ chủ đề không được viết ra nguyên văn.
- Extractive tạo cụm từ mới, generative chỉ lấy cụm có trong văn bản :: Đảo ngược.
- Extractive cần nhãn, generative thì không cần nhãn :: Cả hai đều có biến thể có giám sát và không giám sát.
- Extractive dùng cho văn bản ngắn, generative dùng cho văn bản dài :: Độ dài không phải tiêu chí phân biệt.

## nlp-006 | 1 | kmeans
k-means lặp lại hai bước nào?
+ Gán điểm vào tâm gần nhất, rồi tính lại tâm bằng trung bình cụm :: Lặp tới khi không đổi. Mỗi bước không làm tăng tổng bình phương khoảng cách trong cụm.
- Gộp hai cụm gần nhất, rồi tính lại khoảng cách giữa các cụm :: Đó là agglomerative clustering.
- Tìm điểm có nhiều hàng xóm, rồi mở rộng cụm từ điểm đó :: Đó là DBSCAN.
- Tính xác suất thuộc cụm, rồi cập nhật mean và covariance :: Đó là EM cho Gaussian mixture. k-means là phiên bản gán cứng.

## nlp-007 | 2 | sentence-bert
Vì sao dùng Sentence-BERT (bi-encoder) để tìm câu giống nhau trong 100.000 câu, thay vì đưa từng cặp vào BERT?
+ Mỗi câu chỉ encode một lần, sau đó chỉ so vector :: 100.000 lần forward thay vì khoảng 5 tỷ cặp. Cross-encoder chính xác hơn nhưng không mở rộng được.
- Sentence-BERT luôn chính xác hơn cross-encoder trên từng cặp :: Thường ngược lại: cross-encoder chính xác hơn vì các token hai câu tương tác trực tiếp.
- BERT không nhận được hai câu cùng lúc :: BERT nhận được, dùng [SEP] để ngăn cách.
- Sentence-BERT không cần train, chỉ cần lấy [CLS] :: Nó được fine-tune bằng siamese network. [CLS] thô cho kết quả kém.

## nlp-008 | 2 | mean-pooling
Khi mean pooling các token để ra embedding câu, lỗi phổ biến là gì?
+ Tính cả token padding vào trung bình :: Embedding của cùng một câu sẽ đổi theo câu dài nhất trong batch. Phải nhân với attention mask và chia cho số token thật.
- Bỏ token [CLS] ra khỏi phép trung bình :: Có hay không có [CLS] ảnh hưởng rất nhỏ.
- Lấy trung bình ở lớp cuối thay vì lớp đầu :: Lớp cuối là lựa chọn phổ biến và hợp lý.
- Chuẩn hoá L2 sau khi lấy trung bình :: Đó là bước nên làm nếu dùng dot product.

## nlp-009 | 2 | f1-at-k
Tài liệu có 5 keyphrase đúng. Model trả top 10, trong đó 4 cụm đúng. F1@10 là bao nhiêu?
+ 0,53 :: P@10 = 4/10 = 0,4 và R@10 = 4/5 = 0,8. F1 = 2·0,4·0,8/1,2 ≈ 0,533.
- 0,80 :: Đó là recall@10.
- 0,40 :: Đó là precision@10.
- 0,60 :: Đó là trung bình cộng của P và R, không phải trung bình điều hoà.
> F1@k bị chặn trên: với 5 nhãn, P@10 không thể quá 0,5 nên F1@10 tối đa khoảng 0,67. So sánh giữa các dataset phải lưu ý điều này.

## nlp-010 | 2 | joint-loss
Một model keyphrase train cùng lúc hai head: classification (cụm này có phải keyphrase?) và ranking bằng pairwise hinge loss. Hinge loss làm gì?
+ Phạt khi điểm của keyphrase không cao hơn cụm khác ít nhất một margin :: max(0, margin − s⁺ + s⁻). Chỉ quan tâm thứ tự tương đối, không quan tâm xác suất tuyệt đối.
- Phạt khi xác suất của keyphrase khác với nhãn 0/1 trong dữ liệu train, bất kể thứ tự :: Đó là cross-entropy của head classification.
- Phạt khi keyphrase nằm quá xa đầu văn bản :: Hinge loss không xét vị trí.
- Phạt khi hai keyphrase có nội dung trùng nhau :: Đó là việc của bước lọc trùng (diversity), không phải loss này.
> Khi margin đã đạt, gradient bằng 0: cặp dễ không đóng góp vào việc học.

## nlp-011 | 2 | sliding-window
Xử lý tài liệu dài bằng sliding window có overlap. Overlap có tác dụng gì?
+ Tránh cắt đôi cụm từ hoặc mất ngữ cảnh ở ranh giới đoạn :: Thông tin ở ranh giới sẽ nằm trọn trong ít nhất một đoạn. Đổi lại phải tính nhiều đoạn hơn.
- Giảm tổng số đoạn cần đưa qua model :: Overlap làm tăng số đoạn.
- Tăng số token mà model nhìn được trong một lần, vượt qua giới hạn 512 :: Mỗi đoạn vẫn tối đa 512 token.
- Đảm bảo mỗi cụm từ chỉ xuất hiện đúng một lần :: Ngược lại, cụm trong phần chồng lấp xuất hiện hai lần, phải gộp điểm.

## nlp-012 | 2 | aggregation
Gộp điểm keyphrase từ nhiều đoạn bằng tổng (sum) hay lớn nhất (max) khác nhau thế nào?
+ Sum ưu tiên cụm lặp lại ở nhiều đoạn, max ưu tiên cụm có một lần điểm rất cao :: Sum hợp khi sự lặp lại nói lên chủ đề, nhưng thiên về tài liệu dài và phần chồng lấp.
- Sum ưu tiên cụm có một lần điểm rất cao, max ưu tiên cụm lặp lại nhiều :: Đảo ngược.
- Hai cách luôn cho cùng thứ hạng, chỉ khác thang điểm :: Thứ hạng có thể khác nhau rõ rệt.
- Sum chỉ dùng được khi các đoạn không chồng lấp :: Vẫn dùng được, chỉ cần để ý cụm bị đếm hai lần.

## nlp-013 | 2 | stemming
Stemming và lemmatization khác nhau thế nào?
+ Stemming cắt đuôi theo quy tắc, lemmatization đưa về dạng từ điển :: "studies" → "studi" (stem) và "study" (lemma). Stemming nhanh hơn, lemmatization chính xác hơn.
- Stemming đưa về dạng từ điển, lemmatization cắt đuôi theo quy tắc :: Đảo ngược.
- Stemming dùng cho tiếng Anh, lemmatization dùng cho tiếng Pháp :: Cả hai có cho nhiều ngôn ngữ.
- Stemming tách từ thành subword, lemmatization ghép subword lại :: Đó là việc của tokenizer.

## nlp-014 | 2 | choose-k
Không biết trước số cụm và dữ liệu có nhiều điểm nhiễu. Thuật toán nào phù hợp?
+ HDBSCAN :: Tìm cụm theo mật độ, tự xác định số cụm và gán nhãn nhiễu (−1) cho điểm lạc.
- k-means :: Phải cho trước k, và ép mọi điểm nhiễu vào một cụm.
- Gaussian mixture model :: Cũng cần số thành phần, và giả định cụm hình ellipse.
- k-nearest neighbors :: Đó là thuật toán có giám sát, không phải clustering.
> Pipeline kiểu BERTopic: embedding → UMAP giảm chiều → HDBSCAN → c-TF-IDF để đặt tên cụm.

## nlp-015 | 2 | silhouette
Silhouette score gần 1 nghĩa là gì?
+ Điểm nằm gần cụm của mình và xa cụm lân cận :: s = (b − a)/max(a, b), với a là khoảng cách trung bình trong cụm, b là tới cụm gần nhất khác.
- Điểm nằm đúng ở ranh giới giữa hai cụm :: Đó là khi s gần 0.
- Điểm có khả năng bị gán sai cụm :: Đó là khi s âm.
- Cụm khớp hoàn toàn với nhãn thật :: Silhouette không dùng nhãn. So với nhãn thì dùng ARI hoặc NMI.

## nlp-016 | 3 | domain-generalization
Train riêng trên từng dataset cho kết quả tốt trên chính nó nhưng kém trên dataset khác. Train gộp thì ổn định hơn. Vì sao?
+ Model đơn lẻ học đặc điểm riêng của dataset, dữ liệu đa dạng buộc nó học quy luật chung :: Phong cách nhãn, độ dài, vị trí keyphrase là "đường tắt" riêng từng tập.
- Train gộp có nhiều tham số hơn nên biểu diễn tốt hơn, nên ghi nhớ được nhiều quy luật của từng tập cùng lúc :: Kiến trúc như nhau, số tham số không đổi.
- Train riêng lẻ luôn bị underfitting vì thiếu epoch :: Kết quả tốt trên chính nó chứng tỏ không underfit.
- Train gộp làm rò rỉ dữ liệu test giữa các dataset :: Không, miễn là chia train/test đúng trong từng dataset.
> Khi gộp dataset lệch kích thước (260.000 so với 500), cần cân nhắc cách lấy mẫu để dataset lớn không lấn át.

## nlp-017 | 3 | position-bias
Keyphrase trong tin tức và bài báo khoa học thường nằm ở đầu tài liệu. Tận dụng điều này có rủi ro gì?
+ Kém đi trên loại tài liệu không theo cấu trúc đó :: Trọng số vị trí là một prior học từ tập đánh giá. Email, biên bản họp hoặc hợp đồng có thể khác, nên cần kiểm tra lại.
- Model không thể trích cụm từ ở cuối tài liệu nữa :: Chỉ tăng trọng số đoạn đầu, cụm ở cuối vẫn có thể được chọn.
- Latency tăng gấp đôi vì phải xử lý đoạn đầu hai lần :: Chỉ nhân điểm số, không chạy lại model.
- Không có rủi ro, vì mọi văn bản đều nói ý chính trước :: Giả định này sai với nhiều loại văn bản.

## nlp-018 | 3 | multilingual-clusters
Clustering 1 triệu embedding tin mạng xã hội cho ra các cụm theo NGÔN NGỮ thay vì theo chủ đề. Nên làm gì?
+ Dùng embedding đa ngôn ngữ được căn chỉnh theo nghĩa, hoặc cluster trong từng ngôn ngữ :: Model chưa căn chỉnh thì ngôn ngữ là hướng biến thiên lớn nhất. Model train với cặp câu song ngữ kéo câu cùng nghĩa lại gần.
- Tăng số cụm k cho tới khi các chủ đề tách ra, rồi gộp thủ công các cụm trùng chủ đề ở những ngôn ngữ khác nhau :: Sẽ được cụm chủ đề, nhưng bị nhân bản theo từng ngôn ngữ.
- Chuyển từ cosine sang khoảng cách Euclid :: Với vector chuẩn hoá, hai cái cho thứ hạng giống nhau.
- Xoá hết stop word rồi tính lại embedding :: Ngôn ngữ vẫn lộ ra ở mọi từ còn lại.
