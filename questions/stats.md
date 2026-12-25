# Xác suất cơ bản

## st-001 | bayes
Bệnh có tỷ lệ 1%. Xét nghiệm có sensitivity 99% và specificity 95%. Một người dương tính thì xác suất thật sự mắc bệnh khoảng bao nhiêu?
+ Khoảng 17% :: P = 0,99·0,01 / (0,99·0,01 + 0,05·0,99) = 0,0099 / 0,0594 ≈ 0,167. Người khoẻ quá đông nên dương tính giả áp đảo.
- Khoảng 99% :: Nhầm P(dương tính | bệnh) với P(bệnh | dương tính).
- Khoảng 95% :: 95% là specificity, tức P(âm tính | khoẻ).
- Khoảng 50% :: Cần tính theo base rate. Muốn đạt 50% thì tỷ lệ bệnh phải khoảng 5%.
> Đây chính là precision khi lớp dương rất hiếm: precision phụ thuộc prevalence, còn recall và specificity thì không.

## st-002 | mean-median
Latency của API có vài request rất chậm. Vì sao nên theo dõi p95/p99 thay vì chỉ trung bình?
+ Phân phối lệch phải, trung bình che mất nhóm người dùng bị chậm :: Percentile nói trực tiếp "5% request tệ nhất chậm tới đâu". Trung bình trộn lẫn mọi thứ.
- Trung bình không tính được trên dữ liệu thời gian nên phải thay bằng percentile :: Tính được bình thường, chỉ là không đủ thông tin.
- p95 luôn nhỏ hơn trung bình nên ổn định hơn :: Với phân phối lệch phải, p95 lớn hơn trung bình.
- p95 không bị ảnh hưởng khi hệ thống quá tải :: p95 rất nhạy với quá tải, và đó là lý do nó hữu ích.

## st-003 | std
Độ lệch chuẩn (std) và sai số chuẩn (standard error) khác nhau thế nào?
+ Std đo độ phân tán của dữ liệu, SE đo độ bất định của trung bình mẫu :: SE = std/√n. Thêm dữ liệu làm SE nhỏ đi, còn std không giảm về 0.
- Std đo độ bất định của trung bình mẫu, SE đo độ phân tán của dữ liệu :: Đảo ngược.
- Hai cái là một, chỉ khác tên gọi theo lĩnh vực :: Chúng khác nhau hệ số √n.
- Std dùng cho tổng thể, SE dùng cho mẫu có n nhỏ :: Phân biệt đó là giữa σ và s, không phải SE.

## st-004 | correlation
Hai biến có hệ số tương quan Pearson bằng 0. Kết luận nào đúng?
+ Chúng không có quan hệ tuyến tính, nhưng vẫn có thể phụ thuộc nhau :: Ví dụ y = x² với x đối xứng quanh 0 có Pearson bằng 0 dù y hoàn toàn xác định bởi x.
- Chúng độc lập với nhau :: Độc lập suy ra tương quan 0, nhưng chiều ngược lại sai (trừ vài trường hợp như phân phối chuẩn đồng thời).
- Biến này không gây ra biến kia và cũng không có nguyên nhân chung nào ở phía sau :: Tương quan không nói được gì về nhân quả, theo cả hai hướng.
- Một trong hai biến là hằng số :: Nếu là hằng số thì Pearson không xác định (chia cho 0).

## st-005 | clt
Định lý giới hạn trung tâm (CLT) nói gì?
+ Trung bình của nhiều mẫu độc lập có phân phối xấp xỉ chuẩn khi n lớn :: Đúng với hầu hết phân phối gốc có phương sai hữu hạn. Đây là cơ sở của khoảng tin cậy.
- Dữ liệu nào cũng trở thành phân phối chuẩn khi n lớn :: Dữ liệu gốc giữ nguyên phân phối. Chỉ trung bình mẫu mới tiến về chuẩn.
- Trung bình mẫu luôn bằng đúng trung bình tổng thể khi n > 30 dù phân phối gốc là gì :: Luật số lớn nói nó hội tụ, không bằng đúng. Mốc 30 chỉ là kinh nghiệm.
- Phương sai của mẫu giảm về 0 khi n tăng :: Phương sai của trung bình mẫu giảm về 0, không phải phương sai của dữ liệu.

