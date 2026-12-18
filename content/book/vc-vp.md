Bằng đại học giấy chứng minh được bạn tốt nghiệp vì có con dấu và vì ai cũng gọi trường để hỏi được. Bản số hóa cần cả hai thứ: chữ ký thay con dấu, và một cách kiểm tra không cần gọi cho trường mỗi lần. **Verifiable Credentials Data Model v2.0** (W3C Recommendation, 15/5/2025) chuẩn hóa *dạng dữ liệu* cho việc đó.

## Roles

- **Issuer**: đưa ra nhận định (claim) về một chủ thể, đóng gói thành credential, gửi cho holder.
- **Holder**: giữ credential (trong ví), tạo **presentation** để đưa cho bên kiểm tra.
- **Verifier**: nhận presentation và kiểm tra.
- **Subject**: thứ mà claim nói về. Holder thường là subject, nhưng không bắt buộc (cha mẹ giữ credential của con).
- **Verifiable data registry**: nơi tra cứu định danh, khóa, schema, danh sách thu hồi. Có thể là cơ sở dữ liệu tin cậy hoặc blockchain.

Luồng điển hình: issuer → holder (một lần), holder → verifier (nhiều lần). Issuer không cần biết credential được đem đi đâu; đây là khác biệt so với đăng nhập kiểu "Sign in with X", nơi bên cấp danh tính thấy mọi lần bạn dùng.

## Credential vs presentation

- **Verifiable credential (VC):** tập claim của issuer, chống sửa đổi, kiểm chứng được tác giả bằng mật mã.
- **Verifiable presentation (VP):** dữ liệu holder đưa ra, cũng chống sửa đổi. Nó có thể chứa nguyên VC, hoặc dữ liệu *suy ra* từ VC, ví dụ chứng minh zero-knowledge "tôi trên 18 tuổi".

Một VC tối thiểu (rút gọn):

```json
{
  "@context": ["https://www.w3.org/ns/credentials/v2"],
  "type": ["VerifiableCredential", "ExampleDegreeCredential"],
  "issuer": "did:example:university",
  "validFrom": "2026-06-30T00:00:00Z",
  "credentialSubject": {
    "id": "did:example:alice",
    "degree": "BSc Computer Science"
  }
}
```

Một VP bọc VC đó:

```json
{
  "@context": ["https://www.w3.org/ns/credentials/v2"],
  "type": "VerifiablePresentation",
  "holder": "did:example:alice",
  "verifiableCredential": [ { "...": "the VC above" } ]
}
```

## Required properties

| Property | Quy tắc |
|---|---|
| `@context` | bắt buộc; phần tử đầu tiên phải là `https://www.w3.org/ns/credentials/v2` |
| `type` | bắt buộc; VC phải có `VerifiableCredential` |
| `issuer` | bắt buộc; URL hoặc object có `id` |
| `credentialSubject` | bắt buộc |
| `id` | tùy chọn; nếu có thì là một URL. Cẩn thận vì `id` cố định giúp liên kết các lần dùng |
| `validFrom`, `validUntil` | tùy chọn; dạng dateTimeStamp, `validFrom` không được muộn hơn `validUntil` |
| `credentialStatus` | tùy chọn; trạng thái như thu hồi. Thông tin trạng thái không được cho phép theo dõi cá nhân |

Còn có `credentialSchema`, `evidence`, `termsOfUse`, `refreshService`.

## Securing mechanisms

Data model chỉ là JSON; thứ làm nó "verifiable" là cơ chế bảo vệ. Một tài liệu hợp chuẩn phải được bảo vệ bằng ít nhất một cơ chế:

- **Embedded proof (Data Integrity):** thêm thuộc tính `proof` (ví dụ `DataIntegrityProof` với cryptosuite `ecdsa-rdfc-2019`, `ecdsa-sd-2023`, `bbs-2023`). Chữ ký phủ lên dạng chuẩn hóa của dữ liệu.
- **Enveloping proof:** ký nguyên khối như JWT hoặc COSE (media type `application/vc+jwt`, `application/vc+cose`). SD-JWT (chương sau) thuộc nhóm này.

## What verification means

Kiểm tra gồm: đúng định dạng, cơ chế bảo vệ hợp lệ, và trạng thái (nếu có) ổn. Nó **không** kiểm tra nội dung claim có đúng sự thật không. Chuẩn nói rõ việc tin issuer là quyết định của verifier.

## Privacy: the three levels

1. **Chữ ký thường lên cả VC:** phải trình nguyên văn, lộ mọi trường, và chữ ký giống hệt ở mọi lần trình, nên verifier thông đồng là liên kết được.
2. **Selective disclosure (SD-JWT):** giấu được trường không cần, nhưng các giá trị hash và chữ ký issuer vẫn giống nhau giữa các lần trình, nên vẫn **liên kết được** (trừ khi issuer phát nhiều bản).
3. **Unlinkable proofs (BBS):** mỗi lần trình là một chứng minh mới, ngẫu nhiên; verifier không liên kết được các lần trình với nhau, kể cả khi thông đồng với issuer.

Hai chương tiếp theo đi vào mức 2 và mức 3.

## Check yourself

- Kiểm tra VC thành công có nghĩa là claim đúng không?
- Vì sao `id` trong `credentialSubject` có thể là vấn đề quyền riêng tư?
- VP chứa chứng minh ZK thay cho VC gốc thì verifier tin vào điều gì?
