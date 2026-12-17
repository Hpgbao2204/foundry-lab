## What it is

Cách sinh ảnh, video, âm thanh, và cả cấu trúc protein, bằng việc học gỡ nhiễu từng chút. Phần toán nằm trong lesson *Generating images — diffusion in one formula*. Trang này nói về những gì xảy ra quanh nó.

## Core idea

Ba bước biến ý tưởng gỡ nhiễu thành công cụ dùng được:

1. **Chạy trong latent space.** Ảnh $512 \times 512 \times 3$ có 786 432 số. Nén xuống $64 \times 64 \times 4 = 16\,384$ số, ít hơn 48 lần, rồi khuếch tán ở đó.
2. **Nghe theo prompt.** Mạng được đưa thêm vector của câu mô tả qua attention. Lúc sinh, chạy hai dự đoán (có và không có mô tả) rồi đi **quá** về phía có mô tả: $\hat\varepsilon = \varepsilon_0 + w(\varepsilon_{\text{text}} - \varepsilon_0)$ với $w > 1$. Đó là *classifier-free guidance*.
3. **Ít bước hơn.** Phần lớn nghiên cứu tăng tốc là tìm cách đi từ nhiễu tới ảnh bằng vài bước thay vì hàng trăm.

## Security and blockchain link

- **Deepfake và nguồn gốc nội dung:** phát hiện ảnh giả là cuộc rượt đuổi. Hướng bền hơn là **ký** nội dung thật ở nơi tạo ra nó: đúng bài toán chữ ký số.
- **Watermark:** giấu dấu vết thống kê trong nhiễu ban đầu hoặc trong ảnh. Câu hỏi security là nó có sống sót qua cắt, nén, vẽ lại không, và có bị **giả mạo** không.
- **Ghi nhớ dữ liệu huấn luyện:** có thể trích lại một số ảnh huấn luyện gần như nguyên bản, nhất là ảnh bị lặp.

## Question to keep in mind

"Phát hiện đúng 99%" trên ảnh của mô hình nào? Thử ngay với ảnh từ mô hình **ra đời sau** bộ dữ liệu huấn luyện, và nhớ lại lesson về base rate.
