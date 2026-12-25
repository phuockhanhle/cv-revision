# Đánh giá LLM và agent

## ev-001 | 1 | deterministic
Kiểm tra "agent có gọi đúng tool `search` với `lang = fr` không" nên dùng loại evaluator nào?
+ Deterministic (so khớp bằng code) :: Có đáp án rõ ràng nên code vừa rẻ, vừa nhanh, vừa ổn định.
- LLM-as-a-judge :: Dùng được nhưng tốn tiền và có nhiễu, không cần khi so khớp được bằng code.
- BLEU score :: Đo độ trùng n-gram của văn bản, không phải lời gọi hàm.
- Người dùng bấm thích hoặc không thích :: Tín hiệu quá xa, không chỉ ra được tool nào sai.
> Quy tắc: kiểm tra được bằng code thì dùng code. Chỉ dùng LLM judge cho thứ cần phán đoán.

## ev-002 | 1 | judge
LLM-as-a-judge là gì?
+ Dùng một LLM chấm output của hệ thống theo tiêu chí cho trước :: Mở rộng được việc chấm các câu trả lời mở mà code không so khớp được.
- Dùng một LLM để sinh thêm dữ liệu train :: Đó là synthetic data.
- Dùng một LLM để chọn model nào sẽ trả lời, dựa trên độ khó của câu hỏi :: Đó là routing.
- Dùng con người chấm output của LLM :: Đó là human evaluation.

## ev-003 | 1 | golden-set
Golden dataset để đánh giá nên được xây từ đâu trước tiên?
+ Câu hỏi thật của người dùng và các lỗi đã gặp, có đáp án được kiểm tra :: Phản ánh đúng phân phối thật. Vài chục tới vài trăm ca tốt đã rất hữu ích.
- Câu hỏi do chính model đang được đánh giá sinh ra và tự trả lời, để có thật nhiều ca :: Model sẽ được chấm trên thế mạnh và lỗi của chính nó.
- Benchmark công khai như MMLU :: Đo năng lực chung của model, không đo sản phẩm của bạn.
- Các câu hỏi mà hệ thống đã trả lời đúng :: Chỉ có ca dễ, không phát hiện được gì.

## ev-004 | 1 | faithfulness
Trong RAG, faithfulness (groundedness) đo điều gì?
+ Mọi ý trong câu trả lời có được context hỗ trợ không :: Câu trả lời có thể đúng ngoài đời mà vẫn không faithful, nếu context không nói điều đó.
- Câu trả lời có trả lời đúng câu hỏi không :: Đó là answer relevance.
- Context lấy về có liên quan tới câu hỏi không :: Đó là context relevance/precision.
- Câu trả lời có đúng ngữ pháp không :: Đó là fluency.

## ev-005 | 1 | regression
Bạn sửa prompt để vá một lỗi. Vì sao phải chạy lại toàn bộ bộ đánh giá?
+ Sửa một chỗ có thể làm hỏng những ca trước đây vẫn đúng :: Prompt ảnh hưởng toàn cục. Đây là regression test cho hệ thống LLM.
- Bộ đánh giá hết hạn sau mỗi lần đổi prompt, nên điểm số cũ và ca test cũ đều bị xoá :: Bộ dữ liệu vẫn dùng được, chỉ có kết quả cũ là không còn.
- Để model học thêm từ bộ đánh giá :: Đánh giá không cập nhật trọng số.
- Để có đủ số lần gọi API theo hợp đồng :: Không phải lý do kỹ thuật.

## ev-006 | 2 | position-bias
Judge so sánh câu trả lời A và B thường chọn câu đứng trước. Cách giảm thiên lệch này?
+ Chấm hai lần với thứ tự đổi chỗ, chỉ tính thắng khi hai lần nhất quán :: Đây là position bias. Không nhất quán thì coi là hoà.
- Luôn đặt câu của model mới ở vị trí đầu để judge luôn đọc nó trước tiên và so sánh nhất quán :: Khuếch đại thiên lệch có lợi cho model mới.
- Tăng temperature của judge lên 1,0 :: Thêm nhiễu, không bỏ được thiên lệch.
- Rút ngắn cả hai câu xuống một dòng :: Làm mất nội dung cần chấm.
> Bài báo MT-Bench nêu ba thiên lệch: vị trí (position), thích câu dài (verbosity), và thích output của chính mình (self-enhancement).
@ https://arxiv.org/abs/2306.05685

