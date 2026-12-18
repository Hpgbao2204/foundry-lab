SD-JWT giấu được trường nhưng để lại "dấu vân tay": cùng chữ ký, cùng digest. **BBS** là lược đồ chữ ký cho phép holder tạo ra một *chứng minh zero-knowledge mới* mỗi lần trình bày: lộ đúng những thông điệp được chọn, và hai lần trình không liên kết được với nhau.

Trạng thái: Internet-Draft của IRTF CFRG, `draft-irtf-cfrg-bbs-signatures-16` (cập nhật 15/12/2026), Informational. **Chưa phải RFC.** W3C dùng nó trong cryptosuite `bbs-2023`.

## Setting

Đường cong ghép cặp BLS12-381: nhóm $G_1, G_2$ bậc nguyên tố $r$, điểm sinh $BP_1, BP_2$, ghép cặp $h: G_1 \times G_2 \to G_T$.

- Khóa: $SK \in \mathbb{Z}_r$, $PK = W = SK \cdot BP_2$ (nằm trong $G_2$).
- Ký $L$ thông điệp vô hướng $m_1, \ldots, m_L$ dùng các điểm sinh $P_1, Q_1, H_1, \ldots, H_L \in G_1$ (lấy từ hash-to-curve).
- $domain$ là một vô hướng băm từ $PK$, các điểm sinh và header; nó ràng buộc chữ ký với đúng bộ tham số.

## Sign and verify

$$
\begin{aligned}
B &= P_1 + Q_1 \cdot domain + \sum_{i=1}^{L} H_i \cdot m_i\\
e &= \mathsf{hash\_to\_scalar}(SK, m_1, \ldots, m_L, domain) \qquad \text{(tất định)}\\
A &= \frac{1}{SK + e} \cdot B, \qquad \sigma = (A, e)
\end{aligned}
$$

Kiểm tra: tính lại $B$ và đòi hỏi

$$
h(A, W) \cdot h(e \cdot A - B,\; BP_2) = 1_{G_T}
$$

Đúng vì $B = (SK + e) \cdot A$, nên $e \cdot A - B = -SK \cdot A$ và $h(A, SK \cdot BP_2) \cdot h(-SK \cdot A, BP_2) = 1$.

Chữ ký gồm một điểm $G_1$ và một vô hướng.

## Proof of knowledge with selective disclosure

Holder có $(A, e)$ và muốn lộ các $m_i$ với $i$ thuộc tập $D$, giấu các $m_j$ với $j \in U$. Ý tưởng: **ngẫu nhiên hóa** chữ ký rồi chứng minh biết phần còn lại.

$$
D_{pt} = r_2 \cdot B, \qquad \bar A = (r_1 r_2) \cdot A, \qquad \bar B = r_1 \cdot D_{pt} - e \cdot \bar A
$$

với $r_1, r_2$ ngẫu nhiên. Khi đó $\bar B = SK \cdot \bar A$ (kiểm tra: $r_1 r_2 B - e r_1 r_2 A = r_1 r_2 SK \cdot A$), nên verifier kiểm bằng một phương trình ghép cặp *không cần biết* $A$:

$$
h(\bar A, W) \cdot h(\bar B, -BP_2) = 1_{G_T}
$$

Phần còn lại là một chứng minh Schnorr (Fiat–Shamir) rằng holder biết $e$, $r_1$, $r_3 = r_2^{-1}$ và các $m_j$ bị giấu sao cho $D_{pt}$ được dựng đúng từ $P_1, Q_1 \cdot domain$, các $H_i \cdot m_i$ đã lộ và các $H_j \cdot m_j$ đã giấu.

Mỗi lần trình có $r_1, r_2$ mới, nên $(\bar A, \bar B, D_{pt})$ trông như ngẫu nhiên đều: verifier, thậm chí cả issuer, không liên kết được hai lần trình. Draft nhắc rằng những gì holder *chủ động* lộ (thông điệp đã mở, header, số thông điệp) vẫn có thể dùng để liên kết.

## Sizes

- Chữ ký: 1 điểm $G_1$ + 1 vô hướng.
- Chứng minh: $3$ điểm + $(4 + |U|)$ vô hướng, tăng tuyến tính theo số thông điệp bị giấu.

## Comparison

| | Chữ ký thường | SD-JWT | BBS |
|---|---|---|---|
| Giấu trường | không | có | có |
| Không liên kết được | không | không (phải dùng mỗi bản một lần) | có |
| Chứng minh vị từ (tuổi ≥ 18) | không | không | không trực tiếp; cần mở rộng ZK |
| Giả định | tùy lược đồ | hàm băm + chữ ký | ghép cặp (q-SDH), không hậu lượng tử |

## Pitfalls

- **Không hậu lượng tử:** BBS dựa trên ghép cặp. Máy tính lượng tử giải được log rời rạc sẽ giả mạo được chữ ký.
- **Thông điệp là vô hướng:** dữ liệu phải được ánh xạ thành phần tử $\mathbb{Z}_r$ theo cách chuẩn; hai cách ánh xạ khác nhau thì chữ ký không tương thích.
- **Draft còn đổi:** chưa phải RFC, và khác bài báo gốc ở chỗ $e$ được sinh tất định thay vì ngẫu nhiên. Ghi rõ phiên bản khi trích dẫn.

## Check yourself

- Vì sao verifier kiểm được $\bar B = SK \cdot \bar A$ mà không biết $SK$?
- Nếu holder dùng lại $r_1, r_2$ cho hai lần trình thì sao?
- Credential nào trong nghiên cứu của bạn cần không liên kết được, credential nào thì SD-JWT là đủ?
