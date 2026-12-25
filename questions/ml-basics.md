# Nền tảng Machine Learning

## ml-001 | 1 | supervised
Supervised learning khác unsupervised learning ở điểm cốt lõi nào?
+ Supervised học từ dữ liệu có nhãn, unsupervised thì không :: Supervised học ánh xạ x → y từ các cặp (x, y). Unsupervised chỉ có x và tìm cấu trúc trong đó.
- Supervised dùng neural network, unsupervised dùng thuật toán cổ điển :: Loại model không quyết định. Autoencoder là neural network nhưng không cần nhãn; logistic regression là cổ điển nhưng cần nhãn.
- Supervised cần nhiều dữ liệu, unsupervised cần ít dữ liệu hơn :: Lượng dữ liệu không phải tiêu chí phân biệt. Unsupervised thường còn dùng nhiều dữ liệu hơn vì không tốn công gán nhãn.
- Supervised cần con người giám sát suốt quá trình train :: "Supervised" nói về nhãn đi kèm dữ liệu, không phải có người ngồi canh.
> Self-supervised (như MLM của BERT) nằm ở giữa: nhãn được tạo tự động từ chính dữ liệu, ví dụ che một từ rồi đoán lại từ đó.

## ml-002 | 1 | overfitting
Training loss rất thấp nhưng validation loss cao và đang tăng. Đây là hiện tượng gì?
+ Overfitting :: Model khớp cả nhiễu của tập train nên không tổng quát hoá được. Dấu hiệu là khoảng cách train–validation ngày càng lớn.
- Underfitting :: Underfitting thì training loss cũng cao, vì model chưa học nổi cả tập train.
- Data drift :: Drift là phân phối dữ liệu thay đổi theo thời gian sau khi deploy, không nhìn thấy qua hai đường loss lúc train.
- Vanishing gradient :: Gradient biến mất làm training loss không giảm được, trong khi ở đây training loss rất thấp.
> Cách xử lý theo thứ tự nên thử: thêm hoặc augment dữ liệu, regularization (weight decay, dropout), early stopping, giảm độ phức tạp của model.

## ml-003 | 1 | bias-variance
Trong bias–variance trade-off, một model có variance cao nghĩa là gì?
+ Kết quả thay đổi mạnh khi đổi tập train :: Variance đo độ nhạy của model với mẫu dữ liệu cụ thể dùng để train. Variance cao đi cùng overfitting.
- Dự đoán lệch có hệ thống so với giá trị thật :: Đó là bias: sai số do giả định của model quá đơn giản.
- Dữ liệu đầu vào có phương sai lớn :: Variance ở đây là của model (ước lượng), không phải của feature.
- Nhãn có nhiều nhiễu không thể giảm được :: Đó là irreducible error, phần sai số thứ ba ngoài bias và variance.
> Sai số kỳ vọng (với MSE) = Bias² + Variance + nhiễu không giảm được.

## ml-004 | 1 | split
Vì sao cần tách riêng ba tập train, validation và test?
+ Validation để chọn model, test để đánh giá không thiên lệch :: Mỗi lần chọn hyperparameter theo một tập, ta đã "khớp" vào tập đó. Vì vậy cần một tập chưa từng dùng để ra quyết định.
- Validation để cập nhật trọng số, test để chọn hyperparameter :: Trọng số chỉ được cập nhật trên train. Chọn hyperparameter trên test làm kết quả test lạc quan giả.
- Để chia nhỏ dữ liệu cho vừa bộ nhớ khi train :: Việc đó do mini-batch đảm nhận, không liên quan tới chia tập.
- Để train ba model khác nhau rồi lấy trung bình :: Đó là ý tưởng ensemble, không phải mục đích của việc chia tập.
> Quy tắc nhớ: tập test chỉ nên dùng một lần, ở cuối cùng.

## ml-005 | 1 | gradient-descent
Gradient descent cập nhật tham số theo hướng nào?
+ Ngược hướng gradient của loss :: Gradient chỉ hướng loss tăng nhanh nhất, nên đi ngược lại để giảm: w ← w − lr · ∇L(w).
- Cùng hướng gradient của loss :: Đi cùng hướng gradient làm loss tăng (gradient ascent).
- Vuông góc với gradient của loss :: Đi vuông góc thì loss gần như không đổi (đi dọc đường đồng mức).
- Hướng ngẫu nhiên, giữ lại nếu loss giảm :: Đó là random search. "Stochastic" trong SGD chỉ có nghĩa là gradient tính trên mẫu ngẫu nhiên.

