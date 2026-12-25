# Các loại bài toán và loss

## ml-001 | supervised
Supervised learning khác unsupervised learning ở điểm cốt lõi nào?
+ Supervised học từ dữ liệu có nhãn, unsupervised thì không :: Supervised học ánh xạ x → y từ các cặp (x, y). Unsupervised chỉ có x và tìm cấu trúc trong đó.
- Supervised dùng neural network, unsupervised dùng thuật toán cổ điển :: Loại model không quyết định. Autoencoder là neural network nhưng không cần nhãn; logistic regression là cổ điển nhưng cần nhãn.
- Supervised cần nhiều dữ liệu, unsupervised cần ít dữ liệu hơn :: Lượng dữ liệu không phải tiêu chí phân biệt. Unsupervised thường còn dùng nhiều dữ liệu hơn vì không tốn công gán nhãn.
- Supervised cần con người giám sát suốt quá trình train :: "Supervised" nói về nhãn đi kèm dữ liệu, không phải có người ngồi canh.
> Self-supervised (như MLM của BERT) nằm ở giữa: nhãn được tạo tự động từ chính dữ liệu, ví dụ che một từ rồi đoán lại từ đó.

## ml-005 | gradient-descent
Gradient descent cập nhật tham số theo hướng nào?
+ Ngược hướng gradient của loss :: Gradient chỉ hướng loss tăng nhanh nhất, nên đi ngược lại để giảm: w ← w − lr · ∇L(w).
- Cùng hướng gradient của loss :: Đi cùng hướng gradient làm loss tăng (gradient ascent).
- Vuông góc với gradient của loss :: Đi vuông góc thì loss gần như không đổi (đi dọc đường đồng mức).
- Hướng ngẫu nhiên, giữ lại nếu loss giảm :: Đó là random search. "Stochastic" trong SGD chỉ có nghĩa là gradient tính trên mẫu ngẫu nhiên.

## ml-006 | regression-loss
Khi nào nên dùng MAE thay vì MSE cho bài toán regression?
+ Khi dữ liệu có outlier mà không muốn chúng chi phối model :: MSE bình phương sai số nên một outlier có thể lấn át. MAE tăng tuyến tính nên bền hơn.
- Khi muốn phạt thật nặng các sai số lớn :: Đó là lý do chọn MSE.
- Khi cần loss khả vi ở mọi điểm :: MAE không khả vi tại 0. MSE mới trơn ở mọi nơi.
- Khi muốn model dự đoán giá trị trung bình có điều kiện :: Tối thiểu MSE cho ra mean, còn tối thiểu MAE cho ra median.
> Huber loss kết hợp hai cái: bình phương khi sai số nhỏ, tuyến tính khi sai số lớn.

## ml-007 | regression-to-mean
Nhãn điểm ảnh đẹp nằm hầu hết trong khoảng 4–6/10. Một model regression đạt MSE rất thấp. Rủi ro chính là gì?
+ Model có thể chỉ đoán gần 5 cho mọi ảnh :: Khi nhãn dồn về giữa, đoán giá trị trung bình đã cho MSE thấp dù model không phân biệt được gì. Luôn so với baseline "đoán trung bình".
- Model chắc chắn đã overfit tập train :: MSE thấp do nhãn ít biến thiên, không suy ra được overfitting.
- Learning rate đang đặt quá cao :: Learning rate quá cao thường làm loss dao động hoặc phân kỳ, không phải thấp.
- MSE không dùng được cho nhãn có giới hạn :: Dùng được. Vấn đề là phân phối nhãn, không phải miền giá trị.
> R² = 1 − MSE/Var(y) phát hiện ngay trường hợp này: đoán trung bình cho R² = 0.

