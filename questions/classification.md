# Classification và metrics

## cls-001 | 1 | types
Một bài báo có thể vừa thuộc "Kinh tế" vừa thuộc "Chính trị". Đây là loại bài toán nào?
+ Multi-label classification :: Mỗi mẫu có thể có 0, 1 hoặc nhiều nhãn cùng lúc. Mỗi nhãn là một quyết định nhị phân.
- Multi-class classification :: Multi-class yêu cầu mỗi mẫu có đúng một lớp trong nhiều lớp loại trừ nhau.
- Binary classification :: Binary chỉ có hai lớp cho cả bài toán.
- Hierarchical clustering :: Clustering không có nhãn cho trước.

## cls-002 | 1 | softmax-sigmoid
Lớp output và loss phù hợp cho multi-label classification?
+ Sigmoid cho từng nhãn + binary cross-entropy :: Các nhãn độc lập, mỗi nhãn có xác suất riêng và tổng không cần bằng 1.
- Softmax trên mọi nhãn + categorical cross-entropy :: Softmax ép tổng xác suất bằng 1, các nhãn phải cạnh tranh nhau. Dùng cho multi-class.
- Softmax trên mọi nhãn + mean squared error :: Sai cả activation lẫn loss cho bài toán này.
- Không activation + hinge loss giữa các cặp nhãn :: Đây là cách của bài toán ranking, không cho xác suất từng nhãn.
> Trong PyTorch: `BCEWithLogitsLoss` cho multi-label, `CrossEntropyLoss` cho multi-class. Cả hai nhận logits, không tự thêm sigmoid hay softmax trước.

## cls-003 | 1 | confusion-matrix
Precision trả lời câu hỏi nào?
+ Trong những mẫu model đoán là dương, bao nhiêu phần là đúng? :: Precision = TP / (TP + FP). Mẫu số là các dự đoán dương.
- Trong những mẫu thật sự dương, model tìm ra bao nhiêu phần? :: Đó là recall = TP / (TP + FN).
- Trong tất cả các mẫu, model đoán đúng bao nhiêu phần? :: Đó là accuracy = (TP + TN) / tổng.
- Trong những mẫu thật sự âm, model đoán đúng bao nhiêu phần? :: Đó là specificity = TN / (TN + FP).

## cls-004 | 1 | recall
Hệ thống sàng lọc ung thư, bỏ sót một ca bệnh là rất nghiêm trọng. Nên ưu tiên metric nào?
+ Recall :: FN (bỏ sót) là lỗi đắt nhất. Recall cao nghĩa là ít bỏ sót, chấp nhận nhiều báo động giả rồi kiểm tra lại.
- Precision :: Precision cao giảm báo động giả nhưng có thể bỏ sót nhiều ca.
- Accuracy :: Khi bệnh hiếm, đoán "khoẻ" cho mọi người đã có accuracy rất cao.
- Specificity :: Specificity đo khả năng nhận ra người khoẻ, không đo việc bỏ sót.
> Ngược lại, bộ lọc spam ưu tiên precision: xoá nhầm một email quan trọng tệ hơn để lọt một email rác.

## cls-005 | 1 | accuracy
Dữ liệu có 99% âm, 1% dương. Model luôn đoán "âm" đạt accuracy và recall (lớp dương) bao nhiêu?
+ Accuracy 99%, recall 0% :: Đúng hết mẫu âm, sai hết mẫu dương. Vì vậy accuracy gây hiểu nhầm khi lớp mất cân bằng.
- Accuracy 99%, recall 99% :: Recall chỉ tính trên mẫu dương, mà không mẫu dương nào được tìm ra.
- Accuracy 50%, recall 0% :: 50% là balanced accuracy, không phải accuracy.
- Accuracy 1%, recall 100% :: Đó là model luôn đoán "dương".

