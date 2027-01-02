// One row per camera setup. R = Ravi, S = Swathine, F = Friend, V = Vaishnavi, T = Ravi's narration, N = Card/Title.
export const shots=[
// SCENE 01 — MYSTERY OPENING
[1,'sky','','intro',50,''],
[1,'sky','','title',50,''],
[1,'bg_saec_gate','','past',50,'Before everything changed…'],

// SCENE 02 — COLLEGE INTRODUCTION
[2,'bg_saec_gate','S.A. Engineering College · MBA 2021–2023','college-card',50,''],
[2,'campus','S.A. Engineering College','gate',50,''],

// SCENE 03 — RAVI AND HIS DREAM
[3,'bg_classroom_corridor','S.A. Engineering College · MBA','ravi-friends',42,'F|Dei Ravi, MBA mudichittu enna panna pora?','R|Enakku business pannanum da.','F|Business-la risk adhigam da!','R|En dream-kaaga evlo risk venumnaalum eduppen da!'],

// SCENE 04 — HOW THEY MET
[4,'bg_classroom_corridor','Adjacent Classrooms','meet',45,'F|Ravi, idhu Swathine. En friend, pakkathu class.','F|Swathine, ivan Ravi. En classmate.','R|Hi!','S|Hi!'],

// SCENE 05 — COLLEGE FRIENDSHIP AND FOOD STREET
[5,'bg_food_street','College Days · 5 Friends','group',41,'F|Class mudinjiduchu… enga polam?','S|College pakkathula food street polaama?','V|Enakku semma pasi, first saapda polam!','R|Seri, ellaarum vaanga!'],

// SCENE 06 — FIVE FRIENDS MOVIE OUTING
[6,'campus','Weekend · 5 Friends','tickets',50,'F|Weekend ellaarum movie polaama?','V|Enga polam?','R|Ambattur Rakki Theatre polaama?','S|Seri, anju perum polam!'],
[6,'bg_rakki_theatre','Ambattur · Rakki Theatre','tickets',50,'R|Anju tickets-um ready! Vaa ulla polam.'],
[6,'bg_cinema_hall','Ambattur · Rakki Theatre','tickets-inside',50,'V|Anju perum serndhu theatre-la paakuradhe semma vibe!'],

// SCENE 07 — VAISHNAVI'S BIRTHDAY CONNECTION
[7,'bg_food_street','After MBA · March 2024','vaishnavi-recall',45,'T|College mudinjadhum ellaarum avanga avanga velai-la busy aayittom…','V|March 3 — Vaishnavi’s Birthday!'],
[7,'desk','March 2024 · Phone Call','split-call',50,'S|Ravi, March 3 enna nu nyabagam irukka?','R|Vaishnavi birthday dhaane?','S|Aama! Avalukku enna gift vaangalaam?','R|Edhaavadhu different-ah vaangalaam.','S|Seri, Red Hills mall polaama?','R|Polam!'],

// SCENE 08 — THE FUNNY GIFT
[8,'stall','Red Hills Mall · 3 March 2024','mall-arrive',50,'R|Vaa, ulla gift shop-la paakalaam.'],
[8,'bg_mall_giftshop','Red Hills Mall · 3 March 2024','gift',50,'S|Enna Ravi, edhaavadhu select panniya?','R|Naan oru super gift select pannitten!','S|Enna gift? Kaattu!','R|Nee paaren!'],
[8,'bg_mall_giftshop','Vaishnavi’s Birthday · 3 March 2024','braid',50,'S|Dei Ravi! Savuri mudiya?!','S|Idhaiya Vaishnavi-ku gift-ah kudukka pora?','R|Ava idha paathadhum sirippaale!','S|Unna enna panradhu!','S|Nalla vela naan vera gift vaangitten!'],

// SCENE 09 — MAY 5, 2024
[9,'bg_sivan_temple','May 5, 2024 · Thamaraipakkam','temple',50,'T|College days-la enga ponaalum mostly friends-oda dhaan povom.','T|Aana annaikku…','T|Namma rendu per mattum veliya ponom.','S|Romba peaceful-ah irukku la?','R|Aama…','R|Adutha plan enna?','S|Movie polaama?','R|Seri, vaa!'],

// SCENE 10 — MOVIE, PIZZA AND COFFEE
[10,'bg_cinema_hall','Mall Cinema · 5 May 2024','screen',50,'R|Dhanush padam Naane Varuvean paakalaama?','S|Seri, paakalaam!'],
[10,'dominos','Domino’s · 5 May 2024','pizza',69,'S|Pasikkudhu… edhaavadhu saapdalaama?','R|Domino’s polaam!','R|Onion pizza vaangirukken. Saapdu!','S|Idhu nallave illa…','S|Vera vaangiralaama?'],
[10,'stall','Outside Mall · 5 May 2024','coffee',37,'R|Oru karupatti coffee kudichittu polama?','S|Nee kudi, enakku vendaam.','T|Annaikku andha table-la ore oru coffee. Enakku mattum.'],

// SCENE 11 — INSTAGRAM AND MANALI MEMORIES
[11,'room','Instagram · Memories','dm',60,'T|Instagram-la naan romba kammiya dhaan followers vachiruppen.','T|Adhigama yaar kittayum pesa maatten.','T|Unna kooda oru time unfollow pannirukken.','S|Enna, naan dhaan message pannanuma?'],
[11,'bg_manali_story','Manali · Instagram Story','dm',55,'S|Enna shirt podaama story potrukka?','R|Adhaan Manali varaikkum vandhaachu la!'],

// SCENE 12 — DECEMBER 19, 2026
[12,'bg_classroom_corridor','Flashback · College Days','recall-risk',42,'R|En dream-kaaga evlo risk venumnaalum eduppen da!'],
[12,'desk','19 December 2026 · 26th Birthday','alone',65,'T|Business-kaaga neraiya sacrifice pannirukken.','T|Enakku appo varaikkum business dhaan full focus.','T|December 19, 2026…','T|Enakku 26 vayasu.','T|Adhuvaraikkum yaar melayum love-ngra feeling vandhadhe illa.'],

// SCENE 13 — THE UNEXPECTED PHONE CALL
[13,'desk','20 December 2026 · Incoming Call','call',70,''],
[13,'bg_thiruninravur_temple','20 December · Phone Call','phoneS',50,'S|Hello Ravi! Enna panra?','S|Saaptiya?'],
[13,'desk','20 December · Phone Call','phoneR',65,'R|Saapten… nee saaptiya?','R|Enga irukka?'],
[13,'bg_thiruninravur_temple','Thiruninravur · Phone Call','phoneS',50,'S|Naan inga Thiruninravur kovil-la irukken.','S|Appavum thambiyum irumudi vaangittu Sabarimala poraanga.','S|Adhaan inga vandhirukkom.','S|Nee indha ooru dhaane?','S|Unnaala vara mudiyuma?','S|Variya?'],
[13,'desk','20 December · Phone Call','phoneR',65,'R|Seri okay, varen!'],

// SCENE 14 — THIRUNINRAVUR TEMPLE AND HAND HOLDING
[14,'street','Thiruninravur · Kovil Vaasal','meeting',65,'S|Nee enna Vellore pogalaya?','T|Vazhakkama Friday-na Vellore poyiduven. Adhaan nee appadi ketta.','S|Enna ivlo height-ah valandhutta?','R|Naan indha height-la dhaan irukken!','R|Nethu enakku birthday.','S|Aiyayo! Sorry Ravi…','S|Enakku theriyadhu.','S|Romba guilty-ah feel aagudhu.','R|Paravaala, vidu.'],
[14,'bg_thiruninravur_temple','Kovil Vaasal · Family','family',53,'S|Vaa, appa amma anga irukkaanga.','R|Vanakkam!','T|Un appa, amma, thambi kitta pesittu, namma rendu perum road pakkam nadandhom.'],
[14,'road','Thiruninravur · Road Crossing','crossing',61,''],
[14,'hero_hand_hold','20 December · Andha Oru Second','hold',50,'T|December 20…','T|Matha naal maadhiri dhaan andha naalum aarambichudhu.','T|Aana nee en kaiya pidicha andha oru second…','T|Enakku enna aachunnu solla theriyala.'],

// SCENE 15 — PERAMBUR SRI SRINIVASA (PS4)
[15,'ps4','Perambur Sri Srinivasa · PS4','drinks',50,'R|Enakku coffee… unakku?','S|Watermelon juice.','T|Annaikku May 5-la ore oru coffee. Innaikku pakkathula un watermelon juice-um.','S|Seri Ravi, naan kelamburen.','S|Nethu un birthday-nu theriyama pochu…','S|Innum guilty-ah feel aagudhu.','R|Paravaala… paathu po.'],
[15,'street','20 December · Departure','part',54,'T|Appuram rendu perum avanga avanga vazhiya kelambittom.'],

// SCENE 16 — THANKS FOR COMING
[16,'room','20 December · Same Night','dm',75,'S|Thanks for coming.','S|Nethu un birthday theriyama pochu… innum guilty-ah feel aagudhu.'],
[16,'night','Konja Naal Kazhichu','alone',65,'T|Adhukku apram oru thadava mattum summa trip pathi pesinom.','T|Avlodhaan…','T|Adhukku apram vera edhuvum pesala.'],

// SCENE 17 — HIS FIRST LOVE
[17,'lake','His First Love','reflect',68,'T|26 varushama en life-la neraiya per vandhirukkaanga.','T|Aana yaar melayum enakku indha feeling vandhadhu illa.','T|December 19 varaikkum business dhaan en ulagam.','T|December 20…','T|Nee en kaiya pidicha andha nimisham…','T|Life-la first time enakku love-ngra feeling vandhuchu.','R|Swathine…','R|En first love nee dhaan.'],

// SCENE 18 — THE FINAL PROPOSAL
[18,'lake','Balaji Ravi','proposal',63,'R|December 19 varaikkum enakku business dhaan full focus.','R|Business-kaaga naan neraiya sacrifice pannirukken.'],
[18,'bg_classroom_corridor','Flashback · College Corridor','recall-risk',42,'R|En dream-kaaga evlo risk venumnaalum eduppen da!'],
[18,'lake','Balaji Ravi','proposal',63,'R|Unakke theriyum la…','R|Naan business-kaaga evlo risk venalum eduppen.','R|Ippo unakkaagavum evlo risk venalum eduppen.'],
[18,'hero_hand_hold','20 December · Hand Holding','hold',50,'R|Andha naal road cross pannumbodhu en kaiya pidichuttu pona…'],
[18,'bg_thiruninravur_temple','20 December · Phone Call','echo',50,'S|Variya?'],
[18,'lake','Balaji Ravi','end',68,'R|Adhe maari…','R|Swathine…','Swathine,|En life long en kaiya pidichuttu en kooda variya?']
]
