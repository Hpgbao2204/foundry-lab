Bạn muốn mã hóa một gói tin cho người có public key $pk_R$, gửi một lần, không bắt tay. Tự ghép "ECDH + HKDF + AES-GCM" thì mỗi thư viện ghép một kiểu và lỗi nằm ở chỗ ghép. **HPKE** (RFC 9180, IRTF CFRG, tháng 2/2022) chuẩn hóa cách ghép: KEM + KDF + AEAD, có domain separation và tách khóa rõ ràng. MLS, ECH (Encrypted Client Hello) và Oblivious HTTP dựng trên HPKE.

## Building blocks

Một **ciphersuite** HPKE là bộ ba $(\text{KEM}, \text{KDF}, \text{AEAD})$:

| KEM id | KEM | $N_{secret}$ | $N_{enc}$ | $N_{pk}$ | $N_{sk}$ |
|---|---|---|---|---|---|
| 0x0010 | DHKEM(P-256, HKDF-SHA256) | 32 | 65 | 65 | 32 |
| 0x0011 | DHKEM(P-384, HKDF-SHA384) | 48 | 97 | 97 | 48 |
| 0x0012 | DHKEM(P-521, HKDF-SHA512) | 64 | 133 | 133 | 66 |
| 0x0020 | DHKEM(X25519, HKDF-SHA256) | 32 | 32 | 32 | 32 |
| 0x0021 | DHKEM(X448, HKDF-SHA512) | 64 | 56 | 56 | 56 |

- **KDF:** 0x0001 HKDF-SHA256 ($N_h = 32$), 0x0002 HKDF-SHA384 (48), 0x0003 HKDF-SHA512 (64).
- **AEAD** ($N_k$ / $N_n$ / $N_t$): 0x0001 AES-128-GCM (16/12/16), 0x0002 AES-256-GCM (32/12/16), 0x0003 ChaCha20Poly1305 (32/12/16), 0xFFFF export-only.

Các điểm P-curve được mã hóa không nén, nên $N_{pk} = 1 + 2 \cdot 32 = 65$ với P-256.

## Domain separation with labels

Mọi lần gọi KDF đều gắn nhãn:

$$
\begin{aligned}
\mathsf{LabeledExtract}(salt, label, ikm) &= \mathsf{Extract}(salt,\; \texttt{"HPKE-v1"} \,\|\, suite\_id \,\|\, label \,\|\, ikm)\\
\mathsf{LabeledExpand}(prk, label, info, L) &= \mathsf{Expand}(prk,\; \mathrm{I2OSP}(L,2) \,\|\, \texttt{"HPKE-v1"} \,\|\, suite\_id \,\|\, label \,\|\, info,\; L)
\end{aligned}
$$

- Trong KEM: $suite\_id = \texttt{"KEM"} \,\|\, \mathrm{I2OSP}(kem\_id, 2)$ (5 byte).
- Ở phần còn lại: $suite\_id = \texttt{"HPKE"} \,\|\, kem\_id \,\|\, kdf\_id \,\|\, aead\_id$ (10 byte).

Nhờ nhãn, cùng một bí mật đi qua KDF với hai mục đích khác nhau luôn cho hai đầu ra độc lập, và một suite không thể bị nhầm thành suite khác.

## Four modes

| Mode | id | Thêm gì |
|---|---|---|
| `mode_base` | 0x00 | chỉ $pk_R$ |
| `mode_psk` | 0x01 | khóa chia sẻ trước (psk, psk\_id) |
| `mode_auth` | 0x02 | khóa tĩnh của người gửi $sk_S$ (dùng AuthEncap) |
| `mode_auth_psk` | 0x03 | cả hai |

Ở Auth, DHKEM ghép hai giá trị DH: $dh = \mathrm{DH}(sk_E, pk_R) \,\|\, \mathrm{DH}(sk_S, pk_R)$ và `kem_context` có thêm $pk_S$. Người nhận chỉ tính ra cùng khóa nếu người gửi thật sự giữ $sk_S$.

