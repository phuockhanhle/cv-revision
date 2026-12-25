# Python

## py-001 | mutable-default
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

## py-002 | list-generator
Vì sao dùng generator thay vì list khi đọc file log 50 GB?
+ Generator tạo từng phần tử khi cần, không giữ tất cả trong RAM :: `for line in f` hoặc hàm có `yield`. Đổi lại chỉ duyệt được một lần.
- Generator đọc file song song trên nhiều CPU :: Generator chạy tuần tự.
- Generator nén dữ liệu lại trong bộ nhớ :: Không có nén.
- Generator cho phép truy cập phần tử bất kỳ theo index mà không cần đọc lại từ đầu :: Ngược lại, generator không hỗ trợ index.

## py-003 | is-equal
`a == b` và `a is b` khác nhau thế nào?
+ `==` so giá trị, `is` so xem có cùng một object không :: `[1] == [1]` là True nhưng `[1] is [1]` là False. Dùng `is` cho None.
- `==` so xem có cùng một object không, `is` so giá trị :: Đảo ngược.
- Hai cái giống nhau, `is` chỉ là cách viết dễ đọc hơn :: Khác nhau, và nhầm lẫn này gây bug khó tìm.
- `==` so kiểu dữ liệu, `is` so giá trị :: So kiểu dùng `type()` hoặc `isinstance()`.

## py-006 | gil
GIL trong CPython (bản mặc định) ảnh hưởng thế nào?
+ Tại một thời điểm chỉ một thread chạy bytecode Python :: Thread không tăng tốc việc nặng CPU viết bằng Python thuần. Vẫn có ích cho I/O vì GIL được nhả khi chờ.
- Chương trình chỉ được có một thread :: Có thể có nhiều thread, chỉ là chúng thay phiên nhau.
- NumPy và PyTorch không bao giờ chạy song song được :: Chúng nhả GIL khi chạy code C/C++.
- Mỗi process Python dùng chung một GIL với process khác :: Mỗi process có GIL riêng, nên multiprocessing chạy song song thật.
> Python 3.13 trở đi có bản build free-threaded không có GIL, nhưng là bản tuỳ chọn riêng.

## py-014 | context-manager
`with open(path) as f:` đảm bảo điều gì?
+ File được đóng kể cả khi có exception bên trong khối :: `__exit__` luôn được gọi. Cùng ý tưởng với lock, kết nối DB, `torch.no_grad()`.
- File được đọc hết vào bộ nhớ ngay khi mở nên có thể đóng file sớm hơn :: Chỉ mở file, chưa đọc.
- Exception bên trong khối bị nuốt mất :: Exception vẫn được ném ra, trừ khi `__exit__` trả True.
- Không thread nào khác đọc được file đó :: `open` không khoá file.

## py-017 | late-binding
`fs = [lambda: i for i in range(3)]`. `[f() for f in fs]` cho ra gì?
+ [2, 2, 2] :: Closure giữ biến `i`, không giữ giá trị. Lúc gọi thì `i` đã là 2. Sửa bằng `lambda i=i: i`.
- [0, 1, 2] :: Đó là khi giá trị được chốt lúc tạo hàm.
- [3, 3, 3] :: `range(3)` dừng ở 2.
- Lỗi NameError vì `i` đã ra khỏi phạm vi của vòng lặp :: Closure vẫn giữ biến sống.

## py-018 | shallow-copy
`a = [[0] * 2] * 2; a[0][0] = 1`. Giá trị của `a`?
+ [[1, 0], [1, 0]] :: Nhân list bên ngoài chỉ sao chép tham chiếu tới cùng một list con. Dùng `[[0] * 2 for _ in range(2)]`.
- [[1, 0], [0, 0]] :: Đó là khi hai list con độc lập.
- [[1, 1], [1, 1]] :: Chỉ phần tử số 0 bị gán.
- Lỗi, vì list tạo bằng phép nhân thì không sửa được :: List vẫn sửa được.