## ml-020 | huber
Huber loss với ngưỡng δ hoạt động thế nào?
+ Bình phương khi |sai số| ≤ δ, tuyến tính khi lớn hơn :: ½e² ở gần 0 nên trơn, δ(|e| − ½δ) ở xa nên outlier không lấn át.
- Tuyến tính khi |sai số| ≤ δ, bình phương khi lớn hơn :: Ngược lại, như vậy outlier còn bị phạt nặng hơn.
- Bằng 0 khi |sai số| ≤ δ, tuyến tính khi lớn hơn δ :: Đó là ε-insensitive loss của SVR.
- Bằng 0 khi |sai số| ≤ δ, bằng 1 với mọi sai số lớn hơn :: Đó là 0–1 loss có ngưỡng, không train bằng gradient được.

## ml-021 | quantile
Muốn dự đoán mức p90 của latency thay vì trung bình, dùng loss nào?
+ Pinball (quantile) loss với τ = 0,9 :: Phạt đoán thiếu nặng gấp 9 lần đoán thừa, nên nghiệm tối ưu là phân vị 90%.
- MSE rồi nhân kết quả dự đoán với 0,9 :: MSE cho trung bình. Nhân 0,9 còn làm nó thấp hơn.
- MAE rồi cộng thêm 0,9 lần độ lệch chuẩn :: MAE cho median, và cộng std chỉ đúng với phân phối chuẩn.
- Cross-entropy với ngưỡng quyết định đặt ở 0,9 :: Đó là cho classification.

## ml-022 | r2
R² trên tập test ra −0,2. Nghĩa là gì?
+ Model tệ hơn việc luôn đoán giá trị trung bình :: R² = 1 − SSE/SST. SSE lớn hơn SST thì R² âm, hoàn toàn có thể trên test.
- Có lỗi tính toán, vì R² luôn nằm trong khoảng [0, 1] :: Chỉ đúng với hồi quy tuyến tính có intercept trên tập train.
- Biến đầu vào có tương quan nghịch với biến mục tiêu :: Tương quan nghịch vẫn cho R² dương nếu model học đúng.
- Model giải thích được 20% phương sai của mục tiêu :: Đó là R² = 0,2.

# Linear và logistic regression

## ml-023 | normal-eq
Nghiệm đóng của linear regression là w = (XᵀX)⁻¹Xᵀy. Khi nào không dùng được trực tiếp?
+ Khi các cột của X phụ thuộc tuyến tính, XᵀX suy biến :: Ví dụ có cột trùng nhau, hoặc số feature lớn hơn số mẫu. Ridge cộng λI làm ma trận khả nghịch.
- Khi y có phân phối không chuẩn, vì công thức giả định chuẩn :: Nghiệm OLS không cần y chuẩn. Giả định chuẩn chỉ cần cho kiểm định.
- Khi X chưa được chuẩn hoá về mean 0 và variance 1 :: Nghiệm OLS vẫn đúng dù chưa chuẩn hoá.
- Khi số mẫu lớn hơn nhiều so với số feature :: Đó lại là trường hợp thuận lợi.
> Chi phí khoảng O(n·d² + d³), nên d lớn thì dùng gradient descent.

## ml-024 | multicollinearity
Hai feature gần như trùng nhau trong linear regression. Hậu quả chính?
+ Hệ số không ổn định và khó diễn giải, dự đoán vẫn ổn :: Model có thể chia trọng số giữa hai feature theo vô số cách. Phát hiện bằng VIF.
- Dự đoán sai hoàn toàn, vì model bị đếm trùng thông tin :: Tổng đóng góp vẫn đúng nên dự đoán ít bị ảnh hưởng.
- Model không hội tụ được, dù dùng thuật toán tối ưu nào :: Vẫn hội tụ, chỉ là nghiệm không duy nhất hoặc chậm.
- Một trong hai hệ số tự động về đúng 0 mà không cần làm gì :: Chỉ L1 mới có xu hướng đó.

