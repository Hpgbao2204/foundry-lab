## What it is

Dùng LLM để tìm lỗ hổng trong smart contract: đọc code, nêu nghi vấn, và ở các hệ thống mới hơn thì tự viết exploit rồi chạy thử trên một bản fork của chain.

## Core idea

LLM và công cụ phân tích tĩnh bù cho nhau:

| | Công cụ tĩnh | LLM |
|---|---|---|
| Lỗi theo khuôn mẫu (reentrancy, tràn số) | mạnh | khá |
| Lỗi logic ("ai cũng rút được phần của người khác") | hầu như mù | có lúc thấy |
| Báo động nhầm | nhiều nhưng ổn định | nhiều và thay đổi mỗi lần chạy |

Vì vậy kiến trúc hợp lý là **đề xuất rồi kiểm chứng**: LLM đưa giả thuyết, một oracle không biết nói dối (fuzzer, symbolic execution, exploit chạy được) quyết định.

Tính thử giá trị của oracle: một contract có 2 lỗi thật. LLM đưa 50 nghi vấn, trúng cả 2. Precision $\frac{2}{50} = 4\%$: người kiểm toán sẽ bỏ cuộc. Nếu bước kiểm chứng loại 95% nghi vấn sai và giữ cả 2 lỗi thật, còn lại $48 \cdot 0.05 = 2.4$ báo nhầm, precision khoảng $\frac{2}{4.4} \approx 45\%$.

## Security and blockchain link

- Kẻ tấn công dùng cùng công cụ. Contract bất biến và có tiền bên trong, nên lợi thế nghiêng về bên **tìm ra trước**.
- Comment trong code cũng là đầu vào của LLM: một dòng comment khéo viết là prompt injection nhắm vào người kiểm toán tự động.

## Question to keep in mind

Bộ dữ liệu đánh giá có phải các vụ hack **nổi tiếng** mà mô hình đã đọc bài phân tích lúc huấn luyện không? Đó là data leakage. Tìm kết quả trên lỗ hổng công bố **sau** mốc huấn luyện.
