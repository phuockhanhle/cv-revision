# BM25 và Elasticsearch

## ret-001 | inverted-index
Inverted index trong Elasticsearch lưu gì?
+ Với mỗi từ, danh sách tài liệu chứa từ đó :: Nhờ vậy tìm "khanh" không cần quét mọi tài liệu. Nó còn lưu tần suất và vị trí.
- Với mỗi tài liệu, danh sách từ có trong tài liệu đó :: Đó là forward index.
- Với mỗi tài liệu, một vector embedding dày đặc :: Đó là vector index.
- Với mỗi câu truy vấn, kết quả đã trả về trước đó :: Đó là query cache.

## ret-002 | sparse-dense
Điểm mạnh của BM25 so với dense retrieval?
+ Khớp chính xác tên riêng, mã sản phẩm, từ hiếm :: Embedding dễ làm mờ các chuỗi hiếm. BM25 cũng rẻ, dễ giải thích và không cần train.
- Tìm được tài liệu cùng nghĩa nhưng dùng từ khác :: Đó là điểm mạnh của dense retrieval.
- Hoạt động giữa nhiều ngôn ngữ khác nhau :: BM25 cần trùng từ nên không nối được các ngôn ngữ.
- Hiểu được câu hỏi phủ định và ngữ cảnh :: BM25 chỉ đếm từ.

## ret-007 | bm25-k1
Trong BM25, tham số k1 điều khiển điều gì?
+ Độ bão hoà của tần suất từ :: Từ xuất hiện 20 lần không quan trọng gấp 20 lần so với 1 lần. k1 nhỏ thì bão hoà nhanh.
- Mức chuẩn hoá theo độ dài tài liệu :: Đó là tham số b.
- Trọng số của từ hiếm so với từ phổ biến :: Đó là phần IDF.
- Số kết quả tối đa trả về :: Đó là `size`.
> Mặc định của Elasticsearch: k1 = 1,2 và b = 0,75. Khi b = 0, độ dài tài liệu không còn ảnh hưởng.
@ https://www.elastic.co/guide/en/elasticsearch/reference/current/index-modules-similarity.html

## ret-008 | bm25-tfidf
BM25 cải tiến TF-IDF cổ điển ở hai điểm nào?
+ Tần suất từ có bão hoà, và chuẩn hoá độ dài điều chỉnh được :: Hai điểm này ứng với hai tham số k1 và b.
- Dùng embedding, và hiểu được từ đồng nghĩa :: BM25 vẫn chỉ khớp từ.
- Bỏ phần IDF, và chỉ đếm số từ khớp :: IDF vẫn có trong BM25.
- Xét thứ tự các từ, và khoảng cách giữa chúng trong câu truy vấn của người dùng :: BM25 là bag-of-words. Phrase query mới xét vị trí.

## ret-014 | analyzer
Người dùng tìm "running shoes" mà không ra tài liệu chứa "run shoe". Trong Elasticsearch nên xem phần nào?
+ Analyzer lúc index và lúc search, đặc biệt là stemmer :: Hai phía phải cho ra cùng term. API `_analyze` cho thấy text được tách thành gì.
- Số shard và replica của index cùng cấu hình phân bổ trên các node :: Ảnh hưởng tới hiệu năng và độ bền, không tới việc khớp từ.
- Tham số k1 và b của BM25 :: Chỉ đổi điểm số. Term không khớp thì không có điểm để đổi.
- Kích thước heap của JVM :: Không liên quan tới nội dung khớp.
> Field `text` được phân tích, còn `keyword` giữ nguyên chuỗi, dùng cho filter, sort và aggregation.

## ret-015 | filter-context
Trong bool query của Elasticsearch, `filter` khác `must` thế nào?
+ `filter` không tính điểm và cache được :: Dùng cho điều kiện có/không như ngày, ngôn ngữ, nguồn. `must` có đóng góp vào điểm.
- `filter` tính điểm, `must` thì không :: Đảo ngược.
- `filter` chạy sau khi đã lấy top k :: Đó là `post_filter`.
- `filter` chỉ áp dụng được cho field số :: Dùng được cho mọi loại field.