## ml-025 | odds
Logistic regression có hệ số w = 0,7 cho feature "số link". Tăng thêm 1 link thì sao?
+ Odds nhân với e^0,7 ≈ 2,0 :: log-odds tăng 0,7 nên odds tăng gấp đôi. Xác suất tăng bao nhiêu còn tuỳ điểm xuất phát.
- Xác suất tăng thêm đúng 0,7, tức 70 điểm phần trăm :: Hệ số nằm trên thang log-odds, không phải xác suất.
- Xác suất nhân với 0,7, tức là giảm đi 30 phần trăm :: Hệ số dương làm xác suất tăng.
- Odds tăng thêm 0,7 đơn vị, bất kể giá trị ban đầu :: Odds thay đổi theo phép nhân.

# Bias, variance và regularization

## ml-002 | overfitting
Training loss rất thấp nhưng validation loss cao và đang tăng. Đây là hiện tượng gì?
+ Overfitting :: Model khớp cả nhiễu của tập train nên không tổng quát hoá được. Dấu hiệu là khoảng cách train–validation ngày càng lớn.
- Underfitting :: Underfitting thì training loss cũng cao, vì model chưa học nổi cả tập train.
- Data drift :: Drift là phân phối dữ liệu thay đổi theo thời gian sau khi deploy, không nhìn thấy qua hai đường loss lúc train.
- Vanishing gradient :: Gradient biến mất làm training loss không giảm được, trong khi ở đây training loss rất thấp.
> Cách xử lý theo thứ tự nên thử: thêm hoặc augment dữ liệu, regularization (weight decay, dropout), early stopping, giảm độ phức tạp của model.

## ml-003 | bias-variance
Trong bias–variance trade-off, một model có variance cao nghĩa là gì?
+ Kết quả thay đổi mạnh khi đổi tập train :: Variance đo độ nhạy của model với mẫu dữ liệu cụ thể dùng để train. Variance cao đi cùng overfitting.
- Dự đoán lệch có hệ thống so với giá trị thật :: Đó là bias: sai số do giả định của model quá đơn giản.
- Dữ liệu đầu vào có phương sai lớn :: Variance ở đây là của model (ước lượng), không phải của feature.
- Nhãn có nhiều nhiễu không thể giảm được :: Đó là irreducible error, phần sai số thứ ba ngoài bias và variance.
> Sai số kỳ vọng (với MSE) = Bias² + Variance + nhiễu không giảm được.

## ml-008 | regularization
L1 và L2 regularization khác nhau thế nào về hiệu ứng lên trọng số?
+ L1 đẩy nhiều trọng số về đúng 0, L2 chỉ làm chúng nhỏ lại :: Gradient của |w| có độ lớn không đổi nên kéo được về 0. Gradient của w² nhỏ dần khi w nhỏ, nên chỉ co lại.
- L2 đẩy nhiều trọng số về đúng 0, L1 chỉ làm chúng nhỏ lại :: Đảo ngược. L1 (Lasso) mới tạo nghiệm thưa.
- Cả hai đều tạo nghiệm thưa, L1 chỉ nhanh hơn L2 :: L2 (Ridge) không cho nghiệm thưa.
- L1 dùng cho bias, L2 dùng cho weight của mạng :: Không có quy ước đó. Thực tế thường không regularize bias.
> Theo góc nhìn Bayes: L2 tương ứng prior Gaussian, L1 tương ứng prior Laplace trên trọng số.

## ml-016 | learning-curve
Learning curve: train error và validation error đều cao và đã gần như bằng nhau. Việc nào có khả năng giúp nhất?
+ Dùng model mạnh hơn hoặc feature tốt hơn :: Hai đường hội tụ ở mức lỗi cao là dấu hiệu bias cao. Cần tăng năng lực biểu diễn.
- Thu thập thêm nhiều dữ liệu cùng loại :: Khi hai đường đã gặp nhau, thêm dữ liệu gần như không giúp. Thêm dữ liệu giúp khi khoảng cách còn lớn.
- Tăng regularization hoặc dropout :: Regularization làm tăng bias, khiến tình hình tệ hơn.
- Dừng train sớm hơn hiện tại :: Early stopping chống overfitting, còn đây là underfitting.
> Đọc learning curve: khoảng cách lớn → variance (thêm dữ liệu, regularize). Cả hai cao → bias (model mạnh hơn, train lâu hơn).

