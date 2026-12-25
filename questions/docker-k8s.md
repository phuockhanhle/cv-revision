# Docker

## k8s-001 | image-container
Docker image và container khác nhau thế nào?
+ Image là khuôn chỉ đọc, container là một tiến trình chạy từ khuôn đó :: Một image chạy được nhiều container. Mỗi container có thêm một lớp ghi riêng, mất khi xoá container.
- Image là tiến trình đang chạy, container là file lưu trên ổ đĩa :: Đảo ngược.
- Image dùng cho Linux, container dùng cho Windows :: Không phân chia theo hệ điều hành như vậy.
- Image chứa code, container chứa thư viện :: Image chứa cả hai.

## k8s-002 | vm-container
Container nhẹ hơn máy ảo (VM) vì sao?
+ Container dùng chung kernel của máy chủ :: Cách ly bằng namespaces và cgroups. VM phải chạy cả một hệ điều hành riêng.
- Container nén toàn bộ bộ nhớ khi chạy :: Không có nén bộ nhớ.
- Container không có hệ thống file riêng :: Có, lấy từ image.
- Container chỉ chạy được một ngôn ngữ lập trình :: Chạy được bất kỳ chương trình nào.

## k8s-003 | layer-cache
Trong Dockerfile cho app Python, vì sao copy `requirements.txt` và `pip install` trước khi copy code?
+ Đổi code không làm mất cache của lớp cài thư viện :: Khi một lớp đổi, mọi lớp phía sau phải build lại. Thư viện ít đổi nên đặt trước.
- pip chỉ chạy được khi thư mục chưa có code nào nằm trong image, nếu không sẽ lỗi :: pip chạy được ở mọi trường hợp.
- Code sẽ bị pip ghi đè nếu copy trước :: pip không đụng tới code của bạn.
- Image cuối cùng sẽ nhỏ hơn một nửa :: Thứ tự này ảnh hưởng tốc độ build, không ảnh hưởng kích thước.

## k8s-012 | multistage
Multi-stage build trong Docker giúp gì?
+ Image cuối chỉ chứa phần cần để chạy, bỏ lại compiler và file tạm :: Build ở stage đầu, rồi `COPY --from=builder` kết quả sang image nhỏ. Nhỏ hơn và ít lỗ hổng hơn.
- Chạy được nhiều ứng dụng trong một container duy nhất, mỗi ứng dụng là một stage riêng :: Không phải mục đích của nó.
- Build image cho nhiều loại CPU cùng lúc :: Đó là multi-platform build (`buildx`).
- Tự động chạy test sau mỗi lần build :: Có thể thêm stage test, nhưng đó không phải bản chất.

# Đối tượng trong Kubernetes

## k8s-004 | pod
Pod trong Kubernetes là gì?
+ Đơn vị deploy nhỏ nhất, gồm một hoặc vài container dùng chung mạng :: Container trong cùng Pod gọi nhau qua localhost và có thể dùng chung volume.
- Một máy chủ trong cluster :: Đó là Node.
- Một địa chỉ mạng ổn định cho nhiều container có cùng label ở trên nhiều node khác nhau :: Đó là Service.
- Một bản sao lưu của container :: Không có khái niệm đó.

## k8s-005 | deployment
Deployment trong Kubernetes làm gì?
+ Giữ đúng số Pod mong muốn, và cập nhật phiên bản dần dần :: Pod chết thì tạo lại. Có rolling update và rollback.
- Mở một cổng ra internet cho ứng dụng, kèm chứng chỉ HTTPS tự động :: Đó là Service loại LoadBalancer hoặc Ingress.
- Lưu mật khẩu và API key :: Đó là Secret.
- Chạy một việc đúng một lần rồi dừng :: Đó là Job.

## k8s-006 | service
Vì sao cần Service thay vì gọi thẳng IP của Pod?
+ IP của Pod đổi mỗi khi Pod được tạo lại :: Service cho một tên và IP ổn định, tự chia tải tới các Pod khớp label và đang ready.
- Pod không có địa chỉ IP :: Mỗi Pod có IP riêng trong cluster.
- IP của Pod chỉ dùng được cho HTTPS :: Không có giới hạn giao thức.
- Service làm Pod chạy nhanh hơn :: Service chỉ điều hướng mạng.

