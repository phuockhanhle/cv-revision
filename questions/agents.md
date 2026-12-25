# LLM agents và tool calling

## ag-001 | 1 | agent-def
Điều gì phân biệt một agent với một lần gọi LLM thông thường?
+ LLM tự quyết định bước tiếp theo trong một vòng lặp có dùng tool :: Gọi tool, đọc kết quả, rồi quyết định làm gì tiếp cho tới khi xong.
- LLM có context window lớn hơn nhiều :: Kích thước context không tạo ra agent.
- LLM được fine-tune riêng cho một lĩnh vực bằng dữ liệu hội thoại của chuyên gia :: Đó là model chuyên biệt.
- LLM trả lời bằng nhiều ngôn ngữ :: Không liên quan.

## ag-002 | 1 | workflow-agent
Các bước cần làm luôn cố định và biết trước. Nên dùng workflow hay agent?
+ Workflow, vì rẻ hơn, dễ test và dễ đoán hơn :: Agent chỉ đáng dùng khi số bước hoặc thứ tự bước không biết trước.
- Agent, vì luôn thông minh hơn workflow trong mọi loại bài toán :: Thêm tự do là thêm chi phí, latency và cách hỏng.
- Agent, vì workflow không gọi được LLM :: Workflow có thể gồm nhiều lần gọi LLM theo code định sẵn.
- Workflow, vì agent không gọi được API :: Agent gọi API qua tool.

## ag-003 | 1 | tool-calling
Khi LLM "gọi tool", ai thực sự chạy hàm?
+ Ứng dụng của bạn, sau khi nhận tên tool và tham số do model sinh ra :: Model chỉ xuất ra yêu cầu có cấu trúc. Code của bạn validate, chạy, rồi gửi kết quả lại.
- Model tự chạy hàm bên trong GPU :: Model chỉ sinh token.
- Nhà cung cấp API tự tìm và chạy hàm của bạn :: Không, trừ các tool chạy sẵn phía server của họ.
- Người dùng cuối phải tự chạy rồi dán kết quả vào cuộc hội thoại để model đọc tiếp :: Chỉ khi bạn thiết kế như vậy.

## ag-004 | 1 | tool-schema
Yếu tố nào ảnh hưởng nhiều nhất tới việc model chọn đúng tool?
+ Tên, mô tả và schema tham số rõ ràng :: Đó là toàn bộ những gì model biết về tool. Nên nói rõ khi nào dùng và khi nào không.
- Ngôn ngữ lập trình dùng để viết tool :: Model không nhìn thấy code bên trong.
- Tốc độ chạy của tool :: Ảnh hưởng latency, không ảnh hưởng lựa chọn.
- Số dòng code của tool :: Model không biết.

## ag-005 | 1 | react
Mẫu ReAct gồm chu trình nào?
+ Suy luận → hành động → quan sát, rồi lặp lại :: Kết quả tool (quan sát) dẫn dắt suy luận tiếp theo, giảm bịa so với chỉ suy luận.
- Lập toàn bộ kế hoạch → chạy hết → báo cáo một lần :: Đó là plan-and-execute.
- Sinh nhiều câu trả lời → bỏ phiếu → chọn đa số :: Đó là self-consistency.
- Trả lời → tự phê bình → viết lại câu trả lời :: Đó là reflection/self-refine.

## ag-006 | 2 | validation
Model gọi tool với tham số sai kiểu. Cách xử lý tốt nhất?
+ Trả lỗi validate cụ thể về cho model để nó sửa, có giới hạn số lần thử :: Ví dụ "`date` phải theo dạng YYYY-MM-DD". Pydantic cho sẵn thông báo như vậy, PydanticAI tự gửi lại.
- Dừng agent ngay và báo lỗi 500 cho người dùng để tránh tốn thêm token vô ích :: Bỏ lỡ cơ hội tự sửa rất rẻ.
- Đoán giá trị đúng và chạy tiếp trong im lặng :: Lỗi ẩn, kết quả sai mà không ai biết.
- Bỏ schema để model tự do hơn :: Lỗi sẽ xuất hiện muộn hơn và khó hiểu hơn.

