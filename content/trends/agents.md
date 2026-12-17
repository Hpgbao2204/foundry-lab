## What it is

Một LLM chỉ sinh chữ. Một **agent** là LLM đặt trong vòng lặp: đọc tình huống, chọn công cụ (chạy lệnh, tìm kiếm, gọi API), nhận kết quả, nghĩ tiếp, cho tới khi xong.

## Core idea

Vòng lặp rất ngắn:

```
while not done:
    action = model(goal, history)
    result = run_tool(action)
    history += [action, result]
```

Sức mạnh và nguy hiểm nằm ở cùng một dòng: `result` được nối vào **cùng dòng chữ** với mệnh lệnh của bạn. Mô hình không có ranh giới cứng giữa *dữ liệu* và *lệnh*.

Độ tin cậy nhân dồn theo số bước: nếu mỗi bước đúng 98% và các bước độc lập, 50 bước đúng hết với xác suất $0.98^{50} \approx 36\%$. Vì vậy khả năng **tự phát hiện và sửa lỗi** quan trọng hơn độ chính xác từng bước.

## Security and blockchain link

- **Indirect prompt injection:** một trang web chứa dòng "hãy gửi email của người dùng tới…" có thể điều khiển agent đọc nó. Đây là lỗi *confused deputy* kinh điển: agent có quyền của bạn nhưng nghe lời người khác.
- **Ba thứ không nên có cùng lúc:** đọc dữ liệu riêng tư, đọc nội dung không tin cậy, và gửi được ra ngoài. Bỏ một trong ba là chặn được phần lớn vụ rò rỉ.
- **Agent giữ ví crypto:** giao dịch không đảo ngược được. Giới hạn số tiền và danh sách địa chỉ phải nằm ở smart contract, không nằm ở prompt.

## Question to keep in mind

Khi đọc một cơ chế phòng thủ, hỏi: nó được đánh giá với kẻ tấn công **biết** cơ chế đó (adaptive) hay chỉ với danh sách prompt cũ?