## ml-006 | 1 | regression-loss
Khi nào nên dùng MAE thay vì MSE cho bài toán regression?
+ Khi dữ liệu có outlier mà không muốn chúng chi phối model :: MSE bình phương sai số nên một outlier có thể lấn át. MAE tăng tuyến tính nên bền hơn.
- Khi muốn phạt thật nặng các sai số lớn :: Đó là lý do chọn MSE.
- Khi cần loss khả vi ở mọi điểm :: MAE không khả vi tại 0. MSE mới trơn ở mọi nơi.
- Khi muốn model dự đoán giá trị trung bình có điều kiện :: Tối thiểu MSE cho ra mean, còn tối thiểu MAE cho ra median.
> Huber loss kết hợp hai cái: bình phương khi sai số nhỏ, tuyến tính khi sai số lớn.

## ml-007 | 1 | regression-to-mean
Nhãn điểm ảnh đẹp nằm hầu hết trong khoảng 4–6/10. Một model regression đạt MSE rất thấp. Rủi ro chính là gì?
+ Model có thể chỉ đoán gần 5 cho mọi ảnh :: Khi nhãn dồn về giữa, đoán giá trị trung bình đã cho MSE thấp dù model không phân biệt được gì. Luôn so với baseline "đoán trung bình".
- Model chắc chắn đã overfit tập train :: MSE thấp do nhãn ít biến thiên, không suy ra được overfitting.
- Learning rate đang đặt quá cao :: Learning rate quá cao thường làm loss dao động hoặc phân kỳ, không phải thấp.
- MSE không dùng được cho nhãn có giới hạn :: Dùng được. Vấn đề là phân phối nhãn, không phải miền giá trị.
> R² = 1 − MSE/Var(y) phát hiện ngay trường hợp này: đoán trung bình cho R² = 0.

## ml-008 | 2 | regularization
L1 và L2 regularization khác nhau thế nào về hiệu ứng lên trọng số?
+ L1 đẩy nhiều trọng số về đúng 0, L2 chỉ làm chúng nhỏ lại :: Gradient của |w| có độ lớn không đổi nên kéo được về 0. Gradient của w² nhỏ dần khi w nhỏ, nên chỉ co lại.
- L2 đẩy nhiều trọng số về đúng 0, L1 chỉ làm chúng nhỏ lại :: Đảo ngược. L1 (Lasso) mới tạo nghiệm thưa.
- Cả hai đều tạo nghiệm thưa, L1 chỉ nhanh hơn L2 :: L2 (Ridge) không cho nghiệm thưa.
- L1 dùng cho bias, L2 dùng cho weight của mạng :: Không có quy ước đó. Thực tế thường không regularize bias.
> Theo góc nhìn Bayes: L2 tương ứng prior Gaussian, L1 tương ứng prior Laplace trên trọng số.

## ml-009 | 2 | leakage
Bạn chuẩn hoá (StandardScaler) toàn bộ dữ liệu rồi mới chia train/test. Vấn đề là gì?
+ Data leakage: thống kê của test lọt vào quá trình train :: Mean và std đã tính cả trên test. Đúng là fit scaler trên train rồi chỉ transform trên test.
- Không vấn đề gì, vì scaler không dùng tới nhãn và chỉ làm thay đổi thang đo :: Không dùng nhãn vẫn là leakage: model được biết trước phân phối của test.
- Model sẽ bị underfitting do dữ liệu bị co lại :: Chuẩn hoá không gây underfitting, thường còn giúp tối ưu dễ hơn.
- Test set sẽ có phân phối khác với train set :: Ngược lại, vấn đề là hai tập chia sẻ thông tin mà đáng lẽ không được chia sẻ.
> Trong scikit-learn, đặt mọi bước tiền xử lý vào `Pipeline` để cross-validation fit lại chúng trên từng fold.

