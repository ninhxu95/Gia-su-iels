// Dữ liệu phát âm: IPA_CHART, MINIMAL_PAIRS, ENDING_WORDS, FINAL_SOUNDS, STRESS_WORDS,
// LINKING, INTONATION và lộ trình 10 bài PRON_LESSONS. Định dạng: xem huong-dan/du-lieu.md.

// Bảng IPA: [ký hiệu, từ ví dụ, mẹo cho người Việt, người Việt hay nhầm?]
const IPA_CHART = {
'Nguyên âm đơn': [
['iː','sheep','Kéo dài như "i" nhưng căng môi, cười nhẹ, giữ lâu gấp đôi.',1],
['ɪ','ship','Ngắn và lỏng, giữa "i" và "ê". Đừng kéo dài.',1],
['ʊ','book','"u" ngắn, môi tròn nhẹ, không căng.'],
['uː','food','"u" dài, môi tròn và đẩy ra trước.'],
['e','bed','Giống "e" tiếng Việt nhưng miệng mở vừa, không mở rộng.',1],
['ə','teacher','Âm "ơ" rất nhẹ, không nhấn — âm phổ biến nhất trong tiếng Anh.'],
['ɜː','bird','"ơ" dài, lưỡi giữa miệng, không cong lưỡi (Anh–Anh).'],
['ɔː','door','"o" dài, môi tròn.'],
['æ','cat','Mở miệng rộng như "a", đặt lưỡi như "e" — lai giữa "a" và "e".',1],
['ʌ','cup','"ă" ngắn, miệng mở vừa.'],
['ɑː','car','"a" dài, miệng mở to, lưỡi hạ thấp.'],
['ɒ','hot','"o" ngắn, môi tròn nhẹ (Anh–Anh).'],
],
'Nguyên âm đôi': [
['ɪə','here','Trượt từ "i" sang "ơ": i-ơ.'],
['eɪ','day','Trượt "ê" sang "i": êi — đừng đọc thành "ê".'],
['ʊə','tour','Trượt "u" sang "ơ".'],
['ɔɪ','boy','Trượt "o" sang "i": oi.'],
['əʊ','go','Trượt "ơ" sang "u": ơu — đừng đọc "gô".'],
['eə','hair','Trượt "e" sang "ơ".'],
['aɪ','my','Trượt "a" sang "i": ai.'],
['aʊ','now','Trượt "a" sang "u": ao.'],
],
'Phụ âm': [
['p','pen','Bật hơi mạnh ở đầu từ — đặt tay trước miệng sẽ thấy hơi.'],
['b','bad','Rung dây thanh, không bật hơi.'],
['t','tea','Đầu lưỡi chạm lợi trên, bật hơi. Ở cuối từ phải đọc rõ.',1],
['d','day','Đầu lưỡi chạm lợi trên, rung — không đọc như "đ" tiếng Việt.',1],
['tʃ','chair','Như "ch" nhưng môi chu ra trước.'],
['dʒ','judge','Như "ch" nhưng rung, môi chu ra.'],
['k','cat','Bật hơi; ở cuối từ phải nghe được /k/.'],
['ɡ','go','Như "g" nhưng không rung họng quá mạnh.'],
['f','fish','Răng trên chạm môi dưới, thổi hơi.'],
['v','van','Như /f/ nhưng rung — không đọc thành "d" hay "b".'],
['θ','think','Đặt đầu lưỡi giữa hai hàm răng, thổi hơi. KHÔNG đọc "th" tiếng Việt hay /s/.',1],
['ð','this','Lưỡi giữa hai răng như /θ/ nhưng rung dây thanh. Không đọc "d"/"đ".',1],
['s','see','Lưỡi gần lợi trên, hơi xì ra. Ở cuối từ phải đọc rõ: bus /bʌs/.',1],
['z','zoo','Như /s/ nhưng rung, như tiếng ong vo ve.'],
['ʃ','she','Môi chu tròn, lưỡi lùi về sau hơn /s/: "suỵt".',1],
['ʒ','vision','Như /ʃ/ nhưng rung.'],
['m','man','Như "m".'],
['n','now','Như "n"; ở cuối từ giữ lưỡi chạm lợi.'],
['ŋ','sing','Như "ng"; cuối từ không bật thêm /ɡ/.'],
['h','hat','Hơi thở nhẹ ra, như "h".'],
['l','leg','Đầu lưỡi chạm lợi trên; cuối từ (feel) cong lưỡi nhẹ, đừng bỏ.'],
['r','red','Cong lưỡi về sau, không chạm vòm, không rung như "r" tiếng Việt.'],
['w','wet','Môi tròn rồi mở nhanh: "oa".'],
['j','yes','Như "d" miền Nam/"gi" nhẹ: "i-ét".'],
],
};