## ret-022 | bm25-saturation
BM25 với k1 = 1,2, tài liệu dài bằng trung bình. Thành phần TF khi từ xuất hiện 1 lần và 10 lần?
+ 1,0 và 1,96 :: tf·(k1+1)/(tf + k1): 2,2/2,2 = 1 và 22/11,2 ≈ 1,96. Giới hạn trên là k1 + 1 = 2,2. (Elasticsearch bỏ hệ số k1 + 1, thứ hạng không đổi.)
- 1,0 và 10,0 :: Đó là TF tuyến tính, không bão hoà.
- 1,0 và 3,3 :: Đó là 1 + ln(10), TF dạng log.
- 0,5 và 0,75 :: Không khớp với công thức.

## ret-023 | b-effect
Index gồm tiêu đề ngắn và bài báo dài. Đặt b = 0 cho field tiêu đề có ý nghĩa gì?
+ Tắt chuẩn hoá độ dài, tiêu đề ngắn không được cộng điểm nữa :: b = 1 là chuẩn hoá hoàn toàn. Với tiêu đề, chênh lệch 5 hay 8 từ ít có ý nghĩa.
- Tắt IDF, mọi từ trong tiêu đề có trọng số bằng nhau :: IDF không phụ thuộc b.
- Tắt bão hoà, từ lặp lại nhiều lần được cộng điểm mãi :: Bão hoà do k1 điều khiển.
- Tắt tính điểm, tiêu đề chỉ còn được dùng để lọc kết quả :: Muốn vậy dùng filter context.

## ret-024 | text-keyword
Field `brand` cần vừa tìm mờ vừa aggregation theo tên chính xác. Mapping nào đúng?
+ Multi-field: `text` kèm `brand.keyword` kiểu `keyword` :: `text` được analyze để tìm, `keyword` có doc_values để sort và aggregate.
- Chỉ `text`, và bật aggregation trực tiếp trên field đó :: Cần `fielddata`, tốn heap và gom theo từng token chứ không theo tên.
- Chỉ `keyword`, vì nó cũng hỗ trợ tìm kiếm theo từng từ :: `keyword` khớp nguyên chuỗi.
- Hai index riêng, một để tìm kiếm và một để aggregation :: Thừa, và khó giữ đồng bộ.

## ret-025 | term-match
Dùng `term` query với "Meltwater" trên field `text` mà không ra kết quả. Vì sao?
+ `term` không analyze câu truy vấn, còn index đã lowercase thành "meltwater" :: Dùng `match` cho field `text`, `term` cho field `keyword`.
- `term` chỉ chạy được trên field số và field ngày tháng :: Chạy được trên `keyword`.
- `term` cần ít nhất hai từ mới bắt đầu tìm kiếm được :: Không có yêu cầu đó.
- `term` chỉ tìm trong 10 tài liệu đầu tiên của mỗi shard :: `size` giới hạn kết quả trả về, không giới hạn phạm vi tìm.

## ret-026 | refresh
Vừa index xong tài liệu mà search chưa thấy ngay. Vì sao?
+ Tài liệu chỉ tìm được sau refresh, mặc định khoảng mỗi giây :: Elasticsearch là near real-time. GET theo ID thì thấy ngay. Khi nạp dữ liệu lớn, tăng `refresh_interval` hoặc đặt −1.
- Tài liệu phải chờ replica ở mọi node xác nhận xong :: Replica không quyết định việc tìm thấy trên primary.
- Tài liệu phải chờ merge hết segment thành một segment :: Merge chạy nền, không cần để tìm được.
- Tài liệu chỉ tìm được sau khi gọi API `_flush` bằng tay :: Flush là ghi xuống đĩa cho bền vững, khác refresh.

## ret-027 | shards
Vì sao quá nhiều shard nhỏ làm Elasticsearch chậm?
+ Mỗi query chạy trên mọi shard, và mỗi shard tốn heap, metadata :: Khuyến nghị thường gặp là shard cỡ 10–50 GB. Số primary shard không đổi được sau khi tạo (trừ split/shrink/reindex).
- Mỗi shard chỉ chứa tối đa 1.000 tài liệu nên phải nối nhiều :: Giới hạn khoảng 2 tỷ tài liệu mỗi shard.
- Shard nhỏ không dùng được BM25 nên phải quét toàn bộ :: BM25 chạy trên mọi shard.
- Các shard phải khoá lẫn nhau mỗi khi có một câu truy vấn :: Search không khoá shard.