## ml-026 | elastic-net
Elastic Net khắc phục nhược điểm nào của Lasso?
+ Lasso chọn tuỳ tiện một feature trong nhóm tương quan cao :: Thành phần L2 giữ cả nhóm lại cùng nhau, trong khi L1 vẫn cho nghiệm thưa.
- Lasso không đưa được trọng số nào về đúng bằng 0 :: Đó chính là điều Lasso làm được.
- Lasso chỉ dùng được cho classification, không cho regression :: Lasso vốn ra đời cho regression.
- Lasso làm tăng variance của model so với khi không phạt :: L1 giảm variance, đổi lại tăng bias.

## ml-027 | double-descent
"Double descent" mô tả điều gì trái với đường cong bias–variance chữ U cổ điển?
+ Tăng model vượt quá điểm vừa khớp train, test error lại giảm :: Đỉnh lỗi nằm quanh ngưỡng nội suy (số tham số ≈ số mẫu). Phần nào giải thích vì sao mạng rất lớn vẫn tổng quát hoá.
- Tăng model thì train error giảm hai lần rồi tăng trở lại :: Train error không tăng khi model lớn lên.
- Learning rate phải giảm hai lần thì model mới hội tụ :: Đó là step decay.
- Test error luôn bằng train error khi model đủ lớn :: Vẫn còn khoảng cách.

# Chia dữ liệu và leakage

## ml-004 | split
Vì sao cần tách riêng ba tập train, validation và test?
+ Validation để chọn model, test để đánh giá không thiên lệch :: Mỗi lần chọn hyperparameter theo một tập, ta đã "khớp" vào tập đó. Vì vậy cần một tập chưa từng dùng để ra quyết định.
- Validation để cập nhật trọng số, test để chọn hyperparameter :: Trọng số chỉ được cập nhật trên train. Chọn hyperparameter trên test làm kết quả test lạc quan giả.
- Để chia nhỏ dữ liệu cho vừa bộ nhớ khi train :: Việc đó do mini-batch đảm nhận, không liên quan tới chia tập.
- Để train ba model khác nhau rồi lấy trung bình :: Đó là ý tưởng ensemble, không phải mục đích của việc chia tập.
> Quy tắc nhớ: tập test chỉ nên dùng một lần, ở cuối cùng.

## ml-009 | leakage
Bạn chuẩn hoá (StandardScaler) toàn bộ dữ liệu rồi mới chia train/test. Vấn đề là gì?
+ Data leakage: thống kê của test lọt vào quá trình train :: Mean và std đã tính cả trên test. Đúng là fit scaler trên train rồi chỉ transform trên test.
- Không vấn đề gì, vì scaler không dùng tới nhãn và chỉ làm thay đổi thang đo :: Không dùng nhãn vẫn là leakage: model được biết trước phân phối của test.
- Model sẽ bị underfitting do dữ liệu bị co lại :: Chuẩn hoá không gây underfitting, thường còn giúp tối ưu dễ hơn.
- Test set sẽ có phân phối khác với train set :: Ngược lại, vấn đề là hai tập chia sẻ thông tin mà đáng lẽ không được chia sẻ.
> Trong scikit-learn, đặt mọi bước tiền xử lý vào `Pipeline` để cross-validation fit lại chúng trên từng fold.

## ml-010 | leakage-group
Một tập ảnh có nhiều tấm chụp cùng một cảnh. Chia train/test ngẫu nhiên theo ảnh cho accuracy 98%, nhưng production chỉ 80%. Nguyên nhân dễ gặp nhất?
+ Ảnh gần giống nhau nằm ở cả train lẫn test :: Đây là leakage theo nhóm. Phải chia theo cảnh hoặc theo người dùng (GroupKFold), không theo từng ảnh.
- Tập test quá nhỏ nên accuracy không có ý nghĩa :: Tập nhỏ làm kết quả nhiễu theo cả hai hướng, không tạo ra lạc quan có hệ thống như vậy.
- Model quá nhỏ để học được dữ liệu production :: Model quá nhỏ thì test cũng thấp.
- Thiếu bước softmax khi chạy ở production :: Thiếu softmax không đổi argmax nên accuracy giữ nguyên.
> Các kiểu leakage hay gặp: tiền xử lý trước khi chia, trùng lặp hoặc cùng nhóm, dùng dữ liệu tương lai, và feature chứa sẵn đáp án.