## st-015 | variance-sum
Var(X + Y) bằng gì khi X và Y KHÔNG độc lập?
+ Var(X) + Var(Y) + 2·Cov(X, Y) :: Khi tương quan dương thì tổng dao động mạnh hơn. Đây là lý do ensemble các model giống nhau ít lợi.
- Var(X) + Var(Y), giống như khi chúng độc lập :: Chỉ đúng khi hiệp phương sai bằng 0.
- Var(X) + Var(Y) − 2·Cov(X, Y) :: Đó là Var(X − Y).
- Var(X) · Var(Y) + Cov(X, Y)² :: Không phải công thức của phương sai tổng.

## st-016 | ensemble-var
Trung bình m model, mỗi model có variance σ², tương quan từng đôi là ρ. Khi m → ∞, variance còn lại là?
+ ρ·σ² :: Var = ρσ² + (1 − ρ)σ²/m. Phần tương quan không giảm được dù thêm bao nhiêu model.
- 0, vì trung bình khử hết mọi dao động ngẫu nhiên :: Chỉ đúng khi ρ = 0.
- σ²/m, bất kể các model có giống nhau hay không :: Đó là trường hợp độc lập.
- (1 − ρ)·σ² :: Đó là phần được khử đi khi m lớn.

## st-017 | distributions
Số request tới server mỗi giây, các request độc lập với tốc độ trung bình cố định. Phân phối nào?
+ Poisson, có trung bình bằng phương sai :: Thời gian giữa hai request thì theo phân phối mũ. Phương sai thực tế lớn hơn hẳn trung bình gọi là overdispersion.
- Binomial, với n là số giây quan sát được :: Binomial cần số phép thử cố định, mỗi phép thử thành công hoặc không.
- Chuẩn, vì mọi số đếm trong tự nhiên đều theo chuẩn :: Chỉ xấp xỉ chuẩn khi trung bình lớn.
- Mũ, vì phân phối mũ mô tả số lần xuất hiện sự kiện :: Mũ mô tả thời gian chờ, không phải số đếm.

## st-018 | cond-independence
Hai triệu chứng tương quan mạnh trong dân số, nhưng độc lập khi biết bệnh. Đây là tính chất gì?
+ Độc lập có điều kiện :: P(A, B | C) = P(A | C)·P(B | C). Đây chính là giả định của Naive Bayes.
- Độc lập thông thường, vì tương quan chỉ là ngẫu nhiên :: Chúng phụ thuộc nhau khi chưa biết bệnh.
- Nhân quả trực tiếp giữa hai triệu chứng đó với nhau :: Tương quan đến từ nguyên nhân chung.
- Loại trừ lẫn nhau, hai triệu chứng không cùng xảy ra :: Chúng tương quan dương nên hay cùng xảy ra.

# Ước lượng và khoảng tin cậy

## st-007 | ci
Model A đạt accuracy 86%, B đạt 85% trên cùng 500 mẫu test. Có nên kết luận A tốt hơn?
+ Chưa, chênh lệch nằm trong khoảng nhiễu của tập test :: SE ≈ √(0,86·0,14/500) ≈ 1,6 điểm, nên khoảng tin cậy 95% khoảng ±3 điểm.
- Có, vì cả hai được đánh giá trên cùng một tập :: Cùng tập giúp so sánh theo cặp nhạy hơn, nhưng 5 mẫu chênh lệch vẫn chưa đủ.
- Có, vì accuracy của A cao hơn ở mọi lần chạy :: Đề không nói có nhiều lần chạy. Đây chỉ là một lần đo.
- Chưa, vì accuracy không bao giờ dùng để so sánh model :: Dùng được khi lớp cân bằng, miễn là tính tới độ bất định.
> So sánh hai classifier trên cùng tập: dùng McNemar test hoặc paired bootstrap, chỉ xét các mẫu mà hai model trả lời khác nhau.