## ret-028 | local-idf
Cùng một tài liệu nhưng điểm BM25 khác nhau tuỳ nó nằm ở shard nào. Vì sao?
+ IDF mặc định được tính theo từng shard :: Với index nhỏ, chênh lệch rõ. Dùng `search_type=dfs_query_then_fetch` hoặc 1 shard khi test.
- Mỗi shard dùng một giá trị k1 và b ngẫu nhiên khác nhau :: k1, b là cấu hình của index.
- Replica luôn cho điểm thấp hơn primary để ưu tiên primary :: Không có quy tắc đó.
- Điểm được cộng thêm số thứ tự của shard để phá thế hoà :: Phá thế hoà theo shard index và doc ID, không đổi điểm.

## ret-029 | deep-pagination
`from: 100000, size: 10` bị lỗi. Cách đúng để duyệt sâu?
+ `search_after` với point-in-time :: Mặc định `from + size` ≤ 10.000. Mỗi shard phải giữ from + size kết quả, nên phân trang sâu rất đắt.
- Tăng số shard để mỗi shard giữ ít kết quả hơn :: Không gỡ được giới hạn 10.000.
- Đặt `size: 0` rồi đọc kết quả từ aggregation :: Aggregation không trả danh sách tài liệu.
- Chuyển mọi điều kiện từ `must` sang `filter` :: Nhanh hơn chút nhưng vẫn bị giới hạn.

## ret-030 | function-score
Muốn ưu tiên bài mới nhưng vẫn theo độ liên quan. Cách phù hợp?
+ `function_score` với decay (`gauss`, `exp`) trên ngày đăng :: Điểm BM25 nhân với hệ số giảm dần theo tuổi. Tham số: `origin`, `scale`, `offset`, `decay`.
- `sort` theo ngày giảm dần, rồi mới tới `_score` :: Độ liên quan chỉ còn dùng để phá thế hoà.
- `filter` chỉ lấy bài trong 24 giờ, bỏ hết các bài cũ :: Mất bài cũ nhưng rất liên quan.
- `boost: 10` cho field ngày trong một `match` query :: Match theo ngày chính xác, không có khái niệm gần.

# Dense retrieval và ANN

## ret-011 | hnsw
HNSW tìm vector gần nhất bằng cách nào?
+ Đi tham lam trên đồ thị nhiều tầng, từ thưa tới dày :: Tầng trên nhảy xa, tầng dưới tinh chỉnh. Độ phức tạp gần logarit, đổi lại kết quả là gần đúng.
- Chia vector thành cụm rồi chỉ quét vài cụm gần nhất :: Đó là IVF.
- Nén vector thành mã ngắn rồi so trên bảng tra :: Đó là product quantization (PQ).
- So câu hỏi với mọi vector trong kho :: Đó là brute force/exact kNN.
> `M`: số cạnh mỗi nút (bộ nhớ). `ef_construction`: chất lượng lúc build. `ef_search`/`num_candidates`: recall đổi lấy latency lúc tìm.

## ret-016 | hard-negative
Khi train bi-encoder cho retrieval, hard negative là gì?
+ Tài liệu trông giống nhưng không trả lời câu hỏi :: Ví dụ top BM25 mà không đúng. Dạy model phân biệt chi tiết tốt hơn negative ngẫu nhiên.
- Tài liệu hoàn toàn khác chủ đề với câu hỏi :: Đó là easy negative, model phân biệt được ngay.
- Tài liệu đúng nhưng khó đọc với con người :: Đó vẫn là positive.
- Tài liệu bị gán nhãn sai là liên quan :: Đó là nhãn nhiễu.
> Cẩn thận false negative: tài liệu bị coi là negative chỉ vì chưa ai gán nhãn nó.

## ret-017 | filtered-ann
Tìm vector kèm filter rất hẹp (chỉ 0,1% tài liệu thoả). Post-filtering có vấn đề gì?
+ Top k lấy trước có thể không còn tài liệu nào sau khi lọc :: Cần filter trong lúc duyệt ANN, hoặc brute force trên tập nhỏ đã lọc.
- Kết quả vẫn đủ k, nhưng thứ hạng bị đảo ngược so với khi không có filter :: Lọc không đảo thứ tự, nó làm thiếu kết quả.
- Filter làm embedding của tài liệu bị thay đổi :: Embedding không đổi.
- ANN phải build lại index cho mỗi filter :: Không cần, các engine hiện đại filter ngay trong lúc duyệt.
> Trong Elasticsearch, `filter` đặt bên trong mệnh đề `knn` được áp dụng trong lúc tìm. Filter ở ngoài thì giống post-filter.