## ml-011 | cross-validation
Khi nào nên dùng stratified k-fold?
+ Khi classification có các lớp mất cân bằng :: Stratified giữ tỷ lệ lớp giống nhau ở mỗi fold, tránh fold không có mẫu nào của lớp hiếm.
- Khi dữ liệu là chuỗi thời gian :: Với chuỗi thời gian phải chia theo thời gian (TimeSeriesSplit) để không dùng tương lai đoán quá khứ.
- Khi nhiều mẫu thuộc về cùng một người dùng :: Trường hợp đó cần GroupKFold để một người không nằm ở cả hai phía.
- Khi tập dữ liệu quá lớn để train k lần :: Stratified vẫn train k lần. Dữ liệu lớn thường chỉ cần một lần chia hold-out.

## ml-017 | nested-cv
Bạn thử 200 cấu hình hyperparameter và báo cáo điểm cross-validation tốt nhất như hiệu năng cuối cùng. Sai ở đâu?
+ Điểm cao nhất trong 200 lần thử bị lạc quan :: Lấy max của nhiều ước lượng có nhiễu sẽ chọn luôn cả phần may mắn. Cần tập test riêng hoặc nested CV.
- Cross-validation không dùng để chọn hyperparameter được :: Dùng được và rất phổ biến. Sai ở chỗ dùng chính điểm đó làm kết quả báo cáo.
- Phải lấy điểm trung bình của cả 200 cấu hình :: Trung bình đó không đại diện cho model nào được dùng thật.
- 200 cấu hình là quá ít để kết luận gì :: Thử càng nhiều thì độ lạc quan càng lớn, không phải càng nhỏ.

## ml-028 | target-encoding
Target encoding (thay category bằng trung bình của nhãn) gây leakage khi nào?
+ Khi trung bình được tính gồm cả nhãn của chính dòng đó :: Category chỉ có 1 dòng thì feature chính là nhãn. Phải tính out-of-fold và làm mượt về trung bình chung.
- Khi category có quá ít giá trị khác nhau, ví dụ chỉ hai giá trị :: Ít giá trị thì trung bình ổn định và ít leakage hơn.
- Khi trung bình chỉ được tính trên tập train rồi áp cho test :: Đó là cách làm đúng cho tập test.
- Khi model phía sau là cây quyết định chứ không phải tuyến tính :: Leakage không phụ thuộc loại model.

## ml-029 | time-split
Dự đoán lượng bài đăng tuần sau. Vì sao random split cho kết quả quá đẹp?
+ Train chứa các ngày ngay trước và sau ngày test :: Model nội suy giữa hai ngày kề nhau thay vì ngoại suy tương lai. Phải chia theo mốc thời gian.
- Random split làm tập test nhỏ hơn mức cần thiết :: Kích thước do tỷ lệ chia quyết định.
- Chuỗi thời gian không được phép có tập validation :: Có, chỉ là validation phải nằm sau train.
- Random split khiến mỗi ngày xuất hiện ở cả hai tập :: Mỗi dòng chỉ ở một tập. Vấn đề là hàng xóm thời gian.

## ml-030 | bootstrap-oob
Mỗi mẫu bootstrap cỡ n chứa khoảng bao nhiêu phần trăm mẫu gốc khác nhau?
+ 63,2% :: Xác suất một mẫu không được chọn là (1 − 1/n)ⁿ → e⁻¹ ≈ 36,8%. Phần này (out-of-bag) dùng để đánh giá Random Forest miễn phí.
- 50,0% :: Không có cơ sở nào cho một nửa.
- 36,8% :: Đó là phần KHÔNG được chọn.
- 100% :: Chỉ đúng khi lấy mẫu không hoàn lại.

