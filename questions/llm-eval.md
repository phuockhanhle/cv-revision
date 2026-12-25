# Các loại đánh giá

## ev-001 | deterministic
Kiểm tra "agent có gọi đúng tool `search` với `lang = fr` không" nên dùng loại evaluator nào?
+ Deterministic (so khớp bằng code) :: Có đáp án rõ ràng nên code vừa rẻ, vừa nhanh, vừa ổn định.
- LLM-as-a-judge :: Dùng được nhưng tốn tiền và có nhiễu, không cần khi so khớp được bằng code.
- BLEU score :: Đo độ trùng n-gram của văn bản, không phải lời gọi hàm.
- Người dùng bấm thích hoặc không thích :: Tín hiệu quá xa, không chỉ ra được tool nào sai.
> Quy tắc: kiểm tra được bằng code thì dùng code. Chỉ dùng LLM judge cho thứ cần phán đoán.

## ev-003 | golden-set
Golden dataset để đánh giá nên được xây từ đâu trước tiên?
+ Câu hỏi thật của người dùng và các lỗi đã gặp, có đáp án được kiểm tra :: Phản ánh đúng phân phối thật. Vài chục tới vài trăm ca tốt đã rất hữu ích.
- Câu hỏi do chính model đang được đánh giá sinh ra và tự trả lời, để có thật nhiều ca :: Model sẽ được chấm trên thế mạnh và lỗi của chính nó.
- Benchmark công khai như MMLU :: Đo năng lực chung của model, không đo sản phẩm của bạn.
- Các câu hỏi mà hệ thống đã trả lời đúng :: Chỉ có ca dễ, không phát hiện được gì.

## ev-005 | regression
Bạn sửa prompt để vá một lỗi. Vì sao phải chạy lại toàn bộ bộ đánh giá?
+ Sửa một chỗ có thể làm hỏng những ca trước đây vẫn đúng :: Prompt ảnh hưởng toàn cục. Đây là regression test cho hệ thống LLM.
- Bộ đánh giá hết hạn sau mỗi lần đổi prompt, nên điểm số cũ và ca test cũ đều bị xoá :: Bộ dữ liệu vẫn dùng được, chỉ có kết quả cũ là không còn.
- Để model học thêm từ bộ đánh giá :: Đánh giá không cập nhật trọng số.
- Để có đủ số lần gọi API theo hợp đồng :: Không phải lý do kỹ thuật.

## ev-013 | bleu
Vì sao BLEU và ROUGE không hợp để chấm câu trả lời của trợ lý AI?
+ Chỉ đo trùng từ với đáp án mẫu, câu đúng mà diễn đạt khác bị điểm thấp :: Ngược lại, "doanh thu không tăng" và "doanh thu tăng" trùng gần hết từ mà trái nghĩa.
- Cần GPU lớn nên quá đắt để chạy thường xuyên trên bộ đánh giá có hàng nghìn câu trả lời :: Chúng rất rẻ, chỉ đếm n-gram.
- Chỉ hoạt động với tiếng Anh :: Dùng được với ngôn ngữ khác nếu tokenize phù hợp.
- Cho điểm khác nhau mỗi lần chạy :: Chúng hoàn toàn deterministic.

## ev-017 | online-offline
Đánh giá offline và online bổ sung cho nhau thế nào?
+ Offline chặn lỗi trước khi deploy, online cho thấy hành vi trên traffic thật :: Online gồm A/B test, feedback, lấy mẫu trace để judge chấm. Lỗi tìm thấy online được thêm vào bộ offline.
- Offline đo trên traffic thật, online đo trên bộ dữ liệu cố định đã gán nhãn từ trước :: Đảo ngược.
- Có đánh giá offline tốt thì không cần online :: Bộ offline không bao giờ phủ hết câu hỏi thật.
- Online chỉ để đo latency, offline chỉ để đo chất lượng :: Cả hai đo được nhiều thứ.