## Key schedule

Từ shared secret của KEM, HPKE suy ra ba bí mật:

$$
\begin{aligned}
ctx &= mode \,\|\, \mathsf{LabeledExtract}(\texttt{""}, \texttt{"psk\_id\_hash"}, psk\_id) \,\|\, \mathsf{LabeledExtract}(\texttt{""}, \texttt{"info\_hash"}, info)\\
secret &= \mathsf{LabeledExtract}(shared\_secret, \texttt{"secret"}, psk)\\
key &= \mathsf{LabeledExpand}(secret, \texttt{"key"}, ctx, N_k)\\
base\_nonce &= \mathsf{LabeledExpand}(secret, \texttt{"base\_nonce"}, ctx, N_n)\\
exporter\_secret &= \mathsf{LabeledExpand}(secret, \texttt{"exp"}, ctx, N_h)
\end{aligned}
$$

`info` là dữ liệu ứng dụng (ví dụ tên giao thức); nó ràng buộc khóa với ngữ cảnh mà không cần gửi đi.

## Encrypting many messages

Context giữ một bộ đếm $seq$ bắt đầu từ 0. Nonce của thông điệp thứ $seq$:

$$
nonce_{seq} = base\_nonce \oplus \mathrm{I2OSP}(seq, N_n)
$$

Ví dụ với $N_n = 12$: thông điệp số 0 dùng đúng $base\_nonce$; thông điệp số 1 đảo bit cuối cùng của byte cuối; thông điệp số 258 = 0x0102 XOR vào hai byte cuối. Khi $seq$ chạm $2^{8 N_n} - 1$, context báo `MessageLimitReachedError` thay vì quay vòng nonce.

Hệ quả: người nhận phải mở các thông điệp **đúng thứ tự**. RFC 9180 coi việc mất gói, đảo thứ tự và replay là việc của ứng dụng.

## Export

$$
\mathsf{Export}(exporter\_context, L) = \mathsf{LabeledExpand}(exporter\_secret, \texttt{"sec"}, exporter\_context, L)
$$

Dùng khi ứng dụng chỉ cần một khóa chung (không cần AEAD), ví dụ để tự dựng kênh khác. AEAD id 0xFFFF dành cho trường hợp này.

## Security properties

- Cả bốn mode cho bí mật thông điệp (IND-CCA2) và bí mật của khóa export.
- PSK, Auth, AuthPSK cho thêm xác thực người gửi; Base thì không.
- **Không có forward secrecy với người nhận:** lộ $sk_R$ là đọc được mọi ciphertext cũ gửi cho $pk_R$.
- **Key-compromise impersonation:** RFC nói rõ các biến thể DHKEM bị KCI. Ai có $sk_R$ có thể giả làm bất kỳ người gửi nào ở mode Auth (vì $\mathrm{DH}(sk_S, pk_R) = \mathrm{DH}(sk_R, pk_S)$). Cách giảm thiểu được gợi ý là người gửi ký thêm $(enc, ct)$.
- Phân tích bảo mật là cổ điển (classical). Đổi KEM sang ML-KEM hoặc hybrid là việc của các bản mở rộng sau.

## Pitfalls

- Dùng lại một Context ở cả hai chiều: RFC cấm. Context của người gửi chỉ Seal, của người nhận chỉ Open.
- Tưởng Auth mode chống được replay: không. Ciphertext cũ gửi lại vẫn mở được.
- Quên rằng `info` phải giống nhau ở hai bên. Sai một byte là AEAD báo `OpenError`.

## Check yourself

- Vì sao HPKE XOR $seq$ vào $base\_nonce$ thay vì sinh nonce ngẫu nhiên mỗi lần?
- Trong Auth mode, chính xác thì vì sao lộ $sk_R$ cho phép giả mạo người gửi?
- Đọc bảng KEM: vì sao $N_{sk}$ của P-521 là 66 mà $N_{secret}$ là 64?
