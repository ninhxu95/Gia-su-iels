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
  ['Ôn thi nói giữa kỳ','Tình huống Unit 1–2, câu nối hội thoại, bài thi nói thử 6 phút (chọn kịch bản 1: Unit 1–2; kịch bản 2, 3 để dành buổi 14).',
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
  ['Unit 5 · The environment','Lượng từ, mạo từ. Từ vựng môi trường. Đọc: môi trường. Nghe: đặt hàng online.',
   [['Lượng từ','#/nn1/ngu-phap/u5-quant'],['Mạo từ','#/nn1/ngu-phap/u5-art'],['Từ vựng','#/nn1/tu-vung/5'],['Đọc','#/nn1/doc/5'],['Nghe','#/nn1/nghe/5']]],
  ['Medical 4, Unit 5 (nói) và ôn tập','Tách thành tố thuật ngữ. Phát âm, nói Unit 5, thi nói thử kịch bản 2–3. Ôn sổ lỗi, thi thử cuối kỳ trên Luyện đề HMTU.',
   [['Thuật ngữ Y','#/nn1/y/y4'],['Phát âm','#/pron/nn1/5'],['Nói','#/nn1/noi/5'],['Thi nói thử','#/nn1/noi/thu'],['Sổ lỗi','#/progress/gram'],['Thi thử','#/nn1/thi-thu']]],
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

// Kịch bản thi nói thử 6 phút (máy đóng vai giám khảo và bạn cặp), 3 kịch bản.
// Định dạng: {id, t, vi, parts:[{t, vi, turns:[[ai nói, tiếng Anh, nghĩa, gợi ý lượt bạn, mẫu mức 3, mẫu mức 5]]}]}.
// ai nói: 'g' = giám khảo, 'b' = bạn cặp. Gợi ý để '' (và không có mẫu) = máy nói xong là sang lượt máy tiếp, người học không phải trả lời.
// Phần 1 hỏi về bản thân (~2 phút), Phần 2 đóng vai với bạn cặp (~3 phút), Phần 3 giám khảo hỏi mở rộng (~1 phút).
const NN1_MOCK = [
{id:'m1', t:'Lối sống và thể thao', vi:'Thói quen, môn thể thao; đóng vai chọn câu lạc bộ thể thao (Unit 1–2).',
 parts:[
 {t:'Phần 1 · Hỏi về bạn', vi:'Giám khảo hỏi về bản thân và thói quen.', turns:[
  ['g','Good morning. Let\'s start. What is your name, and where are you from?','Chào bạn. Ta bắt đầu nhé. Tên bạn là gì và bạn từ đâu đến?','Nói tên và quê của bạn.',
   'My name is Linh. I am from Hai Phong.','My name is Linh, and I\'m from Hai Phong, a city in the north of Viet Nam. I came to Ha Noi last year to study medicine.'],
  ['g','What do you usually do in the evening?','Buổi tối bạn thường làm gì?','Kể 2 việc, dùng usually hoặc often.',
   'I usually study and watch videos. I sometimes cook dinner.','I usually study for two hours after dinner, and then I watch videos or talk to my family on the phone. At the weekend I often cook with my roommates.'],
  ['g','Do you like sports? Why, or why not?','Bạn có thích thể thao không? Vì sao?','Trả lời có hoặc không, rồi nói vì sao (because).',
   'Yes, I do. I like badminton because it is fun.','Yes, I do, especially badminton, because it\'s fun and I can play with my friends. I don\'t play very well, but it helps me relax after class.'],
  ['g','What are you doing this week?','Tuần này bạn đang làm gì?','Dùng hiện tại tiếp diễn: I\'m studying…',
   'I am studying for a test. I am also going to the library.','This week I\'m studying for my anatomy test, so I\'m going to the library every evening. I\'m not doing much else!']]},
 {t:'Phần 2 · Nói chuyện với bạn cặp', vi:'Cùng bạn cặp chọn một câu lạc bộ thể thao.', turns:[
  ['g','Now, please talk with your partner. Imagine you want to join a sports club at the university. Talk about which club to join and when to go.','Bây giờ hãy nói chuyện với bạn cặp. Tưởng tượng hai bạn muốn vào một câu lạc bộ thể thao ở trường. Hãy bàn xem vào câu lạc bộ nào và đi lúc nào.','','',''],
  ['b','Hi! I want to join a sports club. Which sport do you think is good for us?','Chào! Mình muốn vào một câu lạc bộ thể thao. Bạn nghĩ môn nào tốt cho mình?','Gợi ý một môn và nói vì sao.',
   'I think badminton is good. It is not expensive.','Well, I think badminton is a good choice, because it\'s not expensive and we can play indoors. What do you think?'],
  ['b','Hmm, maybe. But I\'m not very good at sports. Is that a problem?','Ừm, có thể. Nhưng mình không giỏi thể thao lắm. Vậy có sao không?','Động viên bạn cặp.',
   'No, it is not a problem. We can learn together.','No, not at all! Everybody can learn, and the club is for fun. I\'m not very good either, so we can practise together.'],
  ['b','OK! When can we go? I have classes on Monday and Wednesday.','Được! Khi nào mình đi được? Mình có tiết thứ Hai và thứ Tư.','Đề nghị một ngày giờ khác.',
   'Let\'s go on Friday afternoon. Is that OK?','How about Friday afternoon? I finish class at three, so we can go at four o\'clock. Does that work for you?'],
  ['b','Friday is good. Do we need to buy anything first?','Thứ Sáu được. Mình có cần mua gì trước không?','Nói 1–2 thứ cần mua; dùng need to hoặc have to.',
   'We need a racket. We have to wear sports shoes.','We need a racket and some sports shoes. We don\'t have to buy a uniform, I think, but we have to pay a small fee.'],
  ['b','Great. So we agree on Friday at four. See you then!','Tuyệt. Vậy mình thống nhất thứ Sáu lúc bốn giờ. Hẹn gặp bạn!','Chốt lại và chào.',
   'Yes, see you on Friday at four. Bye!','Perfect, so we agree on Friday at four o\'clock. I\'m looking forward to it. See you then!']]},
 {t:'Phần 3 · Câu hỏi mở rộng', vi:'Giám khảo hỏi thêm về chủ đề.', turns:[
  ['g','Thank you. Is it important for students to do sport? Why?','Cảm ơn bạn. Sinh viên có cần chơi thể thao không? Vì sao?','Nêu ý kiến, một lý do và một ví dụ.',
   'Yes, it is important. Sport is good for health.','Yes, I think it is very important, because students sit and study for many hours. For example, a short walk or a game of badminton helps us feel less stressed.'],
  ['g','Do you think young people today are healthier than their parents?','Bạn có nghĩ giới trẻ ngày nay khỏe hơn cha mẹ họ không?','Nói ý kiến, dùng I think… because…',
   'I don\'t think so. Young people use their phones a lot.','I\'m not sure. Young people have more information about health, but they often sit all day and use their phones, so I think they are less active than their parents.'],
  ['g','Thank you. That is the end of the test.','Cảm ơn bạn. Đến đây là hết bài thi.','','','']]}]},
{id:'m2', t:'Giao thông và chuyện đã xảy ra', vi:'Đi lại, kể chuyện cuối tuần; đóng vai chọn phương tiện đi xa (Unit 3–4).',
 parts:[
 {t:'Phần 1 · Hỏi về bạn', vi:'Giám khảo hỏi về việc đi lại và cuối tuần vừa qua.', turns:[
  ['g','Hello. How do you come to university every day?','Xin chào. Hằng ngày bạn đến trường bằng gì?','Nói phương tiện và mất bao lâu.',
   'I come by bike. It takes about twenty minutes.','I usually come by bike because it\'s cheap and quick. It takes about twenty minutes, but when it rains I take the bus.'],
  ['g','Is the traffic in your city busy?','Giao thông ở thành phố bạn có đông không?','Mô tả giờ đông và nói thêm một chi tiết.',
   'Yes, it is. It is very busy in the morning.','Yes, it is, especially at seven in the morning and at five in the afternoon. There are a lot of motorbikes, so it\'s sometimes difficult to cross the road.'],
  ['g','What did you do last weekend?','Cuối tuần trước bạn đã làm gì?','Dùng quá khứ đơn: I went, I met, I visited…',
   'I visited my aunt. We had lunch together.','On Saturday I visited my aunt, and we had lunch together. After that I went to the park with my cousin, and we talked for a long time.'],
  ['g','Did you enjoy it? Why?','Bạn có thích không? Vì sao?','Trả lời Yes, I did hoặc No, I didn\'t, rồi nói vì sao.',
   'Yes, I did. It was a nice day.','Yes, I did. It was a great day because the weather was good and I didn\'t have to study. I felt really relaxed in the evening.']]},
 {t:'Phần 2 · Nói chuyện với bạn cặp', vi:'Cùng bạn cặp bàn cách đi đến một thành phố khác.', turns:[
  ['g','Now, please talk with your partner. Imagine your friend wants to travel to another city. Talk about the best way to go: by bus, by train or by plane.','Bây giờ hãy nói chuyện với bạn cặp. Tưởng tượng một người bạn muốn đi đến thành phố khác. Hãy bàn cách đi tốt nhất: xe buýt, tàu hỏa hay máy bay.','','',''],
  ['b','Hi! I need to go to Da Nang next month. Should I go by train or by plane?','Chào! Tháng sau mình cần đi Đà Nẵng. Mình nên đi tàu hay máy bay?','Chọn một cách và nêu một lý do.',
   'I think the plane is better. It is faster.','I think the plane is better, because it\'s much faster than the train. The train takes about fifteen hours!'],
  ['b','But the plane is more expensive. Is the train a bit cheaper?','Nhưng máy bay đắt hơn. Tàu hỏa có rẻ hơn một chút không?','So sánh giá: cheaper, more expensive.',
   'Yes, the train is cheaper. But it is slower.','Yes, it\'s a lot cheaper, but it\'s also slower and less comfortable. If you book early, the plane is not so expensive.'],
  ['b','That is true. What about the bus? It is the cheapest one.','Đúng vậy. Còn xe buýt thì sao? Đó là cách rẻ nhất.','Nêu một ưu điểm hoặc nhược điểm của xe buýt.',
   'The bus is cheap, but it is not comfortable.','The bus is the cheapest, but I think it\'s the least comfortable, and the road is very long. I don\'t want to take it for such a long trip.'],
  ['b','Last time I travelled by train, I lost my bag. What did you do when you had a problem on a trip?','Lần trước mình đi tàu thì bị mất túi. Bạn đã làm gì khi gặp sự cố trong một chuyến đi?','Kể ngắn một chuyện đã xảy ra (quá khứ đơn). Không nhớ thì tưởng tượng.',
   'Once I missed the bus. I waited for one hour.','Oh no, did you? Once I missed the last bus home, so I called my brother. He came by motorbike and took me home. I was very tired, but it was OK.'],
  ['b','Well, I think I\'ll go by plane. Thanks for your advice!','À, mình nghĩ mình sẽ đi máy bay. Cảm ơn lời khuyên của bạn!','Đồng ý và chúc bạn đi vui.',
   'Good idea. Have a nice trip!','That sounds like a good plan. Book your ticket early and have a great trip. Send me a photo!']]},
 {t:'Phần 3 · Câu hỏi mở rộng', vi:'Giám khảo hỏi thêm về giao thông.', turns:[
  ['g','Thank you. Do you think public transport in your city is good? Why?','Cảm ơn bạn. Bạn có nghĩ giao thông công cộng ở thành phố bạn tốt không? Vì sao?','Nêu ý kiến và một lý do.',
   'No, I don\'t think so. There are not many buses.','I think it\'s getting better, but it\'s still not good enough. There are not many buses in my area, and they are often late, so many people use motorbikes.'],
  ['g','What could we do to reduce traffic in big cities?','Chúng ta có thể làm gì để giảm giao thông ở các thành phố lớn?','Đưa 1–2 gợi ý: We should…',
   'We should use buses more. We should not use cars.','I think we should build more bus lines and make them cheaper. Also, people could ride bikes for short trips, which is good for health too.'],
  ['g','Thank you. That is the end of the test.','Cảm ơn bạn. Đến đây là hết bài thi.','','','']]}]},
{id:'m3', t:'Môi trường và mua sắm', vi:'Gia đình, mua sắm; đóng vai tổ chức ngày dọn vệ sinh ở trường (Unit 5).',
 parts:[
 {t:'Phần 1 · Hỏi về bạn', vi:'Giám khảo hỏi về gia đình, mua sắm và môi trường.', turns:[
  ['g','Good afternoon. Can you tell me about your family?','Chào bạn. Bạn kể về gia đình mình được không?','Nói có mấy người và nghề của một người.',
   'There are four people in my family. My father is a teacher.','There are four people in my family: my parents, my younger brother and me. My father is a teacher and my mother works in a bank.'],
  ['g','What do you do to help the environment?','Bạn làm gì để giúp bảo vệ môi trường?','Kể 1–2 việc: I recycle…, I don\'t use…',
   'I recycle paper. I do not use plastic bags.','I try to recycle paper and bottles, and I take my own bag when I go shopping. I don\'t use plastic bags because they are bad for the environment.'],
  ['g','Do you like shopping online? Why?','Bạn có thích mua sắm online không? Vì sao?','Trả lời có hoặc không, rồi nói vì sao.',
   'Yes, I do. It is easy and fast.','Yes, I do, because it\'s easy and I can compare prices. But sometimes the things look different when they arrive, so I prefer to buy clothes in a shop.'],
  ['g','What was the last thing you bought?','Món cuối cùng bạn mua là gì?','Dùng quá khứ: I bought…',
   'I bought a notebook. It was cheap.','I bought a new notebook for my anatomy class last week. It was quite cheap, and it has a nice blue cover.']]},
 {t:'Phần 2 · Nói chuyện với bạn cặp', vi:'Cùng bạn cặp lên kế hoạch cho Ngày dọn vệ sinh ở trường.', turns:[
  ['g','Now, please talk with your partner. Imagine your class wants to organise a Clean-up Day at the university. Talk about what to do and when.','Bây giờ hãy nói chuyện với bạn cặp. Tưởng tượng lớp bạn muốn tổ chức Ngày dọn vệ sinh ở trường. Hãy bàn xem làm gì và khi nào.','','',''],
  ['b','Hi! Our class wants to have a Clean-up Day. What should we do on that day?','Chào! Lớp mình muốn tổ chức Ngày dọn vệ sinh. Hôm đó mình nên làm gì?','Đề nghị 1–2 việc: We can pick up rubbish…',
   'We can pick up rubbish in the garden. We can also sort the bottles.','We could pick up rubbish in the garden and around the dormitory. After that we can sort the bottles and paper for recycling.'],
  ['b','Good idea. How many students do we need?','Ý hay. Mình cần bao nhiêu sinh viên?','Nói số người, dùng a few, a lot of hoặc enough.',
   'We need about twenty students. That is enough.','I think we need about twenty students. A few people can bring bags, and a lot of people can pick up the rubbish.'],
  ['b','What do we need to bring? There isn\'t much money.','Mình cần mang gì? Không có nhiều tiền.','Nêu đồ cần mang, dùng some hoặc any.',
   'We need some bags and gloves. We don\'t need any machines.','We need some rubbish bags and gloves, and some water to drink. We don\'t need any special things, so it\'s cheap.'],
  ['b','When is the best day? I\'m free on Saturday morning or Sunday afternoon.','Ngày nào là tốt nhất? Mình rảnh sáng thứ Bảy hoặc chiều Chủ nhật.','Chọn một ngày và nói vì sao.',
   'Saturday morning is better. The weather is cooler.','I think Saturday morning is better, because it isn\'t as hot as the afternoon, and more students are free. Is that OK for you?'],
  ['b','OK! I\'ll make a poster and you can tell the class. Is that all right?','Được! Mình sẽ làm áp phích, còn bạn báo với lớp nhé. Được không?','Đồng ý và cảm ơn.',
   'Yes, that is all right. Thank you!','That\'s perfect. I\'ll talk to the class on Monday. Thanks for your help, it\'s going to be a great day!']]},
 {t:'Phần 3 · Câu hỏi mở rộng', vi:'Giám khảo hỏi thêm về môi trường.', turns:[
  ['g','Thank you. Why is it important to protect the environment?','Cảm ơn bạn. Vì sao bảo vệ môi trường là quan trọng?','Nêu ý kiến và một lý do.',
   'It is important because we need clean air.','I think it\'s important because we all need clean air and water to be healthy. If we don\'t look after the environment, life will be difficult for our children.'],
  ['g','What can young people do to use less plastic?','Giới trẻ có thể làm gì để dùng ít nhựa hơn?','Đưa 1–2 gợi ý: They can…',
   'They can bring their own bottle. They can use paper bags.','They can bring their own water bottle and cloth bag every day. They can also tell their friends why plastic is a problem.'],
  ['g','Thank you. That is the end of the test.','Cảm ơn bạn. Đến đây là hết bài thi.','','','']]}]},
];
