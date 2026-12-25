# Python, async, FastAPI

## py-001 | 1 | mutable-default
Gọi `f(1)` rồi `f(2)` in ra gì?
```
def f(x, acc=[]):
    acc.append(x)
    print(acc)
```
+ [1] rồi [1, 2] :: Giá trị mặc định chỉ được tạo một lần, lúc định nghĩa hàm, nên list được dùng chung giữa các lần gọi.
- [1] rồi [2] :: Đó là hành vi nhiều người mong đợi. Muốn vậy phải dùng `acc=None` rồi tạo list trong hàm.
- [1, 2] rồi [1, 2] :: Lần gọi đầu chưa có số 2.
- Lỗi vì không được dùng list làm mặc định :: Python cho phép, đó là lý do nó thành bẫy.

## py-002 | 1 | list-generator
Vì sao dùng generator thay vì list khi đọc file log 50 GB?
+ Generator tạo từng phần tử khi cần, không giữ tất cả trong RAM :: `for line in f` hoặc hàm có `yield`. Đổi lại chỉ duyệt được một lần.
- Generator đọc file song song trên nhiều CPU :: Generator chạy tuần tự.
- Generator nén dữ liệu lại trong bộ nhớ :: Không có nén.
- Generator cho phép truy cập phần tử bất kỳ theo index mà không cần đọc lại từ đầu :: Ngược lại, generator không hỗ trợ index.

## py-003 | 1 | is-equal
`a == b` và `a is b` khác nhau thế nào?
+ `==` so giá trị, `is` so xem có cùng một object không :: `[1] == [1]` là True nhưng `[1] is [1]` là False. Dùng `is` cho None.
- `==` so xem có cùng một object không, `is` so giá trị :: Đảo ngược.
- Hai cái giống nhau, `is` chỉ là cách viết dễ đọc hơn :: Khác nhau, và nhầm lẫn này gây bug khó tìm.
- `==` so kiểu dữ liệu, `is` so giá trị :: So kiểu dùng `type()` hoặc `isinstance()`.

## py-004 | 1 | pydantic
Pydantic làm gì trong FastAPI?
+ Kiểm tra và chuyển kiểu dữ liệu vào theo type hint, báo lỗi rõ ràng :: Request sai schema tự động nhận lỗi 422, và tài liệu OpenAPI được sinh từ cùng model.
- Tăng tốc độ chạy của code Python bằng cách biên dịch khi ứng dụng khởi động :: Pydantic v2 có lõi Rust cho phần validate, nhưng không biên dịch code của bạn.
- Quản lý kết nối tới cơ sở dữ liệu :: Đó là SQLAlchemy hoặc driver.
- Tạo giao diện web cho API :: Trang docs do Swagger UI hiển thị từ OpenAPI.

## py-005 | 1 | http-codes
Client gửi thiếu một field bắt buộc. FastAPI mặc định trả mã nào?
+ 422 :: Unprocessable Entity, kèm chi tiết field nào sai.
- 500 :: Lỗi phía server. Input sai là lỗi phía client.
- 404 :: Không tìm thấy route hoặc tài nguyên.
- 401 :: Chưa xác thực.
> Nhớ thêm: 429 là quá rate limit, 503 là dịch vụ tạm không sẵn sàng. Cả hai có thể thử lại với backoff.

## py-006 | 1 | gil
GIL trong CPython (bản mặc định) ảnh hưởng thế nào?
+ Tại một thời điểm chỉ một thread chạy bytecode Python :: Thread không tăng tốc việc nặng CPU viết bằng Python thuần. Vẫn có ích cho I/O vì GIL được nhả khi chờ.
- Chương trình chỉ được có một thread :: Có thể có nhiều thread, chỉ là chúng thay phiên nhau.
- NumPy và PyTorch không bao giờ chạy song song được :: Chúng nhả GIL khi chạy code C/C++.
- Mỗi process Python dùng chung một GIL với process khác :: Mỗi process có GIL riêng, nên multiprocessing chạy song song thật.
> Python 3.13 trở đi có bản build free-threaded không có GIL, nhưng là bản tuỳ chọn riêng.

