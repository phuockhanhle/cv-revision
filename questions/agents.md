# Vòng lặp agent

## ag-001 | agent-def
Điều gì phân biệt một agent với một lần gọi LLM thông thường?
+ LLM tự quyết định bước tiếp theo trong một vòng lặp có dùng tool :: Gọi tool, đọc kết quả, rồi quyết định làm gì tiếp cho tới khi xong.
- LLM có context window lớn hơn nhiều :: Kích thước context không tạo ra agent.
- LLM được fine-tune riêng cho một lĩnh vực bằng dữ liệu hội thoại của chuyên gia :: Đó là model chuyên biệt.
- LLM trả lời bằng nhiều ngôn ngữ :: Không liên quan.

## ag-002 | workflow-agent
Các bước cần làm luôn cố định và biết trước. Nên dùng workflow hay agent?
+ Workflow, vì rẻ hơn, dễ test và dễ đoán hơn :: Agent chỉ đáng dùng khi số bước hoặc thứ tự bước không biết trước.
- Agent, vì luôn thông minh hơn workflow trong mọi loại bài toán :: Thêm tự do là thêm chi phí, latency và cách hỏng.
- Agent, vì workflow không gọi được LLM :: Workflow có thể gồm nhiều lần gọi LLM theo code định sẵn.
- Workflow, vì agent không gọi được API :: Agent gọi API qua tool.

## ag-005 | react
Mẫu ReAct gồm chu trình nào?
+ Suy luận → hành động → quan sát, rồi lặp lại :: Kết quả tool (quan sát) dẫn dắt suy luận tiếp theo, giảm bịa so với chỉ suy luận.
- Lập toàn bộ kế hoạch → chạy hết → báo cáo một lần :: Đó là plan-and-execute.
- Sinh nhiều câu trả lời → bỏ phiếu → chọn đa số :: Đó là self-consistency.
- Trả lời → tự phê bình → viết lại câu trả lời :: Đó là reflection/self-refine.

## ag-009 | loops
Agent gọi lặp đi lặp lại cùng một tool với cùng tham số. Biện pháp bắt buộc phải có?
+ Giới hạn số bước và chi phí, kèm phát hiện lời gọi trùng :: Dừng có kiểm soát và trả kết quả tốt nhất hiện có. Đồng thời xem lại thông báo lỗi của tool.
- Tăng `max_tokens` của mỗi lần gọi :: Không ngăn được vòng lặp.
- Xoá lịch sử sau mỗi bước để model không bị lặp theo quán tính của lịch sử cũ :: Mất lịch sử còn làm lặp nhiều hơn, vì model không biết đã thử gì.
- Thêm nhiều tool hơn để model có lựa chọn :: Nhiều tool hơn dễ gây nhầm hơn.

## ag-017 | reliability
Mỗi bước của agent đúng 95%. Một task cần 10 bước đều đúng. Xác suất thành công khoảng bao nhiêu?
+ 60% :: 0,95¹⁰ ≈ 0,599, nếu các bước độc lập và không tự sửa. Vì vậy cần ít bước hơn, kiểm tra giữa chừng và khả năng phục hồi lỗi.
- 95% :: Đó là của một bước.
- 50% :: Lấy 100 − 10·5, chỉ là xấp xỉ tuyến tính khi sai số rất nhỏ.
- 85% :: 0,95³ ≈ 0,857, tức chỉ 3 bước.

## ag-018 | stop-reason
Vòng lặp agent nên dừng khi nào?
+ Model trả lời mà không gọi tool nữa, hoặc chạm giới hạn đã đặt :: Trong API, `stop_reason`/`finish_reason` cho biết model muốn gọi tool hay đã xong. Luôn có trần số bước, token, thời gian.
- Model gọi tool lần đầu tiên, vì đã có đủ thông tin cần :: Kết quả tool còn phải được đọc.
- Khi output chứa chữ "xong", tìm bằng regex trong văn bản :: Rất dễ vỡ.
- Khi context window đầy, để tận dụng hết ngân sách token :: Lãng phí, và chất lượng giảm trước khi đầy.