## ag-007 | 2 | context-fs
Vì sao để agent ghi kết quả tool dài ra file và chỉ giữ đường dẫn trong context?
+ Context ngắn và sạch, agent đọc lại đúng phần cần khi cần :: Giảm chi phí mỗi bước và giảm nhiễu. Nội dung vẫn khôi phục được, khác với tóm tắt làm mất thông tin.
- File giúp model nhớ vĩnh viễn trong trọng số, nên các phiên sau không cần đọc lại :: Trọng số không đổi. File chỉ là bộ nhớ ngoài.
- Model đọc file nhanh hơn đọc prompt :: Muốn đọc file vẫn phải đưa nội dung vào prompt.
- Nhà cung cấp API không cho gửi văn bản dài :: Có giới hạn context, nhưng lý do chính là chất lượng và chi phí.

## ag-008 | 2 | skills
Nạp chỉ dẫn động (skills chỉ tải khi cần) giải quyết vấn đề gì của system prompt khổng lồ?
+ Quá nhiều chỉ dẫn không liên quan làm loãng sự chú ý và tốn token :: Chỉ để mô tả ngắn của mỗi skill trong prompt, tải phần chi tiết khi task cần (progressive disclosure).
- System prompt không được dài quá 500 token :: Không có giới hạn đó.
- Model không đọc được chỉ dẫn viết bằng Markdown dài hơn vài nghìn từ một cách chính xác :: Đọc tốt.
- System prompt không thể thay đổi sau khi deploy :: Có thể thay đổi bất cứ lúc nào.
> Rủi ro mới: model không nhận ra lúc nào cần skill. Vì vậy mô tả ngắn của skill phải được viết kỹ và được đánh giá.

## ag-009 | 2 | loops
Agent gọi lặp đi lặp lại cùng một tool với cùng tham số. Biện pháp bắt buộc phải có?
+ Giới hạn số bước và chi phí, kèm phát hiện lời gọi trùng :: Dừng có kiểm soát và trả kết quả tốt nhất hiện có. Đồng thời xem lại thông báo lỗi của tool.
- Tăng `max_tokens` của mỗi lần gọi :: Không ngăn được vòng lặp.
- Xoá lịch sử sau mỗi bước để model không bị lặp theo quán tính của lịch sử cũ :: Mất lịch sử còn làm lặp nhiều hơn, vì model không biết đã thử gì.
- Thêm nhiều tool hơn để model có lựa chọn :: Nhiều tool hơn dễ gây nhầm hơn.

## ag-010 | 2 | parallel-tools
Khi nào nên cho agent gọi nhiều tool song song?
+ Khi các lời gọi độc lập với nhau, ví dụ tìm ở ba nguồn :: Latency bằng lời gọi chậm nhất thay vì tổng. Trong Python dùng `asyncio.gather`.
- Khi kết quả của tool này là tham số của tool kia :: Phải chạy tuần tự.
- Khi các tool cùng ghi vào một bản ghi :: Dễ gây xung đột (race condition).
- Luôn luôn, vì song song không có nhược điểm :: Có thể chạm rate limit và gọi thừa.

## ag-011 | 2 | mcp
Model Context Protocol (MCP) chuẩn hoá điều gì?
+ Cách ứng dụng LLM kết nối với tool và nguồn dữ liệu bên ngoài :: Một MCP server viết một lần dùng được cho nhiều client. Server cung cấp tools, resources và prompts.
- Định dạng trọng số để chuyển model giữa các framework như PyTorch và TensorFlow :: Đó là vai trò của ONNX hoặc safetensors.
- Cách chấm điểm agent trên các benchmark chung :: MCP không phải chuẩn đánh giá.
- Cách nén context trước khi gửi cho model :: Không liên quan.

## ag-012 | 2 | side-effects
Agent có tool "gửi email". Thiết kế nào an toàn nhất?
+ Tách thành soạn nháp và gửi, bước gửi cần người dùng xác nhận :: Hành động không thể hoàn tác cần chốt chặn nằm ở code, không chỉ ở prompt.
- Ghi trong system prompt "chỉ gửi khi chắc chắn", kèm ví dụ về các trường hợp không nên gửi :: Prompt không phải cơ chế bảo vệ, nhất là khi có prompt injection.
- Cho gửi tự do, rồi xem lại log cuối tuần :: Quá muộn, email đã gửi.
- Đặt temperature = 0 để không bao giờ gửi nhầm :: Không đảm bảo đúng.