## py-019 | dict-complexity
Kiểm tra `x in s` với s là list 1 triệu phần tử so với set?
+ List O(n), set trung bình O(1) :: Set dùng bảng băm. Phần tử phải hashable. Đổi lại tốn bộ nhớ hơn.
- List O(log n), set O(n) :: List chỉ O(log n) khi đã sắp xếp và dùng `bisect`.
- Cả hai O(n), set chỉ giúp loại bỏ phần tử trùng lặp :: Set tra cứu bằng hash.
- Cả hai O(1), vì Python lưu sẵn vị trí của mọi phần tử :: List không có chỉ mục theo giá trị.

## py-020 | decorator
Viết decorator mà quên `functools.wraps`. Ảnh hưởng gì với FastAPI hoặc tool của agent?
+ Mất tên, docstring và chữ ký, nên schema sinh ra bị sai :: FastAPI và PydanticAI đọc chữ ký và docstring của hàm để tạo schema.
- Hàm được gọi hai lần cho mỗi request được gửi tới server :: Không liên quan.
- Hàm async tự động biến thành hàm sync chạy trong thread :: Do cách viết wrapper, không do `wraps`.
- Python báo SyntaxError ngay khi import module chứa nó :: Không có lỗi cú pháp.

## py-021 | gen-send
Hàm có `yield` được gọi `g = f()`. Lúc này code trong thân hàm đã chạy chưa?
+ Chưa, chỉ chạy khi gọi `next(g)` hoặc lặp qua g :: Vì vậy lỗi trong generator chỉ xuất hiện lúc bắt đầu lặp.
- Đã chạy tới `yield` đầu tiên rồi dừng lại ở đó để chờ :: Phải có `next()` mới chạy tới đó.
- Đã chạy hết, kết quả được lưu trong bộ nhớ của g :: Đó là list.
- Đang chạy song song trong một thread nền riêng biệt :: Generator không tạo thread.

## py-022 | slots
`__slots__` hoặc `@dataclass(slots=True)` giúp gì khi có hàng triệu object nhỏ?
+ Bỏ `__dict__` của từng object nên tốn ít RAM hơn :: Đổi lại không gán được thuộc tính mới.
- Cho phép nhiều thread sửa object mà không cần dùng khoá :: Không liên quan tới thread safety.
- Tự kiểm tra kiểu dữ liệu mỗi khi gán giá trị mới :: Đó là Pydantic với `validate_assignment`.
- Lưu object xuống đĩa để không chiếm bộ nhớ của process :: Không có lưu đĩa.

## py-023 | except-order
`try: return 1 finally: return 2` trả về gì?
+ 2 :: `finally` luôn chạy, và `return` trong đó ghi đè giá trị trước, thậm chí nuốt cả exception. Tránh `return` trong `finally`. (Python 3.14 cảnh báo việc này.)
- 1 :: Giá trị 1 đã được tính nhưng bị ghi đè.
- (1, 2) :: Python không gộp hai lần return.
- Lỗi vì hàm không được có hai câu lệnh return :: Hàm được có nhiều return.

# Asyncio và song song

## py-009 | gather
Ba lời gọi API độc lập, mỗi lời gọi 1 giây. `await a(); await b(); await c()` mất bao lâu, và `asyncio.gather` thì sao?
+ 3 giây, và khoảng 1 giây với gather :: `await` lần lượt là tuần tự. `gather` lên lịch cả ba cùng lúc.
- 1 giây, và khoảng 1 giây với gather :: Viết `await` nối tiếp thì cái sau chỉ bắt đầu khi cái trước xong.
- 3 giây, và 3 giây với gather, vì có GIL :: Chờ mạng không giữ GIL, và asyncio chỉ có một thread.
- 1 giây, và 3 giây với gather :: Đảo ngược.
> Giới hạn số lời gọi đồng thời bằng `asyncio.Semaphore` để không vượt rate limit. `TaskGroup` (3.11+) xử lý lỗi an toàn hơn `gather`.