## ev-007 | 2 | judge-validation
Trước khi tin điểm của LLM judge, cần làm gì?
+ So với nhãn của con người trên một mẫu, đo mức đồng thuận :: Dùng precision/recall hoặc Cohen's kappa. Judge cũng là một classifier, và cũng phải được đánh giá.
- Dùng model lớn nhất hiện có thì không cần kiểm tra :: Model lớn vẫn có thiên lệch và có thể hiểu sai tiêu chí.
- Chạy judge nhiều lần rồi kiểm tra điểm có giống nhau không :: Đo độ ổn định, không đo độ đúng. Judge có thể sai một cách ổn định.
- Cho judge tự chấm mức độ tin cậy của chính nó :: Độ tự tin tự báo cáo thường không đáng tin.

## ev-008 | 2 | rubric
Prompt nào cho judge thường cho kết quả ổn định hơn?
+ Câu hỏi đạt/không đạt cho từng tiêu chí cụ thể, yêu cầu nêu lý do trước :: Tiêu chí hẹp, có định nghĩa và ví dụ thì ít mơ hồ. Lý do trước điểm giúp judge suy luận.
- Một điểm từ 1 tới 100 cho "chất lượng tổng thể" :: Model không có thang đo nhất quán, 72 và 78 không khác nhau rõ ràng.
- Hỏi "câu trả lời này có tốt không?" không kèm tiêu chí để judge tự do phán đoán :: Mỗi lần judge tự nghĩ ra một tiêu chí khác.
- Yêu cầu điểm trước rồi mới giải thích :: Lý do khi đó chỉ biện minh cho con số đã chọn.

## ev-009 | 2 | trajectory
Agent ra đáp án đúng nhưng gọi sai 3 tool trước đó. Chỉ chấm đáp án cuối thì bỏ lỡ điều gì?
+ Đường đi lãng phí hoặc may mắn, dễ hỏng ở ca khác :: Đánh giá trajectory cho thấy chi phí, latency và lỗi tiềm ẩn. Ngược lại, chỉ chấm đường đi thì lại phạt oan cách làm hợp lệ khác.
- Không bỏ lỡ gì, vì đáp án đúng là mục tiêu duy nhất :: Ở production còn có chi phí, độ trễ và độ ổn định.
- Lỗi chính tả trong câu trả lời cuối cùng :: Cái này nằm ở đáp án cuối, không bị bỏ lỡ.
- Số token của system prompt :: Cố định, không phải hành vi của agent.

## ev-010 | 2 | tool-args
Chấm tham số tool bằng so khớp chính xác (exact match) hay gây vấn đề gì?
+ Phạt các tham số khác chữ nhưng cùng nghĩa :: Ví dụ query "Tesla news" và "news about Tesla". Nên so chính xác cho enum, ngày, ID, và so mềm cho văn bản tự do.
- Quá dễ dãi, tool sai vẫn được điểm :: Exact match là cách khắt khe nhất.
- Không chạy được trên tham số dạng JSON :: Chạy được sau khi chuẩn hoá thứ tự khoá.
- Cần một LLM lớn để tính :: Ngược lại, chỉ cần code.

## ev-011 | 2 | nondeterminism
Cùng một ca test, agent lúc đúng lúc sai. Nên báo cáo thế nào?
+ Chạy mỗi ca nhiều lần, báo cáo tỷ lệ thành công kèm khoảng tin cậy :: Một lần chạy là một mẫu nhiễu. "pass 3/5" nói nhiều hơn "pass".
- Chạy lại tới khi đúng rồi ghi là đạt :: Kết quả lạc quan giả.
- Bỏ các ca không ổn định khỏi bộ test :: Đó chính là các ca cho thấy hệ thống chưa tin cậy.
- Chỉ chạy một lần với temperature 0 để hết ngẫu nhiên của việc lấy mẫu token khi sinh :: Giảm nhưng không hết, và có thể khác cấu hình production.

## ev-012 | 2 | tracing
Langfuse chủ yếu giúp gì cho hệ thống LLM?
+ Ghi lại trace từng bước: prompt, output, tool, latency, chi phí :: Nhờ vậy xem lại được chính xác một câu trả lời sai đi qua những bước nào, và gắn điểm đánh giá vào trace.
- Train và phục vụ LLM mã nguồn mở với tốc độ cao trên nhiều GPU cùng lúc :: Đó là việc của vLLM hoặc các framework train.
- Lưu và tìm kiếm vector embedding :: Đó là vector database.
- Tự động sửa prompt khi có lỗi :: Nó quản lý phiên bản prompt, việc sửa vẫn do bạn quyết định.