## k8s-013 | secrets
Cách nào SAI khi quản lý API key?
+ Đặt trong `ENV` của Dockerfile :: Key nằm trong image, ai pull được image đều đọc được bằng `docker history` hoặc `inspect`.
- Kubernetes Secret, đưa vào Pod qua biến môi trường :: Cách phổ biến. Lưu ý Secret chỉ là base64, cần bật mã hoá etcd và RBAC.
- Azure Key Vault, đọc qua managed identity :: Cách tốt trên AKS, không phải lưu key ở đâu cả.
- GitHub Actions secrets, chỉ dùng trong lúc chạy CI :: Hợp lệ cho pipeline.

# Probes và vòng đời Pod

## k8s-007 | probes
Liveness probe và readiness probe khác nhau thế nào khi thất bại?
+ Liveness: container bị khởi động lại. Readiness: Pod tạm ngừng nhận traffic :: Readiness hợp với "đang bận hoặc chưa load xong". Liveness hợp với "treo hẳn, phải restart".
- Liveness: Pod tạm ngừng nhận traffic. Readiness: container bị khởi động lại :: Đảo ngược.
- Cả hai đều khởi động lại container :: Readiness không bao giờ restart.
- Cả hai chỉ ghi log cảnh báo :: Cả hai đều có tác động thật.
> Sai lầm hay gặp: liveness kiểm tra cả database. DB chậm một chút là mọi Pod cùng bị restart.
@ https://kubernetes.io/docs/concepts/workloads/pods/probes/

## k8s-008 | startup
Pod mất 90 giây để load model và cứ bị restart liên tục. Cách sửa đúng?
+ Thêm startup probe, để liveness chỉ bắt đầu sau khi khởi động xong :: Startup probe cho thời gian chờ dài lúc đầu mà không làm liveness kém nhạy về sau.
- Tăng số replica lên gấp đôi :: Tất cả đều bị restart như nhau.
- Tắt hẳn readiness probe :: Pod sẽ nhận traffic khi chưa load xong model.
- Giảm CPU limit để load chậm mà chắc, tránh tranh chấp với các Pod khác trên cùng node :: Càng chậm càng dễ bị giết.

## k8s-014 | rolling
Rolling update an toàn cần điều kiện gì?
+ Readiness probe đúng, và phiên bản cũ với mới chạy song song được :: Trong lúc update, cả hai cùng nhận traffic. Thay đổi schema DB hoặc API phải tương thích ngược.
- Dừng hết Pod cũ trước khi tạo Pod mới :: Đó là strategy Recreate, có downtime.
- Chỉ có đúng một replica trong Deployment, để không bao giờ có hai phiên bản cùng lúc :: Rolling chạy được với một replica, nhưng nhiều replica mới an toàn.
- Tắt mọi probe để Pod mới sẵn sàng ngay :: Traffic sẽ tới Pod chưa sẵn sàng.

## k8s-016 | graceful
Mỗi lần deploy, vài request bị lỗi 502. Nguyên nhân thường gặp?
+ Pod cũ tắt ngay khi nhận SIGTERM, trong khi traffic vẫn còn tới :: Việc gỡ endpoint và gửi SIGTERM diễn ra song song. Thêm `preStop` sleep vài giây và để server xử lý nốt request đang chạy.
- Pod mới dùng quá ít CPU so với Pod cũ nên không kịp trả lời các request đầu tiên :: Có thể chậm nhưng không gây 502 đúng lúc tắt.
- Image mới được đặt tag giống image cũ :: Gây nhầm phiên bản, không gây 502.
- HPA tăng số Pod quá nhanh :: Thêm Pod không làm mất request.
> `terminationGracePeriodSeconds` mặc định 30 giây. Request LLM stream dài hơn thì phải tăng lên. Dockerfile nên dùng `CMD ["uvicorn", ...]` dạng exec để process nhận được SIGTERM.

# Tài nguyên và autoscaling

