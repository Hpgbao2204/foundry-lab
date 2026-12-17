## What it is

Chạy mô hình trên dữ liệu mà người chạy **không đọc được**. Hai họ kỹ thuật chính:

- **FHE** (fully homomorphic encryption): gửi dữ liệu đã mã hóa, máy chủ tính thẳng trên bản mã, trả về bản mã của kết quả.
- **MPC** (secure multi-party computation): nhiều bên mỗi bên giữ một mảnh, cùng tính, không bên nào thấy toàn bộ.

## Core idea

**MPC, phép cộng miễn phí.** Chia $x = 5$ thành hai mảnh mod 17: $x_1 = 12$, $x_2 = 10$ (vì $22 \equiv 5$). Chia $y = 9$ thành $y_1 = 3$, $y_2 = 6$. Mỗi bên tự cộng mảnh của mình: $15$ và $16$. Ghép lại: $31 \equiv 14 = 5 + 9$ ✓, không ai nói với ai câu nào. Phép **nhân** thì phải trao đổi tin nhắn, nên MPC nghẽn ở mạng.

**FHE, nhiễu lớn dần.** Các bản mã FHE phổ biến dựa trên LWE: mỗi bản mã chứa một chút sai số. Cộng làm nhiễu tăng ít, nhân làm tăng nhiều. Khi sắp tràn phải *bootstrapping* để làm sạch, và đó là bước đắt.

Cả hai đều ghét hàm phi tuyến. Vì vậy nhiều nghiên cứu sửa luôn **mô hình**: thay ReLU, softmax bằng đa thức bậc thấp.

## Security and blockchain link

- FHE giữ **bí mật** nhưng tự nó không chứng minh máy chủ **tính đúng**. Muốn cả hai phải ghép thêm chứng minh.
- Người cầm khóa giải mã là điểm yếu duy nhất còn lại: thường chia khóa theo threshold, dùng đúng Shamir secret sharing.
- So với TEE: TEE nhanh hơn nhiều nhưng phải tin phần cứng, và có side channel.

## Question to keep in mind

Threat model là *semi-honest* (các bên làm đúng giao thức, chỉ tò mò) hay *malicious*? Chênh lệch chi phí giữa hai loại thường rất lớn, và con số đẹp trong abstract thường là loại đầu.