# Cây quyết định và ensemble

## ml-012 | ensembles
Bagging và boosting khác nhau thế nào?
+ Bagging train song song để giảm variance, boosting train tuần tự để giảm bias :: Random Forest lấy trung bình nhiều cây độc lập. Gradient boosting cho mỗi cây sửa lỗi của tổng các cây trước.
- Bagging train tuần tự để giảm bias, boosting train song song để giảm variance :: Đảo ngược hoàn toàn.
- Bagging chỉ dùng cho regression, boosting chỉ dùng cho classification :: Cả hai dùng được cho cả hai loại bài toán.
- Bagging dùng toàn bộ dữ liệu, boosting dùng mẫu bootstrap :: Bagging là viết tắt của bootstrap aggregating, chính nó mới dùng bootstrap.
> Vì vậy thêm cây vào Random Forest hầu như không gây overfit, còn thêm quá nhiều cây vào boosting thì có thể.

## ml-013 | tabular
Bài toán dữ liệu bảng, khoảng 50.000 dòng, feature hỗn hợp số và category. Baseline mạnh nên thử đầu tiên?
+ Gradient boosted trees (LightGBM, XGBoost) :: Cây xử lý tốt feature khác thang đo, quan hệ phi tuyến và giá trị thiếu. Trên dữ liệu bảng cỡ vừa nó rất khó bị đánh bại.
- Fine-tune một model BERT cho từng dòng :: BERT dành cho văn bản, vừa đắt vừa không tận dụng cấu trúc bảng.
- CNN 1D trượt trên các cột dữ liệu :: CNN giả định các vị trí cạnh nhau có liên quan, còn thứ tự cột thì tuỳ ý.
- k-means rồi gán nhãn theo từng cụm :: Đó là unsupervised, bỏ phí nhãn đang có.

## ml-014 | scaling
Thuật toán nào sau đây KHÔNG cần chuẩn hoá feature?
+ Random Forest :: Cây chỉ so sánh từng feature với một ngưỡng, nên đổi thang đo không đổi cách chia.
- k-nearest neighbors :: kNN dựa vào khoảng cách. Feature có thang lớn sẽ lấn át.
- SVM với kernel RBF :: Kernel RBF dùng khoảng cách Euclid nên rất nhạy với thang đo.
- Logistic regression có L2 :: L2 phạt các trọng số như nhau nên thang đo ảnh hưởng tới mức phạt, và cũng ảnh hưởng tốc độ hội tụ.

## ml-031 | gini-entropy
Nút có 8 mẫu dương và 2 mẫu âm. Gini impurity là bao nhiêu?
+ 0,32 :: 1 − (0,8² + 0,2²) = 1 − 0,68 = 0,32. Tối đa là 0,5 với hai lớp cân bằng.
- 0,72 :: Đó là entropy tính bằng bit: −0,8·log₂0,8 − 0,2·log₂0,2 ≈ 0,722.
- 0,20 :: Đó là tỷ lệ lỗi nếu đoán lớp đa số.
- 0,68 :: Quên lấy 1 trừ đi tổng bình phương.

## ml-032 | rf-features
Random Forest chọn ngẫu nhiên một tập con feature ở mỗi lần chia nút. Để làm gì?
+ Giảm tương quan giữa các cây, nên trung bình giảm variance tốt hơn :: Nếu có một feature rất mạnh, cây nào cũng chia theo nó và các cây giống hệt nhau.
- Tăng độ chính xác của từng cây riêng lẻ trong rừng :: Từng cây lại yếu đi một chút.
- Tự động loại bỏ vĩnh viễn những feature không quan trọng :: Feature được chọn lại ngẫu nhiên ở mỗi nút.
- Đảm bảo mỗi cây dùng một nhóm feature khác hẳn cây khác :: Các nhóm vẫn trùng nhau một phần.