## cls-006 | 1 | f1
Precision = 1,0 và recall = 0,1. F1 xấp xỉ bao nhiêu?
+ 0,18 :: F1 = 2PR/(P+R) = 0,2/1,1 ≈ 0,18. Trung bình điều hoà bị kéo về giá trị nhỏ hơn.
- 0,55 :: Đó là trung bình cộng. F1 dùng trung bình điều hoà chính là để không cho một giá trị cao che giá trị thấp.
- 0,10 :: Đó là min(P, R). F1 gần min nhưng không bằng.
- 0,32 :: Đó là trung bình nhân √(PR).
> F-beta với β > 1 coi trọng recall hơn, β < 1 coi trọng precision hơn.

## cls-007 | 1 | logistic
Logistic regression là model tuyến tính theo nghĩa nào?
+ Log-odds là hàm tuyến tính của feature :: log(p/(1−p)) = w·x + b. Vì vậy ranh giới quyết định là một siêu phẳng.
- Xác suất là hàm tuyến tính của feature :: Xác suất đi qua sigmoid nên có dạng chữ S.
- Loss là hàm tuyến tính của trọng số :: Log-loss là hàm lồi nhưng không tuyến tính.
- Model chỉ dự đoán được các giá trị liên tục :: Nó dự đoán xác suất của lớp, dùng cho classification.

## cls-008 | 1 | threshold
Tăng ngưỡng quyết định từ 0,5 lên 0,8 thường làm precision và recall thay đổi thế nào?
+ Precision thường tăng, recall giảm hoặc giữ nguyên :: Chỉ còn các dự đoán chắc chắn nên ít FP hơn, nhưng bỏ sót nhiều hơn.
- Precision giảm, recall thường tăng :: Đó là khi hạ ngưỡng.
- Cả precision và recall đều tăng :: Đổi ngưỡng chỉ di chuyển trên đường cong PR. Muốn cả hai tăng phải có model tốt hơn.
- Không đổi, vì trọng số model không đổi và metric không phụ thuộc vào ngưỡng :: Trọng số không đổi nhưng nhãn dự đoán đổi, nên metric đổi.
> Recall giảm đơn điệu khi tăng ngưỡng. Precision thì không đảm bảo tăng ở mọi điểm.

## cls-009 | 2 | roc-auc
ROC-AUC = 0,85 nghĩa là gì?
+ Xác suất một mẫu dương ngẫu nhiên được chấm cao hơn một mẫu âm ngẫu nhiên là 85% :: Đây là cách diễn giải chuẩn: AUC đo chất lượng xếp hạng, không phụ thuộc ngưỡng.
- Model đoán đúng 85% số mẫu ở ngưỡng tối ưu :: Đó là accuracy. AUC không gắn với một ngưỡng nào.
- Khi model nói 85% thì đúng khoảng 85% số lần :: Đó là calibration. Model có AUC cao vẫn có thể calibrate rất tệ.
- Diện tích dưới đường precision–recall là 0,85, còn đường ROC chỉ là một cách vẽ khác của cùng thông tin :: Đó là PR-AUC (average precision). ROC vẽ TPR theo FPR.
> Vì AUC chỉ phụ thuộc thứ hạng, biến đổi điểm số bằng hàm tăng đơn điệu không làm AUC đổi.

## cls-010 | 2 | pr-auc
Lớp dương chỉ chiếm 0,1%. Vì sao ROC-AUC có thể trông rất đẹp trong khi model gần như vô dụng?
+ FPR chia cho số mẫu âm khổng lồ nên vẫn rất nhỏ dù có nhiều FP :: 1% FPR trên 999.000 mẫu âm là gần 10.000 báo động giả cho 1.000 mẫu dương, precision dưới 10%. PR curve cho thấy điều này.
- ROC-AUC bỏ qua hoàn toàn các mẫu dương :: Trục tung của ROC là TPR, tính trên mẫu dương.
- ROC-AUC bằng đúng accuracy khi lớp mất cân bằng nên chịu chung mọi nhược điểm của nó :: Hai cái khác nhau hoàn toàn.
- ROC-AUC tự động tăng khi giảm số mẫu dương :: AUC về kỳ vọng không đổi theo tỷ lệ lớp, và chính vì vậy nó che mất vấn đề precision.
> Baseline của PR-AUC là tỷ lệ mẫu dương (0,001), của ROC-AUC là 0,5.

