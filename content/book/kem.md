Diffie–Hellman cho hai bên *cùng* góp phần vào khóa chung. Nhưng phần lớn giao thức thực tế lại một chiều: người gửi biết public key của người nhận và muốn có ngay một khóa bí mật dùng chung, không chờ hồi đáp. **KEM** (key encapsulation mechanism) là giao diện đúng cho việc đó. HPKE, TLS 1.3 hậu lượng tử và ML-KEM đều nói bằng ngôn ngữ này.

## Definition

Một KEM gồm ba thuật toán:

$$
\begin{aligned}
(sk, pk) &\leftarrow \mathsf{KeyGen}() \\
(K, c) &\leftarrow \mathsf{Encap}(pk) \qquad \text{(ngẫu nhiên)}\\
K &= \mathsf{Decap}(sk, c) \qquad \text{(tất định)}
\end{aligned}
$$

- $K$ là **shared secret** có độ dài cố định, $c$ là **encapsulation** (RFC 9180 gọi là `enc`).
- **Tính đúng:** $\mathsf{Decap}(sk, c) = K$ với mọi cặp $(K, c)$ do $\mathsf{Encap}(pk)$ sinh ra. Với KEM dựa trên lattice, đẳng thức này chỉ đúng với xác suất áp đảo (có *decryption failure* cực nhỏ).
- Người gửi không chọn $K$; $K$ là đầu ra của $\mathsf{Encap}$. Đây là khác biệt chính so với public-key encryption: KEM không mã hóa thông điệp, nó chỉ *trao* một khóa ngẫu nhiên.

Muốn gửi dữ liệu thì ghép KEM với một AEAD: dùng $K$ (qua KDF) làm khóa đối xứng. Cách ghép này gọi là **KEM/DEM**, và HPKE chính là phiên bản chuẩn hóa của nó.

## Security: IND-CCA

Trò chơi IND-CCA cho KEM:

1. Challenger tạo $(sk, pk)$, tính $(K_0, c^*) \leftarrow \mathsf{Encap}(pk)$, rút $K_1$ ngẫu nhiên, tung đồng xu $b$.
2. Adversary nhận $(pk, c^*, K_b)$ và được hỏi oracle $\mathsf{Decap}(sk, \cdot)$ trên mọi $c \ne c^*$.
3. Adversary đoán $b'$. Lợi thế là $\left|\Pr[b' = b] - \tfrac12\right|$.

KEM an toàn IND-CCA nếu mọi adversary hiệu quả chỉ có lợi thế không đáng kể. Oracle giải mã mô phỏng đúng tình huống thật: server nhận ciphertext do kẻ tấn công chọn và trả lời (hay báo lỗi) tùy kết quả.

## DHKEM: building a KEM from Diffie–Hellman

RFC 9180 định nghĩa DHKEM bằng cách cho người gửi tự sinh một cặp khóa tạm (ephemeral):

$$
\begin{aligned}
\mathsf{Encap}(pk_R):&\quad (sk_E, pk_E) \leftarrow \mathsf{KeyGen}(),\; dh = \mathrm{DH}(sk_E, pk_R),\; enc = pk_E \\
&\quad K = \mathsf{ExtractAndExpand}(dh,\; enc \,\|\, pk_R) \\
\mathsf{Decap}(enc, sk_R):&\quad dh = \mathrm{DH}(sk_R, enc),\; K = \mathsf{ExtractAndExpand}(dh,\; enc \,\|\, pk_R)
\end{aligned}
$$

Chuỗi $enc \,\|\, pk_R$ gọi là `kem_context`. Đưa nó vào KDF ràng buộc $K$ với chính cuộc trao đổi này, nên cùng một giá trị $dh$ dùng trong ngữ cảnh khác sẽ không sinh cùng khóa.

### Example with small numbers

Nhóm $\mathbb{Z}_{23}^*$, phần tử sinh $g = 5$.

- Người nhận: $sk_R = 15$, $pk_R = 5^{15} \bmod 23 = 19$.
- Người gửi: chọn $sk_E = 6$, $enc = pk_E = 5^{6} \bmod 23 = 8$, $dh = 19^{6} \bmod 23 = 2$.
- Người nhận: $dh = 8^{15} \bmod 23 = 2$. Hai bên cùng có $dh = 2$, rồi cùng đưa $(2,\, 8 \,\|\, 19)$ vào KDF.

Người nhận không cần gửi gì lại. Một tin nhắn $enc$ là đủ.

## From CPA to CCA: the Fujisaki–Okamoto idea

Nhiều lược đồ mã hóa (đặc biệt là lattice) chỉ an toàn trước kẻ nghe lén (IND-CPA). Biến đổi **Fujisaki–Okamoto (FO)** nâng chúng lên IND-CCA:

1. Người gửi chọn thông điệp ngẫu nhiên $m$, và lấy *cả* khóa lẫn độ ngẫu nhiên mã hóa từ hash của $m$: $(K, r) = G(m \,\|\, \ldots)$, rồi $c = \mathsf{Enc}(pk, m; r)$.
2. Người nhận giải mã ra $m'$, tính lại $(K', r') = G(m' \,\|\, \ldots)$, **mã hóa lại** $c' = \mathsf{Enc}(pk, m'; r')$ và kiểm tra $c' = c$.
3. Nếu khác: không báo lỗi mà trả về một khóa giả tất định, ví dụ $J(z \,\|\, c)$ với $z$ bí mật. Đây là **implicit rejection**: kẻ tấn công không phân biệt được "giải mã hỏng" với "giải mã ra khóa lạ".

Bước 2 làm oracle giải mã vô dụng: ciphertext nào không phải do $\mathsf{Enc}$ trung thực sinh ra đều bị từ chối. ML-KEM dùng đúng khuôn này.

## Pitfalls

- **KEM không cho xác thực người gửi.** Ai cũng gọi được $\mathsf{Encap}(pk_R)$. Muốn biết ai gửi thì cần chế độ Auth của HPKE, chữ ký, hoặc PSK.
- **Kiểm tra public key.** Với DH trên đường cong, nhận một điểm không hợp lệ (ngoài đường cong, bậc nhỏ) có thể làm lộ $sk$. RFC 9180 yêu cầu bên nhận kiểm tra $pk_E$, và với X25519/X448 phải từ chối khi $dh$ toàn số 0.
- **Báo lỗi giải mã khác nhau** (thời gian, thông báo) phá implicit rejection. Đường đi khi khớp và khi không khớp phải giống nhau.

## Check yourself

- Vì sao `kem_context` chứa cả $pk_R$, không chỉ $enc$?
- Trong FO, điều gì xảy ra nếu người nhận bỏ bước mã hóa lại?
- KEM khác public-key encryption ở điểm nào về việc ai chọn khóa?