## py-010 | threads-processes
Chọn gì cho: (1) tải 1.000 URL, (2) tính toán nặng bằng Python thuần?
+ (1) asyncio hoặc thread, (2) multiprocessing :: I/O thì chờ là chính. CPU với Python thuần cần nhiều process để vượt qua GIL.
- (1) multiprocessing, (2) asyncio hoặc thread :: Đảo ngược. Asyncio không giúp gì cho việc nặng CPU.
- (1) và (2) đều dùng thread :: Thread bị GIL chặn ở việc (2).
- (1) và (2) đều dùng asyncio :: Asyncio chạy trên một thread, việc (2) sẽ chặn hết.

## py-016 | blocking-detect
Service async có p50 = 80 ms nhưng p99 = 5 s, CPU thấp. Nghi ngờ đầu tiên?
+ Có lời gọi blocking trong event loop, hoặc hết connection trong pool :: Đa số request nhanh, một số phải xếp hàng. CPU thấp cho thấy hệ thống đang chờ chứ không tính.
- Model quá lớn so với CPU :: Khi đó CPU cao và p50 cũng cao.
- Pydantic validate quá chậm :: Validate tốn CPU và ảnh hưởng đều mọi request.
- Quá nhiều RAM trống trên máy khiến hệ điều hành phải dọn dẹp cache thường xuyên :: RAM trống không gây chậm.
> Bật asyncio debug mode (`PYTHONASYNCIODEBUG=1`) để log các callback chậm hơn 100 ms.

## py-024 | gather-error
Trong `asyncio.gather(a(), b())`, `a` ném exception. Chuyện gì xảy ra với `b`?
+ `b` vẫn chạy tiếp, còn exception được ném ra ở chỗ await :: Với `TaskGroup`, `b` bị huỷ. Với `return_exceptions=True`, exception nằm trong danh sách kết quả.
- `b` bị huỷ ngay lập tức, rồi exception được ném ra ở chỗ await :: Đó là hành vi của `TaskGroup`.
- `b` chạy lại từ đầu sau khi `a` được thử lại thành công :: Không có retry tự động.
- Cả hai kết thúc bình thường, và kết quả của `a` là None :: Exception không bị nuốt.

## py-025 | create-task-gc
`asyncio.create_task(log())` mà không giữ biến trả về. Rủi ro?
+ Task có thể bị garbage collect giữa chừng, và lỗi bị giấu :: Event loop chỉ giữ tham chiếu yếu. Giữ task trong một set, hoặc dùng `TaskGroup`.
- Task chạy hai lần, một lần ngay và một lần khi loop đóng :: Chỉ chạy một lần.
- Task chặn event loop cho tới khi nó chạy xong hoàn toàn :: Task chạy xen kẽ ở các điểm await.
- Task không bao giờ bắt đầu nếu không có lệnh await nó :: Nó được lên lịch ngay khi tạo.

## py-026 | to-thread
Phải gọi hàm blocking `parse_pdf()` (2 giây) trong endpoint `async def`. Cách ít thay đổi nhất?
+ `await asyncio.to_thread(parse_pdf, data)` :: Event loop rảnh trong lúc chờ. Nếu là Python thuần nặng CPU thì vẫn tranh GIL, nên dùng `ProcessPoolExecutor`.
- `await parse_pdf(data)` để nhường event loop lại cho request khác :: Hàm thường không await được, sẽ lỗi TypeError.
- `asyncio.run(parse_pdf(data))` ngay bên trong endpoint đó :: Không gọi được `asyncio.run` khi loop đang chạy.
- `asyncio.create_task(parse_pdf(data))` rồi trả về ngay :: `create_task` cần coroutine, và hàm vẫn chạy blocking khi được gọi.

