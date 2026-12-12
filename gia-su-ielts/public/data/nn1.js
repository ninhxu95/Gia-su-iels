// Ôn thi Ngoại ngữ 1 (K48 Y khoa): link thi thử, 5 Unit, lộ trình 14 buổi, câu nối hội thoại.
// Nội dung từng Unit ở data/nn1-u1.js … nn1-u5.js (gán NN1_U[n]). Định dạng: xem huong-dan/on-thi-nn1.md.

// Thi thử cuối kỳ làm trên web Luyện đề HMTU. Để trống NN1_EXAM_URL thì nút hiện “Đang chuẩn bị”.
const NN1_EXAM_URL = 'https://luyen-de-hmtu.pages.dev/17/';
const NN1_EXAM_NAME = 'Module Ing Lịch · Tiếng Anh 1';

// Mỗi Unit: n, tên tiếng Anh, tên tiếng Việt, 2 điểm ngữ pháp [id, tên], chủ đề đọc, nghe, phát âm.
// id ngữ pháp phải trùng id trong NN1_U[n].grammar.
const NN1_UNITS = [
  {n:1, t:'Lifestyle', vi:'Lối sống',
   gram:[['u1-ps','Hiện tại đơn: nói về thói quen'],['u1-pspc','Hiện tại đơn và hiện tại tiếp diễn']],
   read:'Thiên nhiên và sức khỏe', listen:'Khám sức khỏe', pron:'Từ một âm tiết và nhiều âm tiết'},
  {n:2, t:'Competitions', vi:'Thi đấu',
   gram:[['u2-modal','Động từ chỉ quy tắc: must, have to, can, can\'t, don\'t have to'],['u2-ing','Cách dùng V-ing']],
   read:'Thể thao', listen:'Sở thích', pron:'Âm câm thường gặp'},
  {n:3, t:'Transport', vi:'Giao thông',
   gram:[['u3-comp','So sánh hơn và so sánh nhất'],['u3-mod','Từ bổ nghĩa cho so sánh: much, a bit, far…']],
   read:'Giao thông', listen:'Giao thông', pron:'Ngữ điệu câu hỏi lựa chọn'},
  {n:4, t:'Challenges', vi:'Thử thách',
   gram:[['u4-past','Quá khứ đơn'],['u4-pspc','Quá khứ đơn và quá khứ tiếp diễn']],
   read:'Thử thách trí não', listen:'Kể chuyện, sự kiện đã xảy ra', pron:'Ngữ điệu câu hỏi phản hồi'},
  {n:5, t:'The environment', vi:'Môi trường',
   gram:[['u5-quant','Lượng từ'],['u5-art','Mạo từ a/an/the và khi không dùng mạo từ']],
   read:'Môi trường', listen:'Đặt hàng online', pron:'Ngữ điệu thân thiện'},
];

// Nội dung từng Unit: data/nn1-u1.js … nn1-u5.js gán NN1_U[1] … NN1_U[5].
const NN1_U = {};

// Lộ trình 14 buổi: [tên buổi, việc cần làm, [[nhãn nút, đường dẫn], …]].
// Tiến độ lưu theo số thứ tự buổi (S.nn1.plan[0]…): chỉ thêm vào cuối, không đổi thứ tự.
const NN1_PLAN = [
  ['Unit 1 · Lifestyle (1)','Hiện tại đơn nói về thói quen. Từ vựng lối sống. Phát âm: đếm âm tiết.',
   [['Ngữ pháp','#/nn1/ngu-phap/u1-ps'],['Từ vựng','#/nn1/tu-vung/1'],['Phát âm','#/pron/nn1/1']]],
  ['Unit 1 · Lifestyle (2)','Hiện tại đơn và hiện tại tiếp diễn. Đọc: thiên nhiên và sức khỏe. Nghe: khám sức khỏe.',
   [['Ngữ pháp','#/nn1/ngu-phap/u1-pspc'],['Đọc','#/nn1/doc/1'],['Nghe','#/nn1/nghe/1'],['Nói','#/nn1/noi/1']]],
  ['Medical 1 · Root và combining vowel','Gốc từ chỉ cơ quan, nguyên âm nối o.',
   [['Thuật ngữ Y','#/nn1/y/y1']]],
  ['Unit 2 · Competitions (1)','must, have to, can, can\'t, don\'t have to. Từ vựng thể thao. Phát âm: âm câm.',
   [['Ngữ pháp','#/nn1/ngu-phap/u2-modal'],['Từ vựng','#/nn1/tu-vung/2'],['Phát âm','#/pron/nn1/2']]],
  ['Unit 2 · Competitions (2)','Cách dùng V-ing. Đọc: thể thao. Nghe: sở thích.',
   [['Ngữ pháp','#/nn1/ngu-phap/u2-ing'],['Đọc','#/nn1/doc/2'],['Nghe','#/nn1/nghe/2'],['Nói','#/nn1/noi/2']]],
  ['Medical 2 · Prefix','Tiền tố chỉ vị trí, số lượng, mức độ.',
   [['Thuật ngữ Y','#/nn1/y/y2']]],
  ['Ôn thi nói giữa kỳ','Tình huống Unit 1–2, câu nối hội thoại, bài thi nói thử 6 phút.',
   [['Câu nối','#/nn1/noi/cau-noi'],['Thi nói thử','#/nn1/noi/thu']]],
  ['Unit 3 · Transport (1)','So sánh hơn và so sánh nhất. Từ vựng giao thông. Phát âm: câu hỏi lựa chọn.',
   [['Ngữ pháp','#/nn1/ngu-phap/u3-comp'],['Từ vựng','#/nn1/tu-vung/3'],['Phát âm','#/pron/nn1/3']]],
  ['Unit 3 · Transport (2)','much, a bit, far… với so sánh. Đọc và nghe: giao thông.',
   [['Ngữ pháp','#/nn1/ngu-phap/u3-mod'],['Đọc','#/nn1/doc/3'],['Nghe','#/nn1/nghe/3'],['Nói','#/nn1/noi/3']]],
  ['Medical 3 · Suffix','Hậu tố chỉ bệnh, thủ thuật, chuyên khoa.',
   [['Thuật ngữ Y','#/nn1/y/y3']]],
  ['Unit 4 · Challenges (1)','Quá khứ đơn. Từ vựng thử thách. Phát âm: câu hỏi phản hồi.',
   [['Ngữ pháp','#/nn1/ngu-phap/u4-past'],['Từ vựng','#/nn1/tu-vung/4'],['Phát âm','#/pron/nn1/4']]],
  ['Unit 4 · Challenges (2)','Quá khứ đơn và quá khứ tiếp diễn. Đọc: thử thách trí não. Nghe: kể chuyện.',
   [['Ngữ pháp','#/nn1/ngu-phap/u4-pspc'],['Đọc','#/nn1/doc/4'],['Nghe','#/nn1/nghe/4'],['Nói','#/nn1/noi/4']]],
  ['Unit 5 · The environment','Lượng từ, mạo từ. Đọc: môi trường. Nghe: đặt hàng online. Phát âm: ngữ điệu thân thiện.',
   [['Lượng từ','#/nn1/ngu-phap/u5-quant'],['Mạo từ','#/nn1/ngu-phap/u5-art'],['Từ vựng','#/nn1/tu-vung/5'],['Đọc','#/nn1/doc/5'],['Nghe','#/nn1/nghe/5'],['Phát âm','#/pron/nn1/5'],['Nói','#/nn1/noi/5']]],
  ['Medical 4 · Word building và ôn tập','Tách thành tố thuật ngữ. Ôn sổ lỗi, thi thử cuối kỳ trên Luyện đề HMTU.',
   [['Thuật ngữ Y','#/nn1/y/y4'],['Sổ lỗi','#/progress/gram'],['Thi thử','#/nn1/thi-thu']]],
];

