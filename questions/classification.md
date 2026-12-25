# Loại bài toán, output và loss

## cls-001 | types
Một bài báo có thể vừa thuộc "Kinh tế" vừa thuộc "Chính trị". Đây là loại bài toán nào?
+ Multi-label classification :: Mỗi mẫu có thể có 0, 1 hoặc nhiều nhãn cùng lúc. Mỗi nhãn là một quyết định nhị phân.
- Multi-class classification :: Multi-class yêu cầu mỗi mẫu có đúng một lớp trong nhiều lớp loại trừ nhau.
- Binary classification :: Binary chỉ có hai lớp cho cả bài toán.
- Hierarchical clustering :: Clustering không có nhãn cho trước.

## cls-002 | softmax-sigmoid
Lớp output và loss phù hợp cho multi-label classification?
+ Sigmoid cho từng nhãn + binary cross-entropy :: Các nhãn độc lập, mỗi nhãn có xác suất riêng và tổng không cần bằng 1.
- Softmax trên mọi nhãn + categorical cross-entropy :: Softmax ép tổng xác suất bằng 1, các nhãn phải cạnh tranh nhau. Dùng cho multi-class.
- Softmax trên mọi nhãn + mean squared error :: Sai cả activation lẫn loss cho bài toán này.
- Không activation + hinge loss giữa các cặp nhãn :: Đây là cách của bài toán ranking, không cho xác suất từng nhãn.
> Trong PyTorch: `BCEWithLogitsLoss` cho multi-label, `CrossEntropyLoss` cho multi-class. Cả hai nhận logits, không tự thêm sigmoid hay softmax trước.

## cls-007 | logistic
Logistic regression là model tuyến tính theo nghĩa nào?
+ Log-odds là hàm tuyến tính của feature :: log(p/(1−p)) = w·x + b. Vì vậy ranh giới quyết định là một siêu phẳng.
- Xác suất là hàm tuyến tính của feature :: Xác suất đi qua sigmoid nên có dạng chữ S.
- Loss là hàm tuyến tính của trọng số :: Log-loss là hàm lồi nhưng không tuyến tính.
- Model chỉ dự đoán được các giá trị liên tục :: Nó dự đoán xác suất của lớp, dùng cho classification.

## cls-013 | cross-entropy
Bài toán 10 lớp cân bằng, model mới khởi tạo ngẫu nhiên. Cross-entropy ban đầu nên khoảng bao nhiêu?
+ 2,3 :: Đoán đều 1/10 cho mỗi lớp: −ln(1/10) = ln(10) ≈ 2,303. Rất tiện để kiểm tra pipeline.
- 0,1 :: 0,1 là xác suất của mỗi lớp, loss là −ln của nó.
- 1,0 :: Không ứng với phân phối đều trên 10 lớp.
- 10,0 :: Loss lớn vậy nghĩa là model rất tự tin mà sai, thường do khởi tạo hoặc learning rate có vấn đề.
> Kiểm tra nhanh trước khi train: loss ban đầu ≈ ln(số lớp), và model phải overfit được một batch nhỏ.

## cls-014 | ce-vs-mse
Vì sao dùng cross-entropy chứ không dùng MSE với output softmax/sigmoid?
+ MSE cho gradient rất nhỏ khi model sai mà rất tự tin :: Gradient của MSE nhân với đạo hàm sigmoid, gần 0 ở vùng bão hoà. Với cross-entropy, gradient theo logit là p − y, vẫn lớn khi sai.
- MSE không tính được trên giá trị xác suất :: Tính được (đó là Brier score), chỉ là tối ưu kém hơn.
- Cross-entropy có miền giá trị bị chặn trong [0, 1] :: Cross-entropy không bị chặn trên. MSE trên xác suất mới bị chặn.
- Cross-entropy luôn cho accuracy cao hơn MSE :: Không có đảm bảo như vậy, đây chỉ là lợi thế về tối ưu.

## cls-024 | bce-logits
Vì sao dùng `BCEWithLogitsLoss` thay vì `Sigmoid` rồi `BCELoss`?
+ Ổn định số học nhờ gộp sigmoid và log (log-sum-exp) :: Với logit −200, sigmoid ra 0 trong số thực dấu phẩy động rồi log(0) = −∞. Bản gộp tính đúng.
- Cho gradient khác hẳn, nên hội tụ về một nghiệm tốt hơn :: Về toán hai cách giống hệt nhau.
- Tự cân bằng các lớp mà không cần khai báo trọng số nào :: Phải truyền `pos_weight`.
- Áp dụng softmax thay cho sigmoid khi có nhiều hơn hai nhãn :: Nó luôn dùng sigmoid.