## ret-020 | pq-memory
100 triệu vector 768 chiều float32 cần khoảng bao nhiêu bộ nhớ, chưa tính index?
+ Khoảng 307 GB :: 10⁸ × 768 × 4 byte = 3,07×10¹¹ byte. Vì vậy cần quantization: int8 giảm 4 lần, binary giảm 32 lần.
- Khoảng 77 GB :: Đó là int8 (1 byte mỗi chiều).
- Khoảng 3 GB :: Sai hai bậc độ lớn: đó là 1 triệu vector.
- Khoảng 614 GB :: Đó là float64.
> Cách dùng phổ biến: tìm trên vector nén, rồi chấm lại top ứng viên bằng vector gốc (rescoring).

## ret-031 | hnsw-memory
Vì sao HNSW trong Elasticsearch chậm hẳn khi thiếu RAM?
+ Duyệt đồ thị đọc vector ngẫu nhiên, cần nằm trong page cache :: RAM này ngoài JVM heap. Quantize giúp phần phải giữ trong RAM nhỏ đi.
- Đồ thị được build lại từ đầu mỗi khi có câu truy vấn mới :: Đồ thị được lưu trên đĩa cùng segment.
- Vector được giữ trong JVM heap nên garbage collector dừng máy :: Dữ liệu vector nằm ngoài heap.
- HNSW chuyển sang brute force khi RAM trống dưới một nửa :: Không có cơ chế đó.

## ret-032 | num-candidates
Trong kNN search của Elasticsearch, `num_candidates` và `k` là gì?
+ Số ứng viên xét trên mỗi shard, và số kết quả gần nhất trả về :: Tăng num_candidates thì recall tăng, latency tăng.
- Số kết quả trả về, và số ứng viên xét trên mỗi shard :: Đảo ngược.
- Số cạnh mỗi nút của đồ thị, và số tầng của đồ thị HNSW :: Số cạnh là `m`, đặt lúc tạo index.
- Số câu truy vấn chạy song song, và số shard được phép dùng :: Không liên quan.

## ret-033 | ivf-pq
IVF-PQ: PQ với m = 96 đoạn, 8 bit mỗi đoạn. Vector 768 chiều float32 còn bao nhiêu byte?
+ 96 byte, nén 32 lần :: Mỗi đoạn 8 chiều được thay bằng chỉ số 1 byte của centroid gần nhất. Gốc là 3.072 byte.
- 768 byte, nén 4 lần :: Đó là scalar quantization int8.
- 12 byte, nén 256 lần :: 96 bit thay vì 96 byte.
- 384 byte, nén 8 lần :: Đó là 4 bit mỗi chiều.

## ret-034 | recall-ann
Đo recall@10 của index ANN thế nào?
+ So top 10 của ANN với top 10 của brute force trên cùng truy vấn :: Đây là recall của phép tìm gần đúng, khác với recall theo nhãn liên quan. Phải đo cả hai.
- So top 10 của ANN với nhãn liên quan do con người gán :: Đó là chất lượng retrieval, gộp cả lỗi của embedding.
- So top 10 của ANN với top 10 của BM25 trên cùng truy vấn :: Hai hệ khác nhau, không cái nào là chuẩn.
- Lấy điểm cosine trung bình của 10 kết quả đầu tiên :: Không phải recall.

## ret-035 | e5-prefix
Model E5 yêu cầu thêm "query: " và "passage: " trước văn bản. Quên thì sao?
+ Chất lượng giảm, vì model được train với tiền tố đó :: Lỗi âm thầm. Luôn đọc model card: tiền tố, pooling, chuẩn hoá, độ dài tối đa.
- Model báo lỗi vì thiếu token đặc biệt trong từ vựng :: Tiền tố chỉ là văn bản thường.
- Không sao, vì tiền tố chỉ dùng để ghi log truy vấn :: Tiền tố ảnh hưởng tới embedding.
- Embedding ra sai số chiều nên không ghi vào index được :: Số chiều không đổi.

