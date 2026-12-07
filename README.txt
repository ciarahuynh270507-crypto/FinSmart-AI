FINSMART AI – PHIÊN BẢN NÂNG CẤP (NGUYÊN MẪU HỌC TẬP)
======================================================

CÁCH CHẠY
1. Giải nén FinSmart_AI_v2.zip.
2. Mở thư mục, mở index.html bằng Chrome, Edge hoặc Safari.
3. Cần kết nối Internet để tải thư viện đọc Excel/Word/PDF từ CDN. Các chức năng còn lại chạy trực tiếp trong trình duyệt.
4. Dữ liệu giao dịch và ngân sách được lưu trong LocalStorage của trình duyệt hiện tại.

CÁC PHẦN ĐÃ BỔ SUNG
- Màn hình thông báo khi vào website với đúng nội dung cảnh báo về mục đích học tập, không kết nối ngân hàng/CCCD/CMND.
- Trợ lý có ba nút: AI phân tích, AI cảnh báo, AI đề xuất; kết quả hiện tại được tạo bằng quy tắc từ dữ liệu, CHƯA phải mô hình AI kết nối API.
- Giao diện đăng nhập/tạo tài khoản; kiểm tra mật khẩu tối thiểu 8 ký tự, chữ hoa, chữ thường, ký tự đặc biệt; OTP demo hiển thị ngay trên màn hình.
- Nút Google OAuth có thông báo chưa cấu hình.
- Lịch sử thu/chi theo tháng và năm; có tên tháng, năm và nhận xét tổng kết.
- Tổng kết tháng và đề xuất kế hoạch tháng tiếp theo.
- Tải Excel, CSV, Word DOCX, PDF, TXT; Excel/CSV có thể chuyển đổi thành giao dịch nếu bảng có các cột Ngày, Nội dung, Loại, Danh mục, Số tiền. PDF/DOCX trích xuất văn bản để tham khảo; tự động tính toán chỉ khả dụng khi dữ liệu có cấu trúc phù hợp.
- Ngân sách theo danh mục và theo tháng; cảnh báo khi dùng từ 80% hoặc vượt giới hạn.
- Thu nhập phân loại cố định/bất thường; thu nhập bất thường có trường ngày dự kiến nhận. Đầu tháng, nguyên mẫu hỏi người dùng liệu thu nhập cố định có thay đổi không khi điều kiện nhắc được kích hoạt.

GIỚI HẠN QUAN TRỌNG – CẦN GHI ĐÚNG TRONG BÀI TIỂU LUẬN
1. Xác thực email/SMS OTP thật chưa được triển khai. OTP trong bản này là mã demo được tạo trong trình duyệt, không gửi email hoặc SMS, không xác minh danh tính và không nên dùng cho tài khoản thật.
2. Google login chưa hoạt động; cần cấu hình Firebase Authentication hoặc Google OAuth với client ID/domain hợp lệ.
3. Muốn xác thực thật cần backend hoặc dịch vụ xác thực (ví dụ Firebase Authentication), quy trình xác minh email/SMS, giới hạn số lần gửi OTP, chống lạm dụng, quản lý phiên và chính sách bảo vệ dữ liệu.
4. Trợ lý hiện là phân tích theo quy tắc/logic minh họa, chưa gọi mô hình AI. Để triển khai AI thật, cần backend trung gian gọi API mô hình; tuyệt đối không nhúng API key trong JavaScript chạy trên trình duyệt.
5. Không có kết nối ngân hàng, không đọc CCCD/CMND, không gửi tệp lên máy chủ. Tệp được xử lý cục bộ trên trình duyệt. Tệp PDF/Word có bố cục phức tạp có thể không trích xuất được đầy đủ.
6. Dữ liệu LocalStorage chỉ tồn tại trên trình duyệt/thiết bị hiện tại; xóa dữ liệu trình duyệt có thể làm mất dữ liệu. Nên xuất/backup khi phát triển phiên bản thật.

CẤU TRÚC
- index.html: giao diện
- style.css: giao diện và bố cục responsive
- script.js: xử lý dữ liệu, biểu đồ, ngân sách, phân tích quy tắc, đọc tệp, luồng demo

DỮ LIỆU
Website có một số giao dịch mẫu để minh họa. Đây không phải dữ liệu khảo sát hay dữ liệu tài chính thực tế. Có thể xóa/sửa/thêm trong mục Giao dịch.