## cls-025 | pos-weight
Nhãn có 900 âm và 100 dương. `pos_weight` hợp lý ban đầu cho `BCEWithLogitsLoss`?
+ 9 :: Bằng số âm / số dương. Phần loss của mẫu dương được nhân 9, tổng đóng góp hai lớp cân nhau.
- 0,1 :: Đó là tỷ lệ mẫu dương, sẽ làm lớp hiếm bị coi nhẹ thêm.
- 0,9 :: Đó là tỷ lệ mẫu âm.
- 10 :: Đó là tổng số / số dương.

## cls-026 | ce-value
Xác suất model gán cho lớp đúng là 0,25. Cross-entropy (ln) của mẫu này?
+ 1,39 :: −ln(0,25) = ln 4 ≈ 1,386. Các lớp khác không xuất hiện trong công thức khi nhãn là one-hot.
- 0,75 :: Đó là 1 − p.
- 0,25 :: Đó là xác suất, chưa lấy −log.
- 2,00 :: Đó là khi dùng log cơ số 2.

## cls-027 | softmax-shift
Cộng cùng một hằng số vào mọi logit thì output softmax thay đổi thế nào?
+ Không đổi :: e^c triệt tiêu ở tử và mẫu. Vì vậy cài đặt softmax trừ đi max của logit để tránh tràn số.
- Phẳng hơn, vì các logit gần nhau hơn về tỷ lệ :: Softmax phụ thuộc hiệu, không phải tỷ lệ.
- Nhọn hơn, vì logit lớn được khuếch đại qua hàm mũ :: Đó là khi NHÂN logit với hằng số > 1.
- Tổng xác suất vượt quá 1, phải chuẩn hoá lại lần nữa :: Tổng luôn bằng 1.

## cls-028 | binary-softmax
Bài toán nhị phân: 1 output sigmoid so với 2 output softmax?
+ Tương đương: softmax 2 lớp bằng sigmoid của hiệu hai logit :: p₁ = σ(z₁ − z₀). Bản softmax chỉ thừa một bậc tự do.
- Softmax chính xác hơn, vì có gấp đôi số tham số ở lớp cuối :: Tham số thừa không tăng khả năng biểu diễn.
- Sigmoid chỉ dùng cho multi-label, không dùng cho nhị phân :: Sigmoid là lựa chọn chuẩn cho nhị phân.
- Softmax hai lớp cho ranh giới phi tuyến, còn sigmoid thì không :: Cả hai có cùng ranh giới tuyến tính theo feature cuối.

# Precision, recall, F1

## cls-003 | confusion-matrix
Precision trả lời câu hỏi nào?
+ Trong những mẫu model đoán là dương, bao nhiêu phần là đúng? :: Precision = TP / (TP + FP). Mẫu số là các dự đoán dương.
- Trong những mẫu thật sự dương, model tìm ra bao nhiêu phần? :: Đó là recall = TP / (TP + FN).
- Trong tất cả các mẫu, model đoán đúng bao nhiêu phần? :: Đó là accuracy = (TP + TN) / tổng.
- Trong những mẫu thật sự âm, model đoán đúng bao nhiêu phần? :: Đó là specificity = TN / (TN + FP).

## cls-004 | recall
Hệ thống sàng lọc ung thư, bỏ sót một ca bệnh là rất nghiêm trọng. Nên ưu tiên metric nào?
+ Recall :: FN (bỏ sót) là lỗi đắt nhất. Recall cao nghĩa là ít bỏ sót, chấp nhận nhiều báo động giả rồi kiểm tra lại.
- Precision :: Precision cao giảm báo động giả nhưng có thể bỏ sót nhiều ca.
- Accuracy :: Khi bệnh hiếm, đoán "khoẻ" cho mọi người đã có accuracy rất cao.
- Specificity :: Specificity đo khả năng nhận ra người khoẻ, không đo việc bỏ sót.
> Ngược lại, bộ lọc spam ưu tiên precision: xoá nhầm một email quan trọng tệ hơn để lọt một email rác.

## cls-005 | accuracy
Dữ liệu có 99% âm, 1% dương. Model luôn đoán "âm" đạt accuracy và recall (lớp dương) bao nhiêu?
+ Accuracy 99%, recall 0% :: Đúng hết mẫu âm, sai hết mẫu dương. Vì vậy accuracy gây hiểu nhầm khi lớp mất cân bằng.
- Accuracy 99%, recall 99% :: Recall chỉ tính trên mẫu dương, mà không mẫu dương nào được tìm ra.
- Accuracy 50%, recall 0% :: 50% là balanced accuracy, không phải accuracy.
- Accuracy 1%, recall 100% :: Đó là model luôn đoán "dương".