## ml-010 | 2 | leakage-group
Một tập ảnh có nhiều tấm chụp cùng một cảnh. Chia train/test ngẫu nhiên theo ảnh cho accuracy 98%, nhưng production chỉ 80%. Nguyên nhân dễ gặp nhất?
+ Ảnh gần giống nhau nằm ở cả train lẫn test :: Đây là leakage theo nhóm. Phải chia theo cảnh hoặc theo người dùng (GroupKFold), không theo từng ảnh.
- Tập test quá nhỏ nên accuracy không có ý nghĩa :: Tập nhỏ làm kết quả nhiễu theo cả hai hướng, không tạo ra lạc quan có hệ thống như vậy.
- Model quá nhỏ để học được dữ liệu production :: Model quá nhỏ thì test cũng thấp.
- Thiếu bước softmax khi chạy ở production :: Thiếu softmax không đổi argmax nên accuracy giữ nguyên.
> Các kiểu leakage hay gặp: tiền xử lý trước khi chia, trùng lặp hoặc cùng nhóm, dùng dữ liệu tương lai, và feature chứa sẵn đáp án.

## ml-011 | 2 | cross-validation
Khi nào nên dùng stratified k-fold?
+ Khi classification có các lớp mất cân bằng :: Stratified giữ tỷ lệ lớp giống nhau ở mỗi fold, tránh fold không có mẫu nào của lớp hiếm.
- Khi dữ liệu là chuỗi thời gian :: Với chuỗi thời gian phải chia theo thời gian (TimeSeriesSplit) để không dùng tương lai đoán quá khứ.
- Khi nhiều mẫu thuộc về cùng một người dùng :: Trường hợp đó cần GroupKFold để một người không nằm ở cả hai phía.
- Khi tập dữ liệu quá lớn để train k lần :: Stratified vẫn train k lần. Dữ liệu lớn thường chỉ cần một lần chia hold-out.

## ml-012 | 2 | ensembles
Bagging và boosting khác nhau thế nào?
+ Bagging train song song để giảm variance, boosting train tuần tự để giảm bias :: Random Forest lấy trung bình nhiều cây độc lập. Gradient boosting cho mỗi cây sửa lỗi của tổng các cây trước.
- Bagging train tuần tự để giảm bias, boosting train song song để giảm variance :: Đảo ngược hoàn toàn.
- Bagging chỉ dùng cho regression, boosting chỉ dùng cho classification :: Cả hai dùng được cho cả hai loại bài toán.
- Bagging dùng toàn bộ dữ liệu, boosting dùng mẫu bootstrap :: Bagging là viết tắt của bootstrap aggregating, chính nó mới dùng bootstrap.
> Vì vậy thêm cây vào Random Forest hầu như không gây overfit, còn thêm quá nhiều cây vào boosting thì có thể.

## ml-013 | 2 | tabular
Bài toán dữ liệu bảng, khoảng 50.000 dòng, feature hỗn hợp số và category. Baseline mạnh nên thử đầu tiên?
+ Gradient boosted trees (LightGBM, XGBoost) :: Cây xử lý tốt feature khác thang đo, quan hệ phi tuyến và giá trị thiếu. Trên dữ liệu bảng cỡ vừa nó rất khó bị đánh bại.
- Fine-tune một model BERT cho từng dòng :: BERT dành cho văn bản, vừa đắt vừa không tận dụng cấu trúc bảng.
- CNN 1D trượt trên các cột dữ liệu :: CNN giả định các vị trí cạnh nhau có liên quan, còn thứ tự cột thì tuỳ ý.
- k-means rồi gán nhãn theo từng cụm :: Đó là unsupervised, bỏ phí nhãn đang có.

## ml-014 | 2 | scaling
Thuật toán nào sau đây KHÔNG cần chuẩn hoá feature?
+ Random Forest :: Cây chỉ so sánh từng feature với một ngưỡng, nên đổi thang đo không đổi cách chia.
- k-nearest neighbors :: kNN dựa vào khoảng cách. Feature có thang lớn sẽ lấn át.
- SVM với kernel RBF :: Kernel RBF dùng khoảng cách Euclid nên rất nhạy với thang đo.
- Logistic regression có L2 :: L2 phạt các trọng số như nhau nên thang đo ảnh hưởng tới mức phạt, và cũng ảnh hưởng tốc độ hội tụ.

