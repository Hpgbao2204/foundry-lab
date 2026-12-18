Một JWT ký trên cả tên, ngày sinh, địa chỉ. Quán bar chỉ cần biết bạn trên 18 tuổi, nhưng bạn không thể xóa bớt trường mà không làm hỏng chữ ký. **SD-JWT** (RFC 9901, Standards Track, tháng 11/2025) giải quyết bằng một mẹo đơn giản: issuer ký lên *hash* của từng trường, holder chọn mở trường nào.

## Disclosures and digests

Với mỗi claim muốn cho phép ẩn, issuer tạo một **disclosure**:

$$
D = \mathrm{base64url}\big(\mathrm{JSON}([\,salt,\; name,\; value\,])\big)
$$

và đặt vào payload JWT giá trị băm của nó:

$$
digest = \mathrm{base64url}\big(\mathrm{Hash}(\text{ASCII}(D))\big)
$$

Lưu ý: hash được tính trên *chuỗi base64url* của disclosure, không phải trên JSON đã giải mã. Như vậy mọi bên đều băm đúng cùng một dãy byte.

- `salt` là chuỗi ngẫu nhiên, khuyến nghị 128 bit, khác nhau cho từng claim. Không có salt, ai cũng đoán được `["birthdate", "2000-01-01"]` bằng cách thử hết các ngày.
- Các digest nằm trong mảng `_sd` của object chứa claim; issuer nên xáo trộn thứ tự.
- `_sd_alg` (chỉ ở cấp cao nhất) nêu hàm băm; mặc định `sha-256`.
- Phần tử mảng: disclosure là `[salt, value]` và vị trí trong mảng được thay bằng `{"...": digest}`.

Payload đã ký trông như sau:

```json
{
  "iss": "https://issuer.example",
  "_sd_alg": "sha-256",
  "given_name": "Alice",
  "_sd": ["X9yH0Ajrdm1Oij4tWso9UzzKJvPoDxwmuEcO3XAdRC0", "..."],
  "cnf": { "jwk": { "...": "holder public key" } }
}
```

## Decoy digests

Issuer có thể thêm digest không ứng với disclosure nào. Nhờ vậy verifier không đếm được holder đang giấu bao nhiêu claim, và với mảng thì không đoán được độ dài thật.

## Serialization

$$
\underbrace{\text{JWT}}_{\text{issuer ký}} \sim D_1 \sim D_2 \sim \cdots \sim D_n \sim \;[\text{KB-JWT}]
$$

- Không có key binding: chuỗi kết thúc bằng `~`.
- Có key binding: phần cuối là KB-JWT, không có `~` theo sau.

Holder trình bày bằng cách chỉ gửi kèm những $D_i$ muốn mở. Verifier kiểm chữ ký issuer, băm từng $D_i$ nhận được và kiểm tra digest có nằm trong payload đã ký không.

## Key binding

Không có key binding thì ai chép được chuỗi SD-JWT cũng đem đi dùng được. Issuer đặt public key của holder vào claim `cnf`. Khi trình bày, holder ký một **KB-JWT** (header `typ: kb+jwt`) chứa:

- `aud` (verifier nào), `nonce` (do verifier cấp), `iat` (thời điểm),
- `sd_hash` = hash của phần SD-JWT đứng trước nó (JWT và các disclosure đã chọn).

`sd_hash` ràng buộc chữ ký của holder với *đúng tập* disclosure được trình, nên kẻ trung gian không thể thêm hay bớt disclosure.

## What SD-JWT does not give you

- **Linkability:** chữ ký issuer và các digest giống hệt nhau ở mọi lần trình. Hai verifier so dữ liệu là biết cùng một người. RFC khuyên issuer phát nhiều bản (batch issuance) và dùng mỗi bản một lần.
- **Chứng minh vị từ** như "tuổi ≥ 18" từ ngày sinh: không có. Issuer phải tạo sẵn claim `age_over_18` thành một claim riêng có thể mở.

## Check yourself

- Vì sao salt phải khác nhau cho mỗi claim, kể cả khi hai claim có giá trị giống nhau?
- Nếu bỏ `sd_hash` khỏi KB-JWT, kẻ tấn công làm được gì?
- Decoy digest bảo vệ thông tin gì?