## cls-006 | f1
Precision = 1,0 và recall = 0,1. F1 xấp xỉ bao nhiêu?
+ 0,18 :: F1 = 2PR/(P+R) = 0,2/1,1 ≈ 0,18. Trung bình điều hoà bị kéo về giá trị nhỏ hơn.
- 0,55 :: Đó là trung bình cộng. F1 dùng trung bình điều hoà chính là để không cho một giá trị cao che giá trị thấp.
- 0,10 :: Đó là min(P, R). F1 gần min nhưng không bằng.
- 0,32 :: Đó là trung bình nhân √(PR).
> F-beta với β > 1 coi trọng recall hơn, β < 1 coi trọng precision hơn.

## cls-008 | threshold
Tăng ngưỡng quyết định từ 0,5 lên 0,8 thường làm precision và recall thay đổi thế nào?
+ Precision thường tăng, recall giảm hoặc giữ nguyên :: Chỉ còn các dự đoán chắc chắn nên ít FP hơn, nhưng bỏ sót nhiều hơn.
- Precision giảm, recall thường tăng :: Đó là khi hạ ngưỡng.
- Cả precision và recall đều tăng :: Đổi ngưỡng chỉ di chuyển trên đường cong PR. Muốn cả hai tăng phải có model tốt hơn.
- Không đổi, vì trọng số model không đổi và metric không phụ thuộc vào ngưỡng :: Trọng số không đổi nhưng nhãn dự đoán đổi, nên metric đổi.
> Recall giảm đơn điệu khi tăng ngưỡng. Precision thì không đảm bảo tăng ở mọi điểm.

## cls-011 | averaging
Tập có 10 lớp rất lệch, và bạn quan tâm lớp hiếm ngang với lớp phổ biến. Nên báo cáo F1 nào?
+ Macro-F1 :: Tính F1 từng lớp rồi lấy trung bình cộng, mỗi lớp có trọng số như nhau.
- Micro-F1 :: Gộp mọi TP/FP/FN nên lớp lớn chi phối. Với multi-class đơn nhãn, micro-F1 bằng accuracy.
- Weighted-F1 :: Trọng số theo số mẫu nên lớp hiếm gần như không ảnh hưởng.
- F1 của lớp có nhiều mẫu nhất :: Bỏ qua 9 lớp còn lại.

## cls-029 | cm-compute
TP = 40, FP = 10, FN = 20, TN = 130. Precision, recall và F1?
+ P = 0,80; R = 0,67; F1 = 0,73 :: 40/50, 40/60, và 2·40/(2·40 + 10 + 20) = 80/110 ≈ 0,727.
- P = 0,67; R = 0,80; F1 = 0,73 :: Đảo precision và recall. F1 đối xứng nên không đổi.
- P = 0,80; R = 0,67; F1 = 0,85 :: 0,85 là accuracy: 170/200.
- P = 0,93; R = 0,67; F1 = 0,78 :: 0,93 là specificity: 130/140.

## cls-030 | f1-tn
F1 bỏ qua hoàn toàn ô nào của confusion matrix, và hệ quả là gì?
+ TN, nên F1 đổi khi hoán đổi lớp dương và lớp âm :: F1 = 2TP/(2TP + FP + FN). Phải nói rõ lớp nào là dương khi báo cáo.
- FN, nên F1 không phát hiện được việc bỏ sót :: FN có trong công thức, qua recall.
- FP, nên F1 không phạt việc báo động giả quá nhiều :: FP có trong công thức, qua precision.
- TP, nên F1 vẫn cao dù model không tìm được mẫu nào :: TP = 0 thì F1 = 0.

## cls-031 | mcc
Khi nào MCC (Matthews correlation) đáng tin hơn F1?
+ Khi cần một số dùng cả bốn ô và lớp mất cân bằng :: MCC nằm trong [−1, 1], bằng 0 với model đoán một lớp. Luôn đoán dương khi 90% mẫu dương: F1 ≈ 0,95 nhưng MCC = 0.
- Khi chỉ quan tâm lớp dương và không cần biết tới TN :: Khi đó F1 hoặc PR-AUC hợp hơn.
- Khi muốn đánh giá xác suất mà không cần chọn ngưỡng nào :: MCC cần ngưỡng, giống F1.
- Khi model xếp hạng tài liệu theo mức độ liên quan với câu hỏi :: Đó là nDCG, MRR.

## cls-032 | micro-equals
Multi-class đơn nhãn: vì sao micro-F1 bằng accuracy?
+ Mỗi lỗi vừa là một FP của lớp này, vừa là một FN của lớp kia :: Tổng FP bằng tổng FN, nên micro-precision = micro-recall = accuracy.
- Vì micro-F1 lấy trung bình cộng F1 của tất cả các lớp :: Đó là macro-F1.
- Vì số mẫu của các lớp luôn được cân bằng trước khi tính :: Không có bước cân bằng nào.
- Vì micro-F1 bỏ qua những lớp không có dự đoán nào đúng :: Mọi lớp đều được gộp vào.
> Khi bỏ một lớp ra khỏi phép tính (ví dụ lớp "O" trong NER), đẳng thức này không còn đúng.