## py-007 | 2 | async-def
Trong FastAPI, endpoint `async def` gọi `requests.get(...)` (thư viện blocking). Chuyện gì xảy ra?
+ Chặn event loop, mọi request khác của worker đó phải chờ :: `async def` chạy thẳng trên event loop. Dùng `httpx.AsyncClient` với `await`, hoặc đổi thành `def`.
- FastAPI tự chuyển nó sang thread pool :: Chỉ làm vậy với endpoint khai báo bằng `def` thường.
- Python báo lỗi vì thiếu `await` :: Không có lỗi nào, chỉ chậm âm thầm khi có nhiều request.
- Không vấn đề gì, vì `async` tự làm mọi thứ bất đồng bộ :: `async` chỉ cho phép dùng `await`, không đổi bản chất hàm blocking.
@ https://fastapi.tiangolo.com/async/

## py-008 | 2 | def-endpoint
Endpoint chạy inference PyTorch mất 200 ms trên CPU. Khai báo thế nào là hợp lý hơn?
+ `def` thường, để FastAPI chạy trong thread pool :: Event loop vẫn rảnh để nhận request khác. PyTorch nhả GIL trong phần tính toán chính.
- `async def`, vì async luôn nhanh hơn :: Việc nặng CPU không có gì để `await`, nên sẽ chặn event loop.
- `async def` kèm `await asyncio.sleep(0)` ở đầu hàm :: Nhường lượt một lần rồi vẫn chặn 200 ms.
- Không dùng endpoint, chạy ngay khi import module :: Input chỉ có khi request tới.
> Khi tải cao: tách inference thành service hoặc worker riêng, gom batch, và giới hạn số thread để tránh tranh CPU.

## py-009 | 2 | gather
Ba lời gọi API độc lập, mỗi lời gọi 1 giây. `await a(); await b(); await c()` mất bao lâu, và `asyncio.gather` thì sao?
+ 3 giây, và khoảng 1 giây với gather :: `await` lần lượt là tuần tự. `gather` lên lịch cả ba cùng lúc.
- 1 giây, và khoảng 1 giây với gather :: Viết `await` nối tiếp thì cái sau chỉ bắt đầu khi cái trước xong.
- 3 giây, và 3 giây với gather, vì có GIL :: Chờ mạng không giữ GIL, và asyncio chỉ có một thread.
- 1 giây, và 3 giây với gather :: Đảo ngược.
> Giới hạn số lời gọi đồng thời bằng `asyncio.Semaphore` để không vượt rate limit. `TaskGroup` (3.11+) xử lý lỗi an toàn hơn `gather`.

## py-010 | 2 | threads-processes
Chọn gì cho: (1) tải 1.000 URL, (2) tính toán nặng bằng Python thuần?
+ (1) asyncio hoặc thread, (2) multiprocessing :: I/O thì chờ là chính. CPU với Python thuần cần nhiều process để vượt qua GIL.
- (1) multiprocessing, (2) asyncio hoặc thread :: Đảo ngược. Asyncio không giúp gì cho việc nặng CPU.
- (1) và (2) đều dùng thread :: Thread bị GIL chặn ở việc (2).
- (1) và (2) đều dùng asyncio :: Asyncio chạy trên một thread, việc (2) sẽ chặn hết.

## py-011 | 2 | lifespan
Nên load model ML ở đâu trong ứng dụng FastAPI?
+ Trong `lifespan`, một lần khi worker khởi động :: Load ở mỗi request thì cực chậm. Load khi khởi động cho phép readiness probe báo đúng lúc sẵn sàng.
- Bên trong endpoint, mỗi lần có request :: Tốn vài giây mỗi request.
- Trong Dockerfile, bằng lệnh `RUN python load.py` :: Lệnh RUN chạy lúc build, process đó kết thúc nên bộ nhớ mất hết.
- Trong middleware, trước mỗi response :: Vẫn chạy ở mỗi request.
> Mỗi worker uvicorn là một process nên có một bản model riêng. 4 worker × 2 GB = 8 GB RAM.

