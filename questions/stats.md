# Xác suất và thống kê

## st-001 | 1 | bayes
Bệnh có tỷ lệ 1%. Xét nghiệm có sensitivity 99% và specificity 95%. Một người dương tính thì xác suất thật sự mắc bệnh khoảng bao nhiêu?
+ Khoảng 17% :: P = 0,99·0,01 / (0,99·0,01 + 0,05·0,99) = 0,0099 / 0,0594 ≈ 0,167. Người khoẻ quá đông nên dương tính giả áp đảo.
- Khoảng 99% :: Nhầm P(dương tính | bệnh) với P(bệnh | dương tính).
- Khoảng 95% :: 95% là specificity, tức P(âm tính | khoẻ).
- Khoảng 50% :: Cần tính theo base rate. Muốn đạt 50% thì tỷ lệ bệnh phải khoảng 5%.
> Đây chính là precision khi lớp dương rất hiếm: precision phụ thuộc prevalence, còn recall và specificity thì không.

## st-002 | 1 | mean-median
Latency của API có vài request rất chậm. Vì sao nên theo dõi p95/p99 thay vì chỉ trung bình?
+ Phân phối lệch phải, trung bình che mất nhóm người dùng bị chậm :: Percentile nói trực tiếp "5% request tệ nhất chậm tới đâu". Trung bình trộn lẫn mọi thứ.
- Trung bình không tính được trên dữ liệu thời gian nên phải thay bằng percentile :: Tính được bình thường, chỉ là không đủ thông tin.
- p95 luôn nhỏ hơn trung bình nên ổn định hơn :: Với phân phối lệch phải, p95 lớn hơn trung bình.
- p95 không bị ảnh hưởng khi hệ thống quá tải :: p95 rất nhạy với quá tải, và đó là lý do nó hữu ích.

## st-003 | 1 | std
Độ lệch chuẩn (std) và sai số chuẩn (standard error) khác nhau thế nào?
+ Std đo độ phân tán của dữ liệu, SE đo độ bất định của trung bình mẫu :: SE = std/√n. Thêm dữ liệu làm SE nhỏ đi, còn std không giảm về 0.
- Std đo độ bất định của trung bình mẫu, SE đo độ phân tán của dữ liệu :: Đảo ngược.
- Hai cái là một, chỉ khác tên gọi theo lĩnh vực :: Chúng khác nhau hệ số √n.
- Std dùng cho tổng thể, SE dùng cho mẫu có n nhỏ :: Phân biệt đó là giữa σ và s, không phải SE.

## st-004 | 1 | correlation
Hai biến có hệ số tương quan Pearson bằng 0. Kết luận nào đúng?
+ Chúng không có quan hệ tuyến tính, nhưng vẫn có thể phụ thuộc nhau :: Ví dụ y = x² với x đối xứng quanh 0 có Pearson bằng 0 dù y hoàn toàn xác định bởi x.
- Chúng độc lập với nhau :: Độc lập suy ra tương quan 0, nhưng chiều ngược lại sai (trừ vài trường hợp như phân phối chuẩn đồng thời).
- Biến này không gây ra biến kia và cũng không có nguyên nhân chung nào ở phía sau :: Tương quan không nói được gì về nhân quả, theo cả hai hướng.
- Một trong hai biến là hằng số :: Nếu là hằng số thì Pearson không xác định (chia cho 0).

## st-005 | 1 | clt
Định lý giới hạn trung tâm (CLT) nói gì?
+ Trung bình của nhiều mẫu độc lập có phân phối xấp xỉ chuẩn khi n lớn :: Đúng với hầu hết phân phối gốc có phương sai hữu hạn. Đây là cơ sở của khoảng tin cậy.
- Dữ liệu nào cũng trở thành phân phối chuẩn khi n lớn :: Dữ liệu gốc giữ nguyên phân phối. Chỉ trung bình mẫu mới tiến về chuẩn.
- Trung bình mẫu luôn bằng đúng trung bình tổng thể khi n > 30 dù phân phối gốc là gì :: Luật số lớn nói nó hội tụ, không bằng đúng. Mốc 30 chỉ là kinh nghiệm.
- Phương sai của mẫu giảm về 0 khi n tăng :: Phương sai của trung bình mẫu giảm về 0, không phải phương sai của dữ liệu.