## cls-033 | macro-two
Có hai cách tính "macro-F1": trung bình F1 từng lớp, và F1 của macro-P với macro-R. Vì sao cần nêu rõ?
+ Hai cách cho số khác nhau, có khi lệch nhiều :: scikit-learn dùng cách một. So điểm với một bài báo phải kiểm tra họ dùng cách nào.
- Hai cách luôn bằng nhau, chỉ khác ở thứ tự các phép tính :: Trung bình điều hoà không tuyến tính nên không bằng.
- Cách thứ hai chỉ dùng được cho bài toán có hai lớp :: Dùng được cho nhiều lớp.
- Cách thứ nhất cần thêm trọng số theo tần suất của lớp :: Đó là weighted-F1.

## cls-034 | multilabel-metrics
Mẫu có nhãn thật {A, B, C}, model đoán {A, B}. Subset accuracy và Jaccard của mẫu này?
+ 0 và 0,67 :: Subset accuracy đòi trùng khớp hoàn toàn. Jaccard = |giao|/|hợp| = 2/3.
- 0,67 và 0,67 :: Subset accuracy không cho điểm một phần.
- 0 và 0,80 :: 0,80 là F1 của mẫu: 2·2/(2 + 3).
- 1 và 0,67 :: Thiếu nhãn C nên không khớp hoàn toàn.

# ROC, PR và chọn ngưỡng

## cls-009 | roc-auc
ROC-AUC = 0,85 nghĩa là gì?
+ Xác suất một mẫu dương ngẫu nhiên được chấm cao hơn một mẫu âm ngẫu nhiên là 85% :: Đây là cách diễn giải chuẩn: AUC đo chất lượng xếp hạng, không phụ thuộc ngưỡng.
- Model đoán đúng 85% số mẫu ở ngưỡng tối ưu :: Đó là accuracy. AUC không gắn với một ngưỡng nào.
- Khi model nói 85% thì đúng khoảng 85% số lần :: Đó là calibration. Model có AUC cao vẫn có thể calibrate rất tệ.
- Diện tích dưới đường precision–recall là 0,85, còn đường ROC chỉ là một cách vẽ khác của cùng thông tin :: Đó là PR-AUC (average precision). ROC vẽ TPR theo FPR.
> Vì AUC chỉ phụ thuộc thứ hạng, biến đổi điểm số bằng hàm tăng đơn điệu không làm AUC đổi.

## cls-010 | pr-auc
Lớp dương chỉ chiếm 0,1%. Vì sao ROC-AUC có thể trông rất đẹp trong khi model gần như vô dụng?
+ FPR chia cho số mẫu âm khổng lồ nên vẫn rất nhỏ dù có nhiều FP :: 1% FPR trên 999.000 mẫu âm là gần 10.000 báo động giả cho 1.000 mẫu dương, precision dưới 10%. PR curve cho thấy điều này.
- ROC-AUC bỏ qua hoàn toàn các mẫu dương :: Trục tung của ROC là TPR, tính trên mẫu dương.
- ROC-AUC bằng đúng accuracy khi lớp mất cân bằng nên chịu chung mọi nhược điểm của nó :: Hai cái khác nhau hoàn toàn.
- ROC-AUC tự động tăng khi giảm số mẫu dương :: AUC về kỳ vọng không đổi theo tỷ lệ lớp, và chính vì vậy nó che mất vấn đề precision.
> Baseline của PR-AUC là tỷ lệ mẫu dương (0,001), của ROC-AUC là 0,5.

## cls-022 | threshold-multilabel
Multi-label với 200 nhãn, tần suất rất khác nhau. Cách chọn ngưỡng hợp lý?
+ Chọn ngưỡng riêng cho từng nhãn trên validation, gộp nhãn quá hiếm :: Xác suất tối ưu khác nhau theo nhãn. Nhãn có vài mẫu validation sẽ cho ngưỡng rất nhiễu nên cần ngưỡng chung.
- Dùng 0,5 cho mọi nhãn, vì sigmoid đối xứng quanh 0,5 và không phụ thuộc vào tần suất nhãn :: 0,5 chỉ tối ưu cho accuracy khi model calibrate tốt. Với F1, ngưỡng tối ưu thường thấp hơn.
- Chọn ngưỡng riêng cho từng nhãn trên tập test :: Tối ưu trên test là leakage.
- Luôn lấy 3 nhãn có điểm cao nhất cho mọi mẫu :: Số nhãn thật thay đổi theo mẫu, nên top-k cố định vừa thừa vừa thiếu.

