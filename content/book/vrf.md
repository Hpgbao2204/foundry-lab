Một blockchain cần chọn ngẫu nhiên ai được đề xuất khối tiếp theo. Nếu mỗi người tự tung xúc xắc thì không ai kiểm chứng được. Nếu dùng chữ ký làm số ngẫu nhiên thì với ECDSA, người ký có thể ký nhiều lần với nonce khác nhau và chọn kết quả đẹp nhất. **VRF** (verifiable random function) giải quyết cả hai: chỉ chủ khóa tính được đầu ra, ai cũng kiểm chứng được, và với mỗi đầu vào chỉ có *đúng một* đầu ra hợp lệ. Algorand dùng VRF để chọn ủy ban; DNSSEC NSEC5 dùng nó để chống liệt kê vùng.

Chuẩn: RFC 9381 (IRTF CFRG, tháng 8/2023), Informational.

## Interface

$$
\begin{aligned}
\pi &\leftarrow \mathsf{VRF\_prove}(SK, \alpha)\\
\beta &= \mathsf{VRF\_proof\_to\_hash}(\pi)\\
(\texttt{VALID}, \beta) \text{ hoặc } \texttt{INVALID} &= \mathsf{VRF\_verify}(PK, \alpha, \pi)
\end{aligned}
$$

$\alpha$ là đầu vào, $\beta$ là đầu ra ngẫu nhiên (hash), $\pi$ là bằng chứng. $\mathsf{VRF\_hash}(SK, \alpha) = \mathsf{VRF\_proof\_to\_hash}(\mathsf{VRF\_prove}(SK, \alpha))$.

## Security properties

- **Uniqueness:** không tồn tại $PK, \alpha$ và hai bằng chứng hợp lệ cho hai $\beta$ khác nhau.
- **Collision resistance:** khó tìm $\alpha_1 \ne \alpha_2$ cho cùng $\beta$.
- **Pseudorandomness:** không có $\pi$ thì $\beta$ trông ngẫu nhiên.

RFC phân biệt hai mức. **Full** uniqueness/collision resistance đúng *kể cả khi khóa do kẻ tấn công sinh*. **Trusted** chỉ đúng khi khóa được sinh trung thực. Với pseudorandomness, RFC dùng **full** (kẻ tấn công chọn $\alpha$ mục tiêu bất cứ lúc nào) và **selective** (chọn $\alpha$ trước khi thấy $PK$); mức full mất khoảng $\log_2$(số bằng chứng mỗi khóa) bit.

Trong blockchain, khóa do chính người tham gia sinh, nên cần mức **full**. RFC nói rõ: khi phải lo khóa độc hại thì không được dùng VRF chỉ có mức trusted.

## ECVRF

Khóa: $Y = x \cdot B$ trên đường cong có nhóm con bậc nguyên tố $q$ và điểm sinh $B$.

**Prove** $(SK, \alpha)$:

$$
\begin{aligned}
H &= \mathsf{encode\_to\_curve}(salt, \alpha), \qquad \Gamma = x \cdot H\\
k &= \mathsf{nonce}(SK, H) \qquad \text{(tất định, như RFC 6979 hoặc kiểu Ed25519)}\\
c &= \mathsf{challenge}(Y, H, \Gamma, k \cdot B, k \cdot H)\\
s &= (k + c \cdot x) \bmod q, \qquad \pi = \Gamma \,\|\, c \,\|\, s
\end{aligned}
$$

**Proof to hash:** $\beta = \mathsf{Hash}(suite \,\|\, \texttt{0x03} \,\|\, \mathrm{point\_to\_string}(cofactor \cdot \Gamma) \,\|\, \texttt{0x00})$.

**Verify:** giải mã $\pi$, tính lại $H$, rồi

$$
U = s \cdot B - c \cdot Y, \qquad V = s \cdot H - c \cdot \Gamma, \qquad \text{VALID} \iff c = \mathsf{challenge}(Y, H, \Gamma, U, V)
$$

