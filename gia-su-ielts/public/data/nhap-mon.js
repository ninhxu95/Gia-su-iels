// Dữ liệu nhập môn (Pre-A1): ALPHABET, SPELL_WORDS, SENTENCE_FRAMES, PLACEMENT, GLOSSARY.
// Định dạng: xem huong-dan/du-lieu.md.

/* ---------- GÓI MỚI BẮT ĐẦU ---------- */

// Bảng chữ cái: [chữ, cách đọc tên chữ, từ ví dụ, mẹo]
const ALPHABET = [
['A','/eɪ/','apple','Đọc "ây", không đọc "a"'],['B','/biː/','book',''],['C','/siː/','cat','Đọc "xi"'],['D','/diː/','dog',''],
['E','/iː/','egg','Đọc "i" dài, không đọc "e"'],['F','/ef/','fish',''],['G','/dʒiː/','girl','Đọc "chi" (rung), dễ nhầm với J'],['H','/eɪtʃ/','hat','Đọc "ây-ch"'],
['I','/aɪ/','ice','Đọc "ai", không đọc "i"'],['J','/dʒeɪ/','juice','Đọc "chây" (rung), dễ nhầm với G'],['K','/keɪ/','key','Đọc "khây"'],['L','/el/','leg',''],
['M','/em/','man',''],['N','/en/','nose',''],['O','/əʊ/','orange','Đọc "âu", không đọc "o"'],['P','/piː/','pen',''],
['Q','/kjuː/','queen','Đọc "kiu"'],['R','/ɑː/','red','Đọc "a" dài (Anh–Anh)'],['S','/es/','sun',''],['T','/tiː/','tea',''],
['U','/juː/','umbrella','Đọc "diu"'],['V','/viː/','van',''],['W','/ˈdʌbljuː/','window','Đọc "đấp-bồ-liu"'],['X','/eks/','box',''],
['Y','/waɪ/','yes','Đọc "oai"'],['Z','/zed/','zoo','Anh–Anh "zed", Anh–Mỹ "zi"'],
];

// Từ ngắn để luyện nghe đánh vần
const SPELL_WORDS = ['cat','dog','pen','red','bus','cup','hat','sun','book','five','name','blue','door','fish','milk','tree','girl','hello','water','seven','green','table','chair','happy','school','family'];

// Khung câu cho người mới: [khung, nghĩa, gợi ý điền (cách nhau bằng ;  — khung 2 chỗ trống dùng /)]
const SENTENCE_FRAMES = [
['My name is ___.','Tên tôi là ___','Lan; Minh; Nam'],
['I am ___.','Tôi là / tôi đang ___','a student; a teacher; happy; tired'],
['I like ___.','Tôi thích ___','coffee; music; my job; reading books'],
['I don\'t like ___.','Tôi không thích ___','rain; hot weather; homework'],
['This is my ___.','Đây là ___ của tôi','mother; friend; book; phone'],
['I live in ___.','Tôi sống ở ___','Hanoi; Da Nang; a small house'],
['My ___ is ___.','___ của tôi thì ___','mother / kind; house / small; job / busy'],
['There is a ___ in my room.','Có một ___ trong phòng tôi','table; computer; window'],
['I can ___.','Tôi có thể ___','cook; swim; speak English'],
['I usually ___ in the morning.','Tôi thường ___ vào buổi sáng','drink coffee; go to work; eat breakfast'],
['I want to ___.','Tôi muốn ___','learn English; travel abroad; get a good job'],
['Yesterday I ___.','Hôm qua tôi ___ (động từ quá khứ)','worked; played football; visited my parents'],
];

// Câu hỏi xếp trình độ lúc mở app lần đầu
const PLACEMENT = [
['Pre-A1','Chưa vững bảng chữ cái và cách phát âm'],
['A1','Biết chữ cái, một ít từ và câu rất đơn giản'],
['A2','Đọc hiểu câu ngắn, giao tiếp cơ bản'],
['B1','Giao tiếp được, muốn luyện IELTS'],
['B2','Khá tốt, muốn lên band cao'],
];

// Giải thích thuật ngữ
const GLOSSARY = [
['IPA','Ký hiệu phiên âm quốc tế, cho biết từ đọc thế nào. Ví dụ: cat /kæt/.'],
['CEFR','Khung trình độ: Pre-A1 → A1 → A2 → B1 → B2 → C1 → C2.'],
['Band IELTS','Điểm IELTS từ 0 đến 9, chấm riêng Nghe, Nói, Đọc, Viết rồi lấy trung bình.'],
['Flashcard','Thẻ học từ: mặt trước là từ, mặt sau là nghĩa.'],
['Ôn giãn cách','Ôn lại đúng lúc sắp quên: sau 1, 2, 4, 7, 15, 30 ngày.'],
['Cặp âm tối thiểu','Hai từ chỉ khác nhau một âm, ví dụ ship /ʃɪp/ và sheep /ʃiːp/.'],
['Trọng âm','Âm tiết được nhấn mạnh hơn trong một từ, ví dụ TEAcher.'],
['Nối âm','Đọc dính phụ âm cuối với nguyên âm đầu từ sau: turn off → tur-noff.'],
['Collocation','Cụm từ hay đi cùng nhau, ví dụ make a mistake (không nói do a mistake).'],
['Word family (họ từ)','Các từ cùng gốc: educate – education – educational.'],
];