## st-006 | 2 | p-value
p-value = 0,03 nghĩa là gì?
+ Nếu H0 đúng, xác suất thấy kết quả cực đoan như vậy hoặc hơn là 3% :: Đây là định nghĩa: xác suất của dữ liệu khi giả sử H0, không phải xác suất của giả thuyết.
- Xác suất H0 đúng là 3% :: Lỗi phổ biến nhất. Muốn có P(H0 | dữ liệu) cần Bayes và một prior.
- Xác suất kết quả lặp lại được là 97% :: p-value không đo khả năng tái lập.
- Hiệu ứng lớn hơn 3% so với nhóm đối chứng, và phần còn lại 97% là do nhiễu :: p-value không đo độ lớn hiệu ứng. Mẫu rất lớn có thể cho p nhỏ với hiệu ứng tí hon.

## st-007 | 2 | ci
Model A đạt accuracy 86%, B đạt 85% trên cùng 500 mẫu test. Có nên kết luận A tốt hơn?
+ Chưa, chênh lệch nằm trong khoảng nhiễu của tập test :: SE ≈ √(0,86·0,14/500) ≈ 1,6 điểm, nên khoảng tin cậy 95% khoảng ±3 điểm.
- Có, vì cả hai được đánh giá trên cùng một tập :: Cùng tập giúp so sánh theo cặp nhạy hơn, nhưng 5 mẫu chênh lệch vẫn chưa đủ.
- Có, vì accuracy của A cao hơn ở mọi lần chạy :: Đề không nói có nhiều lần chạy. Đây chỉ là một lần đo.
- Chưa, vì accuracy không bao giờ dùng để so sánh model :: Dùng được khi lớp cân bằng, miễn là tính tới độ bất định.
> So sánh hai classifier trên cùng tập: dùng McNemar test hoặc paired bootstrap, chỉ xét các mẫu mà hai model trả lời khác nhau.

## st-008 | 2 | bootstrap
Bootstrap dùng để làm gì khi đánh giá model?
+ Ước lượng khoảng tin cậy của metric bằng cách lấy mẫu lại có hoàn lại :: Lấy lại tập test nhiều lần, tính metric mỗi lần, rồi lấy percentile. Dùng được cho F1, AUC, nDCG vốn khó có công thức.
- Tạo thêm dữ liệu test mới để metric chính xác hơn và giảm sai số do tập test quá nhỏ :: Bootstrap không thêm thông tin mới, chỉ ước lượng độ bất định.
- Chọn ngưỡng quyết định tối ưu cho classifier :: Chọn ngưỡng làm trên validation, bằng cách quét ngưỡng.
- Khởi tạo trọng số của mạng trước khi train :: Trùng tên với nghĩa thông thường của từ, không phải kỹ thuật thống kê này.

## st-009 | 2 | mle
Tối thiểu cross-entropy khi train classifier tương đương với điều gì?
+ Tối đa hoá likelihood của nhãn trong dữ liệu :: Cross-entropy với nhãn one-hot chính là negative log-likelihood.
- Tối đa hoá accuracy trên tập train :: Accuracy không khả vi. Cross-entropy là hàm thay thế trơn, hai cái không tương đương.
- Tối thiểu hoá entropy của phân phối dữ liệu :: Entropy của nhãn là hằng số, model không thay đổi được.
- Tối đa hoá khoảng cách margin giữa các lớp :: Đó là mục tiêu của hinge loss và SVM.
> Tương tự, tối thiểu MSE là MLE khi giả sử nhiễu Gaussian.

## st-010 | 2 | kl
Phát biểu nào về KL divergence là đúng?
+ Không đối xứng và luôn lớn hơn hoặc bằng 0 :: KL(P‖Q) ≠ KL(Q‖P) nói chung, và chỉ bằng 0 khi P = Q.
- Đối xứng và luôn nằm trong khoảng [0, 1] :: Không đối xứng và không bị chặn trên. Jensen–Shannon mới đối xứng và bị chặn.
- Là một khoảng cách thoả bất đẳng thức tam giác :: KL không phải metric: thiếu đối xứng và thiếu bất đẳng thức tam giác.
- Có thể âm khi Q tập trung hơn P :: Bất đẳng thức Gibbs đảm bảo KL ≥ 0.
> CrossEntropy(P, Q) = Entropy(P) + KL(P‖Q). Khi P cố định, tối thiểu hai cái là như nhau. Knowledge distillation dùng KL giữa teacher và student.