// Câu nối hội thoại cho thi nói: [nhóm, tiếng Anh, nghĩa].
const NN1_PHRASES = [
  ['Mở đầu','Hi! How are you today?','Chào bạn, hôm nay bạn thế nào?'],
  ['Mở đầu','Shall I start?','Mình bắt đầu nhé?'],
  ['Mở đầu','So, what do you think about this?','Vậy bạn nghĩ sao về việc này?'],
  ['Mở đầu','First of all, I think…','Trước hết, mình nghĩ là…'],
  ['Đáp lời','That\'s a good idea.','Ý hay đấy.'],
  ['Đáp lời','I agree with you.','Mình đồng ý với bạn.'],
  ['Đáp lời','Really? That\'s interesting.','Thật à? Thú vị đấy.'],
  ['Đáp lời','I see what you mean, but…','Mình hiểu ý bạn, nhưng…'],
  ['Đáp lời','I\'m not sure about that.','Mình không chắc lắm.'],
  ['Đáp lời','Me too.','Mình cũng vậy.'],
  ['Hỏi lại khi không nghe rõ','Sorry, could you say that again, please?','Xin lỗi, bạn nói lại được không?'],
  ['Hỏi lại khi không nghe rõ','Sorry, could you speak more slowly, please?','Xin lỗi, bạn nói chậm hơn được không?'],
  ['Hỏi lại khi không nghe rõ','Sorry, what does that word mean?','Xin lỗi, từ đó nghĩa là gì?'],
  ['Hỏi lại khi không nghe rõ','Do you mean the bus or the train?','Ý bạn là xe buýt hay tàu hỏa?'],
  ['Hỏi lại khi không nghe rõ','Sorry, did you say Monday or Tuesday?','Xin lỗi, bạn nói thứ Hai hay thứ Ba?'],
  ['Giữ lượt, nối ý','Well, let me think.','À, để mình nghĩ đã.'],
  ['Giữ lượt, nối ý','The reason is that…','Lý do là…'],
  ['Giữ lượt, nối ý','For example,…','Ví dụ,…'],
  ['Giữ lượt, nối ý','Also,…','Ngoài ra,…'],
  ['Giữ lượt, nối ý','What about you?','Còn bạn thì sao?'],
  ['Gợi ý, quyết định','Why don\'t we go by bus?','Sao mình không đi xe buýt nhỉ?'],
  ['Gợi ý, quyết định','How about meeting on Saturday?','Gặp nhau thứ Bảy thì sao?'],
  ['Gợi ý, quyết định','Shall we meet at nine?','Mình gặp lúc chín giờ nhé?'],
  ['Gợi ý, quyết định','OK, so we agree on Saturday.','Vậy là mình thống nhất thứ Bảy nhé.'],
  ['Kết thúc','That sounds great. See you on Saturday!','Nghe hay đấy. Hẹn gặp bạn thứ Bảy!'],
  ['Kết thúc','Thanks for your help.','Cảm ơn bạn đã giúp.'],
  ['Kết thúc','It was nice talking to you.','Rất vui được nói chuyện với bạn.'],
];

// Kịch bản thi nói thử 6 phút (máy đóng vai giám khảo và bạn cặp). Việc C2 soạn; định dạng: huong-dan/on-thi-nn1.md.
const NN1_MOCK = [];