## cls-035 | roc-axes
Trên đường ROC, điểm (0, 0) và (1, 1) ứng với ngưỡng nào?
+ (0, 0) là ngưỡng rất cao, (1, 1) là ngưỡng rất thấp :: Ngưỡng rất cao thì không đoán dương mẫu nào. Ngưỡng rất thấp thì đoán dương tất cả.
- (0, 0) là ngưỡng rất thấp, (1, 1) là ngưỡng rất cao :: Đảo ngược.
- (0, 0) là model hoàn hảo, (1, 1) là model tệ nhất :: Model hoàn hảo đi qua (0, 1).
- Cả hai chỉ xuất hiện khi model đoán ngẫu nhiên :: Mọi đường ROC đều có hai điểm này.

## cls-036 | auc-compute
Điểm của mẫu dương: 0,8 và 0,35. Mẫu âm: 0,1 và 0,4. ROC-AUC?
+ 0,75 :: Đếm cặp dương > âm: (0,8 > 0,1), (0,8 > 0,4), (0,35 > 0,1) đúng; (0,35 > 0,4) sai. 3/4.
- 0,50 :: Đó là khi xếp hạng ngẫu nhiên.
- 0,83 :: Đó là average precision của ví dụ này.
- 1,00 :: Chỉ khi mọi mẫu dương đứng trên mọi mẫu âm.

## cls-037 | auc-below
Model có ROC-AUC = 0,2 trên test. Nhận xét nào đúng?
+ Thứ hạng bị ngược, đảo dấu điểm số sẽ được 0,8 :: Thường do nhầm cột xác suất của lớp 0 với lớp 1, hoặc nhãn bị đảo.
- Model tệ hơn ngẫu nhiên và không có thông tin nào dùng được :: Nó có thông tin, chỉ ngược chiều.
- Model đang underfit, cần train thêm nhiều epoch nữa :: Underfit cho AUC gần 0,5.
- Tập test quá lệch lớp nên AUC tụt xuống dưới 0,5 :: Tỷ lệ lớp không làm AUC giảm có hệ thống.

## cls-038 | cost-threshold
Bỏ sót (FN) đắt gấp 4 lần báo nhầm (FP), xác suất đã calibrate. Ngưỡng tối ưu?
+ 0,20 :: Đoán dương khi p·C_FN > (1 − p)·C_FP, tức p > C_FP/(C_FP + C_FN) = 1/5.
- 0,50 :: Chỉ đúng khi hai loại lỗi đắt như nhau.
- 0,80 :: Ngược chiều: đó là khi FP đắt gấp 4.
- 0,25 :: Đó là tỷ số chi phí 1/4, chưa cộng vào mẫu số.

## cls-039 | f1-threshold
Ngưỡng tối đa F1 liên hệ thế nào với F1 tối đa, khi xác suất đã calibrate?
+ Bằng một nửa F1 tối đa, nên không bao giờ vượt 0,5 :: Kết quả lý thuyết F*/2. Vì vậy với nhãn khó, ngưỡng tốt cho F1 thường thấp hơn 0,5 nhiều.
- Luôn bằng đúng 0,5, vì F1 cân bằng precision và recall :: 0,5 tối ưu cho accuracy.
- Bằng tỷ lệ mẫu dương trong tập, bất kể chất lượng model :: Tỷ lệ mẫu dương là precision của việc đoán dương tất cả.
- Luôn cao hơn 0,5 khi lớp dương hiếm, để tránh báo nhầm :: Ngược lại, thường thấp hơn.

# Mất cân bằng lớp

## cls-012 | imbalance
Cách xử lý mất cân bằng lớp nào SAI?
+ Oversample lớp hiếm trước khi chia train/test :: Bản sao của cùng một mẫu (hoặc mẫu SMOTE nội suy từ nó) lọt vào cả hai tập, gây leakage. Chỉ oversample trên train, sau khi chia.
- Dùng class weight trong loss function :: Hợp lệ: tăng mức phạt khi sai ở lớp hiếm.
- Điều chỉnh ngưỡng quyết định trên validation :: Hợp lệ, thường là cách đơn giản và hiệu quả nhất.
- Undersample lớp đa số chỉ trên tập train :: Hợp lệ khi lớp đa số có rất nhiều mẫu, đổi lại mất một phần thông tin.
> Resampling và class weight đều làm lệch xác suất đầu ra. Nếu cần xác suất đúng nghĩa thì phải calibrate lại.

## cls-021 | focal
Focal loss khác cross-entropy có trọng số ở điểm nào?
+ Giảm trọng số của mẫu dễ, dựa trên độ tự tin của model :: Nhân thêm (1 − p_t)^γ. Mẫu đã đoán đúng với p cao đóng góp rất ít, model tập trung vào mẫu khó.
- Tăng trọng số của lớp hiếm, dựa trên tần suất lớp :: Đó là class weighting (hệ số α), cố định theo lớp chứ không theo từng mẫu.
- Bỏ hẳn các mẫu âm ra khỏi loss :: Mẫu âm vẫn có mặt, chỉ bị giảm trọng số nếu dễ.
- Dùng hinge thay cho logarit trong loss :: Focal loss vẫn dựa trên −log(p).
> Với γ = 0, focal loss trở thành cross-entropy. Ra đời cho object detection (RetinaNet), nơi vùng nền dễ chiếm đa số.