## ag-019 | plan-execute
Plan-and-execute hơn ReAct ở điểm nào, và yếu ở đâu?
+ Ít lần gọi model lớn hơn, nhưng kế hoạch dễ lỗi thời khi gặp bất ngờ :: Cách giảm: cho phép lập lại kế hoạch sau mỗi vài bước.
- Phản ứng nhanh hơn với kết quả bất ngờ, nhưng tốn nhiều lần gọi hơn :: Đó là đặc điểm của ReAct.
- Không cần tool, nhưng cần context window lớn hơn rất nhiều :: Vẫn dùng tool.
- Luôn chính xác hơn, nhưng chỉ chạy được với một loại tool :: Không có giới hạn đó.

## ag-020 | state-persist
Agent chạy 20 phút, server restart giữa chừng. Cần gì để chạy tiếp?
+ Lưu message history và trạng thái sau mỗi bước ở kho bền vững :: Kèm tool idempotent, vì bước cuối có thể đã chạy mà chưa kịp ghi kết quả.
- Tăng `terminationGracePeriodSeconds` lên đúng 20 phút :: Không cứu được khi crash, và làm deploy rất chậm.
- Giữ history trong biến toàn cục của process để truy cập nhanh :: Mất khi process chết.
- Yêu cầu model tự nhớ lại những gì nó đã làm trước đó :: Model không có trạng thái giữa các lần gọi.

# Tool calling

## ag-003 | tool-calling
Khi LLM "gọi tool", ai thực sự chạy hàm?
+ Ứng dụng của bạn, sau khi nhận tên tool và tham số do model sinh ra :: Model chỉ xuất ra yêu cầu có cấu trúc. Code của bạn validate, chạy, rồi gửi kết quả lại.
- Model tự chạy hàm bên trong GPU :: Model chỉ sinh token.
- Nhà cung cấp API tự tìm và chạy hàm của bạn :: Không, trừ các tool chạy sẵn phía server của họ.
- Người dùng cuối phải tự chạy rồi dán kết quả vào cuộc hội thoại để model đọc tiếp :: Chỉ khi bạn thiết kế như vậy.

## ag-004 | tool-schema
Yếu tố nào ảnh hưởng nhiều nhất tới việc model chọn đúng tool?
+ Tên, mô tả và schema tham số rõ ràng :: Đó là toàn bộ những gì model biết về tool. Nên nói rõ khi nào dùng và khi nào không.
- Ngôn ngữ lập trình dùng để viết tool :: Model không nhìn thấy code bên trong.
- Tốc độ chạy của tool :: Ảnh hưởng latency, không ảnh hưởng lựa chọn.
- Số dòng code của tool :: Model không biết.

## ag-006 | validation
Model gọi tool với tham số sai kiểu. Cách xử lý tốt nhất?
+ Trả lỗi validate cụ thể về cho model để nó sửa, có giới hạn số lần thử :: Ví dụ "`date` phải theo dạng YYYY-MM-DD". Pydantic cho sẵn thông báo như vậy, PydanticAI tự gửi lại.
- Dừng agent ngay và báo lỗi 500 cho người dùng để tránh tốn thêm token vô ích :: Bỏ lỡ cơ hội tự sửa rất rẻ.
- Đoán giá trị đúng và chạy tiếp trong im lặng :: Lỗi ẩn, kết quả sai mà không ai biết.
- Bỏ schema để model tự do hơn :: Lỗi sẽ xuất hiện muộn hơn và khó hiểu hơn.

## ag-010 | parallel-tools
Khi nào nên cho agent gọi nhiều tool song song?
+ Khi các lời gọi độc lập với nhau, ví dụ tìm ở ba nguồn :: Latency bằng lời gọi chậm nhất thay vì tổng. Trong Python dùng `asyncio.gather`.
- Khi kết quả của tool này là tham số của tool kia :: Phải chạy tuần tự.
- Khi các tool cùng ghi vào một bản ghi :: Dễ gây xung đột (race condition).
- Luôn luôn, vì song song không có nhược điểm :: Có thể chạm rate limit và gọi thừa.