## cls-011 | 2 | averaging
Tập có 10 lớp rất lệch, và bạn quan tâm lớp hiếm ngang với lớp phổ biến. Nên báo cáo F1 nào?
+ Macro-F1 :: Tính F1 từng lớp rồi lấy trung bình cộng, mỗi lớp có trọng số như nhau.
- Micro-F1 :: Gộp mọi TP/FP/FN nên lớp lớn chi phối. Với multi-class đơn nhãn, micro-F1 bằng accuracy.
- Weighted-F1 :: Trọng số theo số mẫu nên lớp hiếm gần như không ảnh hưởng.
- F1 của lớp có nhiều mẫu nhất :: Bỏ qua 9 lớp còn lại.

## cls-012 | 2 | imbalance
Cách xử lý mất cân bằng lớp nào SAI?
+ Oversample lớp hiếm trước khi chia train/test :: Bản sao của cùng một mẫu (hoặc mẫu SMOTE nội suy từ nó) lọt vào cả hai tập, gây leakage. Chỉ oversample trên train, sau khi chia.
- Dùng class weight trong loss function :: Hợp lệ: tăng mức phạt khi sai ở lớp hiếm.
- Điều chỉnh ngưỡng quyết định trên validation :: Hợp lệ, thường là cách đơn giản và hiệu quả nhất.
- Undersample lớp đa số chỉ trên tập train :: Hợp lệ khi lớp đa số có rất nhiều mẫu, đổi lại mất một phần thông tin.
> Resampling và class weight đều làm lệch xác suất đầu ra. Nếu cần xác suất đúng nghĩa thì phải calibrate lại.

## cls-013 | 2 | cross-entropy
Bài toán 10 lớp cân bằng, model mới khởi tạo ngẫu nhiên. Cross-entropy ban đầu nên khoảng bao nhiêu?
+ 2,3 :: Đoán đều 1/10 cho mỗi lớp: −ln(1/10) = ln(10) ≈ 2,303. Rất tiện để kiểm tra pipeline.
- 0,1 :: 0,1 là xác suất của mỗi lớp, loss là −ln của nó.
- 1,0 :: Không ứng với phân phối đều trên 10 lớp.
- 10,0 :: Loss lớn vậy nghĩa là model rất tự tin mà sai, thường do khởi tạo hoặc learning rate có vấn đề.
> Kiểm tra nhanh trước khi train: loss ban đầu ≈ ln(số lớp), và model phải overfit được một batch nhỏ.

## cls-014 | 2 | ce-vs-mse
Vì sao dùng cross-entropy chứ không dùng MSE với output softmax/sigmoid?
+ MSE cho gradient rất nhỏ khi model sai mà rất tự tin :: Gradient của MSE nhân với đạo hàm sigmoid, gần 0 ở vùng bão hoà. Với cross-entropy, gradient theo logit là p − y, vẫn lớn khi sai.
- MSE không tính được trên giá trị xác suất :: Tính được (đó là Brier score), chỉ là tối ưu kém hơn.
- Cross-entropy có miền giá trị bị chặn trong [0, 1] :: Cross-entropy không bị chặn trên. MSE trên xác suất mới bị chặn.
- Cross-entropy luôn cho accuracy cao hơn MSE :: Không có đảm bảo như vậy, đây chỉ là lợi thế về tối ưu.

## cls-015 | 2 | calibration
Model được gọi là "well calibrated" khi nào?
+ Trong các mẫu được đoán 70%, khoảng 70% thật sự dương :: Xác suất khớp với tần suất thực tế. Quan trọng khi dùng điểm số để ra quyết định hoặc kết hợp nhiều model.
- Accuracy trên train và trên test bằng nhau :: Đó là không overfit, không nói gì về xác suất.
- Các lớp được dự đoán với số lượng bằng nhau trên một tập đã cân bằng :: Phân phối dự đoán không phải là calibration.
- Mọi dự đoán đều có xác suất trên 90% :: Đó thường là dấu hiệu quá tự tin (overconfident).
> Đo bằng reliability diagram và ECE. Sửa bằng temperature scaling, Platt scaling hoặc isotonic regression, fit trên validation.