## py-012 | 2 | retry
Gọi LLM API bị lỗi 429. Chiến lược thử lại đúng?
+ Exponential backoff có jitter, giới hạn số lần, tôn trọng `Retry-After` :: Jitter tránh việc mọi client thử lại cùng lúc.
- Thử lại ngay lập tức cho tới khi thành công, vì mỗi lần thử đều có cơ hội như nhau :: Làm quá tải nặng thêm.
- Chờ cố định 1 giây rồi thử lại mãi mãi :: Các client vẫn đồng bộ với nhau, và không có điểm dừng.
- Không thử lại, vì 429 là lỗi vĩnh viễn :: 429 là lỗi tạm thời.
> Không thử lại các lỗi 400, 401, 422: request sai thì gửi lại vẫn sai.

## py-013 | 2 | dependency
`Depends()` trong FastAPI giúp gì nhất cho việc test?
+ Thay được phần phụ thuộc bằng bản giả qua `app.dependency_overrides` :: Ví dụ thay client LLM thật bằng client trả kết quả cố định, không cần sửa endpoint.
- Tự động sinh ra test case từ schema :: Đó là công cụ như Schemathesis.
- Chạy các test song song nhanh hơn :: Đó là pytest-xdist.
- Bỏ qua bước validate để test chạy nhanh hơn, vì dữ liệu giả thường không đúng schema :: Validate vẫn chạy.

## py-014 | 2 | context-manager
`with open(path) as f:` đảm bảo điều gì?
+ File được đóng kể cả khi có exception bên trong khối :: `__exit__` luôn được gọi. Cùng ý tưởng với lock, kết nối DB, `torch.no_grad()`.
- File được đọc hết vào bộ nhớ ngay khi mở nên có thể đóng file sớm hơn :: Chỉ mở file, chưa đọc.
- Exception bên trong khối bị nuốt mất :: Exception vẫn được ném ra, trừ khi `__exit__` trả True.
- Không thread nào khác đọc được file đó :: `open` không khoá file.

## py-015 | 3 | streaming
Vì sao trả lời LLM nên stream qua Server-Sent Events, và cần chú ý gì?
+ Người dùng thấy chữ đầu tiên sớm hơn; phải xử lý client ngắt kết nối và lỗi giữa chừng :: Tổng thời gian không đổi. Status 200 đã gửi đi rồi nên lỗi phải báo bằng một event trong stream.
- Tổng thời gian sinh giảm một nửa; không cần xử lý lỗi nữa :: Streaming không làm model sinh nhanh hơn.
- Giảm số token phải trả tiền; phải tắt HTTPS :: Không liên quan tới số token hay HTTPS.
- Cho phép client gửi thêm tin nhắn trên cùng stream; phải dùng POST liên tục :: SSE chỉ có một chiều từ server. Hai chiều thì dùng WebSocket.
> Nhớ kiểm tra proxy (nginx, ingress) không buffer response.

## py-016 | 3 | blocking-detect
Service async có p50 = 80 ms nhưng p99 = 5 s, CPU thấp. Nghi ngờ đầu tiên?
+ Có lời gọi blocking trong event loop, hoặc hết connection trong pool :: Đa số request nhanh, một số phải xếp hàng. CPU thấp cho thấy hệ thống đang chờ chứ không tính.
- Model quá lớn so với CPU :: Khi đó CPU cao và p50 cũng cao.
- Pydantic validate quá chậm :: Validate tốn CPU và ảnh hưởng đều mọi request.
- Quá nhiều RAM trống trên máy khiến hệ điều hành phải dọn dẹp cache thường xuyên :: RAM trống không gây chậm.
> Bật asyncio debug mode (`PYTHONASYNCIODEBUG=1`) để log các callback chậm hơn 100 ms.