## ag-011 | mcp
Model Context Protocol (MCP) chuẩn hoá điều gì?
+ Cách ứng dụng LLM kết nối với tool và nguồn dữ liệu bên ngoài :: Một MCP server viết một lần dùng được cho nhiều client. Server cung cấp tools, resources và prompts.
- Định dạng trọng số để chuyển model giữa các framework như PyTorch và TensorFlow :: Đó là vai trò của ONNX hoặc safetensors.
- Cách chấm điểm agent trên các benchmark chung :: MCP không phải chuẩn đánh giá.
- Cách nén context trước khi gửi cho model :: Không liên quan.

## ag-013 | idempotency
Tool "tạo đơn hàng" bị timeout, agent thử lại. Cần gì để không tạo hai đơn?
+ Idempotency key: cùng khoá thì server chỉ xử lý một lần :: Timeout không có nghĩa là thất bại, có thể đơn đã được tạo.
- Tăng timeout lên thật dài :: Giảm xác suất chứ không loại bỏ vấn đề.
- Thử lại ngay lập tức cho nhanh :: Càng dễ tạo trùng.
- Không bao giờ thử lại bất kỳ tool nào, chỉ báo lỗi cho người dùng :: Mất khả năng chịu lỗi tạm thời.

## ag-016 | tool-count
Agent có 80 tool và hay chọn nhầm. Cách cải thiện hợp lý nhất?
+ Gộp tool trùng chức năng, và chỉ đưa nhóm tool liên quan vào mỗi bước :: Mô tả của 80 tool chiếm context và dễ lẫn nhau. Có thể tìm tool bằng retrieval.
- Viết hoa tên tool quan trọng nhất trong prompt và nhắc lại nó ở cuối mỗi lượt hội thoại :: Chỉ là miếng vá nhỏ.
- Tách mỗi tool thành ba tool nhỏ hơn :: Càng nhiều lựa chọn càng dễ nhầm.
- Bỏ hết phần mô tả để tiết kiệm token :: Model mất thông tin để chọn đúng.
> Trước khi sửa, xem ma trận nhầm lẫn giữa các tool trên bộ đánh giá để biết cặp nào hay lẫn.

## ag-021 | tool-msg-order
Model trả về 2 tool call trong một lượt. Lượt kế tiếp phải chứa gì?
+ Kết quả cho cả hai call, gắn đúng ID của từng call :: Thiếu một kết quả thì API thường báo lỗi. Tool hỏng cũng phải trả về một thông báo lỗi.
- Chỉ kết quả của call đầu tiên, call thứ hai gửi ở lượt sau :: API yêu cầu đủ kết quả.
- Một đoạn văn tóm tắt cả hai kết quả, không cần kèm ID :: Model không ghép được kết quả với lời gọi.
- System prompt mới có chứa kết quả của cả hai lần gọi đó :: Kết quả tool có loại message riêng.

## ag-022 | tool-error-text
Thông báo lỗi nào giúp agent tự sửa tốt nhất?
+ "Không có index `news_2027`. Các index có sẵn: `news_2025`, `news_2026`" :: Nói rõ sai gì và lựa chọn hợp lệ là gì.
- "Error 500: Internal Server Error, vui lòng liên hệ quản trị viên hệ thống" :: Model không biết phải đổi gì.
- Toàn bộ stack trace Python dài 200 dòng của lần gọi vừa thất bại :: Tốn token, phần có ích bị chìm.
- Chuỗi rỗng, để model tự hiểu là tool không trả về kết quả nào cả :: Model sẽ hiểu nhầm là "không có dữ liệu".

## ag-023 | tool-output-size
Tool `search_posts` trả 200 bài, 60.000 token. Thiết kế lại thế nào?
+ Mặc định trả ít, chỉ field cần thiết, có phân trang và báo tổng số :: Ví dụ "20/200 bài, dùng `page=2`". Bản đầy đủ ghi ra file nếu cần xử lý tiếp.
- Cắt cứng ở 5.000 token mà không báo cho model biết :: Model tưởng đã thấy hết, dễ kết luận sai.
- Giữ nguyên, vì context window 200.000 token vẫn còn chỗ :: 60.000 token đó được gửi lại ở mọi bước sau.
- Trả về dạng ảnh chụp bảng kết quả để giảm số token :: Ảnh cũng tốn token và dễ đọc sai số.

