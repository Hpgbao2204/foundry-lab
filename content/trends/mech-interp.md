## What it is

Mechanistic interpretability là dịch ngược (reverse engineering) mạng neural: không hỏi "mô hình trả lời gì" mà hỏi "bộ phận nào bên trong làm ra câu trả lời đó, bằng thuật toán nào". Nếu bạn từng mở một binary bằng disassembler thì tinh thần y hệt.

## Core idea

Trở ngại chính là **superposition**: mạng nhét nhiều khái niệm hơn số neuron, nên một neuron sáng lên vì nhiều chuyện chẳng liên quan.

Vì sao nhét được? Trong không gian nhiều chiều, có rất nhiều hướng *gần* vuông góc. Ngay trong mặt phẳng cũng thấy ý này: đặt 3 vector cách nhau $120°$, tích vô hướng của hai cái bất kỳ là $\cos 120° = -0.5$. Nếu mỗi lúc chỉ một khái niệm xuất hiện, một ngưỡng (ReLU) là gạt được phần nhiễu âm đó. Ba khái niệm, hai chiều.

Công cụ chính để gỡ ra là **sparse autoencoder**: học một từ điển lớn các hướng, sao cho mỗi lúc chỉ vài hướng hoạt động. Sau đó kiểm chứng bằng can thiệp: tắt hoặc bật một hướng và xem hành vi có đổi đúng như dự đoán.

## Security and blockchain link

- **Tìm backdoor:** một mô hình bị cài hành vi ẩn có thể qua mọi bài test. Nhìn vào bên trong là hy vọng phát hiện khi không biết trigger.
- **Giám sát:** theo dõi các hướng gắn với hành vi nguy hiểm trong lúc mô hình chạy, thay vì chỉ lọc chữ đầu ra.
- **Con dao hai lưỡi:** biết hướng nào chịu trách nhiệm cho việc *từ chối* thì cũng biết cách tắt nó.

## Question to keep in mind

Một lời giải thích đẹp chưa phải lời giải thích đúng. Tác giả có **can thiệp** và dự đoán được kết quả không, hay chỉ đưa ra tương quan và hình ảnh?