## ml-033 | gbm-residual
Trong gradient boosting, mỗi cây mới được fit vào cái gì?
+ Gradient âm của loss theo dự đoán hiện tại :: Với MSE thì đó đúng là residual y − ŷ. Với log-loss là y − p.
- Nhãn gốc, trên các mẫu được chọn ngẫu nhiên có hoàn lại :: Đó là bagging.
- Nhãn gốc, với trọng số mẫu tăng ở các mẫu bị đoán sai :: Đó là AdaBoost.
- Trung bình dự đoán của tất cả các cây đã có trước đó :: Trung bình là cách Random Forest gộp kết quả.

## ml-034 | gbm-lr
Giảm learning_rate của XGBoost từ 0,3 xuống 0,03 thì nên làm gì kèm theo?
+ Tăng số cây, và dùng early stopping để chọn điểm dừng :: Mỗi cây đóng góp ít hơn nên cần nhiều cây hơn. Thường tổng quát hoá tốt hơn, đổi lại train lâu.
- Giảm số cây theo cùng tỷ lệ để không bị overfit nặng :: Khi đó model sẽ underfit.
- Tăng độ sâu của cây lên gấp mười để bù lại bước nhỏ :: Cây quá sâu gây overfit, và không phải cách bù.
- Không cần làm gì, vì learning rate chỉ đổi tốc độ chạy :: Nó đổi hẳn nghiệm thu được với cùng số cây.

## ml-035 | importance
Feature importance theo "gain/impurity" của Random Forest thường thiên vị loại feature nào?
+ Feature có nhiều giá trị khác nhau, như ID hoặc số liên tục :: Nhiều điểm chia hơn nên dễ giảm impurity do may mắn. Permutation importance trên tập validation đáng tin hơn.
- Feature nhị phân, vì chỉ có một cách chia duy nhất :: Ngược lại, chúng bị đánh giá thấp.
- Feature đã được chuẩn hoá về mean 0 và variance 1 :: Cây không quan tâm tới thang đo.
- Feature đứng ở những cột đầu tiên của bảng dữ liệu :: Thứ tự cột không ảnh hưởng.

# Các thuật toán khác

## ml-015 | svm
Kernel trick trong SVM giúp làm gì?
+ Tính tích vô hướng ở không gian cao chiều mà không cần ánh xạ tường minh :: K(x, z) = φ(x)·φ(z) tính trực tiếp từ x và z, nên φ có thể vô hạn chiều (như RBF).
- Giảm số chiều dữ liệu trước khi đưa vào SVM :: Đó là việc của PCA. Kernel ngầm tăng chiều chứ không giảm.
- Chọn ra các support vector quan trọng nhất :: Support vector là kết quả của bài toán tối ưu, không phải của kernel.
- Tăng tốc SVM để train được trên hàng triệu mẫu mà không tốn thêm bộ nhớ hay thời gian :: Ngược lại, SVM kernel tốn khoảng O(n²)–O(n³) nên khó mở rộng.

## ml-018 | generative
Naive Bayes là generative, logistic regression là discriminative. Điều này nghĩa là gì?
+ Naive Bayes mô hình hoá P(x|y)·P(y), logistic regression mô hình hoá thẳng P(y|x) :: Generative học cách dữ liệu sinh ra rồi suy ra P(y|x) bằng Bayes. Discriminative chỉ học ranh giới quyết định.
- Naive Bayes mô hình hoá thẳng P(y|x), logistic regression mô hình hoá P(x|y)·P(y) :: Đảo ngược hai loại.
- Naive Bayes sinh được văn bản, logistic regression chỉ sinh được con số :: "Generative" ở đây nói về phân phối được mô hình hoá, không phải ứng dụng sinh nội dung.
- Naive Bayes không cần nhãn, logistic regression thì cần nhãn :: Cả hai đều là supervised.
> Generative thường tốt hơn khi ít dữ liệu, discriminative thường tốt hơn khi nhiều dữ liệu (Ng & Jordan, 2002).