## py-027 | semaphore
100 lời gọi LLM, tối đa 10 lời gọi cùng lúc, mỗi lời gọi 2 giây. Tổng thời gian khoảng?
+ 20 giây :: 100/10 = 10 đợt × 2 giây. Dùng `Semaphore(10)` với `async with`.
- 2 giây :: Đó là khi không giới hạn.
- 200 giây :: Đó là chạy tuần tự.
- 10 giây :: Quên nhân với 2 giây mỗi lời gọi.

## py-028 | timeout
Đặt timeout 5 giây cho một lời gọi async và chắc chắn nó bị huỷ. Dùng gì (Python 3.11+)?
+ `async with asyncio.timeout(5):` :: Quá giờ thì task bên trong nhận `CancelledError`, bên ngoài nhận `TimeoutError`. Đừng nuốt `CancelledError`.
- `time.sleep(5)` trong một task khác rồi gọi `sys.exit()` :: Chặn event loop và tắt cả process.
- `asyncio.sleep(5)` đặt ngay phía trước lời gọi cần giới hạn :: Chỉ làm chậm thêm 5 giây.
- `try/except TimeoutError` quanh lời gọi, không cần gì thêm :: Không có ai ném TimeoutError.

# Pydantic

## py-004 | pydantic
Pydantic làm gì trong FastAPI?
+ Kiểm tra và chuyển kiểu dữ liệu vào theo type hint, báo lỗi rõ ràng :: Request sai schema tự động nhận lỗi 422, và tài liệu OpenAPI được sinh từ cùng model.
- Tăng tốc độ chạy của code Python bằng cách biên dịch khi ứng dụng khởi động :: Pydantic v2 có lõi Rust cho phần validate, nhưng không biên dịch code của bạn.
- Quản lý kết nối tới cơ sở dữ liệu :: Đó là SQLAlchemy hoặc driver.
- Tạo giao diện web cho API :: Trang docs do Swagger UI hiển thị từ OpenAPI.

## py-029 | pyd-coerce
Pydantic v2, `class A(BaseModel): x: int`. Input nào bị từ chối?
+ `3.5` :: Mặc định "lax": "3" → 3, 3.0 → 3, True → 1. Số có phần lẻ thì lỗi. Dùng `strict=True` để cấm ép kiểu.
- `"3"` :: Chuỗi số được đổi thành 3.
- `3.0` :: Không có phần lẻ nên được chấp nhận.
- `True` :: Được đổi thành 1, điều hay gây bất ngờ.

## py-030 | pyd-int-str
Pydantic v2, field `code: str`, input là số 123. Kết quả?
+ Lỗi validation :: v2 không tự đổi số thành chuỗi (v1 thì có). Bật bằng `coerce_numbers_to_str=True`.
- `"123"` :: Đó là hành vi của Pydantic v1.
- `123`, giữ nguyên kiểu số :: Kiểu khai báo luôn được đảm bảo.
- `None`, vì sai kiểu dữ liệu :: Không thay bằng None.

## py-031 | optional-required
`x: Optional[int]` (không có giá trị mặc định) trong Pydantic v2 nghĩa là gì?
+ Bắt buộc phải có, nhưng được phép là None :: Muốn được bỏ trống phải viết `x: Optional[int] = None`. Đây là khác biệt lớn so với v1.
- Được bỏ trống, khi đó tự nhận giá trị None :: Đó là hành vi của v1.
- Được bỏ trống, khi đó tự nhận giá trị 0 :: Không có giá trị mặc định ngầm.
- Bắt buộc phải có, và không được phép là None :: Đó là `x: int`.

## py-032 | validator-mode
`@field_validator("tags", mode="before")` khác `mode="after"` thế nào?
+ "before" nhận input thô, chạy trước khi Pydantic kiểm tra kiểu :: Hợp để đổi "a,b" thành ["a", "b"]. "after" nhận giá trị đã đúng kiểu, an toàn hơn.
- "before" chạy trước khi object được lưu vào cơ sở dữ liệu :: Pydantic không biết tới database.
- "before" chỉ chạy một lần, "after" chạy mỗi lần đọc field :: Validator chạy lúc tạo object.
- "before" dùng cho field bắt buộc, "after" cho field tuỳ chọn :: Không phân biệt như vậy.