## ag-024 | retrying-tools
Trong PydanticAI, tool ném `ModelRetry("...")` thì sao?
+ Thông báo được gửi lại cho model để nó gọi lại với tham số khác :: Có giới hạn số lần thử. Lỗi validate tham số của Pydantic cũng được xử lý theo cách này.
- Tool được chạy lại ngay với cùng tham số, model không biết gì :: Đó là retry ở tầng HTTP (như tenacity).
- Agent dừng ngay và trả exception về cho code đã gọi nó :: Exception khác mới làm vậy.
- PydanticAI chuyển sang một model dự phòng rồi hỏi lại từ đầu :: Đó là `FallbackModel`.

## ag-025 | deps
`RunContext[Deps]` trong PydanticAI dùng để làm gì?
+ Đưa kết nối DB, API client, user ID vào tool mà model không thấy :: Tham số này không nằm trong schema gửi cho model. Test thì thay bằng deps giả.
- Lưu lịch sử hội thoại giữa các phiên của cùng một người dùng :: Lịch sử truyền qua `message_history`.
- Khai báo thứ tự các tool phải chạy trước hoặc chạy sau nhau :: Model quyết định thứ tự.
- Cho model tự chọn database nào sẽ được dùng cho câu hỏi đó :: Ngược lại, deps do code quyết định.

## ag-026 | trusted-params
Tool `get_orders(user_id)`. Vì sao không nên để model điền `user_id`?
+ Prompt injection có thể khiến nó điền ID của người khác :: Lấy `user_id` từ phiên đăng nhập, truyền qua deps. Quyền được kiểm tra ở code, không ở prompt.
- Model không sinh được chuỗi số dài một cách chính xác :: Có thể sai, nhưng rủi ro chính là quyền truy cập.
- Tham số kiểu ID làm schema quá dài so với giới hạn của API :: Không đáng kể.
- Model sẽ hỏi lại người dùng ID của họ ở mỗi lần gọi tool :: Chỉ là bất tiện.

## ag-027 | usage-limits
Trong PydanticAI, `UsageLimits` mặc định giới hạn điều gì để tránh vòng lặp vô tận?
+ Tối đa 50 request tới model trong một lần chạy :: `request_limit=50`. Có thể đặt thêm `total_tokens_limit`, `tool_calls_limit`.
- Tối đa 50.000 token cho mỗi câu trả lời của model :: Giới hạn token mặc định là không đặt.
- Tối đa 50 giây cho mỗi tool, sau đó tự động huỷ bỏ :: Timeout của tool đặt riêng.
- Tối đa 50 tool được đăng ký cho mỗi agent tạo ra :: Không giới hạn số tool.

# Context và skills

## ag-007 | context-fs
Vì sao để agent ghi kết quả tool dài ra file và chỉ giữ đường dẫn trong context?
+ Context ngắn và sạch, agent đọc lại đúng phần cần khi cần :: Giảm chi phí mỗi bước và giảm nhiễu. Nội dung vẫn khôi phục được, khác với tóm tắt làm mất thông tin.
- File giúp model nhớ vĩnh viễn trong trọng số, nên các phiên sau không cần đọc lại :: Trọng số không đổi. File chỉ là bộ nhớ ngoài.
- Model đọc file nhanh hơn đọc prompt :: Muốn đọc file vẫn phải đưa nội dung vào prompt.
- Nhà cung cấp API không cho gửi văn bản dài :: Có giới hạn context, nhưng lý do chính là chất lượng và chi phí.

