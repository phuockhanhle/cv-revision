# Search, retrieval, RAG

## ret-001 | 1 | inverted-index
Inverted index trong Elasticsearch lưu gì?
+ Với mỗi từ, danh sách tài liệu chứa từ đó :: Nhờ vậy tìm "khanh" không cần quét mọi tài liệu. Nó còn lưu tần suất và vị trí.
- Với mỗi tài liệu, danh sách từ có trong tài liệu đó :: Đó là forward index.
- Với mỗi tài liệu, một vector embedding dày đặc :: Đó là vector index.
- Với mỗi câu truy vấn, kết quả đã trả về trước đó :: Đó là query cache.

## ret-002 | 1 | sparse-dense
Điểm mạnh của BM25 so với dense retrieval?
+ Khớp chính xác tên riêng, mã sản phẩm, từ hiếm :: Embedding dễ làm mờ các chuỗi hiếm. BM25 cũng rẻ, dễ giải thích và không cần train.
- Tìm được tài liệu cùng nghĩa nhưng dùng từ khác :: Đó là điểm mạnh của dense retrieval.
- Hoạt động giữa nhiều ngôn ngữ khác nhau :: BM25 cần trùng từ nên không nối được các ngôn ngữ.
- Hiểu được câu hỏi phủ định và ngữ cảnh :: BM25 chỉ đếm từ.

## ret-003 | 1 | rag-steps
Thứ tự đúng của một pipeline RAG lúc trả lời?
+ Câu hỏi → retrieve → (rerank) → ghép vào prompt → sinh câu trả lời :: Phần index (chunk, embed, lưu) đã làm offline từ trước.
- Câu hỏi → sinh câu trả lời → retrieve → rerank → sửa câu trả lời :: Có biến thể kiểm chứng sau khi sinh, nhưng không phải RAG cơ bản.
- Câu hỏi → fine-tune model → retrieve → sinh câu trả lời :: Không fine-tune ở mỗi câu hỏi.
- Câu hỏi → chunk toàn bộ kho tài liệu → embed → sinh câu trả lời :: Chunk và embed lại toàn kho mỗi câu hỏi thì quá chậm.

## ret-004 | 1 | chunking
Chunk quá lớn trong RAG gây ra vấn đề gì?
+ Embedding trộn nhiều ý nên khó khớp câu hỏi cụ thể, prompt lại dài :: Một vector phải đại diện cho nhiều chủ đề. Chunk quá nhỏ thì ngược lại, mất ngữ cảnh.
- Embedding quá cụ thể nên chỉ khớp đúng một câu hỏi và bỏ lỡ mọi câu hỏi khác :: Đó gần với vấn đề của chunk quá nhỏ.
- Index có quá nhiều vector nên tốn bộ nhớ :: Chunk lớn cho ít vector hơn.
- BM25 không còn tính điểm được :: Vẫn tính được, có chuẩn hoá theo độ dài.
> Điểm khởi đầu hay dùng: 200–500 token, overlap 10–20%, cắt theo cấu trúc (tiêu đề, đoạn). Rồi đo bằng recall@k trên dữ liệu của mình.

## ret-005 | 1 | recall-at-k
Có 4 tài liệu liên quan. Top 10 chứa 3 trong số đó. Recall@10 và precision@10?
+ Recall 0,75 và precision 0,3 :: Recall = 3/4, precision = 3/10.
- Recall 0,3 và precision 0,75 :: Đảo ngược.
- Recall 0,75 và precision 0,75 :: Precision chia cho 10 kết quả trả về, không phải 4.
- Recall 0,4 và precision 0,3 :: 4/10 không phải là công thức nào ở đây.