## ag-013 | 2 | idempotency
Tool "tạo đơn hàng" bị timeout, agent thử lại. Cần gì để không tạo hai đơn?
+ Idempotency key: cùng khoá thì server chỉ xử lý một lần :: Timeout không có nghĩa là thất bại, có thể đơn đã được tạo.
- Tăng timeout lên thật dài :: Giảm xác suất chứ không loại bỏ vấn đề.
- Thử lại ngay lập tức cho nhanh :: Càng dễ tạo trùng.
- Không bao giờ thử lại bất kỳ tool nào, chỉ báo lỗi cho người dùng :: Mất khả năng chịu lỗi tạm thời.

## ag-014 | 3 | multi-agent
Khi nào kiến trúc nhiều sub-agent đáng dùng hơn một agent duy nhất?
+ Khi có các nhánh việc độc lập, mỗi nhánh cần đọc nhiều dữ liệu :: Mỗi sub-agent có context riêng, chỉ trả về bản tóm tắt. Đổi lại tốn token hơn nhiều và khó phối hợp.
- Khi các bước phụ thuộc chặt vào nhau và cùng sửa một thứ :: Dễ mâu thuẫn, một agent giữ toàn bộ ngữ cảnh sẽ tốt hơn.
- Khi muốn giảm chi phí token cho mỗi câu hỏi :: Thường tăng chi phí.
- Khi muốn hệ thống dễ debug hơn :: Nhiều agent khó debug hơn.

## ag-015 | 3 | compaction
Context của agent sắp đầy. So sánh cắt bớt lịch sử cũ (truncation) với tóm tắt (compaction)?
+ Cắt thì nhanh nhưng có thể mất mục tiêu ban đầu; tóm tắt giữ ý chính nhưng mất chi tiết :: Cách hay dùng: giữ nguyên system prompt, mục tiêu và vài lượt gần nhất, tóm tắt phần giữa, lưu chi tiết ra file.
- Cắt giữ được mọi chi tiết; tóm tắt thì mất mục tiêu ban đầu, vì model tóm tắt thường chỉ giữ lại các lượt gần nhất :: Cắt chính là xoá chi tiết.
- Hai cách giống nhau, vì model đều không nhớ lịch sử :: Lịch sử trong context ảnh hưởng trực tiếp tới hành vi.
- Cả hai đều không cần thiết với context một triệu token :: Context dài vẫn tốn tiền, chậm, và chất lượng giảm khi nhiều nhiễu.

## ag-016 | 3 | tool-count
Agent có 80 tool và hay chọn nhầm. Cách cải thiện hợp lý nhất?
+ Gộp tool trùng chức năng, và chỉ đưa nhóm tool liên quan vào mỗi bước :: Mô tả của 80 tool chiếm context và dễ lẫn nhau. Có thể tìm tool bằng retrieval.
- Viết hoa tên tool quan trọng nhất trong prompt và nhắc lại nó ở cuối mỗi lượt hội thoại :: Chỉ là miếng vá nhỏ.
- Tách mỗi tool thành ba tool nhỏ hơn :: Càng nhiều lựa chọn càng dễ nhầm.
- Bỏ hết phần mô tả để tiết kiệm token :: Model mất thông tin để chọn đúng.
> Trước khi sửa, xem ma trận nhầm lẫn giữa các tool trên bộ đánh giá để biết cặp nào hay lẫn.

## ag-017 | 3 | reliability
Mỗi bước của agent đúng 95%. Một task cần 10 bước đều đúng. Xác suất thành công khoảng bao nhiêu?
+ 60% :: 0,95¹⁰ ≈ 0,599, nếu các bước độc lập và không tự sửa. Vì vậy cần ít bước hơn, kiểm tra giữa chừng và khả năng phục hồi lỗi.
- 95% :: Đó là của một bước.
- 50% :: Lấy 100 − 10·5, chỉ là xấp xỉ tuyến tính khi sai số rất nhỏ.
- 85% :: 0,95³ ≈ 0,857, tức chỉ 3 bước.
