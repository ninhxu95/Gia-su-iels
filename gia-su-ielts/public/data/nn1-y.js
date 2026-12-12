// Ôn thi NN1 · Thuật ngữ Y: bảng root, prefix, suffix và 4 bài (root, prefix, suffix, word building).
// Định dạng: huong-dan/on-thi-nn1.md. Câu trắc nghiệm: [câu, [phương án], chỉ số đáp án đúng, giải thích].
const NN1_MED = {
// [thành tố, nghĩa, ví dụ, nghĩa ví dụ]
roots:[
  ['cardi/o','tim','cardiology','tim mạch học'],
  ['gastr/o','dạ dày','gastritis','viêm dạ dày'],
  ['hepat/o','gan','hepatitis','viêm gan'],
  ['neur/o','thần kinh','neurology','thần kinh học'],
  ['enter/o','ruột (ruột non)','gastroenterology','tiêu hóa học'],
  ['dermat/o','da','dermatitis','viêm da'],
],
prefixes:[
  ['hyper-','trên mức, quá nhiều','hypertension','tăng huyết áp'],
  ['hypo-','dưới mức, quá ít','hypoglycaemia','hạ đường huyết'],
],
suffixes:[
  ['-itis','viêm','gastritis','viêm dạ dày'],
  ['-logy','môn học, chuyên khoa','cardiology','tim mạch học'],
  ['-ectomy','phẫu thuật cắt bỏ','gastrectomy','cắt dạ dày'],
],
// Mỗi bài: id (y1…y4), tên, phần giải thích, thuật ngữ mẫu [thuật ngữ, IPA, tách thành tố, nghĩa từng phần, nghĩa cả từ], 5 câu hỏi.
lessons:[
{id:'y1', t:'Root và combining vowel',
 intro:['Thuật ngữ Y thường ghép từ các thành tố gốc Hy Lạp hoặc Latin: prefix (tiền tố) + root (gốc từ) + suffix (hậu tố).',
        'Root mang nghĩa chính, thường chỉ cơ quan: cardi là tim, gastr là dạ dày, hepat là gan.',
        'Combining vowel (nguyên âm nối), thường là o, giúp nối các thành tố cho dễ đọc. Root + o gọi là combining form, viết cardi/o.',
        'Giữ o khi thành tố sau bắt đầu bằng phụ âm: cardi/o/logy. Bỏ o khi thành tố sau bắt đầu bằng nguyên âm: gastr/itis (không viết gastroitis).',
        'Giữa hai root thì luôn giữ o, kể cả khi root sau bắt đầu bằng nguyên âm: gastr/o/enter/o/logy.',
        'Đọc nghĩa từ cuối lên: gastr/itis là viêm (-itis) của dạ dày (gastr), tức viêm dạ dày.'],
 terms:[['cardiology','/ˌkɑːdiˈɒlədʒi/','cardi/o/logy','cardi = tim; -logy = môn học','tim mạch học, khoa tim mạch'],
        ['gastritis','/ɡæˈstraɪtɪs/','gastr/itis','gastr = dạ dày; -itis = viêm','viêm dạ dày'],
        ['hepatitis','/ˌhepəˈtaɪtɪs/','hepat/itis','hepat = gan; -itis = viêm','viêm gan'],
        ['neurology','/njʊəˈrɒlədʒi/','neur/o/logy','neur = thần kinh; -logy = môn học','thần kinh học, khoa thần kinh'],
        ['gastroenterology','/ˌɡæstrəʊˌentəˈrɒlədʒi/','gastr/o/enter/o/logy','gastr = dạ dày; enter = ruột; -logy = môn học','tiêu hóa học, khoa tiêu hóa'],
        ['dermatitis','/ˌdɜːməˈtaɪtɪs/','dermat/itis','dermat = da; -itis = viêm','viêm da']],
 q:[['In the word cardiology, which letter is the combining vowel?',['i','o','a','y'],1,'cardi/o/logy: o là nguyên âm nối giữa root cardi và hậu tố -logy. Chữ i thuộc root cardi, chữ y thuộc -logy, nên không phải nguyên âm nối.'],
    ['Which root means stomach?',['cardi','hepat','gastr','neur'],2,'gastr là dạ dày (stomach), như trong gastritis. cardi là tim, hepat là gan, neur là thần kinh.'],
    ['Which word is spelled correctly?',['gastroitis','gastritis','gastratis','gastrotis'],1,'Hậu tố -itis bắt đầu bằng nguyên âm i nên bỏ o: gastr + itis = gastritis. gastroitis là lỗi giữ o thừa; gastratis và gastrotis viết sai hậu tố.'],
    ['What does hepatitis mean?',['inflammation of the liver','study of the liver','inflammation of the stomach','pain in the heart'],0,'hepat là gan, -itis là viêm, nên hepatitis là viêm gan (inflammation of the liver). study of là nghĩa của -logy; stomach ứng với gastr; heart ứng với cardi.'],
    ['Which of the following shows the correct parts of the word neurology?',['neu/ro/logy','neuro/lo/gy','neur/o/logy','ne/uro/logy'],2,'neur (thần kinh) + o (nguyên âm nối) + logy (môn học). Các cách tách khác cắt sai ranh giới: root là neur, không phải neu hay ne, và -logy không tách thành lo/gy.']]},
],
};