CẬP NHẬT PHIÊN BẢN CHỈNH SỬA
- Đã bỏ trang Giao dịch riêng; có thể xem các giao dịch trong Lịch sử thu chi.
- Thêm giao dịch: chọn Chi tiêu hoặc Thu nhập; nếu chọn Thu nhập sẽ chọn tiếp Thu nhập cố định / Thu nhập bất thường.
- Ngân sách được khóa sau lần lưu đầu tiên của mỗi tháng. Đây là giới hạn của nguyên mẫu, không có chức năng mở khóa.
- Cảnh báo ngân sách hiển thị ở Tổng quan; Phân tích và Đề xuất có khung màu riêng trong Trợ lý.
- Phân tích tệp chỉ xử lý tệp được chọn gần nhất, mỗi lượt chọn một tệp.
- Đăng nhập demo kiểm tra mật khẩu đã đăng ký trên cùng trình duyệt. Chức năng Google OAuth và OTP email/SMS thật vẫn cần cấu hình dịch vụ xác thực.


CẬP NHẬT CHỨC NĂNG PHÂN TÍCH TỆP
- Mỗi tệp tải lên có giới hạn tối đa 20 MB; tệp vượt giới hạn sẽ bị từ chối và hiển thị thông báo.
- Hỗ trợ trích xuất nội dung từ Excel XLS/XLSX, Word DOCX, PDF, PowerPoint PPTX, CSV/TSV, TXT, JSON, Markdown, XML, HTML, LOG và ảnh PNG/JPG/JPEG/WEBP (OCR tiếng Việt + tiếng Anh).
- Nội dung trích xuất có thể xem trước trên trang. Tự động chuyển thành giao dịch chỉ áp dụng cho bảng dữ liệu có cấu trúc phù hợp; các tài liệu/ảnh khác được trích xuất văn bản để tham khảo.
- Các định dạng Word DOC, PowerPoint PPT, PDF scan không có lớp chữ và định dạng nhị phân lạ chưa được bảo đảm nhận diện. PDF scan có thể cần OCR riêng.
- Thư viện đọc tệp được tải từ CDN, vì vậy cần Internet. Tệp được xử lý trong trình duyệt, không gửi lên máy chủ của nguyên mẫu.
- Màn hình thông báo mục đích học tập được hiển thị mỗi lần tải lại/mở website; không lưu trạng thái đã xác nhận.


TỰ NHẬN DIỆN TÊN CỘT
- Bộ nhập CSV/TSV tự chuẩn hóa tên cột: bỏ dấu tiếng Việt, khoảng trắng và ký tự phân cách; không phân biệt chữ hoa/thường.
- Nhận diện nhiều biến thể cho ngày giao dịch, nội dung/mô tả/diễn giải, loại thu chi, danh mục/nhóm, số tiền/giá trị.
- Có thể đọc riêng cột Thu/Income/Credit và Chi/Expense/Debit nếu tệp không dùng một cột Số tiền chung.
- Sau khi tải tệp, website hiển thị các cột đã nhận diện để người dùng kiểm tra trước khi nhập.
\nĐỊNH DẠNG SỐ TIỀN NGÂN SÁCH\n- Ô nhập ngân sách tự chèn dấu chấm phân tách hàng nghìn khi gõ (ví dụ 1000000 hiển thị 1.000.000). Giá trị được chuyển về số nguyên trước khi lưu và tính toán.\n\nCẬP NHẬT GIAO DIỆN NGÂN SÁCH VÀ QUY ƯỚC DỮ LIỆU\n- Ô nhập ngân sách dùng sự kiện input để định dạng ngay khi gõ; giữ vị trí con trỏ theo số chữ số đã nhập và định dạng lại khi rời ô. Ví dụ 1000000 hiển thị 1.000.000.\n- Khung Quy ước dữ liệu tại trang Phân tích tệp được nhấn mạnh bằng nền vàng nhạt, viền vàng đậm và viền trái nổi bật.\n

CẬP NHẬT PHÂN TÍCH TỆP – BẢN SỬA LỖI
- Bộ đọc CSV/TSV xử lý dấu phân cách trong nội dung có dấu ngoặc kép, kể cả dấu phẩy nằm trong tên giao dịch.
- Tự tìm hàng tiêu đề trong 12 dòng đầu; nhận diện thêm các tên cột như Ngày giao dịch, Diễn giải, Thu nhập, Chi tiêu.
- Hỗ trợ bảng dùng cột Số tiền hoặc hai cột Thu nhập/Chi tiêu.
- Chuẩn hóa số tiền có dấu chấm/phẩy, ngày dd/mm/yyyy và ngày dạng yyyy-mm-dd; đọc riêng từng trang tính Excel.
- Nếu không nhận diện được giao dịch, trang sẽ hiển thị nguyên nhân cụ thể để người dùng sửa tên cột hoặc dữ liệu.