## ret-036 | model-change
Đổi sang embedding model mới. Việc bắt buộc?
+ Embed lại toàn bộ tài liệu, rồi chuyển qua index mới :: Vector của hai model nằm ở hai không gian khác nhau. Dùng alias để chuyển không gián đoạn.
- Chỉ embed lại câu truy vấn, tài liệu cũ vẫn dùng được :: So vector của hai model là vô nghĩa, kể cả khi cùng số chiều.
- Chỉ embed lại tài liệu được đăng sau ngày đổi model :: Kho sẽ lẫn hai không gian.
- Nhân vector cũ với tỷ số norm của hai model là đủ :: Không gian khác hướng, không chỉ khác độ dài.

## ret-037 | colbert
ColBERT (late interaction) nằm giữa bi-encoder và cross-encoder thế nào?
+ Giữ vector từng token, điểm là tổng max similarity của mỗi token truy vấn :: Tài liệu vẫn tính trước được, chính xác hơn một vector duy nhất. Đổi lại index lớn hơn nhiều.
- Ghép truy vấn với tài liệu rồi đưa qua một encoder duy nhất :: Đó là cross-encoder.
- Lấy trung bình mọi token thành một vector cho mỗi tài liệu :: Đó là bi-encoder.
- Chạy BM25 trước, rồi nhân điểm với cosine của hai vector :: Đó là một kiểu hybrid.

## ret-038 | splade
SPLADE tạo ra loại biểu diễn nào?
+ Vector thưa trên từ vựng, có thêm trọng số cho từ liên quan không xuất hiện :: Vẫn dùng inverted index, mà bắc cầu được từ đồng nghĩa. Lấy từ MLM head của BERT.
- Vector dày 768 chiều như bi-encoder, nhưng được nén xuống 1 bit :: Đó là binary quantization.
- Tập vector cho từng token của tài liệu, lưu trong đồ thị HNSW :: Đó là ColBERT.
- Cây phân cấp các chủ đề, mỗi tài liệu nằm ở một lá của cây :: Không phải SPLADE.

# Hybrid search và rerank

## ret-006 | reranker
Reranker (như Cohere Rerank) thường đặt ở đâu và vì sao?
+ Sau bước retrieve, chấm lại vài chục tới vài trăm ứng viên :: Reranker đọc câu hỏi và tài liệu cùng lúc nên chính xác nhưng chậm, không chạy trên cả kho được.
- Trước bước retrieve, để lọc kho tài liệu :: Chưa có ứng viên thì không có gì để xếp hạng lại.
- Sau bước sinh câu trả lời, để chọn câu hay nhất trong số nhiều câu được sinh ra :: Đó là best-of-n.
- Thay hẳn bước retrieve, chấm mọi tài liệu :: Quá chậm với hàng triệu tài liệu.

## ret-009 | rrf
Vì sao Reciprocal Rank Fusion (RRF) hay được dùng để gộp BM25 và dense?
+ Chỉ dùng thứ hạng, nên không cần đưa hai loại điểm về cùng thang :: score = Σ 1/(k + rank). Điểm BM25 không bị chặn, còn cosine nằm trong [−1, 1].
- Học được trọng số tối ưu giữa hai nguồn từ dữ liệu click :: Đó là learning to rank. RRF không học gì.
- Luôn cho kết quả tốt hơn reranker cross-encoder :: Hai bước bổ sung cho nhau, thường RRF trước rồi rerank sau.
- Chỉ giữ tài liệu xuất hiện ở cả hai danh sách :: Tài liệu ở một danh sách vẫn có điểm. RRF là hợp có trọng số, không phải giao.
> Trong Elasticsearch, `rank_constant` (k) mặc định là 60.
@ https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion

## ret-010 | rrf-calc
Với k = 60, tài liệu A đứng hạng 1 ở BM25 và không có trong dense. Tài liệu B hạng 5 ở cả hai. Ai đứng trên?
+ B, vì 2/65 lớn hơn 1/61 :: 0,0308 so với 0,0164. RRF ưu tiên tài liệu được cả hai nguồn đồng ý.
- A, vì hạng 1 luôn thắng hạng 5 :: Đúng nếu chỉ có một danh sách.
- Bằng nhau, vì RRF chuẩn hoá theo số danh sách :: RRF cộng dồn, không chia trung bình.
- Không so được, vì A thiếu điểm dense :: Danh sách thiếu chỉ đóng góp 0.