## st-011 | 2 | ab-test
Đang chạy A/B test, ngày nào bạn cũng xem p-value và dừng ngay khi p < 0,05. Vấn đề là gì?
+ Tỷ lệ kết luận sai (false positive) cao hơn nhiều so với 5% :: Mỗi lần nhìn là một cơ hội để nhiễu vượt ngưỡng. Phải định trước cỡ mẫu hoặc dùng sequential testing.
- Tỷ lệ bỏ sót (false negative) cao hơn nhiều so với 20% :: Dừng sớm khi có ý nghĩa làm tăng false positive là chính.
- Không vấn đề gì, vì p-value đã tính tới cỡ mẫu :: p-value chỉ hợp lệ khi cỡ mẫu cố định trước.
- Kết quả đúng nhưng hiệu ứng bị ước lượng thấp :: Ngược lại, hiệu ứng thường bị thổi phồng khi dừng ở đỉnh may mắn.

## st-012 | 3 | multiple-testing
Bạn so sánh model mới với model cũ trên 20 ngôn ngữ, và thấy 1 ngôn ngữ có p = 0,04. Nên hiểu thế nào?
+ Có thể chỉ là ngẫu nhiên, cần hiệu chỉnh cho nhiều phép thử :: Với 20 phép thử ở mức 5%, trung bình đã có 1 kết quả dương tính giả. Dùng Bonferroni (0,05/20) hoặc Benjamini–Hochberg.
- Model mới chắc chắn tốt hơn ở ngôn ngữ đó :: 0,04 không vượt ngưỡng sau hiệu chỉnh (0,0025).
- Model mới tệ hơn ở 19 ngôn ngữ còn lại :: Không có ý nghĩa thống kê không có nghĩa là tệ hơn.
- Phải gộp cả 20 p-value bằng cách lấy trung bình rồi mới so với ngưỡng 5% :: Trung bình p-value không phải là cách kết hợp hợp lệ thông thường.

## st-013 | 3 | kappa
Hai người gán nhãn đồng ý với nhau 90%, nhưng 90% mẫu thuộc lớp "bình thường". Vì sao nên dùng Cohen's kappa?
+ Kappa trừ đi phần đồng thuận do ngẫu nhiên :: Nếu mỗi người đều gán "bình thường" 90% số lần, đồng thuận ngẫu nhiên đã là 0,9² + 0,1² = 82%. Kappa = (0,9 − 0,82)/(1 − 0,82) ≈ 0,44.
- Kappa cho điểm cao hơn khi lớp mất cân bằng :: Ngược lại, kappa ở đây thấp hơn nhiều so với 90%.
- Kappa đo xem ai trong hai người gán nhãn đúng :: Kappa đo sự đồng thuận, không biết ai đúng.
- Kappa dùng được cả khi chỉ có một người gán nhãn :: Cần ít nhất hai bộ nhãn để so sánh.
> Dùng kappa cả khi kiểm tra LLM-as-a-judge có đồng ý với con người không.

## st-014 | 3 | simpson
Model mới có accuracy cao hơn ở TỪNG ngôn ngữ, nhưng accuracy tổng lại thấp hơn. Có thể xảy ra không?
+ Có, nếu tỷ trọng các ngôn ngữ trong hai tập đánh giá khác nhau :: Đây là nghịch lý Simpson: tập của model mới chứa nhiều ngôn ngữ khó hơn.
- Không, tổng luôn phải theo chiều của từng nhóm :: Chỉ đúng khi tỷ trọng các nhóm giống nhau.
- Có, nhưng chỉ khi accuracy bị tính sai công thức hoặc bị làm tròn không nhất quán :: Không cần lỗi nào cả, chỉ cần cơ cấu nhóm khác nhau.
- Không, trừ khi có ít hơn 30 mẫu mỗi nhóm :: Xảy ra ở mọi cỡ mẫu, đây không phải hiện tượng nhiễu.
> Bài học: luôn đánh giá hai model trên cùng một tập và luôn xem kết quả theo từng nhóm.