## ev-018 | coverage
Bộ đánh giá 100 câu, tất cả là câu hỏi mà hệ thống trả lời được. Thiếu loại ca nào?
+ Câu không có đáp án, câu mơ hồ, và câu ngoài phạm vi :: Hệ thống phải biết nói "không tìm thấy". Không có loại này thì prompt "luôn trả lời" sẽ thắng.
- Câu thật dài trên 10.000 token, để kiểm tra giới hạn context :: Có ích nhưng không phải lỗ hổng lớn nhất.
- Câu dễ hơn, để điểm trung bình phản ánh trải nghiệm tốt :: Không phát hiện thêm lỗi.
- Câu lặp lại y hệt, để kiểm tra model có trả lời giống nhau không :: Đó là chạy lặp, không phải loại ca mới.

## ev-019 | synthetic
Dùng LLM sinh câu hỏi đánh giá từ tài liệu. Thiên lệch điển hình?
+ Câu hỏi dùng lại từ ngữ của tài liệu nên retrieval trông quá tốt :: Người thật hỏi ngắn, thiếu từ khoá, sai chính tả. Nên viết lại theo phong cách truy vấn thật và để người kiểm tra.
- Câu hỏi luôn quá khó nên mọi hệ thống đều đạt điểm thấp :: Thường ngược lại, quá dễ.
- Câu hỏi luôn bằng tiếng Anh dù tài liệu viết bằng tiếng khác :: Chỉ định được ngôn ngữ trong prompt.
- Câu hỏi không bao giờ có đáp án nằm trong tài liệu gốc :: Chúng được sinh từ chính tài liệu đó.

## ev-020 | assertion-types
Câu trả lời phải có số liệu đúng và viết bằng tiếng Pháp. Kết hợp evaluator nào hợp lý?
+ Code so số liệu, thư viện nhận diện ngôn ngữ, judge cho phần diễn đạt :: Mỗi tiêu chí dùng công cụ rẻ và chắc chắn nhất có thể.
- Một judge chấm chung tất cả trên thang điểm từ 1 tới 10 :: Không biết sai ở tiêu chí nào.
- ROUGE so với câu mẫu tiếng Pháp cho tất cả các tiêu chí :: Không bắt được số sai.
- Chỉ cần so số liệu, vì ngôn ngữ thì người dùng tự thấy :: Bỏ một yêu cầu bắt buộc.

# LLM-as-a-judge

## ev-002 | judge
LLM-as-a-judge là gì?
+ Dùng một LLM chấm output của hệ thống theo tiêu chí cho trước :: Mở rộng được việc chấm các câu trả lời mở mà code không so khớp được.
- Dùng một LLM để sinh thêm dữ liệu train :: Đó là synthetic data.
- Dùng một LLM để chọn model nào sẽ trả lời, dựa trên độ khó của câu hỏi :: Đó là routing.
- Dùng con người chấm output của LLM :: Đó là human evaluation.

## ev-006 | position-bias
Judge so sánh câu trả lời A và B thường chọn câu đứng trước. Cách giảm thiên lệch này?
+ Chấm hai lần với thứ tự đổi chỗ, chỉ tính thắng khi hai lần nhất quán :: Đây là position bias. Không nhất quán thì coi là hoà.
- Luôn đặt câu của model mới ở vị trí đầu để judge luôn đọc nó trước tiên và so sánh nhất quán :: Khuếch đại thiên lệch có lợi cho model mới.
- Tăng temperature của judge lên 1,0 :: Thêm nhiễu, không bỏ được thiên lệch.
- Rút ngắn cả hai câu xuống một dòng :: Làm mất nội dung cần chấm.
> Bài báo MT-Bench nêu ba thiên lệch: vị trí (position), thích câu dài (verbosity), và thích output của chính mình (self-enhancement).
@ https://arxiv.org/abs/2306.05685

## ev-007 | judge-validation
Trước khi tin điểm của LLM judge, cần làm gì?
+ So với nhãn của con người trên một mẫu, đo mức đồng thuận :: Dùng precision/recall hoặc Cohen's kappa. Judge cũng là một classifier, và cũng phải được đánh giá.
- Dùng model lớn nhất hiện có thì không cần kiểm tra :: Model lớn vẫn có thiên lệch và có thể hiểu sai tiêu chí.
- Chạy judge nhiều lần rồi kiểm tra điểm có giống nhau không :: Đo độ ổn định, không đo độ đúng. Judge có thể sai một cách ổn định.
- Cho judge tự chấm mức độ tin cậy của chính nó :: Độ tự tin tự báo cáo thường không đáng tin.

