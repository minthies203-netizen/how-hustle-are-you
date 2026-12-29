/* Nội dung quiz. Sửa câu chữ ở đây; luật chấm điểm nằm ở scoring.js. */
(function (root) {
  "use strict";

  // Thứ tự này cố định: scoring.js và biểu đồ đều dựa vào nó.
  var DIMENSIONS = [
    { key: "amb", name: "Tham vọng & động lực", short: "Tham vọng",
      low: "Hiện chưa có đích nào đủ kéo bạn đi. Có thể bạn đang ổn với hiện tại, cũng có thể bạn chưa dám thừa nhận mình muốn gì.",
      mid: "Bạn có muốn, nhưng độ rõ và độ bền của cái muốn đó còn tuỳ hôm, tuỳ việc bạn vừa lướt thấy ai.",
      high: "Bạn biết mình muốn gì và phần lớn là muốn cho chính mình, không chỉ để có cái kể ở mâm cơm.",
      tip: "Viết một câu: “Trong 3 tháng tới mình muốn ___, vì ___.” Nếu vế “vì” chỉ nói về người khác nghĩ gì, viết lại." },
    { key: "ini", name: "Chủ động", short: "Chủ động",
      low: "Bạn thường đợi tín hiệu: được gọi tên, được giới thiệu, hoặc đủ 100% điều kiện. Cơ hội thì hiếm khi đợi cùng.",
      mid: "Bạn bước lên khi tình huống đủ an toàn hoặc khi không còn ai khác. Chủ động có điều kiện.",
      high: "Bạn không chờ phát đề. Thấy việc là đụng tay, thấy cửa là gõ thử.",
      tip: "Mỗi tuần làm một việc không ai yêu cầu và mất dưới 30 phút: gửi một tin nhắn hỏi, nộp một đơn, đề xuất một chỉnh sửa." },
    { key: "dis", name: "Kỷ luật & nhất quán", short: "Kỷ luật",
      low: "Bạn chạy bằng hứng. Hứng về thì làm rất dữ, hứng đi thì kế hoạch ở lại một mình.",
      mid: "Bạn giữ nhịp được khi tuần yên ổn hoặc khi có người nhìn. Gặp tuần lộn xộn là lỏng tay.",
      high: "Việc chán bạn vẫn làm được. Đây là thứ ít hào nhoáng và khó giả vờ nhất.",
      tip: "Chọn đúng một thói quen, thu nhỏ tới mức ngày tệ nhất vẫn làm được (10 phút), và gắn nó vào một giờ cố định." },
    { key: "res", name: "Phục hồi sau thất bại", short: "Phục hồi",
      low: "Cú ngã cũ còn đang cầm lái khá nhiều quyết định mới. Né thì đỡ đau, nhưng cũng đỡ luôn cơ hội.",
      mid: "Bạn đứng dậy được, chỉ là mất thời gian và đôi khi quay lại với một phiên bản dè chừng hơn.",
      high: "Bạn buồn được mà không kẹt lại. Thất bại là chuyện đã xảy ra, không phải bản án về con người bạn.",
      tip: "Sau một lần hỏng, ghi 3 dòng: chuyện gì xảy ra, phần nào trong tay mình, lần sau đổi đúng một điều gì. Ghi xong thì đóng sổ." },
    { key: "gro", name: "Tư duy phát triển", short: "Phát triển",
      low: "Bạn hay coi năng lực là thứ được phát sẵn. Vì vậy góp ý dễ nghe như phán xét, và việc mình dở thì thôi khỏi thử.",
      mid: "Bạn tin mình học được, trừ vài vùng đã tự đóng dấu “không hợp”.",
      high: "Bạn coi “chưa giỏi” là một giai đoạn. Bạn hỏi được cả những câu làm mình trông hơi ngố.",
      tip: "Lần tới nhận góp ý, hỏi đúng một câu trước khi giải thích: “Nếu làm tốt hơn thì nó trông thế nào?”" },
    { key: "ada", name: "Thích nghi", short: "Thích nghi",
      low: "Bạn làm tốt nhất khi luật chơi đứng yên. Tiếc là luật chơi không được hỏi ý kiến bạn trước khi đổi.",
      mid: "Bạn đổi được, sau một đoạn càm ràm hoặc quan sát. Chậm một nhịp nhưng tới nơi.",
      high: "Kế hoạch đổ thì bạn dựng cái khác. Bạn bám vào mục tiêu nhiều hơn bám vào cách làm.",
      tip: "Mỗi khi kế hoạch đổi, viết ra một thứ vẫn giữ nguyên (mục tiêu) và một thứ được phép đổi (cách làm)." },
    { key: "pre", name: "Ứng phó với áp lực", short: "Áp lực",
      low: "Áp lực tới là dễ đứng hình, né, hoặc gồng tới khi trào ra. Cái mệt nhất thường là phần bạn giữ một mình.",
      mid: "Bạn xoay được, nhưng tốn nhiều pin: thức khuya, cáu vặt, hoặc nghĩ vòng vòng.",
      high: "Lúc dồn việc bạn vẫn chọn được cái gì trước, cái gì bỏ, và lúc nào cần gọi người đỡ.",
      tip: "Khi quá tải, chia giấy làm ba cột: phải làm, xin lùi, bỏ. Rồi nhắn cho một người về cột thứ hai." },
    { key: "sus", name: "Hustle bền vững", short: "Bền sức",
      low: "Nhịp hiện tại đang ăn vào giấc ngủ, các mối quan hệ, hoặc cảm giác được phép nghỉ. Đây là khoản vay, sẽ tới hạn.",
      mid: "Bạn biết là phải nghỉ, nhưng nghỉ còn kèm áy náy hoặc chỉ diễn ra khi đã đuối.",
      high: "Bạn giữ được chỗ để thở mà không coi đó là thua. Muốn đi xa thì đây là lợi thế thật.",
      tip: "Đặt trước một “giờ đóng cửa” mỗi ngày và một buổi mỗi tuần không làm gì có ích. Giữ nó như giữ lịch hẹn." }
  ];

  // v = điểm gốc 0..3. Với câu r:true, v đo mức độ của hành vi NGƯỢC chiều và được đảo thành 3 - v.
  function q(dim, text, options, extra) {
    var item = { dim: dim, text: text, options: options.map(function (o) { return { t: o[0], v: o[1] }; }) };
    for (var k in extra || {}) item[k] = extra[k];
    return item;
  }

  var QUESTIONS = [
    q("dis", "Tối Chủ nhật bạn lên kế hoạch tuần rất đẹp. Tới thứ Tư, bản kế hoạch đó đang ở đâu?", [
      ["Được sửa lại cho sát thực tế rồi làm tiếp", 3], ["Mấy việc dễ xong rồi, việc khó dời qua thứ Sáu", 1],
      ["Vẫn chạy, hơi xộc xệch nhưng chạy", 2], ["Mất tích. Kế hoạch đẹp, tiếc là cái tuần không đọc", 0]],
      { note: "Khởi động nhẹ. Chưa ai phán xét gì đâu." }),
    q("amb", "Họ hàng hỏi: “Thế 5 năm nữa tính làm gì?” Trong đầu bạn hiện ra…", [
      ["Vài hướng đang thử, chưa chốt nhưng biết mình thử gì", 2], ["“Giàu”. Phần còn lại đang tải", 1],
      ["Một hình ảnh khá cụ thể, chỉ là không muốn kể ở mâm cơm", 3], ["Mong câu hỏi trôi qua. 5 tuần nữa còn chưa biết", 0]]),
    q("ini", "Nhóm chat hỏi: “Ai nhận phần này được nhỉ?” Mười phút rồi chưa ai trả lời.", [
      ["Chờ thêm chút, không ai nhận thì mình nhận", 2], ["Nhận luôn nếu làm được, không thì gợi ý người hợp", 3],
      ["Chỉ lên tiếng khi bị tag đích danh", 1], ["Thả một cái tim để chứng minh mình còn sống", 0]]),
    q("pre", "Còn 3 tiếng tới deadline, việc mới xong một nửa.", [
      ["Lao vào làm, vừa làm vừa hoảng, cuối cùng vẫn nộp", 1], ["Mở file, nhìn file, mở điện thoại cho bình tĩnh", 0],
      ["Chia 3 tiếng thành từng khúc rồi làm từng khúc", 2], ["Giữ phần bắt buộc, báo trước phần sẽ không kịp", 3]]),
    q("gro", "Sếp hoặc thầy cô góp ý bài của bạn. Nói đúng, nhưng cái giọng thì không ai muốn nghe.", [
      ["Giọng vậy thì nội dung cũng cho qua luôn", 0], ["Khó chịu trước, tối về ngẫm lại và lấy phần đúng", 2],
      ["Hỏi lại: “Chỗ nào chưa ổn, ổn thì trông thế nào ạ?”", 3], ["Gật đầu. Trong đầu đang soạn bản phản biện 12 trang", 1]]),
    q("ada", "Cả nhóm chuyển sang công cụ mới, đúng lúc bạn vừa rành cái cũ.", [
      ["Lén dùng cái cũ tới khi bị phát hiện", 0], ["Học đúng mấy nút cần dùng, đủ sống", 2],
      ["Càm ràm một tuần rồi cũng quen", 1], ["Nghịch thử ngay xem nó làm được trò gì", 3]]),
    q("res", "Bạn trượt một thứ đã chuẩn bị khá lâu: học bổng, công việc, dự án. Một tuần sau…", [
      ["Xem mình hụt ở đâu, tính lượt khác hoặc đường khác", 3], ["Né hết những gì liên quan, kể cả cơ hội tương tự", 0],
      ["Vẫn buồn, nhưng đã sinh hoạt và làm việc lại bình thường", 2], ["Đi nói với mọi người là “thật ra cũng không thích lắm”", 1]]),
    q("sus", "11 giờ đêm, một tin nhắn công việc không gấp nhảy lên.", [
      ["Trả lời ngay, không thì nằm cũng nghĩ", 0], ["Nhắn lại một câu ngắn rồi đi ngủ", 2],
      ["Không bấm vào, nhưng nghĩ về nó tới lúc ngủ", 1], ["Để sáng mai. Nó không gấp, mình thì cần ngủ", 3]]),
    q("amb", "Lướt thấy người quen thăng chức, mở tiệm, đi du học. Chuyện gì xảy ra tiếp theo?", [
      ["Chúc mừng, ghen nhẹ 30 giây rồi quay lại việc của mình", 1], ["Hỏi họ làm cách nào, vì nó trúng thứ mình vốn đang muốn", 0],
      ["Đăng ký luôn một khoá học lúc 1 giờ sáng", 2], ["Tự nhiên muốn đúng cái đó, dù hôm qua chưa hề nghĩ tới", 3]],
      { r: true }),
    q("dis", "Kiểm kê thật lòng: có bao nhiêu thứ “bắt đầu rất hăng” đang đắp chiếu? App học tiếng, thẻ tập, khoá online, sổ planner…", [
      ["Một hai món, còn lại vẫn chạy", 1], ["Đủ để mở bảo tàng", 3],
      ["Gần như không. Làm thì làm tới, dừng thì dừng hẳn hoi", 0], ["Kha khá, nhưng mình tin sẽ quay lại. Một ngày nào đó", 2]],
      { r: true, note: "Câu 10. Từ đây bắt đầu hơi nhột." }),
    q("ini", "Có một chỗ rất bất tiện ở công ty hay ở lớp, ai cũng đang chịu đựng.", [
      ["Thử sửa một phần trong tầm tay rồi rủ người khác xem", 3], ["Tự chế đường vòng cho riêng mình là xong", 1],
      ["Đề xuất với người có quyền sửa", 2], ["Than cùng mọi người. Than tập thể cũng là gắn kết", 0]]),
    q("gro", "Bạn thử một việc mới và dở thật sự. Giọng nói trong đầu bảo…", [
      ["“Thử thêm vài lần, vẫn vậy thì tính”", 2], ["“Lần đầu mà. Nhưng dở cụ thể ở khúc nào?”", 3],
      ["“Thôi làm cái mình giỏi cho lành”", 1], ["“Chắc mình không có khiếu vụ này”", 0]]),
    q("sus", "Được nghỉ trọn một ngày. Cảm giác “mình đang phí thời gian” ghé thăm lúc nào?", [
      ["Thỉnh thoảng ghé, mình kệ nó và nghỉ tiếp", 1], ["Giữa chiều, rồi mở laptop “check chút thôi”", 2],
      ["Từ lúc mở mắt. Nghỉ mà như đang trốn nợ", 3], ["Hiếm lắm. Đã nghỉ là nghỉ", 0]],
      { r: true }),
    q("res", "Bạn đang trình bày thì bị hỏi một câu và đứng hình trước cả phòng. Tối đó…", [
      ["Tua lại 47 lần, lần nào mình cũng ngơ hơn lần trước", 1], ["Tua lại một lần để soạn câu trả lời, rồi đi ăn", 3],
      ["Quyết định lần sau nhường người khác trình bày", 0], ["Kể cho đứa bạn, cười một trận thấy đỡ hẳn", 2]]),
    q("ada", "Thứ bạn chuẩn bị kỹ bị đổi 180 độ vào phút chót.", [
      ["Làm theo, nhưng mất hứng nguyên buổi", 0], ["Hỏi vì sao đổi, rõ rồi mới chỉnh", 2],
      ["Bực 5 phút rồi dựng phương án mới", 3], ["Cố giữ kế hoạch cũ, được khúc nào hay khúc đó", 1]]),
    q("amb", "Giả sử đạt được mục tiêu hiện tại mà không ai biết, không ai khen. Bạn còn muốn nó không?", [
      ["Còn, nhưng lửa chắc giảm một nửa", 2], ["Ơ… để nghĩ. Câu này hơi ác", 1],
      ["Giờ mình chưa có mục tiêu nào rõ để mà hỏi", 0], ["Còn. Mình muốn nó vì chính nó", 3]],
      { note: "Không cần trả lời cho đẹp. Không ai xem đâu." }),
    q("pre", "Một tuần mọi thứ dồn cùng lúc. Người ngoài sẽ thấy bạn…", [
      ["Liệt kê ra: cái nào làm trước, cái nào xin lùi", 3], ["Đụng mỗi việc một tí, không xong việc nào", 0],
      ["Tắt chế độ giao tiếp, cắm đầu làm tới khi xong", 2], ["Cáu đúng vào những người chẳng liên quan", 1]]),
    q("dis", "Một việc quan trọng, chán kinh khủng, deadline còn xa. Số phận của nó?", [
      ["Nằm trong to-do list đủ lâu để thành người nhà", 0], ["Làm khi có hứng, mà hứng thì ghé bất chợt", 1],
      ["Được xếp một khung giờ cố định và gặm dần", 3], ["Hứa với ai đó trước để khỏi đường lùi, rồi làm", 2]]),
    q("ini", "Một cơ hội bạn thích đang mở đơn, nhưng bạn mới đáp ứng khoảng 60% yêu cầu.", [
      ["Lưu bài lại và ngắm tới khi hết hạn", 2], ["Nộp thử, chỗ còn thiếu thì nói thẳng", 0],
      ["Đợi khi nào đủ 100% đã", 3], ["Hỏi người trong cuộc xem 60% có đáng nộp không", 1]],
      { r: true }),
    q("sus", "Để chạy theo mục tiêu, thứ gần đây bị bạn cắt đầu tiên là…", [
      ["Bớt chính cái mục tiêu, để cả mình lẫn nó sống lâu hơn", 3], ["Người thân, bạn bè. Họ sẽ hiểu (hy vọng vậy)", 1],
      ["Vài thú vui, còn giấc ngủ và người quan trọng vẫn giữ", 2], ["Giấc ngủ. Ngủ để sau", 0]]),
    q("res", "Chuỗi thói quen tốt bạn đang giữ vừa bị đứt.", [
      ["Đợi thứ Hai hoặc đầu tháng cho đẹp đội hình", 1], ["Hôm sau làm tiếp y như cũ", 2],
      ["Đứt rồi thì thôi. Hoàn hảo hoặc không gì cả", 0], ["Làm lại bản nhẹ hơn để dễ bắt nhịp", 3]]),
    q("gro", "Người vào sau bạn giờ làm tốt hơn bạn.", [
      ["Chắc nhờ may, hoặc được ưu ái", 0], ["Hỏi thẳng: “Chỉ mình cách làm với”", 3],
      ["Chuyển qua đua ở khoản mình mạnh hơn", 1], ["Lặng lẽ quan sát và học lỏm", 2]]),
    q("amb", "Mục tiêu của bạn bắt đầu đòi trả giá thật: thời gian, tiền, và một ít sĩ diện.", [
      ["Chợt nhận ra mình cũng không cần nó đến thế", 0], ["Làm bản nhỏ hơn trước, miễn là nó còn sống", 2],
      ["Tính xem trả được tới đâu rồi làm tiếp", 3], ["Vẫn muốn lắm, nên chuyển sang “để năm sau”", 1]]),
    q("pre", "Đêm trước một việc lớn: phỏng vấn, thi, pitching.", [
      ["Xong phần mình kiểm soát được thì đi ngủ", 3], ["Trằn trọc, nhưng đã có sẵn vài phương án", 2],
      ["Né nghĩ tới nó bằng mọi giá, xem phim tới khuya", 0], ["Ôn tới 3 giờ sáng cho tâm an, sáng ra não tắt máy", 1]]),
    q("ada", "Cách làm từng giúp bạn thắng giờ không còn ăn thua.", [
      ["Vẫn cách đó, nhưng làm mạnh tay hơn", 1], ["Thử cách khác, chấp nhận lóng ngóng lúc đầu", 3],
      ["Hỏi người đang làm tốt rồi chỉnh từng chút", 2], ["Chờ mọi thứ quay về như trước", 0]],
      { note: "Gần về đích. Mấy câu sau đừng trả lời theo phản xạ." }),
    q("dis", "Bạn tự hứa một việc. Không ai biết, không ai kiểm tra.", [
      ["Làm được khi tuần nhẹ, tuần nặng thì huỷ", 1], ["Làm được, nếu nó đã thành giờ giấc cố định", 2],
      ["Hứa với bản thân là loại hợp đồng dễ huỷ nhất", 0], ["Đã hứa là khả năng cao mình làm", 3]]),
    q("ini", "Bạn muốn bước vào một lĩnh vực mới mà chẳng quen ai trong đó.", [
      ["Nhắn thẳng người lạ trong ngành, bị bơ thì nhắn người khác", 3], ["Tự làm một thứ nhỏ để có cái mà đưa ra", 2],
      ["Đọc, xem, lưu rất nhiều, chờ lúc đủ tự tin", 1], ["Chờ có ai quen giới thiệu rồi tính", 0]]),
    q("res", "Một lần bị từ chối ngày xưa còn điều khiển quyết định của bạn tới mức nào?", [
      ["Làm mình cẩn thận hơn, nhưng vẫn làm", 1], ["Vẫn làm, mà làm nửa vời để lỡ hỏng còn có cớ", 2],
      ["Nó là kỷ niệm, không phải biển cấm", 0], ["Nhiều. Thấy tình huống giống vậy là lùi", 3]],
      { r: true }),
    q("gro", "“Tính mình xưa giờ vậy rồi.” Bạn xài câu này cỡ nào?", [
      ["Khá thường, nhất là khi bị nhắc tới lần thứ ba", 2], ["Với vài chuyện mình đã thử đổi mà chưa được", 1],
      ["Đây là câu chốt mọi cuộc tranh luận", 3], ["Hiếm. Mình hay nói “hiện giờ mình đang vậy”", 0]],
      { r: true }),
    q("ada", "Bước vào một môi trường lạ, bạn cần “chuẩn bị tinh thần” bao lâu mới nhập cuộc?", [
      ["Gần như không. Vào rồi tính", 0], ["Đủ lâu để mấy cơ hội đầu tiên trôi mất", 3],
      ["Quan sát một lúc rồi nhảy vào", 1], ["Khá lâu. Phải nắm hết luật ngầm mới dám nhúc nhích", 2]],
      { r: true }),
    q("pre", "Lúc đang căng nhất, chuyện gì diễn ra bên trong?", [
      ["Tự tiêu hoá, tới khi trào ra thì khá ồn", 2], ["Nói với ai đó hoặc viết ra để gỡ từng mối", 0],
      ["Đi ăn, đi bộ, chợp mắt cho hạ nhiệt rồi quay lại xử", 1], ["“Mình ổn”. Câu nói dối mình dùng nhiều nhất", 3]],
      { r: true }),
    q("sus", "Câu cuối. Cái nhịp bạn đang sống, giữ thêm 2 năm nữa được không?", [
      ["Được, nếu đừng có thêm biến nào", 2], ["Không chắc. Đang chạy bằng pin dự phòng", 0],
      ["Được, vì mình có chừa chỗ để thở", 3], ["Được chứ, vì hiện mình cũng chưa chạy mấy", 1]],
      { note: "Trả lời xong câu này là có kết quả." })
  ];

  var ARCHETYPES = {
    engine: {
      name: "Đầu Máy Quên Phanh", color: "#ff6a1f",
      oneLiner: "Đạp ga rất giỏi. Còn phanh thì để tính sau.",
      card: "Muốn là làm, làm là tới. Người duy nhất hay bị bạn bỏ lại phía sau là chính bạn.",
      summary: "Tham vọng rõ, ra tay nhanh. Phần giữ sức đang tụt lại so với phần lao lên.",
      motivation: "Tiến lên. Đứng yên khiến bạn bứt rứt hơn cả mệt.",
      patterns: ["Nhận việc trước, kiểm tra lịch sau.", "Xong một mục tiêu là dựng ngay cái mới, chưa kịp mừng.", "Nghỉ thường chỉ xảy ra khi cơ thể ép."],
      strengths: ["Khởi động được những thứ người khác còn đang bàn.", "Không ngại đi trước khi đường chưa rõ.", "Kéo được cả nhóm chuyển động."],
      blind: ["Dễ coi mệt mỏi là bằng chứng mình đang cố đủ.", "Có thể sốt ruột với người đi nhịp chậm hơn.", "Khó phân biệt việc quan trọng với việc chỉ tạo cảm giác tiến bộ."],
      pressure: "Tăng tốc. Cách này hiệu quả trong ngắn hạn, nên bạn càng khó bỏ.",
      ambition: "Tham vọng là nhiên liệu, và đôi khi cũng là thứ cầm lái.",
      myth: "Bạn tưởng mình chịu được áp lực giỏi. Có thể bạn chỉ giỏi phớt lờ tín hiệu báo mệt.",
      tips: ["Trước khi nhận việc mới, chỉ ra việc nào sẽ bỏ xuống.", "Đặt điểm dừng trước khi bắt đầu: làm tới đâu thì gọi là đủ.", "Hỏi một người thân: dạo này ở cạnh mình thế nào?"]
    },
    builder: {
      name: "Thợ Xây Lầm Lì", color: "#3b3bf5",
      oneLiner: "Không ồn ào. Chỉ là tháng nào nhà cũng cao thêm một tầng.",
      card: "Bạn thắng bằng sự có mặt đều đặn. Việc chán tới đâu cũng có ngày bị bạn làm xong.",
      summary: "Kỷ luật và sức bật sau cú ngã là xương sống của bạn. Đổi hướng thì không phải sở trường.",
      motivation: "Sự chắc chắn: làm đều thì sẽ ra hình ra dạng.",
      patterns: ["Thích quy trình, lịch cố định, việc có đầu có cuối.", "Vấp thì làm lại, ít than.", "Cân nhắc lâu trước khi đổi cách làm đang quen."],
      strengths: ["Giữ lời, đặc biệt ở đoạn giữa nhàm chán.", "Người khác yên tâm giao việc dài hơi.", "Tiến bộ tích luỹ, khó bị cuốn theo trào lưu."],
      blind: ["Có thể xây rất kiên trì trên một mảnh đất không còn hợp.", "Coi đổi kế hoạch là thiếu nghiêm túc.", "Làm tốt trong im lặng rồi buồn vì không ai thấy."],
      pressure: "Bám vào lịch và việc trong tay. Vững, trừ khi chính cái lịch bị đảo lộn.",
      ambition: "Bạn ít nói về ước mơ lớn. Tham vọng của bạn nằm trong những việc lặp lại.",
      myth: "Bạn tưởng mình “không tham vọng lắm” vì không nói to. Sự bền bỉ lâu dài cũng là một dạng muốn rất nhiều.",
      tips: ["Mỗi quý hỏi lại: mình còn muốn toà nhà này không?", "Thử một cách làm mới ở việc rủi ro thấp, trong hai tuần.", "Chủ động kể ra mình đã làm được gì. Đó là thông tin, không phải khoe."]
    },
    chameleon: {
      name: "Tắc Kè Phút 89", color: "#0f9d6e",
      oneLiner: "Kế hoạch có thể vỡ. Bạn thì không.",
      card: "Luật đổi lúc nào bạn đổi màu lúc đó. Người ta còn đang sốc, bạn đã có phương án B.",
      summary: "Linh hoạt và giữ được đầu lạnh. Việc cần lặp lại đều đặn thì kém hấp dẫn hơn hẳn.",
      motivation: "Được xoay xở. Bài toán mới làm bạn tỉnh, việc cũ làm bạn buồn ngủ.",
      patterns: ["Làm tốt nhất khi tình huống đang sống động.", "Chuẩn bị vừa đủ, tin vào khả năng ứng biến.", "Hay đổi cách làm trước khi cách cũ kịp ra quả."],
      strengths: ["Gỡ rối nhanh khi người khác đứng hình.", "Vào môi trường lạ không mất nhiều thời gian.", "Ít dính chặt vào cái tôi của kế hoạch ban đầu."],
      blind: ["Cứu được phút cuối nhiều lần nên tưởng không cần làm sớm.", "Người làm chung có thể mệt vì phải chạy theo.", "Kỹ năng cần tích luỹ lâu dễ bị bỏ dở."],
      pressure: "Bình tĩnh và xoay. Áp lực ngắn là sân nhà; áp lực âm ỉ kéo dài thì khó chịu hơn.",
      ambition: "Bạn giữ nhiều cửa mở. Lợi cho cơ hội, hại cho chiều sâu nếu không chốt cửa nào.",
      myth: "Bạn tưởng mình làm tốt là nhờ áp lực. Có khả năng áp lực chỉ là thứ duy nhất khiến bạn bắt đầu.",
      tips: ["Chọn một kỹ năng và cam kết 90 ngày, chán cũng không đổi.", "Tự đặt deadline giả và gửi bản nháp cho người khác đúng hạn đó.", "Nói trước với đồng đội bạn sẽ chốt cái gì và khi nào."]
    },
    dreamer: {
      name: "Kho Ý Tưởng Biết Đi", color: "#d62f8a",
      oneLiner: "Muốn làm nên chuyện. Đang có sẵn mười hai chuyện.",
      card: "Đầu lúc nào cũng có dự án mới sáng loáng. Mấy dự án cũ gửi lời hỏi thăm.",
      summary: "Muốn nhiều và học hăng. Đoạn giữa dài, chán, hay bị chê là chỗ dễ rơi.",
      motivation: "Khả năng. Cảm giác “mình có thể trở thành người như thế”.",
      patterns: ["Bắt đầu rất nhanh, nghiên cứu rất kỹ.", "Gặp đoạn khó thì một ý tưởng mới xuất hiện đúng lúc.", "Học được nhiều, hoàn thành ít hơn số đã mở."],
      strengths: ["Thấy hướng đi người khác chưa thấy.", "Tò mò, chịu học, không ngại làm người mới.", "Truyền hứng khởi cho người xung quanh."],
      blind: ["Nhầm lên kế hoạch với tiến độ.", "Một lần bị chê có thể đủ để “chuyển sang cái khác hay hơn”.", "Tự trách nhiều nhưng ít đổi cách làm."],
      pressure: "Tìm lối thoát bằng khởi đầu mới. Đỡ ngộp ngay, nhưng việc cũ vẫn nằm đó.",
      ambition: "Lớn và thật. Thứ còn thiếu là một đường ống dẫn nó xuống việc hằng ngày.",
      myth: "Bạn tưởng vấn đề là mình chưa tìm đúng đam mê. Nhiều khả năng là chưa ở lại đủ lâu sau khi hết hứng.",
      tips: ["Một dự án chính duy nhất. Ý mới ghi vào sổ chờ, 30 ngày sau mới xét.", "Định nghĩa bản “xong, xấu cũng được” và nộp nó.", "Tìm một người hỏi tiến độ mỗi tuần."]
    },
    keeper: {
      name: "Người Giữ Lửa Nhỏ", color: "#8a5a00",
      oneLiner: "Không cháy đùng đùng. Cũng không cháy rụi.",
      card: "Bạn biết pin của mình có hạn và xài nó có tính toán. Người khác gọi là chill, bạn gọi là còn sống.",
      summary: "Giữ sức và giữ đầu lạnh tốt. Phần tự đẩy mình ra khỏi vùng quen còn nhẹ tay.",
      motivation: "Một cuộc sống chịu được về lâu dài, trong đó công việc là một phần chứ không phải tất cả.",
      patterns: ["Có ranh giới và ít áy náy về nó.", "Chọn việc vừa sức, ít ôm đồm.", "Đợi thời điểm ổn thỏa rồi mới bước."],
      strengths: ["Đi đường dài mà ít hỏng hóc.", "Là chỗ bình tĩnh khi người khác đang rối.", "Biết thế nào là đủ."],
      blind: ["Có lúc “giữ sức” là tên lịch sự của né việc khó.", "Cơ hội có hạn chót có thể trôi trong lúc đợi sẵn sàng.", "Ít nói ra mình muốn gì nên người khác tưởng bạn không muốn."],
      pressure: "Hạ nhiệt, chia nhỏ, từ chối bớt. Một kỹ năng nhiều người phải trả giá mới học được.",
      ambition: "Có thể rất rõ mà không ồn. Cũng có thể đang để trống. Điểm Tham vọng bên dưới cho biết bạn nghiêng bên nào.",
      myth: "Bạn (hoặc người khác) tưởng mình thiếu chí. Làm bền không đồng nghĩa với muốn ít.",
      tips: ["Chọn một thử thách hơi quá tầm, có ngày kết thúc rõ.", "Mỗi tháng tự đề xuất một việc trước khi được giao.", "Phân biệt: mình đang mệt thật, hay đang ngại?"]
    },
    hotpot: {
      name: "Nồi Lẩu Thập Cẩm", color: "#c92a2a",
      oneLiner: "Cái gì cũng có một ít. Vị chủ đạo đang được nêm.",
      card: "Chưa nét nào lấn át nét nào. Bạn đổi vai theo hoàn cảnh hơn là theo một công thức.",
      summary: "Hồ sơ của bạn không nghiêng hẳn về kiểu nào đủ rõ để dán một cái nhãn riêng.",
      motivation: "Tuỳ giai đoạn và tuỳ việc. Hỏi “việc gì” thì câu trả lời sẽ rõ hơn hỏi “người thế nào”.",
      patterns: ["Ở mảng này rất hăng, mảng khác thờ ơ.", "Cách phản ứng phụ thuộc người xung quanh và mức độ bạn quan tâm.", "Khó tự mô tả mình bằng một từ."],
      strengths: ["Không bị khoá trong một kiểu phản ứng.", "Hợp làm việc với nhiều kiểu người.", "Còn nhiều hướng để chọn phát triển."],
      blind: ["Dễ thả trôi vì không có gì “hỏng” rõ ràng.", "Chờ tự nhiên biết mình muốn gì.", "So mình với người có một thế mạnh rất nhọn."],
      pressure: "Mỗi lần một kiểu. Đáng để ghi lại xem cách nào thật sự giúp bạn.",
      ambition: "Đang phân tán hoặc đang chờ một thứ đủ đáng.",
      myth: "Bạn tưởng mình “không có gì đặc biệt”. Bài test 32 câu không đủ để kết luận điều đó.",
      tips: ["Chọn một chiều dưới đây để tập trung trong 6 tuần, chỉ một.", "Ghi lại 3 lần gần đây bạn làm việc quên giờ, tìm điểm chung.", "Làm lại test sau vài tháng, đối chiếu xem gì đổi."]
    }
  };

  // Những cặp chỉ số "đá nhau". when nhận điểm thô 0..12 của từng chiều.
  var TENSIONS = [
    { when: function (s) { return s.amb >= 9 && s.dis <= 5; }, title: "Muốn lớn, làm lẻ", text: "Đích thì xa, bước chân thì theo hứng. Khoảng cách giữa hai thứ này dễ biến thành cảm giác vô dụng, dù vấn đề nằm ở nhịp làm chứ không ở năng lực." },
    { when: function (s) { return s.dis >= 9 && s.sus <= 5; }, title: "Kỷ luật đang quay sang cắn chủ", text: "Bạn giữ lịch rất giỏi, kể cả cái lịch đang bào mòn bạn. Hãy cho giấc ngủ được hưởng cùng mức kỷ luật đó." },
    { when: function (s) { return s.ini >= 9 && s.res <= 5; }, title: "Gõ cửa hăng, bị từ chối thì đau lâu", text: "Bạn dám bước ra, nhưng mỗi cú hụt để lại vết khá sâu. Cần một cách hạ cánh, không cần bớt liều." },
    { when: function (s) { return s.amb >= 9 && s.ini <= 5; }, title: "Ước mơ đang chờ lời mời", text: "Bạn muốn rõ ràng nhưng còn đợi ai đó mở cửa. Không ai biết bạn muốn nếu bạn chưa nói hay chưa làm gì cho thấy." },
    { when: function (s) { return s.sus >= 9 && s.amb <= 4; }, title: "Nghỉ rất tốt. Nghỉ để làm gì tiếp?", text: "Giữ sức là điểm mạnh. Câu còn bỏ ngỏ là bạn đang giữ sức cho điều gì. Chưa có câu trả lời cũng được, miễn là bạn chọn điều đó." },
    { when: function (s) { return s.gro >= 9 && s.dis <= 5; }, title: "Học nhiều, luyện ít", text: "Bạn mở lòng với cái mới, nhưng kỹ năng chỉ dính lại khi được lặp. Khoá tiếp theo có thể chưa cần mua." },
    { when: function (s) { return s.pre >= 9 && s.sus <= 4; }, title: "Trông rất ổn, pin thì đang đỏ", text: "Bạn xử lý áp lực gọn gàng nên người khác (và cả bạn) dễ quên là bạn đang chở quá tải." },
    { when: function (s) { return s.res >= 9 && s.ada <= 5; }, title: "Ngã thì đứng dậy, rồi đi lại đúng đường cũ", text: "Sức bật tốt, nhưng thử đổi một điều trước khi làm lại." }
  ];

  var data = { DIMENSIONS: DIMENSIONS, QUESTIONS: QUESTIONS, ARCHETYPES: ARCHETYPES, TENSIONS: TENSIONS };
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.HHData = data;
})(this);