## st-008 | bootstrap
Bootstrap dùng để làm gì khi đánh giá model?
+ Ước lượng khoảng tin cậy của metric bằng cách lấy mẫu lại có hoàn lại :: Lấy lại tập test nhiều lần, tính metric mỗi lần, rồi lấy percentile. Dùng được cho F1, AUC, nDCG vốn khó có công thức.
- Tạo thêm dữ liệu test mới để metric chính xác hơn và giảm sai số do tập test quá nhỏ :: Bootstrap không thêm thông tin mới, chỉ ước lượng độ bất định.
- Chọn ngưỡng quyết định tối ưu cho classifier :: Chọn ngưỡng làm trên validation, bằng cách quét ngưỡng.
- Khởi tạo trọng số của mạng trước khi train :: Trùng tên với nghĩa thông thường của từ, không phải kỹ thuật thống kê này.

## st-009 | mle
Tối thiểu cross-entropy khi train classifier tương đương với điều gì?
+ Tối đa hoá likelihood của nhãn trong dữ liệu :: Cross-entropy với nhãn one-hot chính là negative log-likelihood.
- Tối đa hoá accuracy trên tập train :: Accuracy không khả vi. Cross-entropy là hàm thay thế trơn, hai cái không tương đương.
- Tối thiểu hoá entropy của phân phối dữ liệu :: Entropy của nhãn là hằng số, model không thay đổi được.
- Tối đa hoá khoảng cách margin giữa các lớp :: Đó là mục tiêu của hinge loss và SVM.
> Tương tự, tối thiểu MSE là MLE khi giả sử nhiễu Gaussian.

## st-019 | ci-meaning
Khoảng tin cậy 95% của F1 là [0,80; 0,86]. Cách hiểu đúng theo thống kê tần suất?
+ Lặp lại quy trình nhiều lần thì khoảng 95% các khoảng tính ra chứa giá trị thật :: Mức 95% là tính chất của quy trình. Câu "xác suất 95% giá trị thật nằm ở đây" là của credible interval (Bayes).
- Có 95% số mẫu test có F1 nằm trong khoảng từ 0,80 tới 0,86 :: F1 là của cả tập, không phải từng mẫu.
- Lần đánh giá sau có đúng 95% khả năng rơi vào khoảng này :: Đó là prediction interval, và rộng hơn.
- Model đúng 95% số lần khi F1 nằm trong khoảng vừa nêu :: Nhầm mức tin cậy với accuracy.

## st-020 | sample-size
Muốn khoảng tin cậy của accuracy hẹp đi một nửa, cần bao nhiêu mẫu test?
+ Gấp 4 lần :: Độ rộng tỷ lệ với 1/√n.
- Gấp 2 lần :: Chỉ hẹp đi √2 ≈ 1,41 lần.
- Gấp 8 lần :: Thừa: hẹp đi khoảng 2,8 lần.
- Gấp 16 lần :: Hẹp đi 4 lần.
> Ước lượng nhanh: với p ≈ 0,5, khoảng 95% là ±1/√n. 400 mẫu cho ±5 điểm, 10.000 mẫu cho ±1 điểm.

## st-021 | zero-errors
Test 300 mẫu, không có lỗi nào. Giới hạn trên 95% của tỷ lệ lỗi thật khoảng bao nhiêu?
+ 1% :: "Rule of three": 3/n = 3/300. Không thấy lỗi không có nghĩa là tỷ lệ lỗi bằng 0.
- 0% :: Chỉ nói được là chưa quan sát thấy lỗi.
- 5% :: Nhầm với mức ý nghĩa.
- 0,33% :: Đó là 1/n, thấp hơn giới hạn đúng ba lần.