## py-033 | extra-fields
Mặc định Pydantic làm gì với field lạ trong input?
+ Bỏ qua im lặng :: `extra="ignore"`. Với output của LLM hoặc file cấu hình, `extra="forbid"` giúp phát hiện gõ nhầm tên field.
- Báo lỗi validation ngay :: Đó là `extra="forbid"`.
- Giữ lại thành thuộc tính của object :: Đó là `extra="allow"`.
- Lưu vào field đặc biệt tên là `_unknown` :: Không có field đó.

# FastAPI

## py-005 | http-codes
Client gửi thiếu một field bắt buộc. FastAPI mặc định trả mã nào?
+ 422 :: Unprocessable Entity, kèm chi tiết field nào sai.
- 500 :: Lỗi phía server. Input sai là lỗi phía client.
- 404 :: Không tìm thấy route hoặc tài nguyên.
- 401 :: Chưa xác thực.
> Nhớ thêm: 429 là quá rate limit, 503 là dịch vụ tạm không sẵn sàng. Cả hai có thể thử lại với backoff.

## py-007 | async-def
Trong FastAPI, endpoint `async def` gọi `requests.get(...)` (thư viện blocking). Chuyện gì xảy ra?
+ Chặn event loop, mọi request khác của worker đó phải chờ :: `async def` chạy thẳng trên event loop. Dùng `httpx.AsyncClient` với `await`, hoặc đổi thành `def`.
- FastAPI tự chuyển nó sang thread pool :: Chỉ làm vậy với endpoint khai báo bằng `def` thường.
- Python báo lỗi vì thiếu `await` :: Không có lỗi nào, chỉ chậm âm thầm khi có nhiều request.
- Không vấn đề gì, vì `async` tự làm mọi thứ bất đồng bộ :: `async` chỉ cho phép dùng `await`, không đổi bản chất hàm blocking.
@ https://fastapi.tiangolo.com/async/

## py-008 | def-endpoint
Endpoint chạy inference PyTorch mất 200 ms trên CPU. Khai báo thế nào là hợp lý hơn?
+ `def` thường, để FastAPI chạy trong thread pool :: Event loop vẫn rảnh để nhận request khác. PyTorch nhả GIL trong phần tính toán chính.
- `async def`, vì async luôn nhanh hơn :: Việc nặng CPU không có gì để `await`, nên sẽ chặn event loop.
- `async def` kèm `await asyncio.sleep(0)` ở đầu hàm :: Nhường lượt một lần rồi vẫn chặn 200 ms.
- Không dùng endpoint, chạy ngay khi import module :: Input chỉ có khi request tới.
> Khi tải cao: tách inference thành service hoặc worker riêng, gom batch, và giới hạn số thread để tránh tranh CPU.

## py-011 | lifespan
Nên load model ML ở đâu trong ứng dụng FastAPI?
+ Trong `lifespan`, một lần khi worker khởi động :: Load ở mỗi request thì cực chậm. Load khi khởi động cho phép readiness probe báo đúng lúc sẵn sàng.
- Bên trong endpoint, mỗi lần có request :: Tốn vài giây mỗi request.
- Trong Dockerfile, bằng lệnh `RUN python load.py` :: Lệnh RUN chạy lúc build, process đó kết thúc nên bộ nhớ mất hết.
- Trong middleware, trước mỗi response :: Vẫn chạy ở mỗi request.
> Mỗi worker uvicorn là một process nên có một bản model riêng. 4 worker × 2 GB = 8 GB RAM.