## k8s-009 | requests-limits
`requests` và `limits` khác nhau thế nào?
+ Requests dùng để xếp Pod vào node, limits là trần khi chạy :: Vượt CPU limit thì bị làm chậm (throttle). Vượt memory limit thì bị giết (OOMKilled).
- Requests là trần khi chạy, limits dùng để xếp Pod vào node :: Đảo ngược.
- Requests cho CPU, limits cho bộ nhớ :: Cả hai áp dụng cho cả CPU và bộ nhớ.
- Requests đếm số request HTTP, limits là rate limit :: Trùng từ, nhưng đây là tài nguyên máy.

## k8s-010 | oomkilled
Pod có trạng thái OOMKilled, exit code 137. Nghĩa là gì?
+ Container vượt memory limit và bị kernel giết :: 137 = 128 + 9 (SIGKILL). Kiểm tra số worker × kích thước model, và memory leak.
- Container không tìm thấy image trên registry :: Đó là ImagePullBackOff.
- Container bị readiness probe từ chối :: Readiness không giết container.
- Container thoát bình thường sau khi xong việc :: Thoát bình thường có exit code 0.

## k8s-011 | hpa
HPA đang có 4 Pod, CPU trung bình 90%, mục tiêu 60%. HPA sẽ đưa lên bao nhiêu Pod?
+ 6 :: ceil(4 × 90/60) = 6. Phần trăm được tính theo CPU requests, nên Pod phải khai báo requests.
- 5 :: Chỉ thêm một Pod. HPA tính theo tỷ lệ, không tăng từng cái một.
- 8 :: Nhân đôi không theo công thức.
- 4 :: Chỉ giữ nguyên khi tỷ lệ nằm trong khoảng dung sai (mặc định 10%).
> Với service gọi LLM bên ngoài, CPU luôn thấp vì chỉ chờ I/O. Nên scale theo số request đang xử lý hoặc độ dài hàng đợi (qua custom metrics hoặc KEDA).

## k8s-017 | cpu-throttle
Service inference có p99 cao bất thường dù CPU trung bình chỉ 40% limit. Nguyên nhân có thể?
+ CPU throttling: nhiều thread dùng hết quota trong từng chu kỳ 100 ms :: Trung bình thấp che mất các đợt tăng ngắn. Đặt số thread (OMP_NUM_THREADS) khớp CPU limit, hoặc bỏ CPU limit.
- Bộ nhớ sắp đầy nên kernel làm chậm process :: Vượt memory limit thì bị giết, không phải làm chậm dần.
- Load balancer gửi mọi request tới một Pod duy nhất, còn các Pod khác thì rảnh :: Khi đó CPU của Pod đó phải cao.
- Readiness probe chạy quá thường xuyên :: Chi phí của probe không đáng kể.
> Trong container, `os.cpu_count()` thường trả số CPU của cả node, nên PyTorch hoặc ONNX Runtime có thể tạo quá nhiều thread.

## k8s-018 | gpu
Xếp Pod cần GPU vào đúng node GPU trên AKS thế nào?
+ Khai báo `nvidia.com/gpu` trong limits, dùng taint và toleration cho node GPU :: Resource đảm bảo có GPU. Taint giữ các Pod thường không chiếm node đắt tiền.
- Đặt tên Pod có chữ "gpu" để scheduler nhận ra :: Scheduler không đọc tên.
- Cài driver NVIDIA trong từng container :: Driver nằm ở node, container chỉ cần thư viện CUDA.
- Tăng CPU requests cho tới khi Pod rơi vào node lớn có cấu hình mạnh nhất trong cluster :: Không đảm bảo node đó có GPU.
> Mặc định GPU không chia sẻ được và phải là số nguyên. Muốn chia nhỏ cần MIG hoặc time-slicing.

# Debug

## k8s-015 | debug-pod
Pod ở trạng thái CrashLoopBackOff. Lệnh nào hữu ích nhất để xem vì sao?
+ `kubectl logs <pod> --previous` :: Cho log của lần chạy vừa chết. Kèm `kubectl describe pod` để xem events và exit code.
- `kubectl get nodes` :: Chỉ cho trạng thái các node.
- `kubectl delete pod <pod>` :: Pod mới sẽ crash y hệt, và mất log cũ.
- `kubectl scale deployment <name> --replicas=10` :: Có 10 Pod cùng crash.