## ret-006 | 1 | reranker
Reranker (như Cohere Rerank) thường đặt ở đâu và vì sao?
+ Sau bước retrieve, chấm lại vài chục tới vài trăm ứng viên :: Reranker đọc câu hỏi và tài liệu cùng lúc nên chính xác nhưng chậm, không chạy trên cả kho được.
- Trước bước retrieve, để lọc kho tài liệu :: Chưa có ứng viên thì không có gì để xếp hạng lại.
- Sau bước sinh câu trả lời, để chọn câu hay nhất trong số nhiều câu được sinh ra :: Đó là best-of-n.
- Thay hẳn bước retrieve, chấm mọi tài liệu :: Quá chậm với hàng triệu tài liệu.

## ret-007 | 2 | bm25-k1
Trong BM25, tham số k1 điều khiển điều gì?
+ Độ bão hoà của tần suất từ :: Từ xuất hiện 20 lần không quan trọng gấp 20 lần so với 1 lần. k1 nhỏ thì bão hoà nhanh.
- Mức chuẩn hoá theo độ dài tài liệu :: Đó là tham số b.
- Trọng số của từ hiếm so với từ phổ biến :: Đó là phần IDF.
- Số kết quả tối đa trả về :: Đó là `size`.
> Mặc định của Elasticsearch: k1 = 1,2 và b = 0,75. Khi b = 0, độ dài tài liệu không còn ảnh hưởng.
@ https://www.elastic.co/guide/en/elasticsearch/reference/current/index-modules-similarity.html

## ret-008 | 2 | bm25-tfidf
BM25 cải tiến TF-IDF cổ điển ở hai điểm nào?
+ Tần suất từ có bão hoà, và chuẩn hoá độ dài điều chỉnh được :: Hai điểm này ứng với hai tham số k1 và b.
- Dùng embedding, và hiểu được từ đồng nghĩa :: BM25 vẫn chỉ khớp từ.
- Bỏ phần IDF, và chỉ đếm số từ khớp :: IDF vẫn có trong BM25.
- Xét thứ tự các từ, và khoảng cách giữa chúng trong câu truy vấn của người dùng :: BM25 là bag-of-words. Phrase query mới xét vị trí.

## ret-009 | 2 | rrf
Vì sao Reciprocal Rank Fusion (RRF) hay được dùng để gộp BM25 và dense?
+ Chỉ dùng thứ hạng, nên không cần đưa hai loại điểm về cùng thang :: score = Σ 1/(k + rank). Điểm BM25 không bị chặn, còn cosine nằm trong [−1, 1].
- Học được trọng số tối ưu giữa hai nguồn từ dữ liệu click :: Đó là learning to rank. RRF không học gì.
- Luôn cho kết quả tốt hơn reranker cross-encoder :: Hai bước bổ sung cho nhau, thường RRF trước rồi rerank sau.
- Chỉ giữ tài liệu xuất hiện ở cả hai danh sách :: Tài liệu ở một danh sách vẫn có điểm. RRF là hợp có trọng số, không phải giao.
> Trong Elasticsearch, `rank_constant` (k) mặc định là 60.
@ https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion

## ret-010 | 2 | rrf-calc
Với k = 60, tài liệu A đứng hạng 1 ở BM25 và không có trong dense. Tài liệu B hạng 5 ở cả hai. Ai đứng trên?
+ B, vì 2/65 lớn hơn 1/61 :: 0,0308 so với 0,0164. RRF ưu tiên tài liệu được cả hai nguồn đồng ý.
- A, vì hạng 1 luôn thắng hạng 5 :: Đúng nếu chỉ có một danh sách.
- Bằng nhau, vì RRF chuẩn hoá theo số danh sách :: RRF cộng dồn, không chia trung bình.
- Không so được, vì A thiếu điểm dense :: Danh sách thiếu chỉ đóng góp 0.

## ret-011 | 2 | hnsw
HNSW tìm vector gần nhất bằng cách nào?
+ Đi tham lam trên đồ thị nhiều tầng, từ thưa tới dày :: Tầng trên nhảy xa, tầng dưới tinh chỉnh. Độ phức tạp gần logarit, đổi lại kết quả là gần đúng.
- Chia vector thành cụm rồi chỉ quét vài cụm gần nhất :: Đó là IVF.
- Nén vector thành mã ngắn rồi so trên bảng tra :: Đó là product quantization (PQ).
- So câu hỏi với mọi vector trong kho :: Đó là brute force/exact kNN.
> `M`: số cạnh mỗi nút (bộ nhớ). `ef_construction`: chất lượng lúc build. `ef_search`/`num_candidates`: recall đổi lấy latency lúc tìm.

