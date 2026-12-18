Bạn muốn kiểm tra mật khẩu của mình có nằm trong danh sách bị lộ của server không, nhưng không muốn gửi mật khẩu; server thì không muốn đưa cả danh sách. Hoặc server muốn cấp "vé" chống bot mà không biết vé nào thuộc về ai. **OPRF** (oblivious pseudorandom function) cho phép client tính $F(sk, x)$ với khóa $sk$ của server, trong khi server không học được $x$ và client không học được $sk$.

Chuẩn: RFC 9497 (IRTF CFRG, tháng 12/2023). Privacy Pass dùng VOPRF; OPAQUE (PAKE) dùng OPRF để mật khẩu không bao giờ rời máy.

## Three modes

| Mode | id | Thêm gì |
|---|---|---|
| OPRF | 0x00 | cơ bản: $y = F(sk, x)$ |
| VOPRF | 0x01 | server kèm chứng minh rằng mình dùng đúng khóa ứng với $pk_S$ |
| POPRF | 0x02 | thêm đầu vào công khai $info$: $y = F(sk, x, info)$ |

Context string: `"OPRFV1-" || I2OSP(mode, 1) || "-" || identifier`, ví dụ `OPRFV1-\x00-ristretto255-SHA512`.

## The OPRF protocol

Nhóm $\mathbb{G}$ bậc nguyên tố, $\mathsf{HashToGroup}$ là hash-to-curve của RFC 9380.

$$
\begin{aligned}
\textbf{Client:}\quad & r \xleftarrow{\$} \mathbb{Z}_q^*, \quad P = \mathsf{HashToGroup}(x), \quad blinded = r \cdot P \\
\textbf{Server:}\quad & evaluated = sk \cdot blinded \\
\textbf{Client:}\quad & N = r^{-1} \cdot evaluated = sk \cdot P\\
& y = \mathsf{Hash}(\mathrm{len}(x) \,\|\, x \,\|\, \mathrm{len}(N) \,\|\, N \,\|\, \texttt{"Finalize"})
\end{aligned}
$$

Server chỉ thấy $r \cdot P$, một phần tử ngẫu nhiên đều của nhóm, nên không biết $x$. Hash cuối cùng gồm cả $x$: không có $x$ thì không tính được $y$ dù biết $N$.

### Example with small numbers

Nhóm con bậc $q = 11$ trong $\mathbb{Z}_{23}^*$, viết theo lối nhân. Server có $sk = 3$. Giả sử $P = \mathsf{HashToGroup}(x) = 9$.

- Client chọn $r = 5$: $blinded = 9^5 \bmod 23 = 8$.
- Server: $evaluated = 8^3 \bmod 23 = 6$.
- Client: $r^{-1} \bmod 11 = 9$ (vì $5 \cdot 9 = 45 \equiv 1$). $N = 6^9 \bmod 23 = 16$.
- Đối chiếu: $P^{sk} = 9^3 \bmod 23 = 16$. Khớp, dù server chưa bao giờ thấy 9.

## VOPRF: proving the right key was used

Nếu server dùng khóa khác cho từng người, nó có thể đánh dấu và theo dõi client. VOPRF buộc server kèm một **chứng minh DLEQ**: cùng một $sk$ nối $G \to pk_S$ và $blinded \to evaluated$.

$$
\begin{aligned}
\textbf{Prove:}\quad & t_2 = \rho \cdot G,\; t_3 = \rho \cdot M,\; c = \mathsf{HashToScalar}(pk_S, M, Z, t_2, t_3, \texttt{"Challenge"}),\; s = \rho - c \cdot sk\\
\textbf{Verify:}\quad & t_2 = s \cdot G + c \cdot pk_S,\; t_3 = s \cdot M + c \cdot Z,\; \text{kiểm tra lại } c
\end{aligned}
$$