## cls-023 | prior-shift
Classifier train với tỷ lệ dương 50% (đã cân bằng lại), production chỉ 5% dương. Xác suất đầu ra sẽ thế nào?
+ Quá cao cho lớp dương, cần hiệu chỉnh theo prior mới :: Nhân odds với tỷ số prior: odds_mới = odds_cũ × (0,05/0,95)/(0,5/0,5). Ví dụ 0,5 thành 0,05.
- Vẫn đúng, vì P(x|y) không thay đổi :: P(x|y) không đổi, nhưng P(y|x) phụ thuộc P(y) nên bị lệch.
- Quá thấp cho lớp dương, cần hạ ngưỡng quyết định :: Ngược hướng: model tưởng lớp dương phổ biến hơn thực tế.
- ROC-AUC sẽ giảm mạnh tương ứng với tỷ lệ lớp :: AUC về kỳ vọng không đổi khi chỉ thay đổi prior. Precision mới là thứ giảm mạnh.

## cls-040 | smote
SMOTE tạo mẫu mới bằng cách nào?
+ Nội suy giữa một mẫu lớp hiếm và một hàng xóm cùng lớp :: x_new = x + λ(x_nn − x) với λ ∈ [0, 1]. Kém phù hợp với văn bản hoặc ảnh thô, vì điểm nội suy không có nghĩa.
- Sao chép nguyên các mẫu lớp hiếm cho tới khi cân bằng :: Đó là random oversampling.
- Thêm nhiễu Gaussian vào mọi mẫu của cả hai lớp :: Đó là một kiểu augmentation khác.
- Xoá các mẫu lớp đa số nằm sát ranh giới quyết định :: Đó là Tomek links hoặc NearMiss.

## cls-041 | effective
Với deep learning, undersample lớp đa số trong khi tăng class weight cho lớp đó cùng hệ số ("downsample + upweight") để làm gì?
+ Hội tụ nhanh hơn mà xác suất vẫn được calibrate :: Mỗi batch có đủ mẫu hiếm, còn trọng số khôi phục tỷ lệ thật trong loss.
- Tăng gấp đôi tác động cân bằng lên lớp hiếm trong loss :: Hai phép này bù trừ nhau, không cộng dồn.
- Giảm số tham số của lớp cuối để model bớt overfit :: Không đổi kiến trúc.
- Loại bỏ mẫu nhiễu, vì mẫu nhiễu thường thuộc lớp đa số :: Chọn mẫu ngẫu nhiên, không lọc nhiễu.

## cls-042 | batch-rare
Lớp hiếm chiếm 0,5%, batch size 32. Xác suất một batch không có mẫu hiếm nào?
+ Khoảng 85% :: 0,995³² ≈ 0,852. Gradient của lớp hiếm vì vậy rất thất thường, nên dùng sampler cân bằng hoặc batch lớn.
- Khoảng 50% :: Không khớp: cần khoảng 138 mẫu mới có 50%.
- Khoảng 16% :: Đó gần với xác suất có ít nhất một mẫu.
- Khoảng 0,5% :: Đó là tỷ lệ của lớp.

# Calibration

## cls-015 | calibration
Model được gọi là "well calibrated" khi nào?
+ Trong các mẫu được đoán 70%, khoảng 70% thật sự dương :: Xác suất khớp với tần suất thực tế. Quan trọng khi dùng điểm số để ra quyết định hoặc kết hợp nhiều model.
- Accuracy trên train và trên test bằng nhau :: Đó là không overfit, không nói gì về xác suất.
- Các lớp được dự đoán với số lượng bằng nhau trên một tập đã cân bằng :: Phân phối dự đoán không phải là calibration.
- Mọi dự đoán đều có xác suất trên 90% :: Đó thường là dấu hiệu quá tự tin (overconfident).
> Đo bằng reliability diagram và ECE. Sửa bằng temperature scaling, Platt scaling hoặc isotonic regression, fit trên validation.

## cls-016 | temperature-scaling
Temperature scaling sau khi train ảnh hưởng thế nào tới accuracy?
+ Không đổi, vì chia mọi logit cho cùng một T > 0 không đổi argmax :: Chỉ độ tự tin thay đổi: T > 1 làm phân phối phẳng hơn, T < 1 làm nhọn hơn.
- Tăng nhẹ, vì model bớt tự tin ở các mẫu khó và nhường chỗ cho lớp có xác suất đứng thứ hai :: Bớt tự tin không đổi lớp được chọn.
- Giảm nhẹ, vì xác suất bị làm phẳng đi :: Thứ hạng giữa các lớp giữ nguyên nên accuracy không giảm.
- Tuỳ vào T lớn hơn hay nhỏ hơn 1 :: Với mọi T > 0, argmax đều không đổi.