## ret-012 | 2 | mrr
Tài liệu đúng đầu tiên đứng ở hạng 1, 2 và 4 trong ba câu hỏi. MRR là bao nhiêu?
+ 0,58 :: (1 + 1/2 + 1/4)/3 = 1,75/3 ≈ 0,583.
- 0,43 :: Đó là 1 chia cho hạng trung bình (7/3), không phải trung bình các nghịch đảo.
- 2,33 :: Đó là hạng trung bình.
- 1,75 :: Quên chia cho số câu hỏi.

## ret-013 | 2 | ndcg
nDCG hơn recall@k ở điểm nào?
+ Xét cả thứ tự kết quả và nhiều mức độ liên quan :: Điểm liên quan chia cho log2(hạng + 1), rồi chuẩn hoá theo thứ tự lý tưởng.
- Không cần nhãn liên quan để tính :: Mọi metric này đều cần nhãn.
- Tính được cả tốc độ trả kết quả :: Không metric xếp hạng nào đo latency.
- Đếm được mọi tài liệu liên quan nằm ngoài top k :: Nằm ngoài top k thì nDCG@k không cộng điểm.
> Trong RAG: đo recall@k cho bước retrieve (LLM không dùng được thứ không lấy về), đo nDCG/MRR cho bước rerank.

## ret-014 | 2 | analyzer
Người dùng tìm "running shoes" mà không ra tài liệu chứa "run shoe". Trong Elasticsearch nên xem phần nào?
+ Analyzer lúc index và lúc search, đặc biệt là stemmer :: Hai phía phải cho ra cùng term. API `_analyze` cho thấy text được tách thành gì.
- Số shard và replica của index cùng cấu hình phân bổ trên các node :: Ảnh hưởng tới hiệu năng và độ bền, không tới việc khớp từ.
- Tham số k1 và b của BM25 :: Chỉ đổi điểm số. Term không khớp thì không có điểm để đổi.
- Kích thước heap của JVM :: Không liên quan tới nội dung khớp.
> Field `text` được phân tích, còn `keyword` giữ nguyên chuỗi, dùng cho filter, sort và aggregation.

## ret-015 | 2 | filter-context
Trong bool query của Elasticsearch, `filter` khác `must` thế nào?
+ `filter` không tính điểm và cache được :: Dùng cho điều kiện có/không như ngày, ngôn ngữ, nguồn. `must` có đóng góp vào điểm.
- `filter` tính điểm, `must` thì không :: Đảo ngược.
- `filter` chạy sau khi đã lấy top k :: Đó là `post_filter`.
- `filter` chỉ áp dụng được cho field số :: Dùng được cho mọi loại field.

## ret-016 | 2 | hard-negative
Khi train bi-encoder cho retrieval, hard negative là gì?
+ Tài liệu trông giống nhưng không trả lời câu hỏi :: Ví dụ top BM25 mà không đúng. Dạy model phân biệt chi tiết tốt hơn negative ngẫu nhiên.
- Tài liệu hoàn toàn khác chủ đề với câu hỏi :: Đó là easy negative, model phân biệt được ngay.
- Tài liệu đúng nhưng khó đọc với con người :: Đó vẫn là positive.
- Tài liệu bị gán nhãn sai là liên quan :: Đó là nhãn nhiễu.
> Cẩn thận false negative: tài liệu bị coi là negative chỉ vì chưa ai gán nhãn nó.

