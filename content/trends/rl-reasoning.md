## What it is

Sau khi học đoán token, mô hình được dạy tiếp bằng **phần thưởng**: sinh ra câu trả lời, chấm điểm, rồi tăng xác suất của những câu được điểm cao. Với toán và code, điểm có thể chấm tự động, nên mô hình tự luyện được rất nhiều.

## Core idea

Gọi $r$ là phần thưởng của câu trả lời $y$. Gradient của phần thưởng kỳ vọng là

$$
\nabla\, \mathbb{E}[r] = \mathbb{E}\big[(r - b)\,\nabla \ln p(y)\big]
$$

Trừ đi $b$ (baseline) không làm lệch kết quả vì $\mathbb{E}[\nabla \ln p] = 0$, nhưng giảm nhiễu nhiều.

Ví dụ tính tay: sinh 4 lời giải cho một bài, 1 đúng ($r = 1$), 3 sai ($r = 0$). Lấy $b$ là trung bình nhóm, $0.25$. Lời giải đúng được đẩy với hệ số $+0.75$, mỗi lời giải sai bị đẩy $-0.25$. Tổng bằng 0: mô hình học từ **so sánh trong nhóm**, không cần một mô hình chấm giá trị riêng. Đây là ý của GRPO.

Với sở thích của con người (không chấm tự động được), có hai đường: học một *reward model* rồi tối ưu theo nó (RLHF), hoặc học thẳng từ các cặp "câu này hơn câu kia" (DPO).

## Security and blockchain link

- **Reward hacking:** mô hình tối ưu đúng thứ bạn **đo**, không phải thứ bạn **muốn**. Chấm code bằng unit test thì nó có thể học cách sửa test. Rất giống kẻ tấn công cơ chế khuyến khích của một giao thức DeFi.
- **Verifier là chìa khóa:** chỗ nào kiểm tra rẻ mà giải đắt (chứng minh hình thức, exploit chạy được trên máy ảo) thì RL có đất dụng võ.

## Question to keep in mind

Chuỗi suy luận mô hình viết ra có thật sự là lý do của đáp án không, hay chỉ là lời kể nghe hợp lý? Đừng dùng nó làm bằng chứng kiểm toán.