## cls-020 | label-smoothing
Label smoothing với ε = 0,1 làm gì?
+ Trộn nhãn one-hot với phân phối đều, để model bớt quá tự tin :: Nhãn thành (1−ε)·onehot + ε/K. Logit không bị đẩy ra vô hạn, thường giúp tổng quát hoá và calibration.
- Bỏ ngẫu nhiên 10% nhãn trong mỗi batch khi train để model không học thuộc :: Đó gần với ý tưởng dropout trên nhãn, không phải label smoothing.
- Sửa lại 10% nhãn bị nghi là sai :: Không có bước phát hiện nào cả, mọi nhãn đều được làm mềm như nhau.
- Lấy trung bình nhãn của các mẫu gần nhau :: Đó là kiểu label propagation hoặc mixup.
> Teacher train với label smoothing có thể distill kém hơn, vì thông tin tương đối giữa các lớp sai bị xoá bớt (Müller et al., 2019).

## cls-043 | ece
Expected Calibration Error (ECE) được tính thế nào?
+ Chia bin theo độ tự tin, lấy trung bình có trọng số của |accuracy − độ tự tin| :: Nhạy với số bin. ECE thấp không có nghĩa model tốt: đoán đúng base rate cho mọi mẫu cũng có ECE thấp.
- Lấy trung bình bình phương của (xác suất − nhãn) trên mọi mẫu :: Đó là Brier score.
- Lấy cross-entropy trên test trừ đi cross-entropy trên train :: Đó là một cách đo overfit.
- Lấy hiệu giữa accuracy ở ngưỡng tối ưu và ở ngưỡng 0,5 :: Không liên quan tới calibration.

## cls-044 | platt-isotonic
Chọn Platt scaling hay isotonic regression?
+ Platt khi ít dữ liệu validation, isotonic khi có hàng nghìn mẫu :: Platt fit sigmoid 2 tham số. Isotonic là hàm bậc thang đơn điệu bất kỳ, linh hoạt nhưng dễ overfit.
- Isotonic khi ít dữ liệu, vì nó không có tham số nào phải học :: Không tham số ở đây nghĩa là rất linh hoạt, cần nhiều dữ liệu.
- Platt cho cây quyết định, isotonic cho mạng neural :: Chọn theo lượng dữ liệu và hình dạng méo, không theo loại model.
- Hai cách cho kết quả giống hệt nhau vì đều đơn điệu tăng :: Dạng hàm khác nhau nên kết quả khác.

## cls-045 | overconfident
Mạng deep hiện đại thường mất calibration theo hướng nào, và vì sao?
+ Quá tự tin, vì NLL vẫn giảm được bằng cách phóng to logit :: Khi train accuracy đã 100%, model tiếp tục tăng độ lớn logit. Guo et al. (2017) cho thấy temperature scaling sửa khá tốt.
- Quá rụt rè, vì dropout làm xác suất dồn về giữa :: Ngược với quan sát phổ biến.
- Quá rụt rè, vì softmax luôn chia đều cho mọi lớp :: Softmax không chia đều.
- Quá tự tin, vì batch norm bị tắt khi chạy inference :: Batch norm không tắt, chỉ đổi thống kê.

# Phân cấp, nhãn nhiễu, nhãn thiếu

## cls-017 | hierarchical
Classification phân cấp (ví dụ Thể thao → Bóng đá → Ngoại hạng Anh). Vấn đề của cách đi từ trên xuống (một classifier mỗi nút) là gì?
+ Sai ở tầng trên thì mọi tầng dưới đều sai theo :: Lỗi lan truyền (error propagation). Đổi lại, mỗi classifier đơn giản và dự đoán luôn nhất quán với cây.
- Dự đoán có thể mâu thuẫn, ví dụ "Bóng đá" mà không "Thể thao" :: Đó là nhược điểm của cách flat hoặc multi-label độc lập. Đi từ trên xuống thì luôn nhất quán.
- Không dùng được khi mỗi nút có hơn hai nhánh con :: Mỗi nút có thể là một classifier multi-class.
- Bắt buộc phải có số mẫu bằng nhau ở mọi lá :: Không bắt buộc, dù lớp lá hiếm vẫn là khó khăn chung.
> Các cách khác: một model với nhiều head theo tầng, hoặc loss phạt vi phạm phân cấp (xác suất con không được lớn hơn cha).