## ev-008 | rubric
Prompt nào cho judge thường cho kết quả ổn định hơn?
+ Câu hỏi đạt/không đạt cho từng tiêu chí cụ thể, yêu cầu nêu lý do trước :: Tiêu chí hẹp, có định nghĩa và ví dụ thì ít mơ hồ. Lý do trước điểm giúp judge suy luận.
- Một điểm từ 1 tới 100 cho "chất lượng tổng thể" :: Model không có thang đo nhất quán, 72 và 78 không khác nhau rõ ràng.
- Hỏi "câu trả lời này có tốt không?" không kèm tiêu chí để judge tự do phán đoán :: Mỗi lần judge tự nghĩ ra một tiêu chí khác.
- Yêu cầu điểm trước rồi mới giải thích :: Lý do khi đó chỉ biện minh cho con số đã chọn.

## ev-021 | pairwise-pointwise
Chấm theo cặp (A hay B tốt hơn) hơn chấm điểm từng câu ở đâu?
+ Phân biệt khác biệt nhỏ ổn định hơn, nhưng không cho biết mức tuyệt đối :: Hai câu cùng tệ vẫn có một câu thắng. Số cặp cũng tăng nhanh khi có nhiều hệ thống.
- Cho biết mức tuyệt đối, nhưng kém ổn định hơn chấm từng câu :: Đảo ngược.
- Loại bỏ hoàn toàn position bias và cả verbosity bias :: Position bias chỉ xuất hiện khi so cặp.
- Không cần tiêu chí, vì judge tự biết câu nào là tốt hơn :: Vẫn cần tiêu chí rõ ràng.

## ev-022 | length-control
Prompt mới thắng 65% khi judge so cặp, và câu trả lời dài hơn 40%. Kiểm tra gì trước?
+ Verbosity bias: xem tỷ lệ thắng trên các cặp có độ dài gần nhau :: Hoặc ghi rõ trong rubric rằng dài hơn không phải tốt hơn, rồi so lại với nhãn người.
- Position bias: xem câu dài có luôn được đặt ở vị trí đầu :: Cũng nên làm, nhưng tín hiệu ở đây là độ dài.
- Temperature: chạy lại với temperature bằng 0 cho cả hai prompt :: Không giải thích được chênh lệch độ dài.
- Không cần kiểm tra, vì 65% đã vượt ngưỡng quá bán :: Có thể judge chỉ thích câu dài.

## ev-023 | judge-metrics
Trên 200 ca có nhãn người (20 ca lỗi), judge bắt được 15 ca lỗi và báo nhầm 10 ca tốt. Precision và recall trên lớp "lỗi"?
+ Precision 0,60 và recall 0,75 :: 15/25 và 15/20. Accuracy là 92,5% và che mất điều này.
- Precision 0,75 và recall 0,60 :: Đảo ngược.
- Precision 0,93 và recall 0,93 :: Đó là accuracy: 185/200.
- Precision 0,60 và recall 0,94 :: 0,94 là tỷ lệ ca tốt được chấm đúng: 170/180.

## ev-024 | judge-reference
Khi nào nên đưa đáp án mẫu cho judge?
+ Khi câu hỏi cần kiến thức hoặc tính toán mà judge có thể sai :: Judge chỉ còn việc so nghĩa. Nhớ dặn rằng cách diễn đạt khác vẫn được chấp nhận.
- Không bao giờ, vì judge sẽ chỉ chấm theo độ trùng từ :: Dặn rõ thì judge so theo nghĩa được.
- Khi câu hỏi mở, sáng tạo, có rất nhiều đáp án đều tốt :: Đáp án mẫu lại gây lệch ở loại này.
- Chỉ khi judge là model nhỏ hơn model đang được chấm :: Model lớn cũng sai ở câu khó.

## ev-025 | judge-drift
Điểm đánh giá tụt 5% dù hệ thống không đổi gì. Nguyên nhân cần nghĩ tới?
+ Model làm judge đã được nhà cung cấp cập nhật :: Ghim phiên bản cụ thể của judge, lưu prompt judge theo phiên bản, và giữ một tập nhãn người để kiểm tra lại.
- Golden dataset tự thay đổi theo thời gian trên ổ đĩa :: File không tự đổi. Có đổi thì git sẽ cho thấy.
- Hệ thống tự quên kiến thức sau nhiều lần được đánh giá :: Đánh giá không đổi trọng số.
- Số lượng câu hỏi quá ít nên điểm luôn luôn giảm dần :: Nhiễu đi theo cả hai hướng.

