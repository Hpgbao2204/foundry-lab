Ví của bạn đã giữ một credential (SD-JWT hay mdoc). Một trang web muốn kiểm tra bạn đủ 18 tuổi. Còn thiếu một giao thức: trang web *hỏi* như thế nào, ví *trả* như thế nào, và làm sao để câu trả lời không bị chép sang trang khác. **OpenID for Verifiable Presentations 1.0** (Final, 9/7/2025) là giao thức đó, dựng trên OAuth 2.0. Ví định danh số châu Âu (EUDI Wallet) dùng nó.

## Roles and the idea

- **Verifier**: bên hỏi, đóng vai một OAuth client.
- **Wallet**: bên trả lời, đóng vai authorization server.
- **Holder**: người dùng ví. **Credential Issuer**: bên đã cấp credential (không tham gia lúc trình bày).

Thay vì trả access token như OAuth thường, ví trả một **VP Token** (`response_type=vp_token`) chứa các presentation.

## Authorization Request

Các tham số chính:

| Tham số | Ý nghĩa |
|---|---|
| `client_id` | định danh verifier, dạng `<prefix>:<id>` |
| `response_type` | `vp_token` |
| `nonce` | bắt buộc; số ngẫu nhiên mới cho mỗi yêu cầu |
| `dcql_query` | hỏi credential nào, trường nào (hoặc `scope` trỏ tới truy vấn định sẵn, không dùng cả hai) |
| `response_mode` | `fragment` (mặc định), `direct_post`, `direct_post.jwt`, `dc_api`, `dc_api.jwt` |
| `response_uri` | nơi ví POST câu trả lời (với `direct_post`) |
| `request_uri` | URL để ví tự tải yêu cầu đã ký (Request Object, `typ: oauth-authz-req+jwt`) |
| `state` | bắt buộc khi presentation không gắn khóa holder; ít nhất 128 bit |
| `transaction_data` | dữ liệu giao dịch cần ví ký kèm (ví dụ xác nhận thanh toán) |

### Who is the verifier? Client identifier prefixes

Ví phải biết đang trả lời ai, và hiển thị cho người dùng. Tiền tố của `client_id` nói cách xác thực verifier:

- `redirect_uri:` không xác thực, yêu cầu không được ký.
- `x509_san_dns:` / `x509_hash:` yêu cầu ký bằng khóa của chứng chỉ lá trong header `x5c`; tên DNS hoặc hash chứng chỉ phải khớp.
- `decentralized_identifier:` yêu cầu ký bằng khóa trong DID document của verifier (chương DID).
- `verifier_attestation:`, `openid_federation:` dựa trên bên thứ ba bảo lãnh.
- `origin:` dành riêng cho Digital Credentials API; ví không được nhận tiền tố này trong yêu cầu.
- Không có tiền tố: verifier đã đăng ký trước với ví.

## DCQL: asking for exactly what you need

**Digital Credentials Query Language** là JSON:

```json
{
  "credentials": [{
    "id": "pid",
    "format": "dc+sd-jwt",
    "meta": { "vct_values": ["https://credentials.example.com/identity_credential"] },
    "claims": [
      { "path": ["last_name"] },
      { "path": ["address", "street_address"] }
    ]
  }]
}
```

- `credentials`: mảng các truy vấn, mỗi cái có `id`, `format`, `meta` (theo định dạng), `claims`.
- `path` trỏ vào trường: chuỗi là tên khóa, số là chỉ số mảng, `null` là mọi phần tử. Với mdoc, `path` là đúng hai chuỗi: namespace và tên trường.
- `claim_sets` liệt kê các tổ hợp trường chấp nhận được, ví lấy tổ hợp đầu tiên đáp ứng được.
- `credential_sets` cho phép "credential A **hoặc** B": `options` là danh sách các phương án, `required` cho biết có bắt buộc không.
- `values` lọc theo giá trị, nhưng spec nói verifier không được dựa vào nó để kiểm tra an ninh.
- `require_cryptographic_holder_binding` mặc định `true`.