## ml-019 | curse
"Curse of dimensionality" ảnh hưởng kNN thế nào?
+ Ở chiều cao, khoảng cách tới điểm gần nhất và xa nhất gần như bằng nhau :: Khi khoảng cách mất khả năng phân biệt, "hàng xóm gần nhất" không còn ý nghĩa.
- Ở chiều cao, kNN phải train lâu hơn theo cấp số nhân so với khi có ít chiều :: kNN không có bước train thật sự. Chi phí nằm ở lúc truy vấn.
- Ở chiều cao, mọi điểm dữ liệu dồn về gốc toạ độ :: Với phân phối phổ biến như Gaussian, điểm lại nằm xa gốc, trên một lớp vỏ mỏng.
- Ở chiều cao, chỉ dùng được k = 1 :: Không có giới hạn như vậy.
> Embedding từ neural network vẫn tìm hàng xóm tốt vì dữ liệu nằm trên một manifold có số chiều nội tại thấp hơn nhiều.

## ml-036 | svm-c
Trong SVM soft-margin, tăng tham số C thì sao?
+ Phạt lỗi nặng hơn, margin hẹp hơn, dễ overfit hơn :: C nghịch với độ mạnh của regularization.
- Phạt lỗi nhẹ hơn, margin rộng hơn, dễ underfit hơn :: Đó là khi giảm C.
- Kernel RBF hẹp hơn, mỗi điểm ảnh hưởng vùng nhỏ hơn :: Đó là khi tăng gamma.
- Số lớp tối đa mà SVM phân biệt được sẽ tăng lên :: C không liên quan tới số lớp.

## ml-037 | pca
PCA chọn các trục thành phần theo tiêu chí nào?
+ Hướng có phương sai lớn nhất, trực giao với các hướng trước :: Là các vector riêng của ma trận hiệp phương sai. Phải trừ mean trước, và nên chuẩn hoá nếu khác đơn vị.
- Hướng phân tách các lớp nhãn tốt nhất có thể :: Đó là LDA. PCA không nhìn nhãn.
- Hướng giữ nguyên khoảng cách giữa các điểm lân cận :: Đó gần với t-SNE/UMAP.
- Các feature gốc có tương quan cao nhất với biến mục tiêu :: Đó là feature selection có giám sát.

## ml-038 | tsne
Vì sao không nên kết luận "cụm A xa cụm B" từ biểu đồ t-SNE?
+ t-SNE giữ quan hệ lân cận gần, không giữ khoảng cách toàn cục :: Khoảng cách và kích thước cụm trên hình thay đổi theo perplexity và seed.
- t-SNE chỉ dùng được cho dữ liệu có ít hơn 10 chiều :: Nó thường được dùng cho hàng trăm chiều, hay sau PCA 50 chiều.
- t-SNE là phép chiếu tuyến tính nên bỏ mất các cụm cong :: t-SNE phi tuyến. PCA mới tuyến tính.
- t-SNE luôn đặt mọi cụm cách đều nhau trên biểu đồ :: Không cách đều, chỉ là khoảng cách không có nghĩa.

## ml-039 | laplace
Naive Bayes gặp một từ chưa từng có trong lớp "spam" lúc train. Không smoothing thì sao?
+ P(từ|spam) = 0 làm cả tích bằng 0, dù các từ khác rất giống spam :: Laplace smoothing cộng 1 vào mọi số đếm. Tính toán thường làm trên log để tránh underflow.
- Từ đó bị bỏ qua, xác suất spam không thay đổi gì :: Chỉ khi bạn cố tình bỏ từ ngoài vocab.
- Model báo lỗi, vì không tra được từ trong từ điển :: Không báo lỗi, chỉ cho kết quả vô lý.
- P(từ|spam) = 1, vì chưa có bằng chứng phản bác :: Số đếm bằng 0 cho xác suất 0.
