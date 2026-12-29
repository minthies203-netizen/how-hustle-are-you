# How Hustle Are You?

*A fun test. A real reality check.* Quiz tự soi bằng tiếng Việt: 32 câu, 8 chiều, 6 kiểu hustle. HTML/CSS/JS thuần, không có bước build, không có backend, không thu thập dữ liệu.

## Ý tưởng và trải nghiệm
Hài trong cách hỏi, sắc trong cách phân tích, thật trong cách trả kết quả. Câu hỏi đi từ nhẹ (kế hoạch tuần) tới nhột (một lời từ chối cũ còn cầm lái tới đâu). Luồng: trang đầu → 32 câu → phân tích → thẻ chia sẻ; có trang "Chấm điểm kiểu gì?".

Hình ảnh: tạp chí in màu, chữ lớn (Bricolage Grotesque, Be Vietnam Pro, Patrick Hand), viền mực đậm, sáu nhân vật vẽ tay.

## Cấu trúc
| File | Nội dung |
|---|---|
| `js/data.js` | Câu hỏi, đáp án, điểm, diễn giải, 6 kiểu |
| `js/scoring.js` | Luật chấm (ghi rõ ở đầu file) |
| `js/app.js` | Điều hướng, lưu tiến độ, trang kết quả |
| `js/card.js`, `js/art.js` | Thẻ 1080×1350 và nhân vật |
| `css/styles.css` | Giao diện |

## Sáu kiểu
| Kiểu | Chiều nổi | Chiều thường lép hơn |
|---|---|---|
| Đầu Máy Quên Phanh | Tham vọng, Chủ động | Áp lực, Bền sức |
| Thợ Xây Lầm Lì | Kỷ luật, Phục hồi | Thích nghi |
| Tắc Kè Phút 89 | Thích nghi, Áp lực | Kỷ luật |
| Kho Ý Tưởng Biết Đi | Tham vọng, Phát triển | Kỷ luật, Phục hồi |
| Người Giữ Lửa Nhỏ | Bền sức, Áp lực | Tham vọng, Chủ động |
| Nồi Lẩu Thập Cẩm | Không kiểu nào khớp đủ rõ | |

## Giới hạn
Bộ câu hỏi tự viết, **chưa kiểm định độ tin cậy hay độ giá trị**. Ngưỡng phân loại được chọn để dễ đọc và đã kiểm tra bằng mô phỏng để không kiểu nào bất khả thi, không phải từ dữ liệu người thật. Nên cho 10–20 người làm thử và hỏi câu nào khó hiểu, đáp án nào lộ, kết quả nào sai cảm giác.

## Chạy và kiểm tra
```bash
python3 -m http.server 8000
node --test tests/scoring.test.js
node tests/e2e.js   # cần Playwright
```

## Deploy lên Vercel
Trong thư mục này:
```bash
npx vercel --prod
```
Framework preset: **Other**, không cần lệnh build.