# Đánh giá agent và RAG

## ev-004 | faithfulness
Trong RAG, faithfulness (groundedness) đo điều gì?
+ Mọi ý trong câu trả lời có được context hỗ trợ không :: Câu trả lời có thể đúng ngoài đời mà vẫn không faithful, nếu context không nói điều đó.
- Câu trả lời có trả lời đúng câu hỏi không :: Đó là answer relevance.
- Context lấy về có liên quan tới câu hỏi không :: Đó là context relevance/precision.
- Câu trả lời có đúng ngữ pháp không :: Đó là fluency.

## ev-009 | trajectory
Agent ra đáp án đúng nhưng gọi sai 3 tool trước đó. Chỉ chấm đáp án cuối thì bỏ lỡ điều gì?
+ Đường đi lãng phí hoặc may mắn, dễ hỏng ở ca khác :: Đánh giá trajectory cho thấy chi phí, latency và lỗi tiềm ẩn. Ngược lại, chỉ chấm đường đi thì lại phạt oan cách làm hợp lệ khác.
- Không bỏ lỡ gì, vì đáp án đúng là mục tiêu duy nhất :: Ở production còn có chi phí, độ trễ và độ ổn định.
- Lỗi chính tả trong câu trả lời cuối cùng :: Cái này nằm ở đáp án cuối, không bị bỏ lỡ.
- Số token của system prompt :: Cố định, không phải hành vi của agent.

## ev-010 | tool-args
Chấm tham số tool bằng so khớp chính xác (exact match) hay gây vấn đề gì?
+ Phạt các tham số khác chữ nhưng cùng nghĩa :: Ví dụ query "Tesla news" và "news about Tesla". Nên so chính xác cho enum, ngày, ID, và so mềm cho văn bản tự do.
- Quá dễ dãi, tool sai vẫn được điểm :: Exact match là cách khắt khe nhất.
- Không chạy được trên tham số dạng JSON :: Chạy được sau khi chuẩn hoá thứ tự khoá.
- Cần một LLM lớn để tính :: Ngược lại, chỉ cần code.

## ev-026 | ragas-four
Câu trả lời đúng và có căn cứ, nhưng context có 9/10 đoạn thừa. Metric nào thấp?
+ Context precision :: Không làm sai câu trả lời, nhưng tốn token và dễ gây nhiễu. Sửa bằng rerank hoặc giảm k.
- Faithfulness :: Câu trả lời có căn cứ nên cao.
- Context recall :: Đoạn cần thiết đã có nên cao.
- Answer relevance :: Câu trả lời đúng trọng tâm nên cao.

## ev-027 | claims
Faithfulness thường được tính tự động thế nào?
+ Tách câu trả lời thành từng ý, tính tỷ lệ ý được context hỗ trợ :: 8 ý, 6 ý có căn cứ thì 0,75. Tách ý sai sẽ làm méo điểm.
- Tính cosine giữa embedding câu trả lời và embedding context :: Câu trái nghĩa vẫn có cosine cao.
- Hỏi model đã trả lời xem nó có chắc chắn hay không :: Tự báo cáo không đáng tin.
- Đếm số từ trong câu trả lời có xuất hiện trong context :: Trùng từ không có nghĩa là có căn cứ.

## ev-028 | mock-tools
Đánh giá agent trên dữ liệu thật thay đổi mỗi ngày. Làm sao để kết quả so sánh được?
+ Ghi lại kết quả tool rồi phát lại, hoặc dùng bản dữ liệu đóng băng :: Hạn chế: khi agent gọi tham số khác bản ghi thì cần môi trường giả lập thật sự.
- Chạy cả hai phiên bản cách nhau một tuần để trung bình hoá :: Dữ liệu khác nhau lẫn vào khác biệt của hệ thống.
- Tắt hết tool khi đánh giá để loại bỏ yếu tố thay đổi :: Không còn là đánh giá agent.
- Viết đáp án mẫu mới mỗi ngày cho khớp với dữ liệu mới :: Rất tốn công, và không so được giữa các ngày.

