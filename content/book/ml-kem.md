Máy tính lượng tử đủ lớn sẽ phá mọi KEM dựa trên logarit rời rạc (thuật toán Shor). **ML-KEM** (FIPS 203, NIST công bố ngày 13/8/2024) là KEM hậu lượng tử đầu tiên được chuẩn hóa, xuất phát từ CRYSTALS-Kyber. Độ an toàn dựa trên bài toán Module-LWE. Bài [LWE](/lesson/q.pqc.lwe) có trực giác bằng số nhỏ; chương này đi vào cấu trúc chuẩn.

## Parameters

Mọi tham số dùng chung $n = 256$, $q = 3329$. Phép tính diễn ra trong vành $R_q = \mathbb{Z}_q[X]/(X^{256}+1)$.

| Parameter set | $k$ | $\eta_1$ | $\eta_2$ | $d_u$ | $d_v$ | Category | RBG strength |
|---|---|---|---|---|---|---|---|
| ML-KEM-512 | 2 | 3 | 2 | 10 | 4 | 1 | 128 |
| ML-KEM-768 | 3 | 2 | 2 | 10 | 4 | 3 | 192 |
| ML-KEM-1024 | 4 | 2 | 2 | 11 | 5 | 5 | 256 |

- $k$ là số đa thức trong một vector (ma trận $A$ cỡ $k \times k$).
- $\eta_1, \eta_2$ quy định độ rộng của phân phối nhị thức tâm 0 (CBD) cho bí mật và nhiễu.
- $d_u, d_v$ là số bit giữ lại khi nén ciphertext.
- NIST khuyến nghị ML-KEM-768 làm mặc định.

### Sizes come straight from the parameters

Mỗi hệ số mod $q$ cần 12 bit, nên một đa thức chiếm $256 \cdot 12 / 8 = 384$ byte:

$$
|ek| = 384k + 32, \qquad |dk| = 768k + 96, \qquad |c| = 32(d_u k + d_v), \qquad |K| = 32
$$

| | $ek$ | $dk$ | $c$ |
|---|---|---|---|
| ML-KEM-512 | 800 | 1632 | 768 |
| ML-KEM-768 | 1184 | 2400 | 1088 |
| ML-KEM-1024 | 1568 | 3168 | 1568 |

32 byte thêm vào $ek$ là seed $\rho$ để sinh lại ma trận $A$. $dk$ gồm khóa giải mã ($384k$), cả $ek$, $H(ek)$ và giá trị bí mật $z$ (mỗi cái 32 byte).

## K-PKE: the inner encryption scheme

**KeyGen.** Từ seed $\rho$ sinh $A \in R_q^{k \times k}$; lấy mẫu $s, e$ từ $\mathrm{CBD}_{\eta_1}$:

$$
t = A s + e, \qquad ek_{PKE} = (t, \rho), \qquad dk_{PKE} = s
$$

**Encrypt** thông điệp 32 byte $m$ với độ ngẫu nhiên $r$: lấy mẫu $y$ (CBD $\eta_1$), $e_1$ và $e_2$ (CBD $\eta_2$):

$$
\begin{aligned}
u &= A^{T} y + e_1\\
v &= t^{T} y + e_2 + \mathrm{Decompress}_1(m)\\
c &= \big(\mathrm{Compress}_{d_u}(u),\; \mathrm{Compress}_{d_v}(v)\big)
\end{aligned}
$$

**Decrypt:**

$$
w = v - s^{T} u = e^{T} y + e_2 - s^{T} e_1 + \mathrm{Decompress}_1(m), \qquad m = \mathrm{Compress}_1(w)
$$

Mấu chốt là $t^T y = s^T A^T y + e^T y$ và $s^T u = s^T A^T y + s^T e_1$; phần $s^T A^T y$ triệt tiêu, chỉ còn nhiễu nhỏ cộng với bit thông điệp đã được "thổi" lên $\approx q/2$.

## Compress and Decompress

Với $d < 12$:

$$
\mathrm{Compress}_d(x) = \left\lceil \tfrac{2^d}{q} \cdot x \right\rfloor \bmod 2^d, \qquad \mathrm{Decompress}_d(y) = \left\lceil \tfrac{q}{2^d} \cdot y \right\rfloor
$$

