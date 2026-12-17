## What it is

Lĩnh vực hỏi: làm sao để hệ thống AI ngày càng mạnh vẫn làm đúng điều con người muốn, kể cả khi bị tấn công, khi gặp tình huống lạ, hoặc khi chính nó có động cơ để không làm vậy.

## Core idea

Nên tách ba câu hỏi, vì mỗi câu cần một loại công cụ khác nhau:

| Câu hỏi | Tên thường gọi | Ví dụ thất bại |
|---|---|---|
| Có người lạm dụng nó? | misuse, jailbreak | lách bộ lọc để lấy hướng dẫn nguy hiểm |
| Nó có hiểu đúng mục tiêu? | alignment | tối ưu thước đo thay vì ý định |
| Ta có đo được nó không? | evaluation, oversight | cư xử khác khi biết đang bị kiểm tra |

Câu thứ ba giống hệt bài toán trong testing: kiểm thử chỉ cho thấy **có** lỗi, không chứng minh được **không có** lỗi. Nếu một hành vi xấu chỉ xuất hiện với xác suất $10^{-5}$ mỗi câu hỏi, thì $10\,000$ câu thử đều sạch với xác suất $(1 - 10^{-5})^{10000} \approx 90\%$. Ngoài đời, với một triệu câu hỏi mỗi ngày, nó xảy ra khoảng 10 lần một ngày.

## Security and blockchain link

- Dân security có sẵn thứ lĩnh vực này cần: threat model rõ ràng, kẻ tấn công thích nghi, phòng thủ nhiều lớp, quyền tối thiểu.
- **Sandbox và capability control** cho AI là chuyện OS isolation: xem lesson đó.
- **Backdoor trong mô hình** là supply-chain attack: bạn tải trọng số từ ai, và lấy gì chứng minh nó được huấn luyện như lời họ nói?

## Question to keep in mind

Khi đọc một kết quả an toàn, hỏi như với mọi paper security: kẻ tấn công được phép làm gì, và điều gì xảy ra khi họ biết cơ chế phòng thủ?