## ml-015 | 2 | svm
Kernel trick trong SVM giúp làm gì?
+ Tính tích vô hướng ở không gian cao chiều mà không cần ánh xạ tường minh :: K(x, z) = φ(x)·φ(z) tính trực tiếp từ x và z, nên φ có thể vô hạn chiều (như RBF).
- Giảm số chiều dữ liệu trước khi đưa vào SVM :: Đó là việc của PCA. Kernel ngầm tăng chiều chứ không giảm.
- Chọn ra các support vector quan trọng nhất :: Support vector là kết quả của bài toán tối ưu, không phải của kernel.
- Tăng tốc SVM để train được trên hàng triệu mẫu mà không tốn thêm bộ nhớ hay thời gian :: Ngược lại, SVM kernel tốn khoảng O(n²)–O(n³) nên khó mở rộng.

## ml-016 | 3 | learning-curve
Learning curve: train error và validation error đều cao và đã gần như bằng nhau. Việc nào có khả năng giúp nhất?
+ Dùng model mạnh hơn hoặc feature tốt hơn :: Hai đường hội tụ ở mức lỗi cao là dấu hiệu bias cao. Cần tăng năng lực biểu diễn.
- Thu thập thêm nhiều dữ liệu cùng loại :: Khi hai đường đã gặp nhau, thêm dữ liệu gần như không giúp. Thêm dữ liệu giúp khi khoảng cách còn lớn.
- Tăng regularization hoặc dropout :: Regularization làm tăng bias, khiến tình hình tệ hơn.
- Dừng train sớm hơn hiện tại :: Early stopping chống overfitting, còn đây là underfitting.
> Đọc learning curve: khoảng cách lớn → variance (thêm dữ liệu, regularize). Cả hai cao → bias (model mạnh hơn, train lâu hơn).

## ml-017 | 3 | nested-cv
Bạn thử 200 cấu hình hyperparameter và báo cáo điểm cross-validation tốt nhất như hiệu năng cuối cùng. Sai ở đâu?
+ Điểm cao nhất trong 200 lần thử bị lạc quan :: Lấy max của nhiều ước lượng có nhiễu sẽ chọn luôn cả phần may mắn. Cần tập test riêng hoặc nested CV.
- Cross-validation không dùng để chọn hyperparameter được :: Dùng được và rất phổ biến. Sai ở chỗ dùng chính điểm đó làm kết quả báo cáo.
- Phải lấy điểm trung bình của cả 200 cấu hình :: Trung bình đó không đại diện cho model nào được dùng thật.
- 200 cấu hình là quá ít để kết luận gì :: Thử càng nhiều thì độ lạc quan càng lớn, không phải càng nhỏ.

## ml-018 | 3 | generative
Naive Bayes là generative, logistic regression là discriminative. Điều này nghĩa là gì?
+ Naive Bayes mô hình hoá P(x|y)·P(y), logistic regression mô hình hoá thẳng P(y|x) :: Generative học cách dữ liệu sinh ra rồi suy ra P(y|x) bằng Bayes. Discriminative chỉ học ranh giới quyết định.
- Naive Bayes mô hình hoá thẳng P(y|x), logistic regression mô hình hoá P(x|y)·P(y) :: Đảo ngược hai loại.
- Naive Bayes sinh được văn bản, logistic regression chỉ sinh được con số :: "Generative" ở đây nói về phân phối được mô hình hoá, không phải ứng dụng sinh nội dung.
- Naive Bayes không cần nhãn, logistic regression thì cần nhãn :: Cả hai đều là supervised.
> Generative thường tốt hơn khi ít dữ liệu, discriminative thường tốt hơn khi nhiều dữ liệu (Ng & Jordan, 2002).

## ml-019 | 3 | curse
"Curse of dimensionality" ảnh hưởng kNN thế nào?
+ Ở chiều cao, khoảng cách tới điểm gần nhất và xa nhất gần như bằng nhau :: Khi khoảng cách mất khả năng phân biệt, "hàng xóm gần nhất" không còn ý nghĩa.
- Ở chiều cao, kNN phải train lâu hơn theo cấp số nhân so với khi có ít chiều :: kNN không có bước train thật sự. Chi phí nằm ở lúc truy vấn.
- Ở chiều cao, mọi điểm dữ liệu dồn về gốc toạ độ :: Với phân phối phổ biến như Gaussian, điểm lại nằm xa gốc, trên một lớp vỏ mỏng.
- Ở chiều cao, chỉ dùng được k = 1 :: Không có giới hạn như vậy.
> Embedding từ neural network vẫn tìm hàng xóm tốt vì dữ liệu nằm trên một manifold có số chiều nội tại thấp hơn nhiều.
