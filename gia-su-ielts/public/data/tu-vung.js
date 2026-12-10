// Dữ liệu từ vựng: TOPICS (chủ đề) và WORD_LISTS (danh sách từ theo cấp CEFR + AWL).
// Định dạng từng loại: xem huong-dan/du-lieu.md.

/* =====================================================================
   DỮ LIỆU MẪU — thêm nội dung ở đây
   ===================================================================== */

// Chủ đề IELTS
const TOPICS = {
  numbers:'Số đếm', colors:'Màu sắc', time:'Ngày & thời gian', greetings:'Chào hỏi', classroom:'Lớp học',
  family:'Gia đình', study:'Học tập', work:'Công việc', travel:'Du lịch', health:'Sức khỏe',
  environment:'Môi trường', technology:'Công nghệ', daily:'Đời sống', academic:'Học thuật'
};

// Danh sách từ theo cấp CEFR (dựa theo Oxford 3000) + Academic Word List (AWL).
// Mỗi dòng: từ | IPA | loại từ | nghĩa
// Pre-A1 = những từ đầu tiên cho người mới bắt đầu (học theo thứ tự từ trên xuống).
const WORD_LISTS = [
{level:'Pre-A1', topic:'greetings', words:`
hello | /həˈləʊ/ | excl | xin chào
goodbye | /ˌɡʊdˈbaɪ/ | excl | tạm biệt
yes | /jes/ | adv | vâng, có
no | /nəʊ/ | adv | không
please | /pliːz/ | adv | làm ơn, vui lòng
thank you | /ˈθæŋk juː/ | excl | cảm ơn
sorry | /ˈsɒri/ | adj | xin lỗi
name | /neɪm/ | n | tên
good morning | /ɡʊd ˈmɔːnɪŋ/ | excl | chào buổi sáng
nice to meet you | /naɪs tə miːt juː/ | excl | rất vui được gặp bạn`},
{level:'Pre-A1', topic:'numbers', words:`
one | /wʌn/ | num | một
two | /tuː/ | num | hai
three | /θriː/ | num | ba
four | /fɔː/ | num | bốn
five | /faɪv/ | num | năm
six | /sɪks/ | num | sáu
seven | /ˈsevn/ | num | bảy
eight | /eɪt/ | num | tám
nine | /naɪn/ | num | chín
ten | /ten/ | num | mười
eleven | /ɪˈlevn/ | num | mười một
twelve | /twelv/ | num | mười hai
twenty | /ˈtwenti/ | num | hai mươi
hundred | /ˈhʌndrəd/ | num | một trăm`},
{level:'Pre-A1', topic:'colors', words:`
red | /red/ | adj | màu đỏ
blue | /bluː/ | adj | màu xanh dương
green | /ɡriːn/ | adj | màu xanh lá
yellow | /ˈjeləʊ/ | adj | màu vàng
black | /blæk/ | adj | màu đen
white | /waɪt/ | adj | màu trắng
pink | /pɪŋk/ | adj | màu hồng
brown | /braʊn/ | adj | màu nâu`},
{level:'Pre-A1', topic:'time', words:`
Monday | /ˈmʌndeɪ/ | n | thứ Hai
Tuesday | /ˈtjuːzdeɪ/ | n | thứ Ba
Wednesday | /ˈwenzdeɪ/ | n | thứ Tư
Thursday | /ˈθɜːzdeɪ/ | n | thứ Năm
Friday | /ˈfraɪdeɪ/ | n | thứ Sáu
Saturday | /ˈsætədeɪ/ | n | thứ Bảy
Sunday | /ˈsʌndeɪ/ | n | Chủ nhật
today | /təˈdeɪ/ | adv | hôm nay
tomorrow | /təˈmɒrəʊ/ | adv | ngày mai`},
{level:'Pre-A1', topic:'classroom', words:`
pen | /pen/ | n | cái bút
table | /ˈteɪbl/ | n | cái bàn
chair | /tʃeə/ | n | cái ghế
door | /dɔː/ | n | cửa ra vào
listen | /ˈlɪsn/ | v | nghe
repeat | /rɪˈpiːt/ | v | nhắc lại
open | /ˈəʊpən/ | v | mở
close | /kləʊz/ | v | đóng`},

{level:'A1', topic:'family', words:`
mother | /ˈmʌðə/ | n | mẹ
father | /ˈfɑːðə/ | n | bố
brother | /ˈbrʌðə/ | n | anh trai, em trai
sister | /ˈsɪstə/ | n | chị gái, em gái
family | /ˈfæməli/ | n | gia đình
child | /tʃaɪld/ | n | đứa trẻ, con
parent | /ˈpeərənt/ | n | bố hoặc mẹ
friend | /frend/ | n | bạn bè
baby | /ˈbeɪbi/ | n | em bé
live | /lɪv/ | v | sống`},
{level:'A1', topic:'study', words:`
school | /skuːl/ | n | trường học
teacher | /ˈtiːtʃə/ | n | giáo viên
student | /ˈstjuːdnt/ | n | học sinh, sinh viên
book | /bʊk/ | n | quyển sách
learn | /lɜːn/ | v | học
read | /riːd/ | v | đọc
write | /raɪt/ | v | viết
class | /klɑːs/ | n | lớp học
question | /ˈkwestʃən/ | n | câu hỏi
answer | /ˈɑːnsə/ | n, v | câu trả lời; trả lời`},
{level:'A1', topic:'work', words:`
job | /dʒɒb/ | n | công việc, nghề
work | /wɜːk/ | v, n | làm việc; công việc
office | /ˈɒfɪs/ | n | văn phòng
money | /ˈmʌni/ | n | tiền
doctor | /ˈdɒktə/ | n | bác sĩ
busy | /ˈbɪzi/ | adj | bận rộn`},
{level:'A1', topic:'travel', words:`
travel | /ˈtrævl/ | v, n | đi du lịch, di chuyển
car | /kɑː/ | n | ô tô
bus | /bʌs/ | n | xe buýt
hotel | /həʊˈtel/ | n | khách sạn
city | /ˈsɪti/ | n | thành phố
ticket | /ˈtɪkɪt/ | n | vé
beach | /biːtʃ/ | n | bãi biển`},
{level:'A1', topic:'health', words:`
eat | /iːt/ | v | ăn
water | /ˈwɔːtə/ | n | nước
sleep | /sliːp/ | v, n | ngủ; giấc ngủ
hospital | /ˈhɒspɪtl/ | n | bệnh viện
sick | /sɪk/ | adj | ốm, bệnh`},
{level:'A1', topic:'environment', words:`
tree | /triː/ | n | cây
weather | /ˈweðə/ | n | thời tiết
rain | /reɪn/ | n, v | mưa
hot | /hɒt/ | adj | nóng
river | /ˈrɪvə/ | n | con sông`},
{level:'A1', topic:'technology', words:`
phone | /fəʊn/ | n | điện thoại
computer | /kəmˈpjuːtə/ | n | máy tính
internet | /ˈɪntənet/ | n | mạng internet`},
{level:'A1', topic:'daily', words:`
house | /haʊs/ | n | ngôi nhà
morning | /ˈmɔːnɪŋ/ | n | buổi sáng
breakfast | /ˈbrekfəst/ | n | bữa sáng
happy | /ˈhæpi/ | adj | vui vẻ, hạnh phúc`},

{level:'A2', topic:'family', words:`
relative | /ˈrelətɪv/ | n | họ hàng
marry | /ˈmæri/ | v | kết hôn
husband | /ˈhʌzbənd/ | n | chồng
wife | /waɪf/ | n | vợ
grandparent | /ˈɡrænpeərənt/ | n | ông hoặc bà`},
{level:'A2', topic:'study', words:`
exam | /ɪɡˈzæm/ | n | kỳ thi
subject | /ˈsʌbdʒɪkt/ | n | môn học
homework | /ˈhəʊmwɜːk/ | n | bài tập về nhà
university | /ˌjuːnɪˈvɜːsəti/ | n | trường đại học
library | /ˈlaɪbrəri/ | n | thư viện
pass | /pɑːs/ | v | thi đỗ, vượt qua`},
{level:'A2', topic:'work', words:`
manager | /ˈmænɪdʒə/ | n | người quản lý
experience | /ɪkˈspɪəriəns/ | n | kinh nghiệm, trải nghiệm
company | /ˈkʌmpəni/ | n | công ty
earn | /ɜːn/ | v | kiếm (tiền)
meeting | /ˈmiːtɪŋ/ | n | cuộc họp`},
{level:'A2', topic:'travel', words:`
trip | /trɪp/ | n | chuyến đi
passport | /ˈpɑːspɔːt/ | n | hộ chiếu
luggage | /ˈlʌɡɪdʒ/ | n | hành lý
airport | /ˈeəpɔːt/ | n | sân bay
journey | /ˈdʒɜːni/ | n | hành trình`},
{level:'A2', topic:'health', words:`
healthy | /ˈhelθi/ | adj | khỏe mạnh, tốt cho sức khỏe
exercise | /ˈeksəsaɪz/ | n, v | bài tập; tập thể dục
medicine | /ˈmedsn/ | n | thuốc; y học
pain | /peɪn/ | n | cơn đau`},
{level:'A2', topic:'environment', words:`
pollution | /pəˈluːʃn/ | n | sự ô nhiễm
recycle | /ˌriːˈsaɪkl/ | v | tái chế
plastic | /ˈplæstɪk/ | n, adj | nhựa
climate | /ˈklaɪmət/ | n | khí hậu`},
{level:'A2', topic:'technology', words:`
website | /ˈwebsaɪt/ | n | trang web
download | /ˌdaʊnˈləʊd/ | v | tải xuống
online | /ˌɒnˈlaɪn/ | adj, adv | trực tuyến`},
{level:'A2', topic:'daily', words:`
cook | /kʊk/ | v | nấu ăn
shopping | /ˈʃɒpɪŋ/ | n | việc mua sắm
usually | /ˈjuːʒuəli/ | adv | thường thường`},

{level:'B1', topic:'family', words:`
elderly | /ˈeldəli/ | adj | cao tuổi
generation | /ˌdʒenəˈreɪʃn/ | n | thế hệ
raise | /reɪz/ | v | nuôi dạy; nâng lên
responsibility | /rɪˌspɒnsəˈbɪləti/ | n | trách nhiệm`},
{level:'B1', topic:'study', words:`
knowledge | /ˈnɒlɪdʒ/ | n | kiến thức
education | /ˌedʒuˈkeɪʃn/ | n | giáo dục
research | /rɪˈsɜːtʃ/ | n, v | nghiên cứu
skill | /skɪl/ | n | kỹ năng
qualification | /ˌkwɒlɪfɪˈkeɪʃn/ | n | bằng cấp, chứng chỉ`},
{level:'B1', topic:'work', words:`
salary | /ˈsæləri/ | n | lương (tháng/năm)
career | /kəˈrɪə/ | n | sự nghiệp
colleague | /ˈkɒliːɡ/ | n | đồng nghiệp
employee | /ɪmˈplɔɪiː/ | n | nhân viên
apply | /əˈplaɪ/ | v | nộp đơn, ứng tuyển; áp dụng`},
{level:'B1', topic:'travel', words:`
abroad | /əˈbrɔːd/ | adv | ở nước ngoài, ra nước ngoài
destination | /ˌdestɪˈneɪʃn/ | n | điểm đến
accommodation | /əˌkɒməˈdeɪʃn/ | n | chỗ ở
culture | /ˈkʌltʃə/ | n | văn hóa`},
{level:'B1', topic:'health', words:`
diet | /ˈdaɪət/ | n | chế độ ăn
disease | /dɪˈziːz/ | n | bệnh tật
stress | /stres/ | n | sự căng thẳng
habit | /ˈhæbɪt/ | n | thói quen`},
{level:'B1', topic:'environment', words:`
environment | /ɪnˈvaɪrənmənt/ | n | môi trường
waste | /weɪst/ | n, v | rác thải; lãng phí
energy | /ˈenədʒi/ | n | năng lượng
protect | /prəˈtekt/ | v | bảo vệ`},
{level:'B1', topic:'technology', words:`
device | /dɪˈvaɪs/ | n | thiết bị
social media | /ˌsəʊʃl ˈmiːdiə/ | n | mạng xã hội
invent | /ɪnˈvent/ | v | phát minh`},
{level:'B1', topic:'daily', words:`
crowded | /ˈkraʊdɪd/ | adj | đông đúc
convenient | /kənˈviːniənt/ | adj | tiện lợi`},

{level:'B2', topic:'family', words:`
upbringing | /ˈʌpbrɪŋɪŋ/ | n | sự nuôi dạy, giáo dưỡng
sibling | /ˈsɪblɪŋ/ | n | anh chị em ruột`},
{level:'B2', topic:'study', words:`
curriculum | /kəˈrɪkjələm/ | n | chương trình học
academic | /ˌækəˈdemɪk/ | adj | thuộc học thuật
tuition | /tjuˈɪʃn/ | n | việc dạy học; học phí`},
{level:'B2', topic:'work', words:`
unemployment | /ˌʌnɪmˈplɔɪmənt/ | n | tình trạng thất nghiệp
promotion | /prəˈməʊʃn/ | n | sự thăng chức; quảng bá
workload | /ˈwɜːkləʊd/ | n | khối lượng công việc
productivity | /ˌprɒdʌkˈtɪvəti/ | n | năng suất`},
{level:'B2', topic:'travel', words:`
tourism | /ˈtʊərɪzəm/ | n | ngành du lịch
itinerary | /aɪˈtɪnərəri/ | n | lịch trình
heritage | /ˈherɪtɪdʒ/ | n | di sản`},
{level:'B2', topic:'health', words:`
obesity | /əʊˈbiːsəti/ | n | bệnh béo phì
sedentary | /ˈsedntri/ | adj | ít vận động
well-being | /ˌwel ˈbiːɪŋ/ | n | sự khỏe mạnh, hạnh phúc`},
{level:'B2', topic:'environment', words:`
sustainable | /səˈsteɪnəbl/ | adj | bền vững
emission | /iˈmɪʃn/ | n | khí thải, sự phát thải
deforestation | /ˌdiːˌfɒrɪˈsteɪʃn/ | n | nạn phá rừng
renewable | /rɪˈnjuːəbl/ | adj | tái tạo được`},
{level:'B2', topic:'technology', words:`
automation | /ˌɔːtəˈmeɪʃn/ | n | sự tự động hóa
artificial intelligence | /ˌɑːtɪfɪʃl ɪnˈtelɪdʒəns/ | n | trí tuệ nhân tạo
privacy | /ˈprɪvəsi/ | n | sự riêng tư`},
{level:'B2', topic:'daily', words:`
urban | /ˈɜːbən/ | adj | thuộc đô thị
leisure | /ˈleʒə/ | n | thời gian rảnh, giải trí`},

{level:'AWL', topic:'academic', words:`
analyse | /ˈænəlaɪz/ | v | phân tích
approach | /əˈprəʊtʃ/ | n, v | cách tiếp cận; tiếp cận
benefit | /ˈbenɪfɪt/ | n, v | lợi ích; có lợi
concept | /ˈkɒnsept/ | n | khái niệm
data | /ˈdeɪtə/ | n | dữ liệu
economy | /ɪˈkɒnəmi/ | n | nền kinh tế
factor | /ˈfæktə/ | n | yếu tố
impact | /ˈɪmpækt/ | n | tác động, ảnh hưởng
issue | /ˈɪʃuː/ | n | vấn đề
significant | /sɪɡˈnɪfɪkənt/ | adj | đáng kể, quan trọng
policy | /ˈpɒləsi/ | n | chính sách
individual | /ˌɪndɪˈvɪdʒuəl/ | n, adj | cá nhân
require | /rɪˈkwaɪə/ | v | yêu cầu, đòi hỏi
consequence | /ˈkɒnsɪkwəns/ | n | hậu quả
evidence | /ˈevɪdəns/ | n | bằng chứng
percentage | /pəˈsentɪdʒ/ | n | tỷ lệ phần trăm
trend | /trend/ | n | xu hướng
contribute | /kənˈtrɪbjuːt/ | v | đóng góp`},
];