## ret-039 | score-norm
Gộp bằng tổng có trọng số α·dense + (1−α)·BM25. Bước bắt buộc trước khi cộng?
+ Chuẩn hoá hai điểm về cùng thang, ví dụ min–max theo từng truy vấn :: Điểm BM25 có thể là 5 hay 40 tuỳ truy vấn. Min–max nhạy với outlier và với số ứng viên.
- Lấy logarit của điểm cosine để nó lớn bằng điểm BM25 :: Cosine có thể âm, log không xác định.
- Bỏ mọi tài liệu chỉ xuất hiện ở một trong hai danh sách :: Mất phần bổ sung lẫn nhau, vốn là lý do dùng hybrid.
- Không cần gì, vì α sẽ tự bù cho chênh lệch thang điểm :: Thang BM25 đổi theo truy vấn nên một α cố định không bù được.

## ret-040 | rerank-latency
Rerank 100 ứng viên mất 200 ms, 25 ứng viên mất 60 ms. Chọn số ứng viên dựa vào đâu?
+ Recall của bước retrieve ở từng k, đối chiếu với ngân sách latency :: Nếu recall@25 đã gần recall@100 thì 75 ứng viên thêm chỉ tốn thời gian.
- Luôn dùng 100, vì nhiều ứng viên hơn thì luôn tốt hơn :: Có thêm nhiễu, và chậm hơn.
- Điểm trung bình mà reranker trả về cho các ứng viên :: Điểm đó không cho biết có bỏ sót hay không.
- Số tài liệu tối đa mà context window của LLM chứa được :: Đó là số tài liệu SAU rerank.

## ret-041 | rerank-score
Dùng điểm của reranker làm ngưỡng "không có tài liệu liên quan" thì cần lưu ý gì?
+ Phải chọn ngưỡng trên dữ liệu của mình, điểm không phải xác suất chuẩn :: Phân bố điểm thay đổi theo loại truy vấn, ngôn ngữ và phiên bản model.
- Điểm trên 0,5 luôn là liên quan với mọi truy vấn và mọi model :: Không có đảm bảo như vậy.
- Không dùng điểm được, vì reranker chỉ trả về thứ tự :: Các API rerank thường trả cả điểm.
- Phải cộng điểm với cosine của bước retrieve rồi mới so ngưỡng :: Không bắt buộc, và khác thang.

# Metric cho retrieval

## ret-005 | recall-at-k
Có 4 tài liệu liên quan. Top 10 chứa 3 trong số đó. Recall@10 và precision@10?
+ Recall 0,75 và precision 0,3 :: Recall = 3/4, precision = 3/10.
- Recall 0,3 và precision 0,75 :: Đảo ngược.
- Recall 0,75 và precision 0,75 :: Precision chia cho 10 kết quả trả về, không phải 4.
- Recall 0,4 và precision 0,3 :: 4/10 không phải là công thức nào ở đây.

## ret-012 | mrr
Tài liệu đúng đầu tiên đứng ở hạng 1, 2 và 4 trong ba câu hỏi. MRR là bao nhiêu?
+ 0,58 :: (1 + 1/2 + 1/4)/3 = 1,75/3 ≈ 0,583.
- 0,43 :: Đó là 1 chia cho hạng trung bình (7/3), không phải trung bình các nghịch đảo.
- 2,33 :: Đó là hạng trung bình.
- 1,75 :: Quên chia cho số câu hỏi.

## ret-013 | ndcg
nDCG hơn recall@k ở điểm nào?
+ Xét cả thứ tự kết quả và nhiều mức độ liên quan :: Điểm liên quan chia cho log2(hạng + 1), rồi chuẩn hoá theo thứ tự lý tưởng.
- Không cần nhãn liên quan để tính :: Mọi metric này đều cần nhãn.
- Tính được cả tốc độ trả kết quả :: Không metric xếp hạng nào đo latency.
- Đếm được mọi tài liệu liên quan nằm ngoài top k :: Nằm ngoài top k thì nDCG@k không cộng điểm.
> Trong RAG: đo recall@k cho bước retrieve (LLM không dùng được thứ không lấy về), đo nDCG/MRR cho bước rerank.