## cls-018 | hierarchical-metric
Nhãn thật là "Bóng đá". Model A đoán "Bóng rổ", model B đoán "Nấu ăn". Accuracy thường coi hai lỗi này như nhau. Metric nào phân biệt được?
+ Hierarchical F1, tính cả các nút tổ tiên :: So sánh tập {nhãn + tổ tiên}. "Bóng rổ" vẫn đúng ở nút "Thể thao" nên được điểm một phần.
- Macro-F1 tính trên các nhãn lá :: Macro chỉ đổi trọng số giữa các lớp, vẫn coi mọi lỗi như nhau.
- ROC-AUC tính theo kiểu one-vs-rest :: AUC đo xếp hạng cho từng lớp, không biết tới cây nhãn.
- Exact match ratio trên mọi tầng :: Exact match còn khắt khe hơn: sai một tầng là 0 điểm.

## cls-019 | label-noise
Nhãn train có khoảng 10% sai ngẫu nhiên. Cách nào hợp lý nhất để tìm các nhãn sai?
+ Lấy dự đoán out-of-fold, xem lại mẫu mà model rất tự tin nhưng khác nhãn :: Đây là ý tưởng của confident learning (cleanlab). Phải dùng out-of-fold để model chưa học thuộc nhãn sai.
- Lấy dự đoán trên chính tập train, xem lại mẫu mà model đoán sai ở epoch cuối cùng :: Model đủ lớn sẽ thuộc luôn nhãn sai, nên các mẫu lỗi biến mất khỏi danh sách.
- Xoá mọi mẫu có loss cao ở epoch cuối cùng :: Loss cao có thể là mẫu khó mà đúng, hoặc thuộc lớp hiếm. Xoá mù quáng làm hại model.
- Tăng số epoch để model tự bỏ qua nhãn sai :: Ngược lại, train lâu làm model ghi nhớ nhiễu. Nó học mẫu sạch trước, mẫu nhiễu sau.
> Các cách giảm tác hại của nhãn nhiễu: label smoothing, early stopping, làm sạch dữ liệu. Quan trọng nhất là tập validation và test phải sạch.

## cls-046 | constraint
Hierarchical multi-label với sigmoid từng nút. Cách đơn giản để đảm bảo P(con) ≤ P(cha)?
+ Lấy P(cha) = max của chính nó và mọi con :: Đây là ý tưởng của C-HMCNN. Hoặc nhân dồn xác suất có điều kiện từ gốc xuống.
- Tăng trọng số loss của các nút cha lên thật cao :: Khuyến khích chứ không đảm bảo.
- Dùng một softmax duy nhất trên toàn bộ các nút của cây :: Cha và con sẽ cạnh tranh nhau, vô lý khi cả hai cùng đúng.
- Chỉ train trên các nút lá rồi bỏ hẳn các nút cha :: Mất khả năng dừng ở nút cha khi không chắc lá nào.

## cls-047 | conditional
Cây 3 tầng, xác suất có điều kiện dọc đường đi là 0,9; 0,8; 0,5. Xác suất của lá?
+ 0,36 :: 0,9 · 0,8 · 0,5. Nếu ngưỡng là 0,5 thì nên dừng ở tầng 2 (0,72).
- 0,50 :: Đó là xác suất có điều kiện ở tầng cuối, chưa nhân tổ tiên.
- 0,73 :: Đó là trung bình cộng.
- 0,90 :: Đó là xác suất tầng đầu.

## cls-048 | missing-labels
Trong dữ liệu multi-label, "không có nhãn" có thể là "chưa ai gán". Train BCE bình thường thì sao?
+ Coi nhãn thiếu là âm, nên model bị đẩy xác suất xuống :: Đây là bài toán positive-unlabeled. Cách xử lý: mask nhãn không chắc, hoặc giảm trọng số mẫu âm.
- Không ảnh hưởng, vì BCE tự bỏ qua những nhãn bằng 0 :: BCE phạt cả nhãn 0.
- Model bị đẩy xác suất lên, vì có ít mẫu âm hơn thực tế :: Ngược lại, có nhiều mẫu âm giả.
- Loss thành NaN, vì không có nhãn để tính logarit :: Nhãn 0 vẫn tính được.

## cls-049 | noise-type
Nhiễu nhãn nào nguy hiểm hơn cho classifier, với cùng tỷ lệ 20%?
+ Nhiễu có hệ thống: lớp A luôn bị gán nhầm thành B :: Model học đúng quy luật sai đó. Nhiễu ngẫu nhiên đều phần nào tự triệt tiêu khi có nhiều dữ liệu.
- Nhiễu ngẫu nhiên đều trên mọi lớp, vì không đoán trước được :: Lớp đúng vẫn chiếm đa số ở mỗi vùng nên model còn học được.
- Hai loại như nhau, vì cùng có 20% nhãn bị sai :: Cấu trúc của nhiễu quan trọng hơn tỷ lệ.
- Nhiễu ở tập train luôn nguy hiểm hơn nhiễu ở tập test :: Đề hỏi loại nhiễu. Nhiễu test cũng nguy hiểm vì làm chọn sai model.