Định dạng credential: `dc+sd-jwt` (SD-JWT VC), `mso_mdoc` (ISO 18013-5), `jwt_vc_json` và `ldp_vc` (W3C VC).

DCQL thể hiện nguyên tắc **tối thiểu hóa dữ liệu** ngay trong giao thức: verifier chỉ xin `last_name`, ví chỉ mở disclosure tương ứng (chương SD-JWT).

## Response

$$
vp\_token = \{\; \texttt{"pid"} : [\, presentation_1 \,],\; \ldots \}
$$

Khóa của object là `id` trong truy vấn; mỗi giá trị là một mảng presentation (chỉ một phần tử, trừ khi truy vấn đặt `multiple: true`).

- `direct_post`: ví POST form tới `response_uri`.
- `direct_post.jwt`: ví mã hóa toàn bộ câu trả lời thành một **JWE** gửi trong trường `response`, bằng khóa trong `client_metadata.jwks` của verifier; `enc` mặc định A128GCM. Spec nhắc HPKE cho JOSE như một lựa chọn (chương HPKE).

## Binding: why a stolen presentation is useless

Bằng chứng sở hữu khóa phải gắn với **đúng verifier** và **đúng giao dịch**:

| Định dạng | Gắn verifier | Gắn giao dịch |
|---|---|---|
| `dc+sd-jwt` | `aud` của KB-JWT = `client_id` đầy đủ (kể cả tiền tố) | `nonce` của KB-JWT |
| `jwt_vc_json` | `aud` | `nonce` |
| `ldp_vc` | `domain` | `challenge` |
| `mso_mdoc` | `client_id` nằm trong hash `[client_id, nonce, jwkThumbprint, response_uri]` của SessionTranscript | `nonce` nằm trong cùng hash đó |

Với SD-JWT, KB-JWT còn có `sd_hash` (gắn với đúng tập disclosure) và `transaction_data_hashes` nếu có dữ liệu giao dịch. Spec yêu cầu: presentation nào sai `nonce` thì loại cả câu trả lời.

Presentation không gắn khóa holder thì **không có** chống replay; ai chép được là dùng lại được.

## Same-device, cross-device and the browser

- **Same-device:** trang web chuyển hướng sang ví (`openid4vp://` hoặc universal link), ví trả về qua fragment.
- **Cross-device:** trang trên laptop hiện QR chỉ chứa `client_id` và `request_uri`; điện thoại tải yêu cầu, rồi POST câu trả lời tới `response_uri`.
- **Digital Credentials API:** trình duyệt làm trung gian. Giao thức có mã `openid4vp-v1-unsigned`, `openid4vp-v1-signed`, `openid4vp-v1-multisigned`. Trình duyệt cho ví biết origin thật, và `aud` trở thành `origin:https://verifier.example/`. Cách này chặn được trang giả mạo chuyển tiếp yêu cầu của trang thật.

## Security considerations

- **Session fixation (cross-device):** kẻ gian lấy QR của trang thật đưa cho nạn nhân quét, rồi phiên của *kẻ gian* nhận dữ liệu của nạn nhân. Biện pháp: `response_uri` trả về một `redirect_uri` chứa mã bí mật mới (Response Code), và trang chỉ chấp nhận kết quả khi trình được đúng mã đó.
- **Kiểm `state`** ở `response_uri` để bỏ qua các POST không ứng với yêu cầu gần đây.
- **Luôn dùng `client_id` đầy đủ**, kể cả tiền tố, khi so `aud`. Bỏ tiền tố là để hai verifier khác cách xác thực trùng tên.
- Cross-device vẫn bị phishing kiểu "quét QR này": giao thức không biết người cầm điện thoại có đứng trước đúng màn hình không. DC API giảm được rủi ro này nhờ trình duyệt xác nhận origin.

## Check yourself

- Kẻ tấn công nghe được một VP Token gửi cho verifier A. Hắn gửi lại cho verifier B. Kiểm tra nào làm hỏng việc này?
- Vì sao QR cross-device chỉ chứa `request_uri` mà không chứa cả yêu cầu?
- So sánh `aud` trong luồng redirect và trong DC API. Cái nào chống phishing tốt hơn, vì sao?