## cls-016 | 2 | temperature-scaling
Temperature scaling sau khi train ảnh hưởng thế nào tới accuracy?
+ Không đổi, vì chia mọi logit cho cùng một T > 0 không đổi argmax :: Chỉ độ tự tin thay đổi: T > 1 làm phân phối phẳng hơn, T < 1 làm nhọn hơn.
- Tăng nhẹ, vì model bớt tự tin ở các mẫu khó và nhường chỗ cho lớp có xác suất đứng thứ hai :: Bớt tự tin không đổi lớp được chọn.
- Giảm nhẹ, vì xác suất bị làm phẳng đi :: Thứ hạng giữa các lớp giữ nguyên nên accuracy không giảm.
- Tuỳ vào T lớn hơn hay nhỏ hơn 1 :: Với mọi T > 0, argmax đều không đổi.

## cls-017 | 2 | hierarchical
Classification phân cấp (ví dụ Thể thao → Bóng đá → Ngoại hạng Anh). Vấn đề của cách đi từ trên xuống (một classifier mỗi nút) là gì?
+ Sai ở tầng trên thì mọi tầng dưới đều sai theo :: Lỗi lan truyền (error propagation). Đổi lại, mỗi classifier đơn giản và dự đoán luôn nhất quán với cây.
- Dự đoán có thể mâu thuẫn, ví dụ "Bóng đá" mà không "Thể thao" :: Đó là nhược điểm của cách flat hoặc multi-label độc lập. Đi từ trên xuống thì luôn nhất quán.
- Không dùng được khi mỗi nút có hơn hai nhánh con :: Mỗi nút có thể là một classifier multi-class.
- Bắt buộc phải có số mẫu bằng nhau ở mọi lá :: Không bắt buộc, dù lớp lá hiếm vẫn là khó khăn chung.
> Các cách khác: một model với nhiều head theo tầng, hoặc loss phạt vi phạm phân cấp (xác suất con không được lớn hơn cha).

## cls-018 | 2 | hierarchical-metric
Nhãn thật là "Bóng đá". Model A đoán "Bóng rổ", model B đoán "Nấu ăn". Accuracy thường coi hai lỗi này như nhau. Metric nào phân biệt được?
+ Hierarchical F1, tính cả các nút tổ tiên :: So sánh tập {nhãn + tổ tiên}. "Bóng rổ" vẫn đúng ở nút "Thể thao" nên được điểm một phần.
- Macro-F1 tính trên các nhãn lá :: Macro chỉ đổi trọng số giữa các lớp, vẫn coi mọi lỗi như nhau.
- ROC-AUC tính theo kiểu one-vs-rest :: AUC đo xếp hạng cho từng lớp, không biết tới cây nhãn.
- Exact match ratio trên mọi tầng :: Exact match còn khắt khe hơn: sai một tầng là 0 điểm.

## cls-019 | 3 | label-noise
Nhãn train có khoảng 10% sai ngẫu nhiên. Cách nào hợp lý nhất để tìm các nhãn sai?
+ Lấy dự đoán out-of-fold, xem lại mẫu mà model rất tự tin nhưng khác nhãn :: Đây là ý tưởng của confident learning (cleanlab). Phải dùng out-of-fold để model chưa học thuộc nhãn sai.
- Lấy dự đoán trên chính tập train, xem lại mẫu mà model đoán sai ở epoch cuối cùng :: Model đủ lớn sẽ thuộc luôn nhãn sai, nên các mẫu lỗi biến mất khỏi danh sách.
- Xoá mọi mẫu có loss cao ở epoch cuối cùng :: Loss cao có thể là mẫu khó mà đúng, hoặc thuộc lớp hiếm. Xoá mù quáng làm hại model.
- Tăng số epoch để model tự bỏ qua nhãn sai :: Ngược lại, train lâu làm model ghi nhớ nhiễu. Nó học mẫu sạch trước, mẫu nhiễu sau.
> Các cách giảm tác hại của nhãn nhiễu: label smoothing, early stopping, làm sạch dữ liệu. Quan trọng nhất là tập validation và test phải sạch.