## py-013 | dependency
`Depends()` trong FastAPI giúp gì nhất cho việc test?
+ Thay được phần phụ thuộc bằng bản giả qua `app.dependency_overrides` :: Ví dụ thay client LLM thật bằng client trả kết quả cố định, không cần sửa endpoint.
- Tự động sinh ra test case từ schema :: Đó là công cụ như Schemathesis.
- Chạy các test song song nhanh hơn :: Đó là pytest-xdist.
- Bỏ qua bước validate để test chạy nhanh hơn, vì dữ liệu giả thường không đúng schema :: Validate vẫn chạy.

## py-034 | route-order
Khai báo `/users/{id}` trước rồi mới tới `/users/me`. Gọi `/users/me` thì sao?
+ Vào route `/users/{id}` với id = "me" :: FastAPI khớp theo thứ tự khai báo. Đặt đường dẫn cố định lên trước.
- Vào route `/users/me`, vì nó khớp chính xác hơn :: Không có ưu tiên theo độ cụ thể.
- Trả lỗi 409 vì hai route bị trùng nhau :: Không phát hiện trùng.
- Chạy cả hai route rồi trả về kết quả sau cùng :: Chỉ một route chạy.

## py-035 | response-model
`response_model=UserOut` làm gì khi hàm trả về object có thêm field `password_hash`?
+ Lọc bỏ field không có trong `UserOut` :: Đồng thời validate output và sinh tài liệu. Đây là lớp chắn chống lộ dữ liệu.
- Trả lỗi 422 cho client vì có field thừa :: 422 là cho input. Output sai kiểu thì là lỗi 500.
- Trả nguyên vẹn, vì `response_model` chỉ để viết tài liệu :: Nó lọc dữ liệu thật.
- Mã hoá field thừa trước khi gửi về client :: Không có mã hoá.

## py-036 | depends-cache
Trong một request, `Depends(get_db)` được dùng ở 3 chỗ. `get_db` chạy mấy lần?
+ 1 lần, kết quả được dùng lại trong request đó :: Tắt bằng `use_cache=False`. Request khác thì chạy lại.
- 3 lần, mỗi chỗ có một kết nối riêng :: Đó là khi `use_cache=False`.
- 1 lần cho cả vòng đời của ứng dụng :: Muốn vậy dùng `lifespan` hoặc `lru_cache`.
- 0 lần, chỉ chạy khi có người truy cập biến :: Dependency được giải quyết trước khi vào endpoint.

## py-037 | yield-dep
Dependency dùng `yield` để làm gì?
+ Dọn dẹp sau request, ví dụ đóng session DB :: Code sau `yield` chạy khi xong, kể cả khi có lỗi nếu đặt trong `finally`.
- Trả nhiều giá trị khác nhau cho nhiều endpoint cùng lúc :: Mỗi request chỉ nhận một giá trị.
- Stream dữ liệu từng phần về client qua kết nối đang mở :: Đó là `StreamingResponse`.
- Chạy dependency trong một process riêng để tránh bị GIL :: Không tạo process.

## py-038 | bg-tasks
`BackgroundTasks` của FastAPI KHÔNG hợp với việc nào?
+ Việc quan trọng, chạy lâu, không được mất khi process chết :: Nó chạy trong cùng process và không lưu lại. Dùng hàng đợi như Celery, RQ, Azure Service Bus.
- Ghi một dòng log ngắn sau khi đã trả response cho client :: Hợp lý.
- Gửi một email thông báo mà lỡ mất cũng không sao cả :: Hợp lý.
- Xoá một file tạm sau khi client đã tải xong file đó :: Hợp lý.

## py-039 | workers
uvicorn chạy 4 worker. Biến toàn cục `cache = {}` hoạt động thế nào?
+ Mỗi worker có một bản riêng, không thấy dữ liệu của nhau :: Worker là process. Muốn dùng chung thì dùng Redis. Trên Kubernetes, thường chạy 1 worker mỗi Pod và tăng số Pod.
- Cả 4 worker dùng chung một bản, cần khoá khi ghi :: Đó là thread, không phải process.
- Chỉ worker đầu tiên được ghi, ba worker còn lại chỉ được đọc :: Không có phân vai như vậy.
- uvicorn tự đồng bộ biến toàn cục sau mỗi request xong :: Không có đồng bộ.