Phần $(c, s)$ là một **chứng minh DLEQ** kiểu Chaum–Pedersen: "cùng một $x$ nối $B \to Y$ và $H \to \Gamma$". Đầu ra phụ thuộc vào $\Gamma = x \cdot H$, mà $\Gamma$ là duy nhất với mỗi $\alpha$; đó là lý do có uniqueness. Chữ ký Schnorr cũng có $(c, s)$, nhưng đầu ra của nó phụ thuộc vào nonce nên không duy nhất.

### Example with small numbers

Viết theo lối nhân: nhóm con bậc $q = 11$ trong $\mathbb{Z}_{23}^*$, phần tử sinh $g = 2$ (đóng vai $B$). Khóa bí mật $x = 3$, $Y = 2^3 = 8$.

- Giả sử $H = \mathsf{encode}(\alpha) = 2^5 \bmod 23 = 9$. Khi đó $\Gamma = 9^3 \bmod 23 = 16$.
- Nonce $k = 7$: $k \cdot B \to 2^7 \bmod 23 = 13$, $k \cdot H \to 9^7 \bmod 23 = 4$.
- Giả sử hash cho $c = 4$. Khi đó $s = 7 + 4 \cdot 3 = 19 \equiv 8 \pmod{11}$.
- Kiểm tra: $U = g^s \cdot Y^{-c} = 2^8 \cdot 8^{-4} = 3 \cdot 2^{-1} = 3 \cdot 12 = 36 \equiv 13$. Khớp.
- $V = H^s \cdot \Gamma^{-c} = 9^8 \cdot 16^{-4} \equiv 4$. Khớp, nên $c$ tính lại bằng $c$ cũ.

## Ciphersuites

Mọi suite dùng $cLen = 16$ byte cho challenge, và salt của encode\_to\_curve là chính public key.

| id | Suite | Curve, hash | Proof | Output |
|---|---|---|---|---|
| 0x01 | ECVRF-P256-SHA256-TAI | P-256, SHA-256 | 33 + 16 + 32 = 81 B | 32 B |
| 0x02 | ECVRF-P256-SHA256-SSWU | P-256, SHA-256 | 81 B | 32 B |
| 0x03 | ECVRF-EDWARDS25519-SHA512-TAI | edwards25519, SHA-512 | 32 + 16 + 32 = 80 B | 64 B |
| 0x04 | ECVRF-EDWARDS25519-SHA512-ELL2 | edwards25519, SHA-512 | 80 B | 64 B |

TAI là try-and-increment: băm $\alpha$ kèm bộ đếm cho tới khi ra một điểm hợp lệ (trung bình khoảng 2 vòng). SSWU và ELL2 là hash-to-curve của RFC 9380, chạy thời gian cố định.

RFC còn định nghĩa **RSA-FDH-VRF**: $\pi$ là chữ ký RSA lên $\mathrm{MGF1}(\alpha)$, $\beta = \mathsf{Hash}(suite \,\|\, \texttt{0x02} \,\|\, \pi)$. Nó chỉ có uniqueness mức trusted.

## Key validation

Trên edwards25519 (cofactor 8) có 8 điểm bậc nhỏ. Nếu $Y$ là một điểm như vậy, đầu ra có thể bị điều khiển. `validate_key` từ chối $Y$ khi $cofactor \cdot Y$ là điểm vô cực. RFC gắn **full collision resistance** và **unpredictability với khóa độc hại** vào việc bật tùy chọn này.

## Pitfalls

- **TAI khi $\alpha$ bí mật:** số vòng lặp phụ thuộc $\alpha$, lộ qua thời gian. RFC nói không nên dùng TAI trong trường hợp đó.
- **$\pi$ làm lộ $\alpha$:** ai có $PK$ và $\pi$ có thể dò từ điển trên $\alpha$. Chỉ $\beta$ mới giả ngẫu nhiên.
- **Nonce $k$ phải bí mật và không đoán được** modulo $q$; lộ $k$ là lộ $x = (s - k)/c$, như với Schnorr.

## Check yourself

- Vì sao chữ ký Schnorr hay ECDSA không dùng được làm VRF?
- Trong ví dụ nhỏ, sửa $s$ thành $9$. Bước verify nào hỏng?
- Algorand cần full uniqueness hay trusted uniqueness? Vì sao?