## ev-013 | 2 | bleu
Vì sao BLEU và ROUGE không hợp để chấm câu trả lời của trợ lý AI?
+ Chỉ đo trùng từ với đáp án mẫu, câu đúng mà diễn đạt khác bị điểm thấp :: Ngược lại, "doanh thu không tăng" và "doanh thu tăng" trùng gần hết từ mà trái nghĩa.
- Cần GPU lớn nên quá đắt để chạy thường xuyên trên bộ đánh giá có hàng nghìn câu trả lời :: Chúng rất rẻ, chỉ đếm n-gram.
- Chỉ hoạt động với tiếng Anh :: Dùng được với ngôn ngữ khác nếu tokenize phù hợp.
- Cho điểm khác nhau mỗi lần chạy :: Chúng hoàn toàn deterministic.

## ev-014 | 3 | error-analysis
Bộ đánh giá báo tỷ lệ đạt 70%. Bước tiếp theo có giá trị nhất?
+ Đọc các trace bị lỗi, gom thành nhóm lỗi, đếm từng nhóm :: Biết 60% lỗi do retrieval thì biết phải sửa gì. Con số 70% tự nó không chỉ ra hành động.
- Thử lần lượt nhiều model khác nhau cho tới khi điểm tăng :: Có thể may mắn, nhưng không hiểu vì sao hỏng.
- Thêm nhiều metric tự động hơn vào dashboard :: Metric không gắn với nhóm lỗi thật chỉ thêm nhiễu.
- Hạ tiêu chuẩn của judge cho tới khi đạt 90% :: Chỉ làm đẹp con số.

## ev-015 | 3 | eval-stats
Prompt A đạt 80/100, prompt B đạt 84/100 trên cùng 100 ca. Trong đó B sửa được 10 ca và làm hỏng 6 ca. Kết luận?
+ Chưa đủ bằng chứng, 10 so với 6 có thể là ngẫu nhiên :: McNemar chỉ xét 16 ca khác nhau. Với p = 0,5, kết quả 10–6 rất bình thường (p hai phía khoảng 0,45).
- B tốt hơn rõ ràng, vì tăng 4 điểm phần trăm :: Với n = 100, sai số chuẩn khoảng 4 điểm.
- A tốt hơn, vì B làm hỏng 6 ca :: B vẫn sửa được nhiều hơn số làm hỏng.
- Không so sánh được, vì cần hai bộ ca test khác nhau :: Cùng một bộ mới là cách so sánh mạnh hơn (paired).

## ev-016 | 3 | goodhart
Sau 3 tháng tối ưu prompt theo cùng một bộ đánh giá, điểm tăng đều nhưng người dùng không hài lòng hơn. Giải thích hợp lý nhất?
+ Đã overfit bộ đánh giá, hoặc bộ này không còn giống câu hỏi thật :: Giữ một tập test riêng ít dùng tới, và thường xuyên bổ sung ca mới từ production.
- Người dùng luôn phàn nàn dù chất lượng ra sao :: Bỏ qua tín hiệu quan trọng nhất.
- Judge cho điểm quá thấp nên không thấy được tiến bộ, vì tiêu chí chấm quá khắt khe :: Điểm đang tăng đều.
- Cần tăng số lần chạy mỗi ca để giảm nhiễu :: Giảm nhiễu không sửa được bộ dữ liệu lệch phân phối.

## ev-017 | 3 | online-offline
Đánh giá offline và online bổ sung cho nhau thế nào?
+ Offline chặn lỗi trước khi deploy, online cho thấy hành vi trên traffic thật :: Online gồm A/B test, feedback, lấy mẫu trace để judge chấm. Lỗi tìm thấy online được thêm vào bộ offline.
- Offline đo trên traffic thật, online đo trên bộ dữ liệu cố định đã gán nhãn từ trước :: Đảo ngược.
- Có đánh giá offline tốt thì không cần online :: Bộ offline không bao giờ phủ hết câu hỏi thật.
- Online chỉ để đo latency, offline chỉ để đo chất lượng :: Cả hai đo được nhiều thứ.
