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

## k8s-019 | cmd-entrypoint
`ENTRYPOINT ["python"]` và `CMD ["app.py"]`. Chạy `docker run img test.py` thì thực thi gì?
+ `python test.py` :: Tham số của `docker run` thay thế CMD, ENTRYPOINT giữ nguyên.
- `python app.py` :: Đó là khi không truyền tham số.
- `test.py` :: Đó là khi chỉ có CMD, không có ENTRYPOINT.
- `python app.py test.py` :: CMD bị thay chứ không được nối thêm.

## k8s-020 | shell-form
`CMD python app.py` (dạng shell) gây vấn đề gì khi dừng container?
+ PID 1 là `sh`, không chuyển SIGTERM cho Python :: Container bị SIGKILL sau thời gian chờ. Dùng dạng exec `CMD ["python", "app.py"]`.
- Container không dừng được bằng bất kỳ cách nào cả :: SIGKILL vẫn dừng được.
- Python chạy với quyền root, còn dạng exec thì không :: Quyền do `USER` quyết định.
- Biến môi trường không được truyền vào process Python :: Vẫn được truyền.

## k8s-021 | copy-secret-layer
Dockerfile: `COPY key.pem .`, `RUN use key.pem`, `RUN rm key.pem`. Key còn trong image không?
+ Còn, nằm ở layer của lệnh COPY :: Xoá ở layer sau chỉ che file. Dùng BuildKit `RUN --mount=type=secret`.
- Không, vì lệnh rm đã xoá nó khỏi image cuối cùng :: Mỗi lệnh tạo một layer không đổi.
- Không, vì COPY chỉ có tác dụng trong lúc build image :: COPY ghi vào image.
- Còn, nhưng được mã hoá nên không ai đọc được cả :: Layer không mã hoá.

## k8s-022 | image-size
Image PyTorch 8 GB cho service chỉ chạy CPU. Cách giảm hiệu quả nhất?
+ Cài bản torch CPU-only, hoặc chỉ dùng ONNX Runtime :: Bản mặc định trên Linux kéo theo vài GB thư viện CUDA.
- Thêm lệnh `RUN rm -rf /root/.cache/pip` ở cuối Dockerfile :: Khác layer nên không giảm được gì. Dùng `--no-cache-dir`.
- Đổi base image sang Alpine để tiết kiệm được khoảng 100 MB :: Alpine dùng musl, nhiều wheel không chạy, và phần nặng là CUDA.
- Gộp tất cả các lệnh COPY lại thành một lệnh duy nhất :: Không giảm được thư viện.

## k8s-023 | non-root
Vì sao thêm `USER app` vào Dockerfile?
+ Hạn chế thiệt hại nếu ứng dụng bị chiếm quyền :: Root trong container là root trên kernel chung nếu thoát được ra ngoài. Kubernetes có `runAsNonRoot`.
- Để container khởi động nhanh hơn so với khi chạy bằng root :: Không ảnh hưởng tốc độ.
- Để Docker cho phép mở những cổng có số nhỏ hơn 1024 :: Ngược lại, user thường bị hạn chế hơn.
- Bắt buộc phải có, nếu không image sẽ không build được :: Mặc định là root.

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

## k8s-024 | service-types
ClusterIP, NodePort và LoadBalancer khác nhau thế nào?
+ Chỉ trong cluster; mở cổng trên mọi node; xin IP công khai từ cloud :: Ingress đứng trước nhiều Service ClusterIP để định tuyến theo host và path, nên chỉ cần một load balancer.
- Mở cổng trên mọi node; chỉ trong cluster; xin IP công khai từ cloud :: Đảo hai loại đầu.
- Dành cho TCP; dành cho UDP; dành riêng cho giao thức HTTP :: Không chia theo giao thức.
- Cho một Pod; cho một node; cho toàn bộ các node của cluster :: Không phải ý nghĩa của chúng.

## k8s-025 | selector
Service không chuyển traffic tới Pod nào, dù Pod đang Running. Kiểm tra gì trước?
+ `selector` của Service có khớp label của Pod, và Pod có Ready không :: `kubectl get endpointslices` rỗng là dấu hiệu. Tiếp theo xem `targetPort`.
- Tên của Service có trùng với tên của Deployment hay không :: Không cần trùng tên.
- Service và Pod có được tạo ra trong cùng một ngày hay không :: Không liên quan.
- Số replica của Deployment có phải là số chẵn hay không :: Không liên quan.