## ret-017 | 3 | filtered-ann
Tìm vector kèm filter rất hẹp (chỉ 0,1% tài liệu thoả). Post-filtering có vấn đề gì?
+ Top k lấy trước có thể không còn tài liệu nào sau khi lọc :: Cần filter trong lúc duyệt ANN, hoặc brute force trên tập nhỏ đã lọc.
- Kết quả vẫn đủ k, nhưng thứ hạng bị đảo ngược so với khi không có filter :: Lọc không đảo thứ tự, nó làm thiếu kết quả.
- Filter làm embedding của tài liệu bị thay đổi :: Embedding không đổi.
- ANN phải build lại index cho mỗi filter :: Không cần, các engine hiện đại filter ngay trong lúc duyệt.
> Trong Elasticsearch, `filter` đặt bên trong mệnh đề `knn` được áp dụng trong lúc tìm. Filter ở ngoài thì giống post-filter.

## ret-018 | 3 | rag-debug
Câu trả lời RAG sai. Bước chẩn đoán đầu tiên?
+ Xem đoạn đúng có nằm trong context đã retrieve không :: Nếu không: lỗi ở retrieval (chunk, query, k). Nếu có: lỗi ở generation (prompt, thứ tự, model).
- Đổi sang LLM lớn hơn rồi thử lại :: Không giúp nếu context thiếu thông tin.
- Tăng temperature để có câu trả lời đa dạng hơn :: Thường làm sai nhiều hơn.
- Fine-tune LLM trên toàn bộ tài liệu :: Đắt, và chưa biết lỗi nằm ở đâu.

## ret-019 | 3 | query-transform
Người dùng hỏi tiếp: "Thế còn năm ngoái thì sao?". Retrieval trả kết quả vô nghĩa. Cách sửa?
+ Viết lại câu hỏi thành câu độc lập, dựa trên lịch sử hội thoại :: Ví dụ "Doanh thu của X năm 2025 là bao nhiêu?". Retriever không thấy lịch sử nên câu truy vấn phải tự đủ nghĩa.
- Tăng k từ 10 lên 100 :: Truy vấn vẫn vô nghĩa, chỉ có thêm kết quả sai.
- Giảm kích thước chunk xuống một câu và tăng phần chồng lấp giữa các chunk :: Không giải quyết việc thiếu chủ thể.
- Dùng HNSW với `ef_search` lớn hơn :: Tìm chính xác hơn cho một truy vấn sai.
> Các kỹ thuật cùng họ: multi-query, HyDE (sinh câu trả lời giả rồi embed), tách câu hỏi nhiều phần.

## ret-020 | 3 | pq-memory
100 triệu vector 768 chiều float32 cần khoảng bao nhiêu bộ nhớ, chưa tính index?
+ Khoảng 307 GB :: 10⁸ × 768 × 4 byte = 3,07×10¹¹ byte. Vì vậy cần quantization: int8 giảm 4 lần, binary giảm 32 lần.
- Khoảng 77 GB :: Đó là int8 (1 byte mỗi chiều).
- Khoảng 3 GB :: Sai hai bậc độ lớn: đó là 1 triệu vector.
- Khoảng 614 GB :: Đó là float64.
> Cách dùng phổ biến: tìm trên vector nén, rồi chấm lại top ứng viên bằng vector gốc (rescoring).

## ret-021 | 3 | hybrid-eval
Bạn thêm reranker và nDCG@10 tăng, nhưng chất lượng câu trả lời của agent không đổi. Giải thích hợp lý nhất?
+ Tài liệu đúng vốn đã nằm trong context, chỉ là thứ tự khác :: Nếu recall ở top k đưa vào prompt không đổi, LLM vẫn thấy cùng thông tin. Reranker có ích hơn khi giảm được k.
- nDCG được tính sai, vì hai metric phải luôn tăng cùng nhau :: Metric thành phần và metric cuối thường không đi cùng nhau.
- Reranker đã làm mất các tài liệu đúng :: Khi đó nDCG đã giảm.
- LLM không đọc được tài liệu đã rerank :: Rerank chỉ đổi thứ tự, không đổi nội dung.