# Gọi API và streaming

## py-012 | retry
Gọi LLM API bị lỗi 429. Chiến lược thử lại đúng?
+ Exponential backoff có jitter, giới hạn số lần, tôn trọng `Retry-After` :: Jitter tránh việc mọi client thử lại cùng lúc.
- Thử lại ngay lập tức cho tới khi thành công, vì mỗi lần thử đều có cơ hội như nhau :: Làm quá tải nặng thêm.
- Chờ cố định 1 giây rồi thử lại mãi mãi :: Các client vẫn đồng bộ với nhau, và không có điểm dừng.
- Không thử lại, vì 429 là lỗi vĩnh viễn :: 429 là lỗi tạm thời.
> Không thử lại các lỗi 400, 401, 422: request sai thì gửi lại vẫn sai.

## py-015 | streaming
Vì sao trả lời LLM nên stream qua Server-Sent Events, và cần chú ý gì?
+ Người dùng thấy chữ đầu tiên sớm hơn; phải xử lý client ngắt kết nối và lỗi giữa chừng :: Tổng thời gian không đổi. Status 200 đã gửi đi rồi nên lỗi phải báo bằng một event trong stream.
- Tổng thời gian sinh giảm một nửa; không cần xử lý lỗi nữa :: Streaming không làm model sinh nhanh hơn.
- Giảm số token phải trả tiền; phải tắt HTTPS :: Không liên quan tới số token hay HTTPS.
- Cho phép client gửi thêm tin nhắn trên cùng stream; phải dùng POST liên tục :: SSE chỉ có một chiều từ server. Hai chiều thì dùng WebSocket.
> Nhớ kiểm tra proxy (nginx, ingress) không buffer response.

## py-040 | httpx-client
Vì sao nên dùng lại một `httpx.AsyncClient` thay vì tạo mới ở mỗi request?
+ Giữ kết nối TCP/TLS sẵn trong pool, đỡ bắt tay lại :: Tiết kiệm vài chục tới vài trăm ms mỗi lời gọi. Tạo trong `lifespan` và đóng khi tắt.
- Client mới luôn chạy ở chế độ blocking trong lần đầu tiên :: Không đúng.
- Mỗi process Python chỉ được tạo tối đa một client httpx :: Tạo được nhiều.
- Client dùng lại sẽ tự cache response của mọi lời gọi GET :: httpx không cache mặc định.

## py-041 | httpx-timeout
Timeout mặc định của httpx là 5 giây. Gọi LLM thì nên chỉnh thế nào?
+ Tăng read timeout, giữ connect timeout ngắn :: Ví dụ `httpx.Timeout(60, connect=5)`. Khi stream, read timeout tính giữa hai chunk, không phải tổng thời gian.
- Đặt `timeout=None` để không bao giờ bị ngắt giữa chừng :: Request treo mãi sẽ dùng hết pool.
- Giữ 5 giây rồi thử lại nhiều lần cho tới khi thành công :: Mỗi lần đều bị ngắt, vẫn tốn tiền.
- Tăng connect timeout, giữ read timeout ngắn cho an toàn :: LLM chậm ở phần đọc, không ở phần kết nối.

## py-042 | sse-format
Định dạng một event của Server-Sent Events trên đường truyền?
+ `data: {...}` rồi một dòng trống, content type `text/event-stream` :: Thiếu dòng trống thì client không nhận ra event kết thúc.
- Mỗi event là một frame nhị phân có header 2 byte độ dài :: Gần với WebSocket.
- Một mảng JSON lớn, mỗi phần tử của mảng là một event :: Phải đợi hết mới parse được.
- `event={...}&` nối tiếp nhau như chuỗi query của một URL :: Không phải SSE.
