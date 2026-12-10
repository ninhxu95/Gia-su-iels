// Chi tiết từ: WORD_DETAILS (câu ví dụ, collocation, họ từ…) cho 5 chủ đề × 10 từ.
// Định dạng: xem huong-dan/du-lieu.md.

// 5 chủ đề × 10 từ chi tiết.
// Mỗi dòng: [từ, câu ví dụ, nghĩa câu ví dụ, collocation (cách nhau bằng ;), họ từ, từ dễ nhầm]
const WORD_DETAILS = [
// Gia đình
['mother','My mother cooks dinner every evening.','Mẹ tôi nấu bữa tối mỗi tối.','mother tongue; single mother; mother and child','mother (n) – motherhood (n) – motherly (adj)','mouth /maʊθ/ (cái miệng) — đừng nuốt âm /ð/'],
['father','My father works in a bank.','Bố tôi làm việc ở ngân hàng.','father and son; become a father; grandfather','father (n) – fatherhood (n) – fatherly (adj)','farther /ˈfɑːðə/ (xa hơn) — đọc giống nhau, viết khác'],
['family','I live with my family in Hanoi.','Tôi sống cùng gia đình ở Hà Nội.','big family; family member; family life','family (n) – familiar (adj, quen thuộc)','familiar (quen thuộc) ≠ family'],
['child','The child is playing in the garden.','Đứa trẻ đang chơi trong vườn.','only child; raise a child; childhood memories','child (n) – children (số nhiều) – childhood (n) – childish (adj)','số nhiều là children, KHÔNG phải childs'],
['parent','My parents are very kind.','Bố mẹ tôi rất tốt bụng.','working parents; single parent; parent-teacher meeting','parent (n) – parental (adj) – parenting (n)','parents = bố mẹ; relatives = họ hàng'],
['friend','She is my best friend.','Cô ấy là bạn thân nhất của tôi.','best friend; make friends; close friend','friend (n) – friendly (adj) – friendship (n)','friendly là tính từ (thân thiện), không phải trạng từ'],
['relative','I visit my relatives during Tet.','Tôi đi thăm họ hàng dịp Tết.','close relative; distant relative; visit relatives','relative (n) – relate (v) – relation (n) – relatively (adv)','relatively = khá là (trạng từ), khác relative'],
['marry','They married in 2020.','Họ kết hôn năm 2020.','get married; marry someone (không có "with"); married couple','marry (v) – marriage (n) – married (adj)','marry someone, KHÔNG nói "marry with someone"'],
['elderly','Many elderly people live alone.','Nhiều người cao tuổi sống một mình.','elderly people; elderly parents; care for the elderly','elder (adj/n) – elderly (adj)','elderly là tính từ dù có đuôi -ly'],
['generation','The younger generation uses social media a lot.','Thế hệ trẻ dùng mạng xã hội rất nhiều.','younger generation; future generations; generation gap','generate (v) – generation (n)','generator (máy phát điện) ≠ generation'],
// Học tập
['school','I go to school by bike.','Tôi đi học bằng xe đạp.','go to school (không có "the"); primary school; school uniform','school (n) – schooling (n) – scholar (n)','go to school (đi học) ≠ go to the school (đến trường, vd để họp)'],
['teacher','Our teacher explains the lesson clearly.','Giáo viên của chúng tôi giảng bài rất rõ.','English teacher; head teacher; a good teacher','teach (v) – teacher (n) – teaching (n)','teach – taught – taught (bất quy tắc)'],
['student','There are thirty students in my class.','Lớp tôi có ba mươi học sinh.','university student; international student; student loan','student (n) – study (v) – studious (adj)','study /ˈstʌdi/ (động từ: học) ≠ student (người học); đọc rõ /t/ cuối'],
['learn','I learn five new words every day.','Mỗi ngày tôi học năm từ mới.','learn English; learn by heart; learn from mistakes','learn (v) – learner (n) – learning (n)','learn (học, tiếp thu) ≠ study (học có hệ thống) ≠ teach (dạy)'],
['question','Can I ask you a question?','Tôi hỏi bạn một câu được không?','ask a question; answer a question; good question','question (n, v) – questionnaire (n)','ask a question, KHÔNG nói "make a question"'],
['exam','I have an English exam next week.','Tuần sau tôi có bài thi tiếng Anh.','take an exam; pass an exam; fail an exam','examine (v) – examination (n) – examiner (n)','take an exam = đi thi; pass = đỗ'],
['subject','My favourite subject is history.','Môn học yêu thích của tôi là lịch sử.','favourite subject; school subject; compulsory subject','subject (n) – subjective (adj)','object (đồ vật) ≠ subject (môn học)'],
['knowledge','Reading books improves your knowledge.','Đọc sách giúp nâng cao kiến thức.','gain knowledge; general knowledge; knowledge of something','know (v) – knowledge (n) – knowledgeable (adj)','knowledge không đếm được: KHÔNG nói "a knowledge" / "knowledges"; chữ k câm'],
['education','Education is the key to a better life.','Giáo dục là chìa khóa cho cuộc sống tốt hơn.','higher education; quality of education; online education','educate (v) – education (n) – educational (adj)','educated (có học thức) ≠ educational (mang tính giáo dục)'],
['research','Scientists are doing research on the disease.','Các nhà khoa học đang nghiên cứu căn bệnh này.','do research; carry out research; research shows that','research (n, v) – researcher (n)','research không đếm được: "a lot of research", không "researches"'],
// Công việc
['job','She got a new job last month.','Tháng trước cô ấy có việc mới.','get a job; part-time job; lose your job','job (n) – jobless (adj)','job (đếm được) ≠ work (thường không đếm được)'],
['work','I work from 8 am to 5 pm.','Tôi làm việc từ 8 giờ sáng đến 5 giờ chiều.','go to work; hard work; work from home','work (v, n) – worker (n) – workplace (n)','walk /wɔːk/ (đi bộ) ≠ work /wɜːk/'],
['office','My office is on the fifth floor.','Văn phòng tôi ở tầng năm.','office worker; head office; in the office','office (n) – officer (n) – official (adj)','officer (sĩ quan, cán bộ) ≠ office'],
['money','I want to save money for my trip.','Tôi muốn tiết kiệm tiền cho chuyến đi.','save money; spend money on; earn money','money (n, không đếm được) – monetary (adj)','much money, KHÔNG phải many money'],
['salary','The salary for this job is quite high.','Lương của công việc này khá cao.','high salary; monthly salary; salary increase','salary (n) – salaried (adj)','salary (lương cố định) ≠ wage (tiền công theo giờ/tuần)'],
['manager','The manager is in a meeting now.','Người quản lý đang họp.','sales manager; project manager; general manager','manage (v) – manager (n) – management (n)','trọng âm: MAnager /ˈmænɪdʒə/'],
['experience','He has five years of experience in marketing.','Anh ấy có năm năm kinh nghiệm marketing.','work experience; gain experience; a great experience','experience (n, v) – experienced (adj)','kinh nghiệm: không đếm được; trải nghiệm: đếm được (an experience)'],
['career','She wants a career in medicine.','Cô ấy muốn theo sự nghiệp y khoa.','career path; change career; successful career','career (n) – careerist (n)','career /kəˈrɪə/ ≠ carrier /ˈkæriə/ (người vận chuyển)'],
['colleague','My colleagues are friendly and helpful.','Đồng nghiệp của tôi thân thiện và hay giúp đỡ.','work colleague; former colleague; colleague at work','colleague (n) – collegial (adj)','college (trường cao đẳng) ≠ colleague'],
['employee','The company has 200 employees.','Công ty có 200 nhân viên.','full-time employee; new employee; employee benefits','employ (v) – employee (n) – employer (n) – employment (n)','employee (người làm thuê) ≠ employer (chủ thuê)'],
// Du lịch
['travel','I love to travel with my friends.','Tôi thích đi du lịch cùng bạn bè.','travel abroad; travel agency; travel by train','travel (v, n) – traveller (n)','travel (chung chung, không đếm được) ≠ trip (một chuyến cụ thể)'],
['hotel','We stayed in a small hotel near the beach.','Chúng tôi ở một khách sạn nhỏ gần biển.','book a hotel; five-star hotel; stay at a hotel','hotel (n) – hotelier (n)','trọng âm: hoTEL /həʊˈtel/, không đọc HÔ-tên'],
['ticket','I bought two tickets for the bus.','Tôi đã mua hai vé xe buýt.','buy a ticket; train ticket; return ticket','ticket (n)','ticket ≠ tick (dấu ✓); nhớ âm cuối /t/'],
['city','Ho Chi Minh City is very busy.','Thành phố Hồ Chí Minh rất nhộn nhịp.','city centre; capital city; big city','city (n) – cities (số nhiều) – citizen (n)','city /ˈsɪti/ ≠ seat /siːt/ — /ɪ/ ngắn'],
['trip','We had a great trip to Da Lat.','Chúng tôi đã có chuyến đi tuyệt vời tới Đà Lạt.','take a trip; business trip; day trip','trip (n, v)','trip (chuyến đi) ≠ tip (tiền boa)'],
['passport','Don\'t forget your passport!','Đừng quên hộ chiếu nhé!','apply for a passport; passport control; valid passport','pass (v) – passport (n) – passenger (n)','visa (thị thực) ≠ passport (hộ chiếu)'],
['luggage','How much luggage can I take?','Tôi được mang bao nhiêu hành lý?','carry-on luggage; pack your luggage; lost luggage','luggage (n, không đếm được)','"a piece of luggage", KHÔNG nói "a luggage"'],
['abroad','My sister wants to study abroad.','Chị tôi muốn đi du học.','study abroad; travel abroad; live abroad','abroad (adv)','go abroad, KHÔNG nói "go to abroad"'],
['destination','Da Nang is a popular tourist destination.','Đà Nẵng là điểm du lịch nổi tiếng.','tourist destination; popular destination; final destination','destine (v) – destination (n) – destiny (n)','destiny (số phận) ≠ destination'],
['tourism','Tourism brings money to many countries.','Du lịch mang lại tiền cho nhiều quốc gia.','tourism industry; mass tourism; eco-tourism','tour (n) – tourist (n) – tourism (n) – touristic (adj)','tourist (khách du lịch) ≠ tourism (ngành du lịch)'],
// Sức khỏe
['eat','I usually eat rice for lunch.','Tôi thường ăn cơm vào bữa trưa.','eat healthily; eat out; eat breakfast','eat – ate – eaten; eating (n)','eat /iːt/ ≠ it /ɪt/ — kéo dài /iː/'],
['water','Drink eight glasses of water a day.','Uống tám cốc nước mỗi ngày.','drink water; clean water; a glass of water','water (n, v) – watery (adj)','water không đếm được: "a glass of water"'],
['sleep','I sleep for seven hours every night.','Mỗi đêm tôi ngủ bảy tiếng.','go to sleep; get enough sleep; fall asleep','sleep (v, n) – sleepy (adj) – asleep (adj)','sleep – slept – slept; asleep đứng sau động từ (be asleep)'],
['hospital','My uncle is in hospital.','Chú tôi đang nằm viện.','go to hospital; hospital bed; children\'s hospital','hospital (n) – hospitalise (v)','hospitality (lòng hiếu khách) ≠ hospital'],
['sick','I feel sick today.','Hôm nay tôi thấy mệt.','feel sick; get sick; sick leave','sick (adj) – sickness (n)','sick ≠ seek /siːk/ (tìm kiếm) — nhầm /ɪ/–/iː/'],
['healthy','Vegetables are healthy food.','Rau là thức ăn tốt cho sức khỏe.','healthy diet; healthy lifestyle; stay healthy','health (n) – healthy (adj) – healthily (adv)','health (danh từ) ≠ healthy (tính từ); /θ/ không đọc /t/'],
['exercise','I do exercise three times a week.','Tôi tập thể dục ba lần một tuần.','do exercise; regular exercise; exercise every day','exercise (n, v)','exercise ≠ practice (luyện tập một kỹ năng)'],
['diet','A balanced diet is important.','Chế độ ăn cân bằng rất quan trọng.','balanced diet; go on a diet; healthy diet','diet (n, v) – dietary (adj)','diet (chế độ ăn) không chỉ nghĩa "ăn kiêng"'],
['disease','Smoking causes many diseases.','Hút thuốc gây ra nhiều bệnh.','heart disease; spread a disease; prevent disease','disease (n) – diseased (adj)','disease /dɪˈziːz/ ≠ decease /dɪˈsiːs/ (cái chết)'],
['stress','Too much work causes stress.','Làm việc quá nhiều gây căng thẳng.','reduce stress; under stress; stress level','stress (n, v) – stressful (adj) – stressed (adj)','stressed (cảm thấy căng thẳng) ≠ stressful (gây căng thẳng)'],
];