## ag-008 | skills
Nạp chỉ dẫn động (skills chỉ tải khi cần) giải quyết vấn đề gì của system prompt khổng lồ?
+ Quá nhiều chỉ dẫn không liên quan làm loãng sự chú ý và tốn token :: Chỉ để mô tả ngắn của mỗi skill trong prompt, tải phần chi tiết khi task cần (progressive disclosure).
- System prompt không được dài quá 500 token :: Không có giới hạn đó.
- Model không đọc được chỉ dẫn viết bằng Markdown dài hơn vài nghìn từ một cách chính xác :: Đọc tốt.
- System prompt không thể thay đổi sau khi deploy :: Có thể thay đổi bất cứ lúc nào.
> Rủi ro mới: model không nhận ra lúc nào cần skill. Vì vậy mô tả ngắn của skill phải được viết kỹ và được đánh giá.

## ag-015 | compaction
Context của agent sắp đầy. So sánh cắt bớt lịch sử cũ (truncation) với tóm tắt (compaction)?
+ Cắt thì nhanh nhưng có thể mất mục tiêu ban đầu; tóm tắt giữ ý chính nhưng mất chi tiết :: Cách hay dùng: giữ nguyên system prompt, mục tiêu và vài lượt gần nhất, tóm tắt phần giữa, lưu chi tiết ra file.
- Cắt giữ được mọi chi tiết; tóm tắt thì mất mục tiêu ban đầu, vì model tóm tắt thường chỉ giữ lại các lượt gần nhất :: Cắt chính là xoá chi tiết.
- Hai cách giống nhau, vì model đều không nhớ lịch sử :: Lịch sử trong context ảnh hưởng trực tiếp tới hành vi.
- Cả hai đều không cần thiết với context một triệu token :: Context dài vẫn tốn tiền, chậm, và chất lượng giảm khi nhiều nhiễu.

## ag-028 | context-rot
Agent chạy lâu bắt đầu lặp lại hướng đã thất bại. Cách ghi nhớ nào hợp lý?
+ File ghi chú ngắn: mục tiêu, đã thử gì, kết quả, bước tiếp theo :: Model đọc lại sau khi nén context. Phần "đã thử và thất bại" hay bị mất nhất khi tóm tắt.
- Lưu nguyên văn mọi kết quả tool và đưa hết vào từng lần gọi :: Context càng dài càng nhiễu.
- Tăng temperature để model nghĩ ra những hướng khác biệt hơn :: Không biết đã thử gì thì vẫn lặp.
- Xoá toàn bộ context mỗi 10 bước, bắt đầu lại từ câu hỏi gốc :: Mất hết tiến độ.

## ag-029 | skill-desc
Mô tả ngắn của một skill nên chứa gì để agent nạp đúng lúc?
+ Làm được gì, và khi nào nên dùng, kèm từ khoá người dùng hay nói :: Đây là phần duy nhất model thấy trước khi nạp. Đánh giá bằng tập câu hỏi nên và không nên kích hoạt.
- Toàn bộ các bước chi tiết, để model không phải nạp thêm gì :: Mất lợi ích của việc nạp theo nhu cầu.
- Tên tác giả và ngày tạo, để model đánh giá độ tin cậy :: Không giúp chọn skill.
- Một câu thật chung như "hỗ trợ công việc", để dùng cho mọi task :: Kích hoạt sai liên tục.

## ag-030 | fs-search
Agent cần tìm thông tin trong 300 file ghi chú trên filesystem. Cách tiết kiệm context nhất?
+ `grep` tìm từ khoá, rồi chỉ đọc các đoạn quanh kết quả :: Just-in-time retrieval. Tên file và cấu trúc thư mục rõ ràng cũng là gợi ý miễn phí.
- Đọc lần lượt cả 300 file rồi mới bắt đầu trả lời :: Tràn context.
- Nối 300 file thành một file lớn rồi đọc 100 dòng đầu :: Bỏ lỡ phần lớn nội dung.
- Yêu cầu người dùng chép đoạn cần thiết vào khung chat :: Đẩy việc cho người dùng.

# Kiến trúc và an toàn