## st-022 | map
Ước lượng MAP khác MLE ở điểm nào?
+ MAP nhân thêm prior của tham số vào likelihood :: Prior Gaussian cho ra L2. Khi dữ liệu rất nhiều, MAP và MLE gần trùng nhau.
- MAP lấy trung bình của posterior, MLE lấy điểm cao nhất :: MAP là điểm cao nhất (mode) của posterior.
- MAP không cần dữ liệu, chỉ cần niềm tin ban đầu về tham số :: Vẫn cần likelihood từ dữ liệu.
- MAP chỉ dùng cho biến rời rạc, còn MLE cho biến liên tục :: Cả hai dùng được cho cả hai loại.

# Kiểm định và A/B test

## st-006 | p-value
p-value = 0,03 nghĩa là gì?
+ Nếu H0 đúng, xác suất thấy kết quả cực đoan như vậy hoặc hơn là 3% :: Đây là định nghĩa: xác suất của dữ liệu khi giả sử H0, không phải xác suất của giả thuyết.
- Xác suất H0 đúng là 3% :: Lỗi phổ biến nhất. Muốn có P(H0 | dữ liệu) cần Bayes và một prior.
- Xác suất kết quả lặp lại được là 97% :: p-value không đo khả năng tái lập.
- Hiệu ứng lớn hơn 3% so với nhóm đối chứng, và phần còn lại 97% là do nhiễu :: p-value không đo độ lớn hiệu ứng. Mẫu rất lớn có thể cho p nhỏ với hiệu ứng tí hon.

## st-011 | ab-test
Đang chạy A/B test, ngày nào bạn cũng xem p-value và dừng ngay khi p < 0,05. Vấn đề là gì?
+ Tỷ lệ kết luận sai (false positive) cao hơn nhiều so với 5% :: Mỗi lần nhìn là một cơ hội để nhiễu vượt ngưỡng. Phải định trước cỡ mẫu hoặc dùng sequential testing.
- Tỷ lệ bỏ sót (false negative) cao hơn nhiều so với 20% :: Dừng sớm khi có ý nghĩa làm tăng false positive là chính.
- Không vấn đề gì, vì p-value đã tính tới cỡ mẫu :: p-value chỉ hợp lệ khi cỡ mẫu cố định trước.
- Kết quả đúng nhưng hiệu ứng bị ước lượng thấp :: Ngược lại, hiệu ứng thường bị thổi phồng khi dừng ở đỉnh may mắn.

## st-012 | multiple-testing
Bạn so sánh model mới với model cũ trên 20 ngôn ngữ, và thấy 1 ngôn ngữ có p = 0,04. Nên hiểu thế nào?
+ Có thể chỉ là ngẫu nhiên, cần hiệu chỉnh cho nhiều phép thử :: Với 20 phép thử ở mức 5%, trung bình đã có 1 kết quả dương tính giả. Dùng Bonferroni (0,05/20) hoặc Benjamini–Hochberg.
- Model mới chắc chắn tốt hơn ở ngôn ngữ đó :: 0,04 không vượt ngưỡng sau hiệu chỉnh (0,0025).
- Model mới tệ hơn ở 19 ngôn ngữ còn lại :: Không có ý nghĩa thống kê không có nghĩa là tệ hơn.
- Phải gộp cả 20 p-value bằng cách lấy trung bình rồi mới so với ngưỡng 5% :: Trung bình p-value không phải là cách kết hợp hợp lệ thông thường.