// Cặp âm tối thiểu: [từ 1, IPA 1, từ 2, IPA 2, nhóm]
const MINIMAL_PAIRS = [
['ship','/ʃɪp/','sheep','/ʃiːp/','/ɪ/ – /iː/'],
['bit','/bɪt/','beat','/biːt/','/ɪ/ – /iː/'],
['live','/lɪv/','leave','/liːv/','/ɪ/ – /iː/'],
['fill','/fɪl/','feel','/fiːl/','/ɪ/ – /iː/'],
['bed','/bed/','bad','/bæd/','/e/ – /æ/'],
['men','/men/','man','/mæn/','/e/ – /æ/'],
['pen','/pen/','pan','/pæn/','/e/ – /æ/'],
['think','/θɪŋk/','sink','/sɪŋk/','/θ/ – /s/'],
['thick','/θɪk/','sick','/sɪk/','/θ/ – /s/'],
['mouth','/maʊθ/','mouse','/maʊs/','/θ/ – /s/'],
['they','/ðeɪ/','day','/deɪ/','/ð/ – /d/'],
['then','/ðen/','den','/den/','/ð/ – /d/'],
['though','/ðəʊ/','dough','/dəʊ/','/ð/ – /d/'],
['she','/ʃiː/','sea','/siː/','/ʃ/ – /s/'],
['shoe','/ʃuː/','sue','/suː/','/ʃ/ – /s/'],
['ship','/ʃɪp/','sip','/sɪp/','/ʃ/ – /s/'],
['buy','/baɪ/','bike','/baɪk/','Âm cuối'],
['row','/rəʊ/','road','/rəʊd/','Âm cuối'],
['nine','/naɪn/','night','/naɪt/','Âm cuối'],
['play','/pleɪ/','played','/pleɪd/','Đuôi -ed'],
['cat','/kæt/','cats','/kæts/','Đuôi -s'],
];

// Đuôi -s/-es và -ed: [từ, cách đọc, nhóm]
const ENDING_WORDS = [
['cats','s','s'],['books','s','s'],['stops','s','s'],['laughs','s','s'],['months','s','s'],
['dogs','z','s'],['plays','z','s'],['friends','z','s'],['cities','z','s'],['loves','z','s'],
['buses','ɪz','s'],['watches','ɪz','s'],['washes','ɪz','s'],['pages','ɪz','s'],['boxes','ɪz','s'],
['stopped','t','ed'],['watched','t','ed'],['helped','t','ed'],['washed','t','ed'],['laughed','t','ed'],
['played','d','ed'],['cleaned','d','ed'],['lived','d','ed'],['opened','d','ed'],['called','d','ed'],
['wanted','ɪd','ed'],['needed','ɪd','ed'],['visited','ɪd','ed'],['decided','ɪd','ed'],['started','ɪd','ed'],
];

// Âm cuối hay bị nuốt: [từ, IPA, âm cuối]
const FINAL_SOUNDS = [
['bag','/bæɡ/','ɡ'],['back','/bæk/','k'],['cup','/kʌp/','p'],['five','/faɪv/','v'],['nice','/naɪs/','s'],
['eight','/eɪt/','t'],['road','/rəʊd/','d'],['milk','/mɪlk/','lk'],['ask','/ɑːsk/','sk'],['world','/wɜːld/','ld'],
];

// Trọng âm: [từ, các âm tiết, vị trí âm tiết nhấn (0 = âm đầu), quy tắc]
const STRESS_WORDS = [
['teacher',['tea','cher'],0,'Danh từ 2 âm tiết thường nhấn âm 1'],
['happy',['hap','py'],0,'Tính từ 2 âm tiết thường nhấn âm 1'],
['student',['stu','dent'],0,'Danh từ 2 âm tiết thường nhấn âm 1'],
['begin',['be','gin'],1,'Động từ 2 âm tiết thường nhấn âm 2'],
['relax',['re','lax'],1,'Động từ 2 âm tiết thường nhấn âm 2'],
['decide',['de','cide'],1,'Động từ 2 âm tiết thường nhấn âm 2'],
['hotel',['ho','tel'],1,'Ngoại lệ hay gặp: hoTEL'],
['education',['ed','u','ca','tion'],2,'Đuôi -tion: nhấn âm ngay trước nó'],
['information',['in','for','ma','tion'],2,'Đuôi -tion: nhấn âm ngay trước nó'],
['economic',['e','co','nom','ic'],2,'Đuôi -ic: nhấn âm ngay trước nó'],
['photography',['pho','tog','ra','phy'],1,'Đuôi -graphy: nhấn âm thứ 3 từ cuối'],
['computer',['com','pu','ter'],1,'Nhấn âm giữa: comPUter'],
['banana',['ba','na','na'],1,'Nhấn âm giữa: baNAna'],
['important',['im','por','tant'],1,'Nhấn âm giữa: imPORtant'],
];

