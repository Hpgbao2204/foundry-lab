Email của bạn thuộc về Google, số điện thoại thuộc về nhà mạng, tên miền thuộc về nhà đăng ký. Bên đó đóng tài khoản là định danh biến mất. Chương VC ghi `issuer: "did:example:university"` mà chưa nói chuỗi đó là gì. **DID** (decentralized identifier) là một URI mà *chính chủ* kiểm soát bằng khóa mật mã, và từ nó ai cũng tra ra được khóa công khai cùng các điểm liên lạc.

Chuẩn: W3C **DID v1.0** là Recommendation từ 19/7/2022. Bản **v1.1** đang là Candidate Recommendation Draft (16/12/2026); nó tách phần resolution sang một chuẩn riêng (DID Resolution v1).

## Syntax

$$
\underbrace{\texttt{did}}_{\text{scheme}} : \underbrace{\texttt{example}}_{\text{method}} : \underbrace{\texttt{123456789abcdefghi}}_{\text{method-specific id}}
$$

- Tên method chỉ gồm chữ thường và chữ số.
- Phần định danh riêng của method cho phép chữ, số, `.`, `-`, `_`, dấu `:` và ký tự mã hóa `%xx`.
- **DID URL** thêm path, query, fragment theo RFC 3986: `did:example:123#key-1` trỏ tới một khóa trong tài liệu, `did:example:123?versionId=1` trỏ tới một phiên bản cũ.

Mỗi **DID method** (`did:web`, `did:key`, `did:ethr`, `did:ion`, …) tự định nghĩa cách tạo, đọc, cập nhật, vô hiệu hóa (CRUD). Danh sách method nằm trong registry DID Extensions; chuẩn DID chỉ quy định phần chung.

## The DID document

Resolve một DID ra một **DID document**:

```json
{
  "@context": "https://www.w3.org/ns/did/v1",
  "id": "did:example:123",
  "verificationMethod": [{
    "id": "did:example:123#key-1",
    "type": "Multikey",
    "controller": "did:example:123",
    "publicKeyMultibase": "z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK"
  }],
  "authentication": ["#key-1"],
  "assertionMethod": ["#key-1"],
  "service": [{
    "id": "#inbox",
    "type": "MessagingService",
    "serviceEndpoint": "https://example.com/inbox"
  }]
}
```

- `id` bắt buộc. `controller` (ai được sửa tài liệu) và `alsoKnownAs` là tùy chọn.
- Mỗi **verification method** cần `id`, `type`, `controller`, và một khóa ở dạng `publicKeyJwk` hoặc `publicKeyMultibase`. v1.0 cấm dùng cả hai cùng lúc, và cấm JWK chứa phần bí mật như `d`.
- **service** gồm `id`, `type`, `serviceEndpoint`.

Với JSON-LD, `@context` là `https://www.w3.org/ns/did/v1` (v1.1 dùng `.../did/v1.1`).

## Verification relationships

Một khóa chỉ được dùng cho mục đích mà tài liệu cho phép:

| Relationship | Dùng để |
|---|---|
| `authentication` | chứng minh "tôi là chủ DID này" (đăng nhập, ký KB-JWT) |
| `assertionMethod` | ký nhận định, ví dụ issuer ký credential |
| `keyAgreement` | thỏa thuận khóa để mã hóa cho chủ DID (X25519, HPKE) |
| `capabilityInvocation` | thực thi quyền, ví dụ cập nhật chính tài liệu DID |
| `capabilityDelegation` | ủy quyền cho bên khác |

Verifier của một VC phải kiểm tra khóa ký nằm trong `assertionMethod` của issuer, không chỉ "có trong tài liệu". Tách mục đích như vậy hạn chế thiệt hại: lộ khóa đăng nhập không cho kẻ gian phát credential.

## Resolution

$$
\mathsf{resolve}(did, options) \to (resolutionMetadata,\; didDocument,\; documentMetadata)
$$

- `resolutionMetadata` chứa lỗi nếu có (DID sai cú pháp, không tìm thấy, …).
- `documentMetadata` chứa thông tin phiên bản: `versionId`, `versionTime`, `updated`, và trạng thái vô hiệu hóa.
- **Dereference** một DID URL (ví dụ `did:example:123#key-1`) là resolve rồi lấy đúng phần được trỏ tới.

## Two methods worth knowing

### did:web

Định danh dựa trên tên miền, tài liệu nằm ở một file HTTPS:

| DID | URL |
|---|---|
| `did:web:w3c-ccg.github.io` | `https://w3c-ccg.github.io/.well-known/did.json` |
| `did:web:w3c-ccg.github.io:user:alice` | `https://w3c-ccg.github.io/user/alice/did.json` |
| `did:web:example.com%3A3000:user:alice` | `https://example.com:3000/user/alice/did.json` |

Quy tắc: đổi `:` thành `/`, giải mã `%3A` thành cổng, thêm `/.well-known` nếu không có path, rồi nối `/did.json`. Cập nhật là sửa file; vô hiệu hóa là xóa file.

Dễ triển khai nhất, nhưng **không phi tập trung**: tin vào DNS, chứng chỉ TLS và máy chủ web. Ai chiếm được tên miền là chiếm được định danh, và chủ máy chủ thấy ai đang tra cứu.

### did:key

Định danh *chính là* khóa công khai:

$$
\texttt{did:key:} \; \texttt{z} \,\|\, \mathrm{base58btc}\big(\text{multicodec prefix} \,\|\, \text{public key}\big)
$$

| Khóa | Multicodec | DID bắt đầu bằng |
|---|---|---|
| Ed25519 | `0xed 0x01` | `did:key:z6Mk` |
| secp256k1 (nén) | `0xe7 0x01` | `did:key:zQ3s` |
| P-256 (nén) | `0x80 0x24` | `did:key:zDn` |

Mấy ký tự đầu cố định vì byte tiền tố cố định: base58 đọc số theo kiểu "big-endian", nên các byte đứng trước quyết định chữ số đứng trước.

Tài liệu DID được *suy ra* tất định từ khóa, không cần mạng, không cần blockchain. Đổi lại: **không cập nhật, không thu hồi được**. Lộ khóa là mất định danh. Spec khuyên chỉ dùng cho định danh ngắn hạn.

| | did:web | did:key | method dùng blockchain |
|---|---|---|---|
| Cần hạ tầng | máy chủ web | không | chuỗi |
| Xoay khóa | có | không | có |
| Gốc tin cậy | DNS + TLS | chính khóa | đồng thuận của chuỗi |

## Privacy

Chuẩn có hẳn các mục: giữ dữ liệu cá nhân ngoài DID document, rủi ro tương quan qua DID và qua tài liệu, và **herd privacy**.

- DID dùng lại ở nhiều nơi là một mã định danh chung để liên kết bạn. Cách phổ biến là dùng DID theo cặp (pairwise): mỗi quan hệ một DID.
- DID document thường công khai, có khi nằm vĩnh viễn trên chuỗi. Đặt tên, email hay ảnh vào đó là không xóa được.
- `service` endpoint cũng làm lộ: một URL hộp thư riêng là đủ để nhận ra người.

## Check yourself

- Issuer ký VC bằng một khóa chỉ nằm trong `authentication`. Verifier nên chấp nhận không?
- Vì sao `did:key` không cần resolver qua mạng, và vì sao vì thế mà không thu hồi được?
- Kẻ tấn công chiếm tên miền `example.com`. Điều gì xảy ra với `did:web:example.com` và các credential nó đã ký?