## cls-020 | 3 | label-smoothing
Label smoothing với ε = 0,1 làm gì?
+ Trộn nhãn one-hot với phân phối đều, để model bớt quá tự tin :: Nhãn thành (1−ε)·onehot + ε/K. Logit không bị đẩy ra vô hạn, thường giúp tổng quát hoá và calibration.
- Bỏ ngẫu nhiên 10% nhãn trong mỗi batch khi train để model không học thuộc :: Đó gần với ý tưởng dropout trên nhãn, không phải label smoothing.
- Sửa lại 10% nhãn bị nghi là sai :: Không có bước phát hiện nào cả, mọi nhãn đều được làm mềm như nhau.
- Lấy trung bình nhãn của các mẫu gần nhau :: Đó là kiểu label propagation hoặc mixup.
> Teacher train với label smoothing có thể distill kém hơn, vì thông tin tương đối giữa các lớp sai bị xoá bớt (Müller et al., 2019).

## cls-021 | 3 | focal
Focal loss khác cross-entropy có trọng số ở điểm nào?
+ Giảm trọng số của mẫu dễ, dựa trên độ tự tin của model :: Nhân thêm (1 − p_t)^γ. Mẫu đã đoán đúng với p cao đóng góp rất ít, model tập trung vào mẫu khó.
- Tăng trọng số của lớp hiếm, dựa trên tần suất lớp :: Đó là class weighting (hệ số α), cố định theo lớp chứ không theo từng mẫu.
- Bỏ hẳn các mẫu âm ra khỏi loss :: Mẫu âm vẫn có mặt, chỉ bị giảm trọng số nếu dễ.
- Dùng hinge thay cho logarit trong loss :: Focal loss vẫn dựa trên −log(p).
> Với γ = 0, focal loss trở thành cross-entropy. Ra đời cho object detection (RetinaNet), nơi vùng nền dễ chiếm đa số.

## cls-022 | 3 | threshold-multilabel
Multi-label với 200 nhãn, tần suất rất khác nhau. Cách chọn ngưỡng hợp lý?
+ Chọn ngưỡng riêng cho từng nhãn trên validation, gộp nhãn quá hiếm :: Xác suất tối ưu khác nhau theo nhãn. Nhãn có vài mẫu validation sẽ cho ngưỡng rất nhiễu nên cần ngưỡng chung.
- Dùng 0,5 cho mọi nhãn, vì sigmoid đối xứng quanh 0,5 và không phụ thuộc vào tần suất nhãn :: 0,5 chỉ tối ưu cho accuracy khi model calibrate tốt. Với F1, ngưỡng tối ưu thường thấp hơn.
- Chọn ngưỡng riêng cho từng nhãn trên tập test :: Tối ưu trên test là leakage.
- Luôn lấy 3 nhãn có điểm cao nhất cho mọi mẫu :: Số nhãn thật thay đổi theo mẫu, nên top-k cố định vừa thừa vừa thiếu.

## cls-023 | 3 | prior-shift
Classifier train với tỷ lệ dương 50% (đã cân bằng lại), production chỉ 5% dương. Xác suất đầu ra sẽ thế nào?
+ Quá cao cho lớp dương, cần hiệu chỉnh theo prior mới :: Nhân odds với tỷ số prior: odds_mới = odds_cũ × (0,05/0,95)/(0,5/0,5). Ví dụ 0,5 thành 0,05.
- Vẫn đúng, vì P(x|y) không thay đổi :: P(x|y) không đổi, nhưng P(y|x) phụ thuộc P(y) nên bị lệch.
- Quá thấp cho lớp dương, cần hạ ngưỡng quyết định :: Ngược hướng: model tưởng lớp dương phổ biến hơn thực tế.
- ROC-AUC sẽ giảm mạnh tương ứng với tỷ lệ lớp :: AUC về kỳ vọng không đổi khi chỉ thay đổi prior. Precision mới là thứ giảm mạnh.