($\lceil\cdot\rfloor$ là làm tròn đến số nguyên gần nhất, nửa làm tròn lên; FIPS 203 cấm dùng số thực dấu phẩy động.)

**Với $d = 1$** đây chính là cách mã hóa một bit:

- $\mathrm{Decompress}_1(1) = \lceil 3329/2 \rfloor = 1665$, $\mathrm{Decompress}_1(0) = 0$.
- $\mathrm{Compress}_1(x) = 1$ khi $833 \le x \le 2496$, bằng 0 khi $x \le 832$ hoặc $x \ge 2497$. Ví dụ $x = 832$: $2 \cdot 832/3329 = 0.4998 \to 0$; $x = 833$: $0.5004 \to 1$.

Giải mã đúng miễn là tổng nhiễu ở mỗi hệ số có trị tuyệt đối nhỏ hơn khoảng $q/4 \approx 832$.

**Với $d = 10$:** $\mathrm{Compress}_{10}(1000) = \lceil 1024 \cdot 1000 / 3329 \rfloor = 308$, $\mathrm{Decompress}_{10}(308) = \lceil 3329 \cdot 308 / 1024 \rfloor = 1001$. Nén mất 2 bit nhưng chỉ lệch 1 đơn vị: thêm một chút nhiễu, đổi lại ciphertext nhỏ hơn.

## ML-KEM: FO transform with implicit rejection

Hàm băm: $H = $ SHA3-256, $J(s) = $ SHAKE256$(s)$ lấy 32 byte, $G = $ SHA3-512 (tách đôi thành hai giá trị 32 byte), $\mathrm{PRF}_\eta(s, b) = $ SHAKE256$(s \,\|\, b)$ lấy $64\eta$ byte, ma trận $A$ sinh bằng SHAKE128.

**Encaps(ek):** chọn $m$ ngẫu nhiên 32 byte,

$$
(K, r) = G(m \,\|\, H(ek)), \qquad c = \text{K-PKE.Encrypt}(ek, m, r)
$$

**Decaps(dk, c):**

$$
\begin{aligned}
m' &= \text{K-PKE.Decrypt}(dk_{PKE}, c), \qquad (K', r') = G(m' \,\|\, h), \qquad \bar K = J(z \,\|\, c)\\
c' &= \text{K-PKE.Encrypt}(ek_{PKE}, m', r'), \qquad \text{trả về } K' \text{ nếu } c' = c, \text{ ngược lại } \bar K
\end{aligned}
$$

Đây đúng là khuôn FO ở chương KEM. $H(ek)$ trong $G$ ràng buộc khóa với public key cụ thể; $z$ giữ cho $\bar K$ không đoán được.

## Input checks (mandatory)

- **Encapsulation key, modulus check:** giải mã rồi mã hóa lại $384k$ byte đầu của $ek$ phải ra đúng chúng, tức mọi hệ số nằm trong $[0, q-1]$.
- **Decapsulation key, hash check:** $H(ek)$ lưu trong $dk$ phải khớp với $H$ của phần $ek$ nằm trong $dk$.
- **Ciphertext:** đúng độ dài $32(d_u k + d_v)$, kiểm tra ở *mỗi* lần Decaps.

FIPS 203 nói rõ các kiểm tra này không chứng minh khóa được sinh trung thực; chúng chỉ loại đầu vào sai định dạng.

## Pitfalls

- Rò rỉ thời gian khi so $c' = c$ hoặc khi chọn giữa $K'$ và $\bar K$ là kiểu lỗi cổ điển của FO (KyberSlash, các tấn công timing lên phép chia). So sánh và chọn phải constant-time.
- ML-KEM chưa có xác thực; dùng trong TLS thì vẫn cần chữ ký (ML-DSA hoặc cổ điển).
- Triển khai hiện nay thường **hybrid** (X25519 + ML-KEM-768): an toàn nếu một trong hai còn đứng.

## Check yourself

- Tính $|c|$ của ML-KEM-1024 từ tham số rồi so với $|ek|$. Hai số bằng nhau là trùng hợp hay có lý do?
- Nếu bỏ $e_2$ và $e_1$, ai đọc được $m$ từ $(u, v)$ và vì sao?
- Vì sao Decaps trả về $\bar K$ thay vì báo lỗi?