## ret-021 | hybrid-eval
Bạn thêm reranker và nDCG@10 tăng, nhưng chất lượng câu trả lời của agent không đổi. Giải thích hợp lý nhất?
+ Tài liệu đúng vốn đã nằm trong context, chỉ là thứ tự khác :: Nếu recall ở top k đưa vào prompt không đổi, LLM vẫn thấy cùng thông tin. Reranker có ích hơn khi giảm được k.
- nDCG được tính sai, vì hai metric phải luôn tăng cùng nhau :: Metric thành phần và metric cuối thường không đi cùng nhau.
- Reranker đã làm mất các tài liệu đúng :: Khi đó nDCG đã giảm.
- LLM không đọc được tài liệu đã rerank :: Rerank chỉ đổi thứ tự, không đổi nội dung.

## ret-042 | dcg-compute
Độ liên quan theo thứ hạng là [3, 0, 2]. DCG với công thức rel/log₂(hạng + 1)?
+ 4,0 :: 3/log₂2 + 0 + 2/log₂4 = 3 + 1. Lý tưởng [3, 2, 0] cho 3 + 1,26 = 4,26, nên nDCG ≈ 0,94.
- 5,0 :: Tổng không chiết khấu theo hạng.
- 3,67 :: Chia cho hạng thay vì log.
- 0,94 :: Đó là nDCG, đã chuẩn hoá.

## ret-043 | map
Tài liệu liên quan ở hạng 1, 3, 5 (tổng cộng có 3). Average precision?
+ 0,76 :: (1/1 + 2/3 + 3/5)/3 = 2,267/3 ≈ 0,756.
- 0,60 :: Đó là precision@5.
- 1,00 :: Đó là recall@5, hoặc precision tại hạng 1.
- 0,51 :: Đó là trung bình 1/hạng: (1 + 1/3 + 1/5)/3.

## ret-044 | unjudged
Retriever mới trả nhiều tài liệu chưa từng được gán nhãn. nDCG của nó thấp. Kết luận?
+ Chưa công bằng: tài liệu chưa có nhãn đang bị coi là không liên quan :: Nhãn được gom từ hệ cũ (pooling bias). Cần gán thêm nhãn cho kết quả mới, hoặc báo cáo tỷ lệ chưa có nhãn.
- Retriever mới tệ hơn, vì nDCG luôn là thước đo khách quan :: nDCG chỉ tốt bằng bộ nhãn.
- Retriever mới tốt hơn, vì nó tìm được tài liệu lạ hơn :: Lạ không có nghĩa là liên quan.
- Phải đổi sang MRR, vì MRR không bị ảnh hưởng bởi nhãn thiếu :: MRR cũng dựa vào nhãn.

# RAG

## ret-003 | rag-steps
Thứ tự đúng của một pipeline RAG lúc trả lời?
+ Câu hỏi → retrieve → (rerank) → ghép vào prompt → sinh câu trả lời :: Phần index (chunk, embed, lưu) đã làm offline từ trước.
- Câu hỏi → sinh câu trả lời → retrieve → rerank → sửa câu trả lời :: Có biến thể kiểm chứng sau khi sinh, nhưng không phải RAG cơ bản.
- Câu hỏi → fine-tune model → retrieve → sinh câu trả lời :: Không fine-tune ở mỗi câu hỏi.
- Câu hỏi → chunk toàn bộ kho tài liệu → embed → sinh câu trả lời :: Chunk và embed lại toàn kho mỗi câu hỏi thì quá chậm.

## ret-004 | chunking
Chunk quá lớn trong RAG gây ra vấn đề gì?
+ Embedding trộn nhiều ý nên khó khớp câu hỏi cụ thể, prompt lại dài :: Một vector phải đại diện cho nhiều chủ đề. Chunk quá nhỏ thì ngược lại, mất ngữ cảnh.
- Embedding quá cụ thể nên chỉ khớp đúng một câu hỏi và bỏ lỡ mọi câu hỏi khác :: Đó gần với vấn đề của chunk quá nhỏ.
- Index có quá nhiều vector nên tốn bộ nhớ :: Chunk lớn cho ít vector hơn.
- BM25 không còn tính điểm được :: Vẫn tính được, có chuẩn hoá theo độ dài.
> Điểm khởi đầu hay dùng: 200–500 token, overlap 10–20%, cắt theo cấu trúc (tiêu đề, đoạn). Rồi đo bằng recall@k trên dữ liệu của mình.