## st-014 | simpson
Model mới có accuracy cao hơn ở TỪNG ngôn ngữ, nhưng accuracy tổng lại thấp hơn. Có thể xảy ra không?
+ Có, nếu tỷ trọng các ngôn ngữ trong hai tập đánh giá khác nhau :: Đây là nghịch lý Simpson: tập của model mới chứa nhiều ngôn ngữ khó hơn.
- Không, tổng luôn phải theo chiều của từng nhóm :: Chỉ đúng khi tỷ trọng các nhóm giống nhau.
- Có, nhưng chỉ khi accuracy bị tính sai công thức hoặc bị làm tròn không nhất quán :: Không cần lỗi nào cả, chỉ cần cơ cấu nhóm khác nhau.
- Không, trừ khi có ít hơn 30 mẫu mỗi nhóm :: Xảy ra ở mọi cỡ mẫu, đây không phải hiện tượng nhiễu.
> Bài học: luôn đánh giá hai model trên cùng một tập và luôn xem kết quả theo từng nhóm.

## st-023 | errors
Power 80% của một thử nghiệm nghĩa là gì?
+ Nếu hiệu ứng thật bằng mức đã giả định, có 80% khả năng phát hiện :: Power = 1 − β, với β là xác suất bỏ sót (type II).
- Nếu không có hiệu ứng, có 80% khả năng kết luận đúng là không có :: Đó là 1 − α, thường 95%.
- Có 80% khả năng là hiệu ứng vừa quan sát được là có thật :: Đó là câu hỏi posterior.
- Hiệu ứng đo được bằng 80% so với hiệu ứng thật ngoài đời :: Power không nói về độ lớn ước lượng.

## st-024 | mde
Muốn phát hiện mức tăng nhỏ bằng một nửa (MDE giảm 2 lần), cỡ mẫu A/B test cần tăng?
+ Khoảng 4 lần :: n tỷ lệ với σ²/δ².
- Khoảng 2 lần :: Quan hệ theo bình phương, không tuyến tính.
- Khoảng 1,4 lần :: Đó là √2, ngược chiều công thức.
- Không đổi, chỉ cần tăng mức ý nghĩa lên :: Tăng α đổi lấy nhiều false positive hơn.

## st-025 | srm
A/B test chia 50/50 nhưng nhận được 50.600 và 49.400 người. Nên làm gì trước?
+ Dừng phân tích, tìm lỗi chia nhóm (sample ratio mismatch) :: Lệch 600 so với kỳ vọng, σ ≈ 158 nên z ≈ 3,8. Kết quả metric lúc này không đáng tin.
- Bỏ qua, vì lệch 1,2% là dao động ngẫu nhiên bình thường :: Với 100.000 người, dao động thường chỉ khoảng ±310 (95%).
- Xoá bớt ngẫu nhiên người ở nhóm lớn cho bằng nhau :: Che triệu chứng, nguyên nhân gây lệch vẫn còn.
- Nhân kết quả của nhóm nhỏ với một hệ số bù phù hợp :: Không sửa được nếu người bị mất có đặc điểm khác.

## st-026 | paired
So hai prompt trên cùng 200 câu hỏi. Vì sao kiểm định theo cặp mạnh hơn kiểm định hai mẫu độc lập?
+ Loại được phần dao động do câu dễ hay câu khó :: Chỉ xét chênh lệch trên từng câu. Phương sai của hiệu nhỏ hơn khi hai kết quả tương quan dương.
- Dùng được gấp đôi số mẫu, nên bậc tự do cao hơn nhiều :: Số cặp là 200, bậc tự do còn thấp hơn.
- Không cần giả định nào về dữ liệu ở cả hai nhóm prompt :: Vẫn cần các cặp độc lập với nhau.
- Tự động hiệu chỉnh khi có nhiều phép thử cùng lúc :: Phải hiệu chỉnh riêng.

# Đo đồng thuận và khoảng cách phân phối