## ag-012 | side-effects
Agent có tool "gửi email". Thiết kế nào an toàn nhất?
+ Tách thành soạn nháp và gửi, bước gửi cần người dùng xác nhận :: Hành động không thể hoàn tác cần chốt chặn nằm ở code, không chỉ ở prompt.
- Ghi trong system prompt "chỉ gửi khi chắc chắn", kèm ví dụ về các trường hợp không nên gửi :: Prompt không phải cơ chế bảo vệ, nhất là khi có prompt injection.
- Cho gửi tự do, rồi xem lại log cuối tuần :: Quá muộn, email đã gửi.
- Đặt temperature = 0 để không bao giờ gửi nhầm :: Không đảm bảo đúng.

## ag-014 | multi-agent
Khi nào kiến trúc nhiều sub-agent đáng dùng hơn một agent duy nhất?
+ Khi có các nhánh việc độc lập, mỗi nhánh cần đọc nhiều dữ liệu :: Mỗi sub-agent có context riêng, chỉ trả về bản tóm tắt. Đổi lại tốn token hơn nhiều và khó phối hợp.
- Khi các bước phụ thuộc chặt vào nhau và cùng sửa một thứ :: Dễ mâu thuẫn, một agent giữ toàn bộ ngữ cảnh sẽ tốt hơn.
- Khi muốn giảm chi phí token cho mỗi câu hỏi :: Thường tăng chi phí.
- Khi muốn hệ thống dễ debug hơn :: Nhiều agent khó debug hơn.

## ag-031 | lethal-trifecta
Ba yếu tố nào kết hợp lại khiến agent dễ bị đánh cắp dữ liệu?
+ Đọc dữ liệu riêng tư, đọc nội dung không tin cậy, gửi được ra ngoài :: "Lethal trifecta" (Simon Willison). Bỏ được một trong ba là chặn được phần lớn kịch bản.
- Model lớn, context dài, và temperature cao hơn 0,7 :: Không phải nguyên nhân gốc.
- Nhiều tool, nhiều ngôn ngữ, và nhiều người dùng cùng lúc :: Tăng độ phức tạp, không phải điều kiện của tấn công.
- Dùng cache, dùng streaming, và dùng nhiều sub-agent :: Không liên quan trực tiếp.

## ag-032 | sandbox
Agent được chạy code Python do nó tự viết. Biện pháp tối thiểu?
+ Sandbox cô lập, không có secret, giới hạn mạng, CPU, RAM và thời gian :: Coi code do model sinh như code của người lạ.
- Chạy bằng `exec()` trong cùng process, bắt mọi exception :: Có toàn quyền của ứng dụng, kể cả biến môi trường.
- Kiểm tra code bằng regex, cấm chữ `import os` là đủ an toàn :: Rất dễ lách.
- Nhờ một LLM khác đọc code trước, nếu thấy ổn thì chạy luôn :: Hữu ích thêm, không thay được cô lập.

## ag-033 | router
Trước agent chính, đặt một bước phân loại ý định rẻ tiền (router). Lợi ích và rủi ro?
+ Câu đơn giản đi đường nhanh, rẻ; phân loại sai thì cả nhánh sai :: Cần đường lui: nhánh nhỏ chuyển lại cho agent khi không chắc. Đánh giá router như một classifier.
- Agent chính không cần tool nữa; rủi ro là prompt dài hơn :: Agent vẫn cần tool.
- Mọi câu hỏi đều chậm hơn; đổi lại không bao giờ trả lời sai :: Không có đảm bảo nào như vậy.
- Loại bỏ nhu cầu đánh giá; rủi ro duy nhất là chi phí tăng :: Có thêm một thành phần cần đánh giá.

## ag-034 | human-loop
Agent chờ người dùng duyệt một hành động, có thể mất hàng giờ. Triển khai thế nào?
+ Lưu trạng thái, kết thúc request, chạy tiếp khi có phản hồi :: Không giữ kết nối hay worker. Hiển thị chính xác tham số sẽ chạy, và phần được duyệt phải là phần được thực thi.
- Giữ request HTTP mở cho tới khi người dùng bấm nút duyệt :: Timeout của proxy và tốn worker.
- `time.sleep` trong tool, cứ 5 giây kiểm tra lại một lần :: Chặn worker hàng giờ.
- Tự động duyệt sau 60 giây để agent không bị đứng lại :: Phá vỡ mục đích của việc duyệt.