// Nối âm: [cụm, cách đọc nối]
const LINKING = [
['turn off','tur-noff'],['an apple','a-napple'],['look at it','loo-ka-tit'],['pick it up','pi-ki-tup'],['get up','ge-tup'],['go out','go-wout'],['I agree','I-yagree'],['an hour','a-nhour'],
];

// Ngữ điệu câu: [câu, ↗ lên / ↘ xuống, giải thích]
const INTONATION = [
['Are you a student?','↗','Câu hỏi Yes/No: giọng lên ở cuối'],
['Do you like coffee?','↗','Câu hỏi Yes/No: giọng lên ở cuối'],
['Where do you live?','↘','Câu hỏi Wh-: giọng xuống ở cuối'],
['What is your name?','↘','Câu hỏi Wh-: giọng xuống ở cuối'],
['I live in Hanoi.','↘','Câu kể: giọng xuống ở cuối'],
['Would you like tea or coffee?','↗↘','Câu hỏi lựa chọn: lên ở lựa chọn 1, xuống ở lựa chọn 2'],
];

// Lộ trình phát âm 10 bài. Mỗi từ: [từ, IPA, vị trí âm trong danh sách s]
const PRON_LESSONS = [
{t:'/iː/ dài và /ɪ/ ngắn', s:['iː','ɪ'], w:[['sheep','/ʃiːp/',0],['see','/siː/',0],['eat','/iːt/',0],['tea','/tiː/',0],['ship','/ʃɪp/',1],['sit','/sɪt/',1],['it','/ɪt/',1],['big','/bɪɡ/',1]]},
{t:'/e/ và /æ/', s:['e','æ'], w:[['bed','/bed/',0],['pen','/pen/',0],['ten','/ten/',0],['red','/red/',0],['bad','/bæd/',1],['cat','/kæt/',1],['man','/mæn/',1],['hat','/hæt/',1]]},
{t:'/ʌ/ ngắn và /ɑː/ dài', s:['ʌ','ɑː'], w:[['cup','/kʌp/',0],['bus','/bʌs/',0],['sun','/sʌn/',0],['love','/lʌv/',0],['car','/kɑː/',1],['park','/pɑːk/',1],['father','/ˈfɑːðə/',1],['start','/stɑːt/',1]]},
{t:'/ɒ/ ngắn và /ɔː/ dài', s:['ɒ','ɔː'], w:[['hot','/hɒt/',0],['dog','/dɒɡ/',0],['stop','/stɒp/',0],['box','/bɒks/',0],['door','/dɔː/',1],['ball','/bɔːl/',1],['four','/fɔː/',1],['walk','/wɔːk/',1]]},
{t:'/ʊ/ ngắn và /uː/ dài', s:['ʊ','uː'], w:[['book','/bʊk/',0],['good','/ɡʊd/',0],['look','/lʊk/',0],['put','/pʊt/',0],['food','/fuːd/',1],['school','/skuːl/',1],['blue','/bluː/',1],['two','/tuː/',1]]},
{t:'/ə/ nhẹ và /ɜː/ dài', s:['ə','ɜː'], w:[['teacher','/ˈtiːtʃə/',0],['about','/əˈbaʊt/',0],['sister','/ˈsɪstə/',0],['banana','/bəˈnɑːnə/',0],['bird','/bɜːd/',1],['work','/wɜːk/',1],['learn','/lɜːn/',1],['girl','/ɡɜːl/',1]]},
{t:'Nguyên âm đôi /eɪ/ /aɪ/ /əʊ/', s:['eɪ','aɪ','əʊ'], w:[['day','/deɪ/',0],['name','/neɪm/',0],['my','/maɪ/',1],['five','/faɪv/',1],['nice','/naɪs/',1],['go','/ɡəʊ/',2],['home','/həʊm/',2],['no','/nəʊ/',2]]},
{t:'/θ/, /ð/ và /s/', s:['θ','ð','s'], w:[['think','/θɪŋk/',0],['three','/θriː/',0],['mouth','/maʊθ/',0],['this','/ðɪs/',1],['they','/ðeɪ/',1],['mother','/ˈmʌðə/',1],['see','/siː/',2],['sun','/sʌn/',2]]},
{t:'/ʃ/, /s/ và /tʃ/', s:['ʃ','s','tʃ'], w:[['she','/ʃiː/',0],['fish','/fɪʃ/',0],['shop','/ʃɒp/',0],['sea','/siː/',1],['bus','/bʌs/',1],['chair','/tʃeə/',2],['teacher','/ˈtiːtʃə/',2],['watch','/wɒtʃ/',2]]},
{t:'Âm cuối /t/, /d/, /k/', s:['t','d','k'], w:[['cat','/kæt/',0],['eight','/eɪt/',0],['night','/naɪt/',0],['road','/rəʊd/',1],['bed','/bed/',1],['good','/ɡʊd/',1],['book','/bʊk/',2],['back','/bæk/',2]]},
];