## st-010 | kl
Phát biểu nào về KL divergence là đúng?
+ Không đối xứng và luôn lớn hơn hoặc bằng 0 :: KL(P‖Q) ≠ KL(Q‖P) nói chung, và chỉ bằng 0 khi P = Q.
- Đối xứng và luôn nằm trong khoảng [0, 1] :: Không đối xứng và không bị chặn trên. Jensen–Shannon mới đối xứng và bị chặn.
- Là một khoảng cách thoả bất đẳng thức tam giác :: KL không phải metric: thiếu đối xứng và thiếu bất đẳng thức tam giác.
- Có thể âm khi Q tập trung hơn P :: Bất đẳng thức Gibbs đảm bảo KL ≥ 0.
> CrossEntropy(P, Q) = Entropy(P) + KL(P‖Q). Khi P cố định, tối thiểu hai cái là như nhau. Knowledge distillation dùng KL giữa teacher và student.

## st-013 | kappa
Hai người gán nhãn đồng ý với nhau 90%, nhưng 90% mẫu thuộc lớp "bình thường". Vì sao nên dùng Cohen's kappa?
+ Kappa trừ đi phần đồng thuận do ngẫu nhiên :: Nếu mỗi người đều gán "bình thường" 90% số lần, đồng thuận ngẫu nhiên đã là 0,9² + 0,1² = 82%. Kappa = (0,9 − 0,82)/(1 − 0,82) ≈ 0,44.
- Kappa cho điểm cao hơn khi lớp mất cân bằng :: Ngược lại, kappa ở đây thấp hơn nhiều so với 90%.
- Kappa đo xem ai trong hai người gán nhãn đúng :: Kappa đo sự đồng thuận, không biết ai đúng.
- Kappa dùng được cả khi chỉ có một người gán nhãn :: Cần ít nhất hai bộ nhãn để so sánh.
> Dùng kappa cả khi kiểm tra LLM-as-a-judge có đồng ý với con người không.

## st-027 | js
Vì sao hay dùng Jensen–Shannon thay cho KL khi theo dõi drift?
+ Đối xứng, bị chặn, và không thành vô hạn khi có bin rỗng :: JS so mỗi phân phối với trung bình của chúng nên mẫu số không bao giờ bằng 0.
- Tính nhanh hơn KL nhiều lần, nhất là khi có nhiều feature :: JS cần hai lần tính KL.
- Phát hiện được cả concept drift mà không cần tới nhãn :: Chỉ so phân phối đầu vào.
- Cho p-value trực tiếp, không cần chọn ngưỡng cảnh báo :: JS là khoảng cách, vẫn phải chọn ngưỡng.

## st-028 | psi
Population Stability Index (PSI) = 0,3 theo quy ước phổ biến nghĩa là gì?
+ Phân phối đã thay đổi đáng kể :: Quy ước hay dùng: dưới 0,1 ổn định, 0,1–0,25 thay đổi vừa, trên 0,25 thay đổi lớn. Đây là kinh nghiệm, không phải kiểm định.
- Phân phối ổn định, chưa cần làm gì cả :: Ổn định là khi dưới 0,1.
- Có 30% số mẫu mới nằm ngoài khoảng cũ :: PSI không đếm số mẫu ngoài khoảng.
- Accuracy của model đã giảm khoảng 30% :: PSI không đo chất lượng model.

## st-029 | ks
Kiểm định Kolmogorov–Smirnov hai mẫu với 5 triệu dòng mỗi bên cho p < 0,001. Nên hiểu thế nào?
+ Mẫu quá lớn nên khác biệt rất nhỏ cũng có ý nghĩa thống kê :: Phải nhìn độ lớn của thống kê D (chênh lệch CDF lớn nhất), không chỉ p-value.
- Hai phân phối khác nhau hoàn toàn, cần train lại model ngay :: p nhỏ không nói mức khác biệt lớn.
- Kiểm định bị lỗi, vì KS chỉ dùng được cho mẫu dưới 1.000 dòng :: Dùng được, chỉ là quá nhạy.
- Hai phân phối giống nhau, vì p-value gần bằng 0 :: p nhỏ là bằng chứng chống lại "giống nhau".