($\rho$ là số ngẫu nhiên của bằng chứng; RFC gọi nó là $r$.) Với nhiều phần tử cùng lúc, $M = \sum_i d_i \cdot C_i$ và $Z = \sum_i d_i \cdot D_i$ là tổ hợp tuyến tính với hệ số $d_i$ lấy từ hash. Một bằng chứng $(c, s)$ có kích thước cố định cho cả lô.

## POPRF: public metadata

POPRF thêm $info$ (ví dụ "vé cho ngày 18/12"). Server **tinh chỉnh khóa**:

$$
m = \mathsf{HashToScalar}(\texttt{"Info"} \,\|\, \mathrm{len}(info) \,\|\, info), \qquad t = sk + m
$$

$$
evaluated = t^{-1} \cdot blinded, \qquad tweakedKey = t \cdot G = pk_S + m \cdot G
$$

Client tự tính được $tweakedKey$ từ $pk_S$ và $info$, nên kiểm chứng được bằng chứng mà không cần server công bố khóa mới cho mỗi $info$. Đầu ra là $y = \mathsf{Hash}(x, info, t^{-1} \cdot P, \texttt{"Finalize"})$.

Ví dụ nhỏ (tiếp ví dụ trên, $sk = 3$, $m = 2$): $t = 5$, $t^{-1} = 9 \pmod{11}$. $evaluated = 8^9 \bmod 23 = 9$, $N = 9^9 \bmod 23 = 2$, đúng bằng $P^{t^{-1}} = 9^9 \bmod 23 = 2$. Và $tweakedKey = 2^5 = 9 = 2^3 \cdot 2^2 \bmod 23$.

Nếu $t = 0$ (rất hiếm), server không lấy nghịch đảo được; RFC coi đó là tín hiệu thay khóa.

## Ciphersuites

| Identifier | Group | Hash | $N_e$ | $N_s$ | $N_h$ |
|---|---|---|---|---|---|
| ristretto255-SHA512 | ristretto255 | SHA-512 | 32 | 32 | 64 |
| decaf448-SHAKE256 | decaf448 | SHAKE-256 | 56 | 56 | 64 |
| P256-SHA256 | P-256 | SHA-256 | 33 | 32 | 32 |
| P384-SHA384 | P-384 | SHA-384 | 49 | 48 | 48 |
| P521-SHA512 | P-521 | SHA-512 | 67 | 66 | 64 |

## Security

- OPRF/VOPRF an toàn dưới giả thiết **One-More Gap CDH**; POPRF dưới **One-More Gap Strong DH Inversion**.
- **Tấn công static DH:** server trả $sk \cdot X$ cho $X$ bất kỳ, tức là một oracle Diffie–Hellman tĩnh. Các tấn công tốt nhất đã biết giảm độ an toàn của nhóm khoảng $\tfrac{1}{2}\log_2 Q$ bit với $Q$ lần truy vấn. Ví dụ $Q = 2^{40}$ truy vấn đưa ristretto255 từ 128 xuống khoảng 108 bit. RFC khuyên giới hạn tần suất, xoay khóa, hoặc dùng decaf448/P-384/P-521 khi cần hơn 128 bit.
- Mọi phép tính phụ thuộc bí mật (BlindEvaluate, GenerateProof) phải constant-time.

## Pitfalls

- **OPRF thường không giấu được** việc *có* truy vấn: server vẫn đếm được ai hỏi bao nhiêu lần.
- **Không kiểm tra phần tử nhận được**: client phải từ chối điểm vô cực và giá trị giải mã lỗi; RFC liệt kê các lỗi này.
- **Dùng VOPRF mà không cố định $pk_S$**: chứng minh vô nghĩa nếu client chấp nhận bất kỳ $pk_S$ nào server gửi kèm.

## Check yourself

- Vì sao hash cuối phải chứa $x$, không chỉ $N$?
- VOPRF chống được kiểu theo dõi nào mà OPRF không chống được?
- Trong POPRF, vì sao server nhân với $t^{-1}$ thay vì $t$, và client kiểm chứng bằng khóa nào?
