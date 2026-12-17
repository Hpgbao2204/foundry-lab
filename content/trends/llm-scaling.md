## What it is

Một mô hình ngôn ngữ lớn (LLM) được huấn luyện với một nhiệm vụ duy nhất: đoán token tiếp theo. "Scaling" là quan sát rằng khi tăng đồng thời kích thước mô hình, dữ liệu và lượng tính toán, loss giảm **đều đặn và đoán trước được**.

## Core idea

Trong một khoảng rộng, loss theo lượng tính toán $C$ gần như một đường thẳng trên thang log–log:

$$
L(C) \approx L_\infty + k\,C^{-\alpha}
$$

Hệ quả đáng chú ý là lợi ích giảm dần. Nếu $\alpha = 0.05$ thì muốn giảm **một nửa** phần loss còn thừa, cần nhân tính toán với $2^{1/0.05} = 2^{20}$, khoảng một triệu lần. (Số $0.05$ ở đây là để minh họa, không phải số đo.)

Câu hỏi thứ hai là chia ngân sách thế nào giữa *mô hình to hơn* và *nhiều dữ liệu hơn*. Hai bài đầu trong danh sách dưới trả lời khác nhau, và bài sau khiến nhiều nhóm chuyển sang huấn luyện mô hình nhỏ hơn trên nhiều dữ liệu hơn.

## Security and blockchain link

- **Đầu độc dữ liệu:** mô hình học từ web, nên ai viết được lên web là viết được một phần dữ liệu huấn luyện.
- **Ghi nhớ:** mô hình có thể nhả lại nguyên văn dữ liệu nhạy cảm từng xuất hiện nhiều lần.
- **Tập trung quyền lực:** chi phí huấn luyện lớn nghĩa là ít bên kiểm chứng được mô hình. Đây là động lực cho ZKML.

## Question to keep in mind

Khi một bài báo nói mô hình "đột nhiên" có năng lực mới, hãy xem **thước đo**: điểm đúng/sai toàn phần có thể nhảy vọt trong khi xác suất từng bước chỉ tăng từ từ. Nếu mỗi bước đúng với xác suất $p$ và bài cần 10 bước, điểm là $p^{10}$: $0.8^{10} \approx 0.11$ nhưng $0.95^{10} \approx 0.60$.