## k8s-026 | configmap-update
Sửa ConfigMap đang được dùng làm biến môi trường. Pod đang chạy có nhận giá trị mới không?
+ Không, phải tạo lại Pod :: Dạng mount volume thì được cập nhật sau một lúc (trừ `subPath`). Hay dùng: thêm hash của config vào annotation để tự rollout.
- Có, ngay lập tức với mọi process trong Pod :: Biến môi trường được chốt lúc process khởi động.
- Có, sau đúng 15 giây khi HPA đồng bộ lại :: HPA không liên quan tới config.
- Không, và phải xoá rồi tạo lại cả Deployment :: Chỉ cần `kubectl rollout restart`.

## k8s-027 | statefulset
Khi nào dùng StatefulSet thay cho Deployment?
+ Khi mỗi Pod cần tên và ổ đĩa riêng, ổn định :: Ví dụ Elasticsearch: `es-0`, `es-1`. API không trạng thái thì dùng Deployment.
- Khi ứng dụng cần được tự động scale theo CPU :: Deployment cũng scale được.
- Khi cần chạy đúng một Pod trên mỗi node :: Đó là DaemonSet.
- Khi công việc chạy theo lịch mỗi đêm một lần :: Đó là CronJob.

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

## k8s-028 | probe-defaults
Liveness probe để mặc định (`periodSeconds`, `failureThreshold`, `timeoutSeconds`). App treo thì khoảng bao lâu bị restart?
+ Khoảng 30 giây :: 10 giây × 3 lần, mỗi lần timeout 1 giây. Timeout 1 giây khá ngắn: app bận GC hay load CPU cao có thể bị giết oan.
- Khoảng 3 giây :: Đó là 3 lần × 1 giây, quên chu kỳ 10 giây.
- Khoảng 1 giây :: Đó là timeout của một lần kiểm tra.
- Khoảng 5 phút :: Đó là cửa sổ ổn định khi HPA giảm Pod.
@ https://kubernetes.io/docs/concepts/workloads/pods/probes/

## k8s-029 | startup-window
Startup probe: `failureThreshold: 30`, `periodSeconds: 10`. App có tối đa bao lâu để khởi động?
+ 300 giây :: 30 × 10. Trong thời gian đó liveness và readiness chưa chạy.
- 30 giây :: Quên nhân với chu kỳ.
- 10 giây :: Đó là một chu kỳ.
- Không giới hạn, startup probe chờ mãi :: Hết ngưỡng thì container bị restart.

## k8s-030 | sigterm-flow
Khi xoá một Pod, Kubernetes làm gì theo thứ tự?
+ Chạy preStop, gửi SIGTERM, chờ hết grace period, rồi SIGKILL :: Grace period (mặc định 30 giây) tính cả thời gian của preStop. Song song đó Pod bị gỡ khỏi endpoint.
- Gửi SIGKILL, chờ grace period, rồi mới chạy preStop :: Đảo ngược.
- Gửi SIGTERM, chờ mọi request xong dù mất bao lâu :: Có giới hạn grace period.
- Đợi HPA giảm số replica về 0 rồi mới gửi tín hiệu dừng :: Không cần HPA.

## k8s-031 | init-container
Init container dùng để làm gì?
+ Chạy xong trước container chính, ví dụ tải file model về volume :: Chạy lần lượt, cái trước xong mới tới cái sau. Hỏng thì Pod chưa khởi động.
- Chạy song song với container chính để đẩy log đi nơi khác :: Đó là sidecar.
- Chạy sau khi container chính dừng để dọn dẹp dữ liệu tạm :: Không có loại đó, dùng preStop.
- Thay container chính khi container chính bị hết bộ nhớ :: Không có cơ chế dự phòng như vậy.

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

## k8s-032 | qos
Pod có requests = limits cho cả CPU và memory thuộc lớp QoS nào?
+ Guaranteed, bị đuổi sau cùng khi node thiếu bộ nhớ :: Burstable: có requests nhưng thấp hơn limits. BestEffort: không khai báo gì, bị đuổi đầu tiên.
- Burstable, được dùng thêm CPU khi node đang rảnh :: Đó là khi requests < limits.
- BestEffort, bị đuổi trước tiên khi node thiếu bộ nhớ :: Đó là khi không khai báo gì.
- Exclusive, node đó chỉ chạy đúng một Pod duy nhất :: Không có lớp này.

## k8s-033 | cpu-units
`cpu: 250m` và `memory: 512Mi` nghĩa là?
+ 0,25 core và 512 × 2²⁰ byte :: `M` là 10⁶, `Mi` là 2²⁰. Viết nhầm `512m` cho memory nghĩa là 0,512 byte.
- 250 core và 512 megabit :: `m` là phần nghìn.
- 250 MHz và 512 × 10⁶ byte :: CPU tính theo core, không theo MHz.
- 25% của node và 512 GB :: Không tính theo phần trăm node.

