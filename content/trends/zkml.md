## What it is

Dùng zero-knowledge proof để chứng minh: "kết quả $y$ đúng là do mô hình có commitment $c$ chạy trên đầu vào $x$", mà không lộ trọng số, hoặc không lộ đầu vào, và người kiểm tra không phải chạy lại.

## Core idea

Một lớp mạng là nhân ma trận rồi một hàm phi tuyến. Hai phần này có tính cách trái ngược trong mạch số học:

- **Nhân ma trận** $n \times n$ tốn $n^3$ phép nhân khi tính, nhưng **kiểm tra** rẻ hơn nhiều: bốc vector ngẫu nhiên $r$ và so $A(Br)$ với $Cr$, chỉ cỡ $3n^2$ phép nhân (thuật toán Freivalds). Với $n = 1000$: $3 \cdot 10^6$ thay cho $10^9$. Sumcheck cho phiên bản gọn hơn nữa.
- **ReLU, softmax** là phép so sánh và hàm mũ: rất tốn trong field. Cách phổ biến là **lookup**: chứng minh cặp (vào, ra) nằm trong một bảng có sẵn.

Trước đó còn phải **lượng tử hóa**: mô hình dùng số thực, mạch dùng số nguyên mod $p$. Proof chỉ nói về phiên bản đã làm tròn.

## Security and blockchain link

- Smart contract dùng được kết quả AI mà không phải tin máy chủ.
- Nhà cung cấp chứng minh đã chạy đúng mô hình bạn trả tiền, không lén thay bằng bản rẻ hơn.
- **Cái proof không nói:** mô hình có tốt không, có backdoor không, dữ liệu đầu vào có thật không. Nó chỉ chứng minh *phép tính*. Đây là ranh giới hay bị quảng cáo mập mờ nhất.

## Question to keep in mind

Khi đọc benchmark, tìm đủ bốn số: thời gian prover, bộ nhớ prover, thời gian verify, kích thước proof; và hỏi độ chính xác sau khi lượng tử hóa còn bao nhiêu.