## ev-029 | state-eval
Agent đặt lịch họp. Chấm kết quả cuối thế nào là chắc nhất?
+ Kiểm tra trạng thái cuối trong lịch: đúng người, giờ, và không thừa gì :: Agent có thể nói "đã đặt xong" mà chưa làm. τ-bench chấm theo trạng thái database như vậy.
- Kiểm tra câu trả lời cuối có chứa chữ "đã đặt lịch thành công" :: Chỉ là lời nói.
- Đếm số lần tool lịch được gọi, càng ít lần càng tốt :: Gọi ít vẫn có thể sai giờ.
- Nhờ judge đọc câu trả lời và cho điểm độ lịch sự :: Không kiểm tra hành động.

## ev-030 | pass-k
Agent đạt 80% mỗi lần chạy. Xác suất đạt CẢ 5 lần liên tiếp (pass^5), và ít nhất 1 trong 5 lần (pass@5)?
+ 33% và gần 100% :: 0,8⁵ ≈ 0,328; 1 − 0,2⁵ ≈ 0,9997. Sản phẩm cho người dùng cần nhìn pass^k.
- 80% và 80% :: Lặp lại nhiều lần thì hai con số tách xa nhau.
- Gần 100% và 33% :: Đảo ngược.
- 16% và 100% :: Chia 80 cho 5.

# Thống kê và quy trình

## ev-011 | nondeterminism
Cùng một ca test, agent lúc đúng lúc sai. Nên báo cáo thế nào?
+ Chạy mỗi ca nhiều lần, báo cáo tỷ lệ thành công kèm khoảng tin cậy :: Một lần chạy là một mẫu nhiễu. "pass 3/5" nói nhiều hơn "pass".
- Chạy lại tới khi đúng rồi ghi là đạt :: Kết quả lạc quan giả.
- Bỏ các ca không ổn định khỏi bộ test :: Đó chính là các ca cho thấy hệ thống chưa tin cậy.
- Chỉ chạy một lần với temperature 0 để hết ngẫu nhiên của việc lấy mẫu token khi sinh :: Giảm nhưng không hết, và có thể khác cấu hình production.

## ev-012 | tracing
Langfuse chủ yếu giúp gì cho hệ thống LLM?
+ Ghi lại trace từng bước: prompt, output, tool, latency, chi phí :: Nhờ vậy xem lại được chính xác một câu trả lời sai đi qua những bước nào, và gắn điểm đánh giá vào trace.
- Train và phục vụ LLM mã nguồn mở với tốc độ cao trên nhiều GPU cùng lúc :: Đó là việc của vLLM hoặc các framework train.
- Lưu và tìm kiếm vector embedding :: Đó là vector database.
- Tự động sửa prompt khi có lỗi :: Nó quản lý phiên bản prompt, việc sửa vẫn do bạn quyết định.

## ev-014 | error-analysis
Bộ đánh giá báo tỷ lệ đạt 70%. Bước tiếp theo có giá trị nhất?
+ Đọc các trace bị lỗi, gom thành nhóm lỗi, đếm từng nhóm :: Biết 60% lỗi do retrieval thì biết phải sửa gì. Con số 70% tự nó không chỉ ra hành động.
- Thử lần lượt nhiều model khác nhau cho tới khi điểm tăng :: Có thể may mắn, nhưng không hiểu vì sao hỏng.
- Thêm nhiều metric tự động hơn vào dashboard :: Metric không gắn với nhóm lỗi thật chỉ thêm nhiễu.
- Hạ tiêu chuẩn của judge cho tới khi đạt 90% :: Chỉ làm đẹp con số.

## ev-015 | eval-stats
Prompt A đạt 80/100, prompt B đạt 84/100 trên cùng 100 ca. Trong đó B sửa được 10 ca và làm hỏng 6 ca. Kết luận?
+ Chưa đủ bằng chứng, 10 so với 6 có thể là ngẫu nhiên :: McNemar chỉ xét 16 ca khác nhau. Với p = 0,5, kết quả 10–6 rất bình thường (p hai phía khoảng 0,45).
- B tốt hơn rõ ràng, vì tăng 4 điểm phần trăm :: Với n = 100, sai số chuẩn khoảng 4 điểm.
- A tốt hơn, vì B làm hỏng 6 ca :: B vẫn sửa được nhiều hơn số làm hỏng.
- Không so sánh được, vì cần hai bộ ca test khác nhau :: Cùng một bộ mới là cách so sánh mạnh hơn (paired).