## ret-018 | rag-debug
Câu trả lời RAG sai. Bước chẩn đoán đầu tiên?
+ Xem đoạn đúng có nằm trong context đã retrieve không :: Nếu không: lỗi ở retrieval (chunk, query, k). Nếu có: lỗi ở generation (prompt, thứ tự, model).
- Đổi sang LLM lớn hơn rồi thử lại :: Không giúp nếu context thiếu thông tin.
- Tăng temperature để có câu trả lời đa dạng hơn :: Thường làm sai nhiều hơn.
- Fine-tune LLM trên toàn bộ tài liệu :: Đắt, và chưa biết lỗi nằm ở đâu.

## ret-019 | query-transform
Người dùng hỏi tiếp: "Thế còn năm ngoái thì sao?". Retrieval trả kết quả vô nghĩa. Cách sửa?
+ Viết lại câu hỏi thành câu độc lập, dựa trên lịch sử hội thoại :: Ví dụ "Doanh thu của X năm 2025 là bao nhiêu?". Retriever không thấy lịch sử nên câu truy vấn phải tự đủ nghĩa.
- Tăng k từ 10 lên 100 :: Truy vấn vẫn vô nghĩa, chỉ có thêm kết quả sai.
- Giảm kích thước chunk xuống một câu và tăng phần chồng lấp giữa các chunk :: Không giải quyết việc thiếu chủ thể.
- Dùng HNSW với `ef_search` lớn hơn :: Tìm chính xác hơn cho một truy vấn sai.
> Các kỹ thuật cùng họ: multi-query, HyDE (sinh câu trả lời giả rồi embed), tách câu hỏi nhiều phần.

## ret-045 | contextual-chunk
Chunk "Doanh thu tăng 3% so với quý trước" retrieve kém. Cách bổ sung hiệu quả lúc index?
+ Thêm ngữ cảnh vào chunk: tên công ty, kỳ báo cáo, tiêu đề mục :: Chunk tách khỏi tài liệu nên mất chủ thể. Có thể sinh tự động bằng LLM (contextual retrieval).
- Giảm chunk xuống từng câu để embedding tập trung hơn nữa :: Câu càng ngắn càng thiếu ngữ cảnh.
- Lặp lại câu đó nhiều lần trong chunk để tăng điểm BM25 :: Không thêm từ khoá còn thiếu.
- Tăng số chiều embedding từ 768 lên 3.072 cho chính xác hơn :: Thông tin không có trong text thì embedding không tạo ra được.

## ret-046 | parent-doc
Kỹ thuật parent-document (small-to-big) retrieval là gì?
+ Tìm bằng chunk nhỏ, đưa vào prompt đoạn cha lớn hơn :: Chunk nhỏ khớp chính xác, đoạn cha đủ ngữ cảnh để LLM trả lời.
- Tìm bằng cả tài liệu, đưa vào prompt chunk nhỏ nhất :: Embedding cả tài liệu thì loãng.
- Tìm trong tài liệu cũ trước, rồi mới tới tài liệu mới :: Không liên quan tới thời gian.
- Tìm bằng model nhỏ, trả lời bằng model lớn hơn nhiều :: Đó là phân tầng model.

## ret-047 | citations
Cách kiểm tra trích dẫn của câu trả lời RAG một cách tự động?
+ Với từng ý, kiểm tra đoạn được trích có suy ra ý đó không (NLI hoặc judge) :: Đo cả hai chiều: ý nào cũng có trích dẫn (recall) và trích dẫn nào cũng đúng (precision).
- Kiểm tra số trích dẫn bằng đúng số câu trong câu trả lời :: Đủ số lượng không có nghĩa là đúng.
- Kiểm tra ID được trích có tồn tại trong context là đủ rồi :: Cần, nhưng ID thật vẫn có thể không ủng hộ ý đó.
- Kiểm tra cosine giữa câu trả lời và câu hỏi vượt mức 0,8 :: Đo độ liên quan với câu hỏi, không đo căn cứ.

## ret-048 | long-vs-rag
Context window 1 triệu token đã có. Vì sao vẫn cần retrieval?
+ Chi phí và latency mỗi câu hỏi, kho dữ liệu lớn hơn, và độ chính xác giảm khi nhiều nhiễu :: 1 triệu token cũng chỉ khoảng vài nghìn trang.
- Vì LLM không đọc được văn bản dài hơn 8.000 token :: Đọc được.
- Vì API cấm gửi cùng một tài liệu quá một lần mỗi ngày :: Không có quy định đó.
- Vì retrieval làm LLM thông minh hơn về mặt suy luận :: Retrieval cung cấp thông tin, không đổi khả năng suy luận.