## k8s-034 | hpa-down
Traffic giảm đột ngột. Vì sao HPA không giảm Pod ngay?
+ Cửa sổ ổn định khi giảm mặc định là 300 giây :: Lấy khuyến nghị cao nhất trong 5 phút để tránh dao động. Tăng Pod thì mặc định không chờ.
- HPA chỉ chạy một lần mỗi giờ để tiết kiệm tài nguyên :: Mặc định kiểm tra mỗi 15 giây.
- HPA chỉ biết tăng, muốn giảm Pod phải làm bằng tay :: HPA giảm được.
- Kubernetes phải chờ mọi Pod chạy đủ một giờ mới được xoá :: Không có quy tắc đó.
@ https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/

## k8s-035 | hpa-no-request
HPA hiện `<unknown>/70%`. Nguyên nhân thường gặp?
+ Container không khai báo CPU requests, hoặc thiếu metrics-server :: Phần trăm được tính trên requests, không có mẫu số thì không tính được.
- Mục tiêu 70% quá cao, phải đặt dưới 50% mới hoạt động :: Mọi mức đều được.
- Deployment đang chạy nhiều replica hơn `maxReplicas` :: Khi đó HPA giảm về max, không hiện unknown.
- Pod đang dùng 0% CPU nên không có gì để hiển thị :: 0% sẽ hiện là 0%.

## k8s-036 | cluster-autoscaler
HPA tăng lên 20 Pod nhưng 8 Pod ở trạng thái Pending. Vì sao, và cái gì xử lý?
+ Node hết chỗ theo requests; cluster autoscaler thêm node :: Mất vài phút cho node mới, cộng thời gian pull image. Giảm bằng node dự phòng hoặc image nhỏ hơn.
- Image bị lỗi khi khởi động; HPA sẽ tự tạo Pod khác thay thế :: Đó là CrashLoopBackOff.
- Service hết địa chỉ cổng; phải đổi sang loại NodePort :: Không liên quan tới Pending.
- Liveness probe thất bại; kubelet sẽ tự khởi động lại Pod :: Pod Pending chưa chạy container nào.

# Debug

## k8s-015 | debug-pod
Pod ở trạng thái CrashLoopBackOff. Lệnh nào hữu ích nhất để xem vì sao?
+ `kubectl logs <pod> --previous` :: Cho log của lần chạy vừa chết. Kèm `kubectl describe pod` để xem events và exit code.
- `kubectl get nodes` :: Chỉ cho trạng thái các node.
- `kubectl delete pod <pod>` :: Pod mới sẽ crash y hệt, và mất log cũ.
- `kubectl scale deployment <name> --replicas=10` :: Có 10 Pod cùng crash.

## k8s-037 | pending
`kubectl describe pod` báo `0/3 nodes are available: 3 Insufficient memory`, nhưng `kubectl top nodes` cho thấy node mới dùng 40% RAM. Vì sao?
+ Scheduler tính theo tổng requests, không theo mức dùng thật :: Requests khai báo quá cao làm lãng phí node. Điều chỉnh requests theo số đo thực tế.
- `kubectl top` chỉ đo phần RAM được dùng bởi hệ điều hành :: Nó đo mức dùng của node.
- Scheduler cần cả ba node đều trống mới bắt đầu xếp Pod :: Chỉ cần một node đủ chỗ.
- Pod cần thêm quyền RBAC để được phép dùng bộ nhớ của node :: RBAC không quản lý tài nguyên.

## k8s-038 | imagepull
`ImagePullBackOff` trên AKS với image ở Azure Container Registry. Kiểm tra gì?
+ Tên và tag image, rồi quyền AcrPull của kubelet identity :: `az aks update --attach-acr` cấp quyền đó. Lỗi cụ thể nằm trong events của `describe pod`.
- Số replica và giới hạn CPU được khai báo trong Deployment :: Không ảnh hưởng tới việc pull.
- Mã thoát của container ở lần chạy trước đó trong log :: Container chưa từng chạy.
- Cấu hình readiness probe và đường dẫn health check của app :: Chưa tới bước này.

## k8s-039 | debug-distroless
Image không có shell nên `kubectl exec -- sh` thất bại. Cách debug?
+ `kubectl debug -it <pod> --image=busybox --target=<container>` :: Thêm ephemeral container vào Pod đang chạy, dùng chung namespace process.
- Xoá Pod rồi cài lại shell bằng `kubectl cp` vào image :: Pod mới lại không có shell.
- SSH vào Pod qua cổng 22 bằng khoá của người quản trị :: Container thường không có SSH.
- Đọc `kubectl get events` cho tới khi shell xuất hiện :: Events không tạo ra shell.