## ev-016 | goodhart
Sau 3 tháng tối ưu prompt theo cùng một bộ đánh giá, điểm tăng đều nhưng người dùng không hài lòng hơn. Giải thích hợp lý nhất?
+ Đã overfit bộ đánh giá, hoặc bộ này không còn giống câu hỏi thật :: Giữ một tập test riêng ít dùng tới, và thường xuyên bổ sung ca mới từ production.
- Người dùng luôn phàn nàn dù chất lượng ra sao :: Bỏ qua tín hiệu quan trọng nhất.
- Judge cho điểm quá thấp nên không thấy được tiến bộ, vì tiêu chí chấm quá khắt khe :: Điểm đang tăng đều.
- Cần tăng số lần chạy mỗi ca để giảm nhiễu :: Giảm nhiễu không sửa được bộ dữ liệu lệch phân phối.

## ev-031 | eval-size
Muốn phát hiện chênh lệch từ 80% lên 85% khi hai hệ thống chạy trên hai tập độc lập (power 80%, α 5%). Mỗi bên cần khoảng?
+ 900 ca :: n ≈ 16·p̄(1−p̄)/δ² = 16·0,825·0,175/0,0025 ≈ 924. So sánh theo cặp trên cùng tập thì cần ít hơn nhiều.
- 50 ca :: Sai số chuẩn khoảng 5,7 điểm, lớn hơn cả hiệu ứng.
- 200 ca :: Chưa đủ, power chỉ khoảng 26%.
- 20.000 ca :: Thừa nhiều, đủ cho chênh lệch khoảng 1 điểm.

## ev-032 | ci-gate
Đưa đánh giá LLM vào CI. Cách nào thực tế?
+ Tập nhỏ, nhanh chạy ở mỗi PR; tập đầy đủ chạy theo lịch hoặc trước release :: Chặn merge bằng các kiểm tra deterministic. Với điểm có nhiễu, đặt ngưỡng tụt lớn hơn mức dao động thường thấy.
- Tập đầy đủ chạy ở mỗi commit, chặn merge khi điểm giảm bất kỳ :: Đắt, chậm, và báo động giả liên tục.
- Chỉ chạy bằng tay khi có người dùng phàn nàn về chất lượng :: Quá muộn.
- Chạy ở mỗi PR nhưng chỉ ghi log, không ai cần đọc kết quả :: Không ngăn được gì.

## ev-033 | trace-fields
Langfuse phân biệt trace, span và generation thế nào?
+ Trace là cả request; span là một bước; generation là lời gọi LLM có token và chi phí :: Bước lồng nhau tạo thành cây. Nên gắn phiên bản prompt, user ID và session ID để lọc.
- Trace là lời gọi LLM; span là cả request; generation là phiên bản của model :: Đảo vai trò.
- Trace là log lỗi; span là log bình thường; generation là log đã được nén lại :: Không phân loại theo mức log.
- Cả ba là một, chỉ khác tên gọi giữa các SDK Python và JavaScript :: Là các loại khác nhau.

## ev-034 | sampling-prod
Lấy mẫu trace production để người xem lại. Cách lấy nào học được nhiều nhất?
+ Kết hợp mẫu ngẫu nhiên với mẫu nghi ngờ: feedback xấu, chậm, lỗi tool :: Mẫu ngẫu nhiên để ước lượng tỷ lệ thật, mẫu nghi ngờ để tìm lỗi nhanh. Không trộn hai loại khi tính tỷ lệ.
- Chỉ lấy trace người dùng bấm "không thích", vì đó là lỗi thật :: Rất ít người bấm, và nhiều lỗi họ không nhận ra.
- Chỉ lấy 100 trace đầu tiên của mỗi ngày cho đơn giản :: Thiên về một khung giờ và múi giờ.
- Lấy những trace có câu trả lời dài nhất trong toàn bộ hệ thống :: Độ dài không đại diện cho lỗi.
