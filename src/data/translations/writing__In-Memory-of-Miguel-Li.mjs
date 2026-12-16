/*
 * 懷念 Miguel 李維晏老師紀念頁的英文對照表。
 * 來源頁：src/data/static-pages/writing__In-Memory-of-Miguel-Li.html
 *
 * ══ 這一份和其他頁不同，先讀完再改 ══
 *
 * ⚠ 具名留言是**別人寫給逝者的話**，不是 Matt 的文章。
 *   英文是譯文，不是原作者自己的用字。
 *
 *   ✅ Matt 的決定：照譯，並在英文頁標明譯文來源。
 *
 *   ✅ 2026-08-17 遷移完成，這句已經上線：
 *       Messages below are translated from the Chinese original.
 *   少了它，英文讀者會以為那些字是原作者用英文寫的。
 *
 *   放法是**接在三個區塊的副標之後**（見 README 的「片段重新分配」），
 *   不另外插新元素：
 *       #remembrances  懷念 Miguel 老師的生平側寫與紀念文字。
 *       #voices        這些是學生願意公開分享的留言與故事…
 *       #courses       依課程整理學生的回饋…
 *   三個區塊各自獨立呈現譯文，只標一次會有兩區沒有交代。
 *
 *   ⚠ #board 刻意**不標**：那一區是從 Google Sheet 即時抓的中文原文，
 *     根本沒有經過翻譯，標上去反而是錯的。
 *
 * ⚠ 姓名一律保留原字，不音譯、不編造英文名（同 atcc-judges 的處理）。
 *
 * ⚠ 留言板 #boardWall 從 Google Sheet 即時抓取，不在版控也不在翻譯範圍。
 *   那裡面是還在陸續增加的留言，含姓名，本來就刻意不寫進 HTML。
 *
 * 語域：這是紀念頁。英文要保住原文的溫度與口語感——
 *   學生寫「笑到肚子痛」「推爆」就不要改成 "highly recommended"。
 *   把悼念文字改寫成訃聞體，是這份翻譯最容易犯、也最傷的錯。
 */
export const KEEP = [
  '李維晏', '黃翊晟', '蔡璨鴻', '許哲榮', '劉于榕', '顏競廷', '林澄', '七七',
  '林咕基', '陳承鴻', '林偉明', '梁筠敏', '蘇以文', '匿名',
  '葉紫芳', '王道一', '蘇政維', '廖士翔',
];

/* 原文頁沒有、英文版刻意新增的條目。
   譯文來源標示不在這裡——它接在三個區塊副標的譯文尾巴（見檔頭），
   所以不是獨立條目。留一個沒人用的 key 只會讓下一個人以為它有作用。 */
export const ADDED = [];

/* 只剩封存頁用得到的條目（#342）。mattye.dev 的紀念頁改走站台版型後，
   片段拿掉了自己的頂欄（站名「懷念 Miguel／李維晏老師」與深淺色鈕），
   但 scripts/sync-miguel-en.mjs 會拿同一份 MAP 去翻專屬 repo 的 site/index.html，
   那份還有頂欄——刪掉這三條，英文封存頁的頂欄會留下中文。
   check-translations 不把這幾條算成過期。 */
export const ARCHIVE_ONLY = ['懷念 Miguel', '李維晏老師', '深淺色'];

export const MAP = {
  /* ── 導覽與標題 ── */
  '懷念 Miguel': 'Remembering Miguel',
  '李維晏老師': '李維晏',
  '生平': 'Her life',
  '留言板': 'Message board',
  '紀念文章': 'In memoriam',
  '學生的聲音': 'In their own words',
  '課程回憶': 'By course',
  '著作與資源': 'Work and resources',
  '本頁目錄': 'On this page',
  '教育是分享快樂的志業': 'Teaching is the work of sharing joy',
  '李維晏': '李維晏',
  '國立臺灣大學寫作教學中心副教授兼中心主任':
    'Associate Professor and Director, Academic Writing Education Center, National Taiwan University',
  '????.03.24 — 2026.05.20（Miguel：才不告訴你哩）':
    '????.03.24 — 2026.05.20 (Miguel: "I\'m not telling you")',
  '「教育是分享快樂的志業。」': '"Teaching is the work of sharing joy."',
  /* 統計卡的「值」，旁邊那三格是 536+、13——這裡塞不下一整句。
     說明的部分放到標籤（見下面的 '橫跨'）。 */
  '104 — 113 學年': '104–113',

  /* ── 生平 ── */
  '李維晏（Miguel）是國立臺灣大學寫作教學中心副教授兼中心主任。她是排灣族，個性樂觀、談吐幽默，在共同教育領域開設「小故事，大世界」「框架外的思考：五分鐘英文講台」「工程學術英文寫作與口頭報告」「學術英文論文寫作與發表」「英文寫作基礎」等課程，選課人數動輒五、六百人，是台大學生口耳相傳、在 PTT 上「推爆」的傳奇教師。':
    '李維晏 — Miguel — was Associate Professor and Director of the Academic Writing Education Center at National Taiwan University. Paiwan, cheerful, and very funny, she taught general education courses including "Small Stories, Big World", "Thinking Outside the Box: Five Minutes on the English Stage", "Academic English Writing and Oral Presentation for Engineering", "Academic English Paper Writing and Publication" and "Fundamentals of English Writing". Five or six hundred students would sign up. Word of mouth made her a legend at NTU, and the recommendations on PTT ran off the page.',
  '她畢業於美國奧馬市大學共同教育系，後赴英國杜倫大學取得英語及語言學碩士與教育學博士，曾任教於國立臺北教育大學、銘傳大學與東吳大學，最後落腳台大寫作教學中心。專長橫跨英語教學、學術寫作與口頭發表、英語教學法、師資培訓與溝通表達；她三度獲頒台大教學優良教師，並榮獲教學傑出教師。':
    'She graduated in general education from the University of Nebraska at Omaha, then took an MA in English language and linguistics and a doctorate in education at Durham University in the UK. She taught at National Taipei University of Education, Ming Chuan University and Soochow University before settling at NTU\'s writing centre. Her expertise spanned English language teaching, academic writing and oral presentation, pedagogy, teacher training, and communication. She was named an NTU Distinguished Teacher three times, and received the university\'s highest teaching award.',
  'Miguel 的教學不靠取悅學生。她言詞犀利、評論一針見血，卻有一顆柔軟的心——她說，她發現台大學生其實很寂寞，於是開設「小故事，大世界」，讓每個學生都試著用英語說出一個故事、被好好地聽見。她相信「重點不在 what，而在 why」，要解決學生的問題，得先問對問題；她不相信單一一種教學法能教會所有人，於是翻轉教室、混合式教學、用色紙分組、設計「無痛換組」，只為讓每個學生都能在課堂裡找到自己的位置。':
    "Miguel did not teach by pleasing students. She was sharp-tongued and her comments went straight to the point — and underneath was a very soft heart. NTU students, she said, were lonely, so she created \"Small Stories, Big World\" to have every one of them tell a story in English and be properly heard. She believed the point was never the *what* but the *why*: to solve a student's problem you first have to ask the right question. She did not believe any one method could teach everyone, so she flipped the classroom, blended her formats, sorted groups with coloured paper and designed a painless way to switch groups — all so that every student could find their own place in the room.",
  '她總能把艱深的知識，用最白話、最好懂的方式傳遞——這份本領，來自她自己的人生。赴英深造前夕家中遭逢變故，她回台擔任雙語幼兒園的英語老師，學著把複雜的東西講給連中文都還說不清楚的孩子聽。也許正因如此，無論面對的是幼兒、大學生還是博士生，她都能讓人聽懂、讓人想聽。':
    'She could take difficult knowledge and hand it over in the plainest, most understandable words — a skill that came out of her own life. On the eve of leaving to study in Britain, something happened at home, and she came back to Taiwan to teach English at a bilingual kindergarten, learning to explain complicated things to children who could not yet manage Chinese. Perhaps that is why, whether she faced a five-year-old, an undergraduate or a doctoral candidate, they understood her — and wanted to keep listening.',
  '在她的課堂上，笑聲幾乎沒有停過；下課後，學生帶走的不只是寫作與演講的技巧，還有看待人生的角度與勇氣。2026 年 5 月 20 日，Miguel 老師離開了我們。這個網站，收錄了十多年來、橫跨數十個學期、數百位學生留下的聲音——願這些故事，繼續被說下去。':
    'In her classroom the laughter barely stopped. What students carried out afterwards was not only technique in writing and speaking, but a way of looking at life, and the nerve to try. On 20 May 2026, Miguel left us. This site gathers the voices of several hundred students across more than a decade and dozens of semesters — may these stories go on being told.',
  '專長': 'Expertise',
  '英語教學・學術寫作與口頭發表・英語教學法・師資培訓・溝通與表達':
    'English language teaching · academic writing and oral presentation · pedagogy · teacher training · communication',
  '學歷': 'Education',
  '美國奧馬市大學共同教育系學士｜英國杜倫大學英語及語言學碩士、教育學博士':
    'BA in general education, University of Nebraska at Omaha | MA in English language and linguistics and EdD, Durham University',
  '榮譽': 'Honours',
  '台大教學優良教師（三度獲獎）・台大教學傑出教師':
    'NTU Distinguished Teacher (three times) · NTU Outstanding Teaching Award',
  '代表課程': 'Signature courses',
  '小故事，大世界｜框架外的思考：五分鐘英文講台｜工程學術英文寫作與口頭報告':
    'Small Stories, Big World | Thinking Outside the Box: Five Minutes on the English Stage | Academic English Writing and Oral Presentation for Engineering',

  /*
   * ── JS 生成的字串（2026-08-17 補）──────────────────────────────
   *
   * 這 12 條原本**抽取器看不見**：頁內有一行
   *   .replace(/[&<>"]/g, m => ({ '&': '&amp;', '"': '&quot;' }[m]))
   * 正則字面值裡的 " 被舊版的樸素掃描當成字串開頭，之後所有引號配對整批位移，
   * 於是這些字串既沒被抽出、也不會被對照表的驗證點名。斷詞改成真的逐字掃描
   * （scripts/lib/extract-strings.mjs 的 scanJsStrings）之後才浮出來。
   *
   * ⚠ 其中幾條是**與資料串接的片段**，不是完整句子：
   *     ['課程', DATA.stats.courses + ' 門']      → 值是數字，單位在英文裡不需要
   *     pool.length + ' / ' + total + ' 則'      → 同上
   *     c.count + ' 則學生回饋</span>'            → 尾巴帶著結尾標籤
   *   單位詞譯成空字串是刻意的（見 README 的片段重新分配說明），
   *   數字後面會留一個空白，那是無害的。
   */
  '懷念 Miguel 老師的生平側寫與紀念文字。':
    'Profiles and remembrances of Miguel. Messages below are translated from the Chinese original.',
  '留言則數': 'Messages',
  '課程': 'Courses',
  '門': '',
  /* 統計卡的「標籤」。中文的「學年」在值裡，英文移到標籤——
     值那一格是大字級，塞不下 "Academic years 104–113"（實測會斷成四行）。 */
  '橫跨': 'Academic years',
  '則': '',
  '學年': ' (academic years)',
  '則學生回饋</span>': 'student comments</span>',
  '（沒有符合的留言）': '(No matching messages)',
  '找不到符合的留言': 'No matching messages',
  '目前還沒有留言，歡迎成為第一個 ✍️': 'No messages yet — be the first ✍️',
  '留言載入中斷，請稍後重新整理。': 'Loading was interrupted. Please refresh in a moment.',

  /* ── 留言板 UI ── */
  '想對 Miguel 老師說的話，仍在繼續。歡迎在這裡留下你的思念。':
    'People are still finding things to say to Miguel. You are welcome to leave yours here.',
  '✍️ 我要留言': '✍️ Leave a message',
  '留言經主辦人員審核後刊出': 'Messages appear after review',
  '載入留言中…': 'Loading messages…',
  '深淺色': 'Light / dark',
  '李維晏 Miguel 老師': '李維晏 (Miguel)',
  '搜尋留言內容、姓名…': 'Search messages and names…',
  '搜尋留言板': 'Search the message board',
  '搜尋留言內容、姓名或課程…': 'Search messages, names or courses…',
  '搜尋留言': 'Search messages',
  '點擊更換留言': 'Click for another message',
  '相關頁面': 'Related pages',

  /* ── 紀念文章（寫作教學中心同仁） ── */
  '「沒有什麼事情是難的」——紀念李維晏老師':
    '"Nothing is difficult" — remembering 李維晏',
  '臺大寫作教學中心同仁': 'Colleagues of the NTU Academic Writing Education Center',
  '我們敬愛的李維晏老師，大家口中最棒的 Miguel，也是一路帶領寫作教學中心前行的主任，在這個夏日永遠離開了我們。':
    'Our much-loved 李維晏 — the Miguel everyone called the best — the director who carried this centre forward, left us for good this summer.',
  '我們總說Miguel是一個肩膀很寬的人。':
    'We always said Miguel had broad shoulders.',
  '她總會下意識地側過身，替身旁的人多擋一點風雨。學校交付的新任務，她率先承擔；教學的新方向，她率先摸索。當學生陷入迷惘、找不出癥結時，她總會耐心傾聽、細心觀察，再給出犀利而中肯的建議。':
    'She would turn without thinking to take a little more of the weather off whoever stood beside her. A new task from the university, and she took it first; a new direction in teaching, and she went first to find out what it was. When a student was lost and could not name the problem, she listened patiently, watched closely, and then said something sharp and exactly right.',
  '面對挑戰，Miguel向來從容篤定。當年參加寫作教學中心面試時，創立中心的蘇以文主任問及工作上可能遭遇的難處，她毫不猶豫地回答：「我覺得沒有什麼事情是難的。」':
    'Miguel met a challenge calmly. At her interview for the centre, its founding director 蘇以文 asked what she thought the difficulties of the job would be. She answered without hesitating: "I don\'t think anything is difficult."',
  '這句回應，反映出她性格中直率與堅毅的一面，也成為她日後工作的寫照。幾年之後，Miguel接下寫作教學中心主任的重任。蘇以文主任任內，奠定了寫作教學中心的基礎，而 Miguel 則承續蘇主任的理念，帶領中心成長，不斷拓展服務的深度與廣度，陪伴更多師生在教學與學習的路上前行。':
    'That answer showed the directness and the toughness in her, and it turned out to describe the years that followed. Some time later she took on the directorship herself. 蘇以文 had laid the centre\'s foundations; Miguel carried her thinking forward, grew the centre, widened and deepened what it offered, and walked alongside a great many more teachers and students.',
  '而她，也用十幾年的時間，實踐了當年她對蘇主任說的那句話。每當學校交付新任務，她的第一反應永遠是「我們可以試試看」，總是率先站到中心同仁前面，把未知與不確定留給自己。直到真的遇到難以突破的困境，她才會轉身邀請大家攜手面對，說：「我們一起試試看。」正是這份慣於主動擔當的姿態，讓身邊的所有人都感到踏實、安心。':
    'Over more than a decade she made good on what she had said. Whenever the university handed down something new, her first reaction was always "we can give it a go", and she would step out in front of her colleagues, keeping the unknown for herself. Only when something truly would not yield did she turn round and ask everyone in: "let\'s try it together." It was that habit of taking things on first that made everyone around her feel steady.',
  'Miguel 是一個藏不住創意的人，也是一個藏不住「在意」的人。她願意用盡一切力氣讓學生依靠，多年來，她辦公室的大門永遠為所有人敞開。她相信學英語不應該是孤獨的、焦慮的、也不該只侷限於課堂與課本。所以她創辦Fun with English，培養一批各有所長的輔導員，以一對一的方式陪伴同學，希望透過語言學習的樂趣，點燃學生持續精進的熱情。與此同時，她看見了學生「不敢開口」背後的困惑與迷茫，因此，她也帶領中心建立多元的寫作支援服務，讓學生在寫論文、交報告前能獲得專業的建議，有人一路相伴，一起梳理思路、琢磨文字。':
    'Miguel could not hide her ideas, and she could not hide how much she cared. She would spend everything she had to be something a student could lean on, and for years her office door stood open to anyone. Learning English, she believed, should not be lonely or anxious, and should not be confined to a classroom and a textbook. So she founded Fun with English, training a group of tutors with different strengths to sit with students one to one, hoping the pleasure of the language would light something that kept burning. She also saw the confusion behind a student\'s reluctance to speak, and built out the centre\'s writing support so that anyone facing a thesis or a report could get expert advice — and have company while they untangled their thinking and worked on the words.',
  '這些活動的背後都有著Miguel一貫的教學理念：學習的形式可以是充滿創意、多元的。她從不接受刻板、規律的課程，總是反覆問自己，還能怎麼讓它更有趣、更有效、更讓人想留下來。':
    'Behind all of it was one conviction: that learning can take many forms, and inventive ones. She would not accept a rigid, routine course, and kept asking herself how it could be made more interesting, more effective, more worth staying for.',
  '課堂上的她有著另一面——犀利、好玩、讓人措手不及。':
    'In class there was another side of her — sharp, playful, and liable to catch you off guard.',
  '「小故事，大世界」這門課融合了歐美大學廣泛運用的故事敘事（storytelling）教學理念，Miguel 則是臺大首位將這套理念系統化引入課堂的老師。課程從故事架構、舞台表達等層面展開訓練，帶領大家把個人的經歷轉化為大眾的話題，培養兼具感染力與能在台上獨當一面的表達者。她充滿創意的教學方式，讓課程在每學期選課時都湧入大量慕名前來的人潮，期末也讓許多學生不捨離去，網路上詢問選課攻略的聲音更是始終不絕。':
    '"Small Stories, Big World" drew on the storytelling pedagogy widely used in Western universities, and Miguel was the first at NTU to bring it into a classroom systematically. The course trained students in story structure and stage presence, turning personal experience into something an audience could hold, and producing speakers who could carry a room on their own. Her inventiveness meant registration filled with students who had heard about it; at the end of term many did not want to leave; and the requests online for advice on how to get in never stopped.',
  '「框架外的思考：五分鐘英文講台」的課程設計同樣能體現她的用心。她鼓勵學生先觀察生活難題，用創意設計解決方案，透過實際驗證與修正落實為企劃書，再以團隊形式完成簡報與英文演講，練習在有限的時間內清晰有力地傳達觀點。在她的引導下，學生跳出課堂邊界，憑藉課程所學參加各類競賽，不僅斬獲獎項，更有幸獲得國際企管大師的指點。或許，她的學生最終都會發覺，Miguel 想教的從來不只是溝通表達，更有推著學生走向未來，逼著他們突破思維框架、勇敢迎向挑戰的韌性。':
    '"Thinking Outside the Box" shows the same care. Students began by observing a real problem, designed something inventive to solve it, tested and revised it into a proposal, then presented and spoke in English as a team, practising how to make a point clearly and forcefully in very little time. Under her guidance they went beyond the classroom, entered competitions on the strength of what they had learned, won prizes, and in some cases were coached by internationally known figures in management. Sooner or later her students realised that what Miguel was teaching was never only communication — it was the resilience to break the frame you think inside, and to walk toward what comes next.',
  '若教學是一場肩並肩的遠行，那麼，做研究對Miguel而言，就是為了幫學生提前探路所點上的燈。':
    'If teaching was a long walk taken shoulder to shoulder, then research, for Miguel, was the lamp she lit to scout the path ahead for her students.',
  '她不相信「憑感覺教學」這回事。對Miguel 而言，她要知道學生真正卡在哪裡，她想知道教學究竟是只流於形式，還是能讓學生真正累積能力？當 AI 浪潮襲來，教育又該如何回應科技帶來的改變？帶著來自課堂的困惑與靈感，她紮紮實實地投入研究，將日常教學淬鍊成可被檢驗、傳遞的方法。對她而言，研究背後的數據與文獻，來自於一個純粹的念頭——想為學生們撥開迷霧。一如她的教學初衷：先蹲下來，看清楚學生在哪裡，才知道自己該站在哪裡。':
    'She did not believe in teaching by feel. She wanted to know where a student was actually stuck, and whether teaching was going through the motions or genuinely building capability. When AI arrived, she wanted to know how education should answer it. Carrying her questions and her hunches out of the classroom, she did the research properly, refining everyday teaching into methods that could be tested and passed on. Behind the data and the literature was one plain motive: to clear the fog for her students. It was the same instinct as her teaching — crouch down first, see exactly where the student is, and only then work out where you should stand.',
  '從每一門課程的用心準備，到一次次研究成果的累積，她的視線始終緊跟著學生的需求。正是這份不願放手的愛與執著，逼著她必須看得比別人遠、走得比別人快，她要確保當大時代的浪潮拍打過來時，她的學生擁有前瞻性的視野與應對能力。':
    'From the care she put into preparing each course to the research that accumulated year on year, her eye never left what students needed. It was that refusal to let go that made her look further ahead than others and move faster than them: she wanted her students to have the perspective and the means to meet whatever wave was coming.',
  '正因如此，早在 2022 年 AI 還未大規模改變世界前，敏銳的她就已經率先推行 Writing with AI 的活動，大膽讓科技成為學生學習的第一份助力，搭配輔導員的實體諮詢，讓學習的速度與品質兼顧。':
    'Which is why, in 2022, before AI had changed the world at scale, she was already running Writing with AI — boldly making the technology a student\'s first assistant, paired with in-person tutoring so that speed did not cost quality.',
  '而她大力推動，如今席捲各大校園的 3MT（三分鐘英語學術簡報）比賽，更是她送給全臺灣研究生的禮物。她堅信研究不該孤芳自賞，表達的力量與研究的深度同等重要，因此，這個活動從三所學校（臺大、臺師大、臺科大）一路推廣至全臺，讓學生能夠分享其學術研究成果，與不同背景的聽眾交流。直至 2025 年，敏銳的她再度跨出新的一步，透過視覺化展示的訓練，鼓勵學生打破學科的邊界、鍛鍊創新的思維，只為讓學生提升跨文化溝通的技巧，獲得與國際接軌的絕佳機會。':
    'And the 3MT — the three-minute thesis competition in English that now runs across campuses everywhere — was her gift to graduate students throughout Taiwan. Research, she insisted, should not admire itself in private: the power to express it matters as much as its depth. The event grew from three universities (NTU, NTNU and NTUST) to the whole country, giving students a way to share their work with audiences from other backgrounds. In 2025 she took another step, adding training in visual presentation to push students across disciplinary boundaries and sharpen how they think — all so they could communicate across cultures and meet the world on equal terms.',
  'Miguel曾獲頒三次臺大教學優良教師，更榮獲教學傑出教師的最高肯定。然而對 Miguel 而言，真正重要的是那些課堂結束多年後仍推開門找她敘舊的學生，是那些因為她的陪伴終於找到研究方向、找到表達的勇氣與樂趣的每一個學生。':
    'She was named an NTU Distinguished Teacher three times and received the university\'s highest teaching award. But what mattered to Miguel were the students who pushed her door open years after the course had ended just to catch up — and every student who, because she stayed with them, finally found a direction for their research, and the nerve and the pleasure of speaking.',
  '「教育是分享快樂的志業。」這是 Miguel常掛在嘴邊的一句話，也是她一生始終相信的信念。而要分享快樂，意味著要先願意毫無保留地敞開自己。這一生，Miguel都在努力打造能夠承接他人的所在，並且希望能再擴大一點，只為了能裝進更多人，擋下更多風雨。':
    '"Teaching is the work of sharing joy." She said it often, and she believed it all her life. To share joy you first have to be willing to open yourself completely. All her life Miguel worked at building somewhere that could hold other people — and wanted it a little bigger still, so it could hold more of them and keep more of the weather off.',
  '寫作教學中心的同仁將會記得Miguel說的，沒有什麼事是難的。':
    'Her colleagues at the centre will remember what Miguel said: nothing is difficult.',
  '而直到她離開之後，我們才明白，原來那些事情之所以沒有那麼難，是因為一直都是她走在前面。':
    'And only after she was gone did we understand why so little had been difficult: she had been walking in front the whole time.',
  '如今，我們將帶著她留下的信念，繼續陪伴每一位學生，讓這份對教育的熱忱、溫暖延續下去。':
    'We will carry what she believed and go on walking beside every student, so that the warmth and the conviction keep going.',
  '本文由臺大寫作教學中心同仁共同整理資料、撰寫，部分內容引用自《臺大教學傑出教師的故事》及寫作教學中心歷年活動紀錄。':
    'Written and compiled by colleagues at the NTU Academic Writing Education Center, drawing in part on *Stories of NTU\'s Outstanding Teachers* and the centre\'s records of past events.',
  '更多懷念 Miguel 老師的生平側寫與紀念文字，整理中，將陸續刊登。':
    'More recollections and tributes are being gathered and will be published as they come in.',

  /* ── 學生的聲音（區塊文案） ── */
  /* 譯文來源標示（見檔頭）：接在區塊副標之後。 */
  '這些是學生願意公開分享的留言與故事，不分課程。點一下卡片，換一則來讀。':
    'Messages and stories students were willing to share publicly, from any course. Click a card for another. ' +
    'Messages below are translated from the Chinese original.',
  '‹ 上一則': '‹ Previous',
  '下一則 ›': 'Next ›',
  '🔀 隨機': '🔀 Random',
  '點卡片或按「下一則」即可閱讀更多留言':
    'Click a card or press Next to read more',
  '依課程整理學生的回饋：每門課先是綜合心得，下方為學生願意公開分享的具名留言。':
    'Feedback organised by course: a summary of the responses first, then the named messages students were willing to share. ' +
    'Messages below are translated from the Chinese original.',
  '匿名': 'Anonymous',
  '匿名　小故事，大世界': 'Anonymous — Small Stories, Big World',
  '匿名　109-2　PTT/Dcard 課程心得彙整':
    'Anonymous — semester 109-2 — compiled from PTT and Dcard course reviews',
  '匿名　113-2　人生畢業典禮留言板':
    'Anonymous — semester 113-2 — from the graduation message board',
  '匿名　PTT/Dcard 課程心得彙整': 'Anonymous — compiled from PTT and Dcard course reviews',
  'PTT/Dcard 課程心得彙整': 'Compiled from PTT and Dcard course reviews',
  '黃翊晟　107-1（2018年）　人生畢業典禮留言板':
    '黃翊晟 — semester 107-1 (2018) — from the graduation message board',
  '蔡璨鴻　113-1　人生畢業典禮留言板':
    '蔡璨鴻 — semester 113-1 — from the graduation message board',
  'Bella　114-1　人生畢業典禮留言板':
    'Bella — semester 114-1 — from the graduation message board',
  '我的快樂大計畫　107-1　人生畢業典禮留言板':
    '"My Big Happiness Project" team — semester 107-1 — from the graduation message board',
  '許哲榮　108-1　人生畢業典禮留言板':
    '許哲榮 — semester 108-1 — from the graduation message board',
  '劉于榕　103-1；103-2　人生畢業典禮留言板':
    '劉于榕 — semesters 103-1 and 103-2 — from the graduation message board',

  /* ── 課程區塊 ── */
  '小故事，大世界': 'Small Stories, Big World',
  '250 則回饋': '250 responses',
  '這是 Miguel 最具代表性的通識課，自 106 學年起十年間累積了數百則回饋。學生最常提到的，是她說故事的魅力——每堂課穿插的人生故事讓人「笑到肚子痛」，卻又在歡笑中學會 Story of Self／Us／Now 的敘事架構。許多人形容這是「大學生涯最愛、最想一修再修」的一門課；她對故事（甚至對人生）「一針見血」的講評、用心設計的分組與每週貼心的提醒信，都讓人難忘。':
    "Miguel's signature general education course, with several hundred responses gathered over the decade since 2017. What students mention most is how she told a story — the pieces of her own life dropped into each class left people laughing until their sides hurt, and somewhere in the laughter they picked up the Story of Self / Us / Now structure. Many call it the course they loved most at university and would take again and again. Her comments on a story — and on life — went straight to the point; the group design was thought through; and the weekly reminder emails are still remembered.",
  '框架外的思考：五分鐘英文講台': 'Thinking Outside the Box: Five Minutes on the English Stage',
  '123 則回饋': '123 responses',
  '工程學術英文寫作與口頭報告':
    'Academic English Writing and Oral Presentation for Engineering',
  '46 則回饋': '46 responses',
  '英文寫作基礎': 'Fundamentals of English Writing',
  '24 則回饋': '24 responses',
  '在這門小班寫作課裡，Miguel 用清楚、有架構又有趣的方式，帶學生打好英文寫作的地基。學生稱讚她的簡報精緻、診斷問題「一針見血」、課後還會撥空一對一輔導，也欣賞她把邏輯思考與批判帶進寫作。':
    'In this small writing class Miguel laid the foundations of English writing clearly, structurally and enjoyably. Students praised the polish of her slides, how precisely she diagnosed a problem, and the one-to-one time she made after class — and valued the way she brought logic and criticism into writing.',
  '自我探索寫作系列：履歷自薦信與自我行銷':
    'Writing for Self-Discovery: CVs, Cover Letters and Selling Yourself',
  '11 則回饋': '11 responses',
  '這是一門非常貼近大學生需求的實用課：從完全不懂 Resume／CV，到能寫出一篇得到老師肯定的文章，還有模擬面試的經驗。有同學因老師的協助順利錄取了管院的產學計畫。課程氣氛輕鬆有趣、緊湊不冷場，許多人直呼六週實在太短、意猶未盡，希望能跟著老師上得更久。':
    'A course pitched squarely at what undergraduates actually need: from no idea what a résumé or CV is, to a document she would sign off on, plus a mock interview. One student got onto a business school industry placement with her help. The atmosphere was relaxed and funny and never flagged; many said six weeks was far too short, and wished they could have kept going with her.',
  '自我探索寫作系列：自傳與自我行銷':
    'Writing for Self-Discovery: Personal Statements and Selling Yourself',
  '在自傳與自我行銷的課堂上，學生學到的不只是寫作技巧。許多人印象最深的，是 Miguel 給的一個提問——「你有沒有走在自己想要走的路上？」這句話讓人時時自省、對未來有了更清楚的規劃。課程實用、老師魅力十足，同學們普遍希望課程時數能再長一些，也期待醫學院區能開設類似的課。':
    'What students took from this class was more than technique. What stayed with most of them was a question Miguel asked: are you walking the road you actually want to walk? It kept coming back to them, and it made the future clearer. A practical course with a magnetic teacher — most wished it ran longer, and hoped something like it might be offered on the medical campus too.',
  '深造規劃英文寫作': 'English Writing for Graduate Study Applications',
  '7 則回饋': '7 responses',
  '這門幫助學生規劃出國深造的課，教 CV、SOP 的寫法，更像一場心靈探索——帶大家檢視自己的人生規劃、釐清自己是怎樣的人。小班制讓師生能一對一諮詢、彼此認識，被不少同學列為「大學以來最喜歡、最有收穫」的一門課。':
    'A course for students planning to study abroad, teaching how to write a CV and a statement of purpose — and functioning rather more like an inward search, having everyone examine their own plans and work out what kind of person they are. The small class allowed one-to-one advice and let people actually get to know each other. Several list it as the course they loved most, and got most from, in their whole degree.',
  '讀中生智：英文批判閱讀': 'Reading to Connect: Critical Reading in English',
  '5 則回饋': '5 responses',
  '這是一門扎實的英文批判閱讀課。學生說 Miguel 教學認真、風格有趣，擅長帶動討論氣氛，課程規劃結合實務、不流於理論，讓人確實培養出批判性閱讀的能力。':
    'A solid course in critical reading. Students describe Miguel as serious about the teaching and entertaining in style, good at getting a discussion going, with a syllabus tied to practice rather than floating in theory — and they came out able to read critically.',
  '學術英文論文寫作與發表': 'Academic English Paper Writing and Publication',
  '4 則回饋': '4 responses',
  '在這門論文寫作課裡，Miguel 教學脈絡清晰、三次作業都仔細批改，學生從她的修改中學到很多，連中文寫作也一併受惠。她也為學生爭取資源、犧牲下班時間協助諮詢改稿。':
    'Miguel taught this one with a clear through-line and marked all three assignments carefully; students learned a great deal from her edits, and their Chinese writing improved too. She also found resources for them, and gave up her own evenings to sit with drafts.',
  '經濟學英文寫作基礎': 'Fundamentals of English Writing for Economics',
  '3 則回饋': '3 responses',
  '雖然回饋不多，但都很真摯：學生說「Miguel 絕對是台大最棒的老師之一」，稱讚她認真地想把所會的都交給學生，能把有脈絡、有邏輯的文法與寫作知識連貫起來，讓人耳目一新。':
    'Few responses, but all of them heartfelt. Miguel is "absolutely one of the best teachers at NTU", students say, praising how seriously she tried to hand over everything she knew, and how she connected grammar and writing into something coherent and logical that felt new.',
  '科學研究與寫作': 'Scientific Research and Writing',
  '這是 Miguel 在 113 學年開設的課。學生說她「很有料」，教的東西讓人大開眼界——當他們與在美國讀書的同學分享課堂所學，才發現自己已經被訓練出國際與研究上的競爭力。師生互動良好、氣氛幽默。':
    'A course Miguel opened in 2024. Students say she had real substance, and what she taught opened their eyes — when they compared notes with friends studying in the US, they realised they had already been trained to compete internationally and in research. Good rapport, plenty of humour.',
  '醫學研究與論文發表': 'Medical Research and Publication',
  '1 則回饋': '1 response',
  '僅有一則回饋，但精準地道出了她的課堂特質：舉例實用、上課有趣、吸引人。':
    'Only one response, but it catches the class exactly: useful examples, interesting to sit in, and hard to look away from.',
  '學術英文寫作': 'Academic English Writing',
  'Miguel 是寫作教學中心主任，她的學術英文寫作課（含在東吳開設的寫作課）廣受好評。學生形容她個人風格獨特、開朗有活力，給的寫作建議一針見血、又懂得因材施教，「給的東西都很有用，但不會一次太多讓人無法吸收」；課堂幽默到讓人「上課又好笑、學得到東西」，更有人直呼她根本是自己的生涯導師。':
    'As director of the writing centre, Miguel\'s academic writing courses — including the one she taught at Soochow — were widely praised. Students describe a distinctive style, bright and full of energy, advice that went straight to the point, and a real gift for pitching to the individual: "everything she gave was useful, but never so much at once that you couldn\'t take it in." The class was funny enough that people said they laughed and learned at the same time, and more than one called her their career mentor outright.',
  'Miguel根本生涯導師哈哈哈笑瘋 愛死她':
    'Miguel is basically a life mentor lol I love her',
  '有Miguel就推爆啦！覺得是一位很會因材施教的老師，給的東西都很有用，但不會一次太多資訊量讓人沒辦法吸收，只要每週有複習她上課的重點，基本上作業都沒問題，可以收穫很多！':
    "If Miguel's teaching it, take it, no question. She's really good at teaching to the person in front of her — everything she gives you is useful, and never so much at once that you can't absorb it. Review the week's key points and the assignments are fine. You get a lot out of it.",
  '老師個人風格獨特，是開朗、有活力的老師。他給學生的寫作建議是一針見血，對於學生的問題很能夠給出完整的答案。':
    'A very distinctive teacher, bright and energetic. Her writing advice goes straight to the point, and she gives complete answers to whatever you ask.',

  /* ── 著作與資源 ── */
  '老師留下的著作、研究與公開課程——想再聽她上一堂課，隨時都可以。所有連結均經查證。':
    'The writing, research and open courses she left behind — one more class with her, whenever you want. Every link has been checked.',
  'NTU Scholars 個人檔案': 'NTU Scholars profile',
  '臺大電子報紀念文': 'NTU newsletter memorial piece',
  '學術著作': 'Publications',
  '博士論文（2013，Durham University）：The Investigation of Effectiveness and Practicality of English Language Teacher Education Programs in Taiwan':
    'Doctoral thesis (2013, Durham University): The Investigation of Effectiveness and Practicality of English Language Teacher Education Programs in Taiwan',
  '《卓越TA帶你飛：助教培訓手冊》（2022，臺大出版中心）':
    'Flying with an Excellent TA: A Teaching Assistant Training Handbook (2022, NTU Press)',
  '《卓越TA帶你飛：助教培訓手冊（第二版）》（2023，臺大出版中心）':
    'Flying with an Excellent TA: A Teaching Assistant Training Handbook, 2nd edition (2023, NTU Press)',
  '《五法歸一：理工論文卓越之道》（2025，文鶴出版，臺大寫作教學中心）':
    'Five Practical Approaches to One STEM-asterful Paper (2025, Wunhe Publishing, NTU Academic Writing Education Center)',
  'Li (2020). Pedagogic Exploration in Adapting Automatic Writing Evaluation Software into University Writing Classes. 3rd ICATE（國際研討會論文）':
    'Li (2020). Pedagogic Exploration in Adapting Automatic Writing Evaluation Software into University Writing Classes. 3rd ICATE (conference paper)',
  '初探專業英文寫作協力教學模式（國科會專題研究計畫，主持人）':
    'Exploring a collaborative teaching model for professional English writing (National Science and Technology Council research grant; PI)',
  '論自動寫作評量系統於大學英文寫作課程之影響（教育部教學實踐研究計畫，2019–2020，共同主持）':
    'The impact of automated writing evaluation systems on university English writing courses (Ministry of Education teaching practice research grant, 2019–2020; co-PI)',
  '讀得深刻，寫得出色：運用 KWL 閱讀策略增進大學生科普寫作成效（教育部教學實踐研究計畫，2022–2023，共同主持）':
    'Read Deeper and Write Well: using the KWL reading strategy to improve university students’ science-writing (Ministry of Education teaching practice research grant, 2022–2023; co-PI)',
  '專題式學習、合作學習並用以促進中文寫作課程成效——以「科普寫作」為例（教育部教學實踐研究計畫，2023–2024，共同主持）':
    'Combining project-based and cooperative learning to improve a Chinese writing course — the case of science writing (Ministry of Education teaching practice research grant, 2023–2024; co-PI)',
  '高等教育深耕計畫：寫作教學中心厚植學術力及推展深耕相關業務（多年度，主持人）':
    'Higher Education Sprout Project: strengthening academic capacity and deepening the work of the Writing Center (multi-year; PI)',
  '北科大創新教學工作坊：臺大寫作中心課程 CP 值爆表的秘密——學生本位設計與需求導向（2025）':
    'Taipei Tech innovative teaching workshop: the secret behind the Writing Center’s high-value courses — student-centered, needs-driven design (2025)',
  '北科大創新教學工作坊：「滿江紅」才是真愛？臺大生的「自虐式」學習法則（2025）':
    'Taipei Tech innovative teaching workshop: is a transcript full of red marks true love? How NTU students study the hard way (2025)',
  '研究計畫': 'Research projects',
  '大班級中團體去惰化教學實踐——小故事、大世界（教育部教學實踐研究計畫，2020–2021，成果報告全文）':
    'Countering social loafing in large classes — Small Stories, Big World (Ministry of Education teaching practice research grant, 2020–2021; full report)',
  '讀中生智：大班級英文閱讀「意義化」（教育部教學實踐研究計畫，2022–2023；111 年度績優計畫）':
    'Reading to Connect: making large-class English reading meaningful (Ministry of Education teaching practice research grant, 2022–2023; named an outstanding project for 2022)',
  '探討生成式 AI SciSpace 對學生邏輯思考之影響（國科會專題研究計畫，114 年度）':
    'The effect of the generative AI tool SciSpace on students\' logical thinking (National Science and Technology Council research grant, 2025)',
  '開放式課程（臺大 OCW）': 'Open courseware (NTU OCW)',
  '英文寫作基礎 Fundamentals of English Writing（完整 9 講）':
    'Fundamentals of English Writing (all nine lectures)',
  '英文寫作基礎 YouTube 播放清單': 'Fundamentals of English Writing — YouTube playlist',
  '讀中生智：英文批判閱讀 Reading to Connect（15 講，第 1 講由老師主講）':
    'Reading to Connect: Critical Reading in English (15 lectures; she gives the first)',
  'Reading to Connect（英語授課版）': 'Reading to Connect (English-taught version)',
  '新生講座：閱讀寫作能力——批判性閱讀之養成':
    'Freshman lecture: reading and writing — how critical reading is built',
  '演講與影音': 'Talks and video',
  '椰林講堂：教學改進 (SoTL) 研究成果（2016）':
    'Yeh-Lin Lecture: findings from scholarship of teaching and learning research (2016)',
  'NTU 3MT 賽前講堂：組織你的三分鐘簡報（2015）':
    'NTU 3MT pre-competition workshop: organising your three minutes (2015)',
  '遠哲 3mT4S 教師增能工作坊：英語短講技巧與簡報製作（2024）':
    'Yuan T. Lee Foundation 3mT4S teacher workshop: short talks in English, and building the slides (2024)',
  '遠哲 3mT4S 決賽評審講評（2023）':
    "Yuan T. Lee Foundation 3mT4S final — judge's remarks (2023)",
  'LTTC 70 週年祝賀影片（2021）': 'LTTC 70th anniversary message (2021)',
  '北科大創新教學工作坊：讓學生懷疑你是讀心術高手的教學設計（2025）':
    'Taipei Tech innovative teaching workshop: designing a class that makes students suspect you read minds (2025)',
  '多走一哩路 03——教學實踐計畫短片（2024，老師主講）':
    'One More Mile 03 — teaching practice project film (2024, presented by her)',
  '本網站留言彙整自學生的課程回饋、人生畢業典禮留言板與追思會留言。匿名回饋以「綜合意見」方式呈現，不公開個別內容；具名留言依其公開意願收錄，仍在持續確認與校訂中。':
    'The messages on this site are gathered from course feedback, the graduation message board and the memorial service. Anonymous feedback appears only in summary, never individually; named messages are included according to what each person was willing to make public, and are still being confirmed and corrected.',
  '← 回到 Matt Ye 的寫作列表': "← Back to Matt Ye's writing",
  '← 所有文章': '← All articles',
  '關於本站作者': 'About the author',
  '回首頁': 'Home',
  /* ══ 具名留言與課程綜述 ══
     依 Matt 的決定：照譯，英文頁上標明 translated from the Chinese original。
     這些是別人寫給逝者的話，英文是譯文而非原作者的用字。 */
  "每次都是第一堂課點名，方式是簽名條。關於這堂課有好多想分享&gt;&lt; 首先，是許多讓我感到特別用心的地方：\n 1.設想周到的分組方式 老師會請同學拿不同顏色的紙條，分別代表主動、被動、夜貓子、晨起型人，讓同學選擇組員時有參考依據，真的是十分的貼心!!! 而且還有前三週無痛直接換組的設計，也給予了同學更多的選擇空間\n 2.更換教室回應需求 由於後來加簽了許多同學，有人反映會沒位子坐，老師馬上就將上課教室改至普通一樓的大教室。有感受到老師盡力想給同學最好的上課體驗\n 3.超用心的課程提醒信 助教寫的提醒信超用心!!! 除了列出課程要求和內容外，也會分享一些生活裡的小趣事，感覺跟學生沒有什麼距離，每週都很期待提醒信寄來~\n Miguel：很有魅力的老師，又幽默實力又堅強，讓我每個星期一早上都充滿歡笑和啟發\n 總結：這門課應該是本學期最愛~ 課程設計十分用心、課程內容也很有意義，除了寫故事之外，更重要的是可以學習演講、練英文寫作和口說。整體來講真是又實用又有趣，大推!!!":
    "Attendance every first class, on a signing sheet. There's so much I want to say about this course &gt;&lt; First, the things that felt especially thought through:\n 1. The grouping. She had us take slips of paper in different colours for proactive, reactive, night owl and early riser, so you had something to go on when choosing teammates. Genuinely considerate!!! And for the first three weeks you could switch groups painlessly, which gave everyone more room.\n 2. Changing rooms when we needed it. So many people added the course that some said there weren't enough seats, and she moved us straight to the big room on the ground floor of the General Building. You could feel her trying to give everyone the best possible experience.\n 3. The weekly reminder emails. The TAs put so much into them!!! Besides the requirements and the content, they'd share little things from their week, so there was no distance between them and us. I looked forward to it arriving every week~\n Miguel: a magnetic teacher, funny and formidable at once. She filled every Monday morning with laughter and with something to think about.\n In short: probably my favourite course this semester~ The design and the content both meant something. Beyond writing stories, you learn to speak, and you practise writing and speaking English. Genuinely useful and genuinely fun. Highly recommend!!!",
  "「If you have something to bullshit about, then you have a story」 Miguel在第一堂課說的這句話，爾後成為我對這門課的記憶點，也是我與文字交會的十字路口，更是我人生志向的指標。課堂上的Miguel，像是將人生把玩在手中的角色，過往一切苦澀猶如魚露，在她幽默風趣的嘴上功夫烹調後，化為整到菜餚的甘甜與鮮美。\n 同樣發生在第一堂課：「辯論就能讓你贏得勝利，但故事可以讓你贏得人心」是Miguel，教會了我，面對人，重點不在於輸贏，而是能說到對方的心坎裡，站在對方的立場，設身處地為他人設想。\n 當初選擇這門課，純粹是出自好奇，從沒想過，我有機會站在全班面前，將自己在課堂上寫的作品朗讀出來，對於一個妥瑞氏症患者而言，那是極大的一種鼓勵，還記得當初自願當第一個上台朗讀的人，在說完自己的故事，接受同學喝采的那一刻，是多有成就感及滿足感的時刻。\n 如今，雖然不是用英文寫這些話，但文字與故事，已經成了我生活的一部分，在畢業後的這七年，我用文字與話語與學生溝通、理解，參與他們的過去、現在，以及未來；也用文字，將日常生活的點滴化為一片片文章；甚至到了最後，文字以書籍的方式，讓我創辦了讀書會，在失速的經濟列島上創造屬於自己的飛地，集結志同道合的友人，一起咀嚼文字、調味文字、創造文字。\n I know you had tons of things to bullshit about in the living world, then, bring them with you and say them out loud to the God in the heaven!\n \n— 雖然在畢業之後，一直沒有機會回去見妳一面，而我也早已忘記最後一次與你見面時，是發在什麼樣的場景，是有點可惜，但想起妳的時候，我的心中只有感激。感謝妳讓我有機會上這堂課；感謝妳邀請我到辦公室為我精進講稿，並且關心我；感謝妳讓我有機會、有勇氣，站在全班面前朗誦；感謝妳讓我愛上文字；感謝妳自此為我的人生帶來的光彩與熱情。":
    "\"If you have something to bullshit about, then you have a story.\" Miguel said it in the first class, and it became the thing I remember the course by — the crossroads where I met writing, and the marker for what I wanted from my life. In class she was someone who held life in her hands and turned it over; everything bitter in her past was like fish sauce, and after her wit had cooked with it, the whole dish came out sweet.\n Also from that first class: \"An argument can win you the victory, but a story can win you the heart.\" It was Miguel who taught me that with people, the point is not winning or losing — it is reaching the place where they actually live, standing where they stand, thinking as they would.\n I chose the course out of pure curiosity. I never imagined I would stand in front of the whole class and read out something I had written there. For someone with Tourette's, that was enormous encouragement. I remember volunteering to go first, and the moment I finished my story and the class applauded — how much that felt like something achieved.\n These words are not in English, but words and stories have become part of my life. In the seven years since I graduated I have used them to talk with students and understand them, to be part of their past and present and future; I have turned the small things of daily life into pieces of writing; and eventually words, in the form of books, led me to found a reading group — an enclave of my own on this runaway economic island, gathering friends who care about the same things to chew over words, season them, make them.\n I know you had tons of things to bullshit about in the living world, then, bring them with you and say them out loud to the God in the heaven!\n \n— I never got the chance to come back and see you after graduating, and I have long since forgotten what the setting was the last time we met, which is a shame. But when I think of you there is only gratitude. Thank you for letting me take that course; thank you for inviting me to your office to work on my script, and for asking how I was; thank you for giving me the chance and the nerve to read in front of everyone; thank you for making me love words; thank you for the colour and the heat you have brought to my life ever since.",
  "記得第一次見到老師的時候，她越過講台坐在第一排的桌子上，講著她在國外留學的一些趣事，那個笑聲爽朗地驅走了我下午第一節課的睡意。記得老師和我說過的第一句話，不知道是不幸還是大幸被分配到給老師點評我的故事，在我講完故事之後，她放下原本拿著我的稿子的手，直勾勾地看著我的眼睛說：「我太喜歡你的文字了！上台分享給同學聽好不好？」我愣了好一陣子，老師的眼睛就那麼望著我，慢慢等著我的回覆。當下突然想不起來上大學之後親耳聽到這麼真摯的稱讚是什麼時候了，我把這個瞬間放在心裡好久，沒有機會和老師說過我的感謝，那時候老師的眼神就像我媽媽小時候稱讚我的時候，說我今天值得一個蛋捲冰淇淋的樣子。 我不過只是一個老師給過A的學生，老師說不定也忘了我們曾經花過一個下午幫我潤我要上台的稿子，但我會記得，記得有一位老師曾經很喜歡很喜歡我的文字，祝老師畢業快樂！":
    "The first time I saw her she had come round the lectern and was sitting on a desk in the front row, telling us funny things from her time studying abroad, and that open laugh chased away the sleepiness of a first afternoon class. I remember the first thing she said to me. I don't know whether it was bad luck or very good luck that she was the one assigned to comment on my story. When I finished, she lowered the hand holding my script, looked straight into my eyes and said: \"I love your writing. Would you read it to the class?\" I froze for a while, and her eyes just stayed on me, waiting. I could not remember the last time since starting university that I had heard praise that sincere out loud. I kept that moment for a long time and never got the chance to thank her. The way she looked at me then was how my mother looked at me as a child when she said I'd earned an ice cream cone. I was only a student she gave an A to; she may well have forgotten the afternoon we spent polishing the script I was going to read. But I will remember. I will remember that a teacher once loved my writing very, very much. Happy graduation, Miguel.",
  "太愛這堂課 一不小心就寫的有夠長 抱歉了\n 課程內容：Story of Self -&gt; Story of Us -&gt; Story of Now 老師們一開始會教一些關於說故事的技巧，還有提供一些優秀的範例，之後就是團體與個人的實作與聽同學分享他們的好作品。\n 分組方式：老師會以兩個面向把教室分成總共四個象限——Day/Night Person x Early Bird/Last Minute Fighter，讓大家按照自己的做事時間和風格找夥伴組成四人一組。個人覺得這個制度超讚的。\n 李維晏老師（Miguel）上課時間：學期初。感覺很豪爽的一位老師，上課常分享很多有趣的身邊故事，第一堂課真的是被老師的魅力煞到，就死心踏地的留下來了。\n 老師上課超好笑，常常分享很好笑的故事，如果可以修100遍我絕對修爆那種，非常非常值得修的一門課。":
    "Loved this course so much I've accidentally written far too much, sorry.\n Content: Story of Self -&gt; Story of Us -&gt; Story of Now. They start by teaching storytelling technique and giving you strong examples, then it's group and individual practice and listening to the good work classmates share.\n Grouping: she splits the room into four quadrants on two axes — day/night person × early bird/last-minute fighter — so you find teammates who work the way you do, four to a group. Personally I think the system is brilliant.\n 李維晏 (Miguel), start of term: she comes across as very open-hearted, and often shares funny things from her own life. The first class I was completely won over by her, and after that I was staying no matter what.\n She is hilarious in class and tells very funny stories. If I could take it a hundred times I absolutely would. Enormously worth taking.",
  "在「框架外的思考」裡，Miguel 帶學生從零寫出一份英文企劃案，並透過真實專案（如幫助「希恩之家」）與校外競賽實際操練。學生說她把艱澀的學術與商業寫作，拆解成清晰好用的架構（SPSE、DE-FEAR、Why-What-How-If），上課幽默又一針見血，常以自身故事啟發思考；不少人因此「被圈粉」、把她當成一生的 role model。":
    "In \"Thinking Outside the Box\", Miguel took students from nothing to a finished proposal in English, tested against real projects (helping the Sheng-En Home, for one) and outside competitions. Students say she broke difficult academic and business writing down into structures that were clear and actually usable — SPSE, DE-FEAR, Why-What-How-If — and taught with humour and a very sharp eye, often using her own life to start people thinking. A good many came away fans for life, and treat her as a role model.",
  "To Miguel 從小的夢想是幫助偏鄉教育。大一那年，我參加了一次提案競賽，結果輸得落花流水。因此大二時，我走進了 Miguel 的「框架外思考」課堂，雖然收穫滿滿，但最令我印象深刻的，是Miguel 無意中的那句：「你不要告訴我你要做 charity 喔。Charity is never charity; charity is business in the name of charity.」 這句話當頭棒喝般敲醒了台下迷茫的我，我終於知道大一那次失敗的原因了。而現在的我在做專案時，時時刻刻都會用這句話提醒自己、重新校準方向，並正朝著夢想一步步邁進。雖然二十歲的我，還沒辦法寫出一個多麼偉大的故事獻給 Miguel，但希望有一天，我可以創造屬於自己的小天地and Miguel will be proud of that.":
    "To Miguel — ever since I was small, my dream was to help education in rural areas. In my first year I entered a proposal competition and lost badly. So in my second year I walked into Miguel's \"Thinking Outside the Box\". I got a great deal from it, but what stayed with me most was something she said almost in passing: \"Don't tell me you're doing charity. Charity is never charity; charity is business in the name of charity.\" It hit me like a stick across the shoulders, and I finally understood why I had failed the year before. Now, whenever I work on a project, I use that line to check myself and re-aim, and I am walking toward the dream step by step. At twenty I still cannot write a story grand enough to offer Miguel — but I hope that one day I will build a small world of my own, and Miguel will be proud of that.",
  "時隔八年，我還記得當初我們這組提出「我的快樂大計畫」的想法時，Miguel的形容是那天窗外下著雨，她喝著咖啡，看向窗外的雨滴落下。一方面想著這個proposal題目很有意義，一方面也想著這個題目很難執行。因此她陷入了兩難，但是真心誠懇地希望我們去試試看。\n 因為她的鼓勵與支持，這也是我遇到的一門很難得組員都很認真又很團結的通識課。回顧八年前的群組聊天紀錄，原來大家即使有很多期中期末考，還是願意擠出時間密集討論、來回修改這麼多次；原來在大學時期來自不同科系、不同年級的我們，主動提出不同建議的同時，也能虛心接受不同的意見，有禮的尊重不同想法，並在最後共同決定出一版現在看會覺得青澀又不得不佩服當時做出成果的我們。能夠遇到這群好組員，我覺得並非純粹是偶然運氣不錯，而是Miguel為這門課的設計與她教學的風格及影響力，讓我們很願意為世界變好而做出努力。\n 我還記得Miguel在課堂上分享過去溪頭受訓的故事，當初她一直抱怨爬山好累，幹嘛要來這邊受苦，但怎麼同梯的室友都不會這樣覺得。結果以為室友安靜淡然地接受這一切，但晚上聽到她說夢話：「為什麼要來溪頭？我不要去溪頭...」Miguel告訴我們說這是秘密，原來那位室友其實很壓抑自己的心，很有趣被她發現了。\n \n— 謝謝Miguel，也謝謝為這個活動付出的你們！\n這張照片是當時最後一堂課拍的，Miguel說她要站後面一點，因為這樣臉會比較小xD":
    "Eight years on, I still remember how Miguel described the day our group proposed \"My Big Happiness Project\": rain outside the window, her coffee, watching the drops come down. On one hand she thought the proposal really meant something; on the other she thought it would be very hard to pull off. So she was torn — and she sincerely wanted us to try.\n Because she encouraged and backed us, it turned into the rare general education course where every member of the group was serious and pulled together. Looking back at the group chat from eight years ago: even with midterms and finals, everyone still made time for intense discussion and revised it back and forth that many times. We were from different departments and different years, and we could put forward our own suggestions and take other people's with an open mind and real courtesy, and finally agree on a version that looks green to me now — and that I still can't help admiring us for making. Meeting that group of people was not just luck; it was the way Miguel designed and taught the course, which made us willing to put in the work to make the world a bit better.\n I still remember the story she told about her training at Xitou. She kept complaining about how tiring the climb was and why she was putting herself through it, and wondered why none of her roommates felt the same. She thought her roommate was quietly accepting all of it — until she heard her talking in her sleep that night: \"Why did we come to Xitou? I don't want to go to Xitou…\" Miguel told us it was a secret. The roommate had been holding it all in, and it was very funny that Miguel had found her out.\n \n— Thank you, Miguel, and thank you to everyone who put this together.\nThis photo was taken in the last class. Miguel said she'd stand a bit further back, because it makes your face look smaller lol",
  "我最印象深刻的其實是老師在台大（可能?）遇見土地公的故事。老師在從活大走進去的時候遇到一個長相很傳統的老人，老人就對她說：「這一切是命，但你會撐過去的、而且你會有福報的。」老師感到納悶之餘，老人就消失了。再繼續走小徑的路上注意到小土地公廟，定睛一看才發現跟那個老人長的一樣！那天傍晚就收到弟弟的噩耗，接下來就開始處理其他事情。\n 故事之所以精彩，是因為驚心動魄的轉折與意想不到。老師很多故事都很戲劇化，並且在老師的巧言下變得更加有張力。但我希望老師能夠順遂就好，快樂就好。希望在您最後一段旅程之中，能擁有平和與富足。願您與您的神能夠團聚，輪到您講述這精采的一生給其他觀眾!!\n p.s. 我對於如何設計好的問卷也是透過老師的課！現在一直留在書包，有時候還會拿出來檢查哈哈哈\n \n— 雖然跟老師的緣分可能很短、了解老師的面向可能有點少，但是在線上畢業留言板看到大家闡述的老師，感覺又更知道了很多趣事以及老師的影響力！再次感謝您的指導！":
    "What stayed with me most was her story about meeting the earth god at NTU (possibly?). Walking in from the Activity Centre she passed an old man who looked very traditional, and he said to her: \"All of this is fate, but you will get through it, and there will be a blessing for you.\" While she was still puzzling over it, he vanished. Further along the path she noticed a small earth-god shrine, looked closely — and the figure had the same face! That evening she got the news about her younger brother, and everything that followed began.\n A story is gripping because of the turns you don't see coming. So many of hers were dramatic, and her way with words made them more so. But I hope things are simply smooth for her now, and that she is happy. May your last stretch of the journey hold peace and plenty. May you be reunited with your god — and may it be your turn to tell this remarkable life to a new audience!!\n p.s. Everything I know about designing a good questionnaire also came from her course. It's still in my bag, and sometimes I take it out to check something, haha\n \n— My time with her may have been short and I may have known only a few sides of her, but reading what everyone wrote on the online graduation board, I feel I know a lot more of the funny stories, and a lot more of her reach. Thank you again for teaching me.",
  "這門專為理工領域設計的課，教學生寫好一篇 paper——從 IMRD 架構、投稿眉角到 3MT 口頭報告。學生說她把寫作要點彙整成「系統化的公式」，配合大量真實文獻案例，讓人克服用英文表達論述的障礙，也學會善用 AI 工具。除了專業，許多人記得的是她的人生態度：「錢永遠不是問題，只要自己夠強」這句話，曾在低潮中給了學生很大的衝擊與力量。":
    "A course built for science and engineering, teaching students to write a good paper — the IMRD structure, the fine print of submission, and the 3MT talk. Students say she distilled the essentials of writing into systematic formulas, backed by a great many real papers, so that the barrier to arguing in English came down and they learned to use AI tools well. Beyond the subject, what many remember is her attitude to life: \"money is never the problem, as long as you are good enough\" — a line that hit hard, and carried more than one student through a bad patch.",
  "You light up my dream, for real!\n \n— Miguel, forever in my heart!\n當年博士班第六年左右，我的學術英文寫作很差，沒上過正統課程，自以為寫得還行卻在投稿時被reject到爆，被老闆電到懷疑人生。那時，台大寫作中心主任Miguel老師有開「工程學術英文寫作與口頭報告」，但是太搶手，印象中每學年至少幾百人要抽籤搶修她的課，我好幾年都沒抽到。直到要去美國千里馬的前一年左右，我仍然沒抽到，我寫信拜託她，我說我夢想就是要走學術路，但是缺了學術論文寫作的功力，博士班已接近尾聲，再修不到她的課就沒機會了，請她給我一個修課的機會，她僅僅回了一字「行！」。開學第一天，我硬著頭皮到她課旁聽，而她真的留了一個名額給我！幾年過後，當我拿到高科大的offer，我很高興地跟她分享這個圓夢的好消息！直到今天，我還留著當年她給我的加選授權碼紙條。":
    "You light up my dream, for real!\n \n— Miguel, forever in my heart!\nAround my sixth year of the PhD my academic English was poor. I had never taken a proper course, thought I was writing well enough, and then got rejected over and over on submission, until my supervisor's feedback had me questioning everything. At the time Miguel, director of the NTU writing centre, was teaching \"Academic English Writing and Oral Presentation for Engineering\" — but it was so oversubscribed that, as I recall, hundreds went into the ballot for it each year, and for several years I never got in. About a year before I left for the US on a Fulbright-style scholarship, I still hadn't. I wrote to her: my dream was an academic career, I lacked the ability to write a paper, the PhD was nearly over, and if I could not take her course now I never would — please give me a place. She replied with a single word: \"Fine!\" On the first day of term I sat in on her class feeling awkward, and she really had kept a place for me. Years later, when I got the offer from NKUST, I was delighted to tell her the dream had come true. I still have the add-code slip she gave me.",
  "博士班一年級尾聲，我的人生第一篇 paper draft 卡到懷疑人生。在覺得自己像在深淵時看到課板上有人推薦寫作中心的課，很幸運地修到了 Miguel 的課。之後的我幾乎變成環工所 Miguel 教傳教士，逢人就說：「去修，真的會得救。」\n 修課時剛好碰上第一屆 3MT，要在短短幾分鐘內，把自己的研究講得清楚、還不能無聊。那時候很認真地介紹自己的研究，結果 Miguel 還沒等我說完，邊嚼著食物，就直接打斷我：「好無聊。」我當場笑出來。尤其當你的研究主題本身是poop water的時候，難度真的好高。直到現在，我都還在努力。\n 還記得，每次上課除了期待學到新東西和自己寫的東西如何被打磨拋光，更期待 Miguel 分享的各種 drama。感情的、論文的，不管是他自己的還是 TA 的，都超！精！彩！完全是研究生精神糧食。每次下課都氣力放盡，腦袋沒停過，笑聲也沒停過。\n 很神奇的是，Miguel 宇宙也一直默默把大家聚在一起。也是因為那些課，認識了萬能的助教夥伴。一路到現在，其實都默默牽回那段時間。\n 謝謝 Miguel。無論您現在在哪裡，我會記得您對教學的熱情、幽默的靈魂和爽朗的笑聲，很感謝人生有機會遇見您和您的快樂夥伴們。Happy Miguel, You will always be remembered.\n \n— 謝謝老師":
    "At the end of my first PhD year, my first ever paper draft had me questioning my life. Feeling like I was at the bottom of a well, I saw someone on the course board recommending the writing centre, and was lucky enough to get into Miguel's class. Afterwards I turned into something close to an evangelist for her in the environmental engineering institute, telling anyone who'd listen: \"Take it. It will genuinely save you.\"\n That semester happened to be the first 3MT, where you had to explain your research clearly in a few minutes and not be boring. I gave a very earnest introduction to my work — and before I'd finished, Miguel, still chewing something, cut straight in: \"Boring.\" I laughed out loud. Especially hard when your research subject is literally poop water. I'm still working on it.\n I remember looking forward not only to learning something new each week and seeing my writing polished, but to whatever drama Miguel would share. Relationships, papers, hers or a TA's — all of it was spectacular. Absolute spiritual sustenance for a graduate student. Every class left me wrung out, brain running the whole time, laughing the whole time.\n The strange thing is that the Miguel universe quietly keeps pulling everyone back together. Those courses are how I met the TAs who can do anything, and it all still traces back to that stretch of time.\n Thank you, Miguel. Wherever you are now, I will remember your appetite for teaching, your humour and that open laugh. I am grateful to have met you and your happy company in this life. Happy Miguel, you will always be remembered.\n \n— Thank you.",
  "老師教學風格：老師是位非常好笑的人XD 老師本身講話很好笑，所以上課氣氛活潑有趣。偶爾也會說自己的故事，個人覺得非常勵志和具有啟發性。老師很注重邏輯的思考和批判，這樣子寫出的作文才會大器。因此除了練習到英文寫作技巧外，還可以磨練自己的思考。\n 團體討論：老師會將班上同學分為6人一組，以討論的方式進行。一開始覺得很不習慣，不過這樣其實會讓同學們比較專心，也更印象深刻。老師會問問題，不先給答案，讓同學去腦力激盪和思考。班上同學都來自不同背景，其實可以了解不同同學的想法。\n 上課的進行方式是：小考20min-&gt;老師上課-&gt;最後30min助教帶文法。聖誕節老師有教我們唱聖誕歌XD 因此同學們過了愉快的一學期。":
    "Her teaching style: she is a very funny person lol. She's funny in the way she talks, so the room is lively. Now and then she tells her own stories, which I found genuinely inspiring. She cares a great deal about logic and criticism — that's what makes writing have some scale to it — so alongside the writing technique you sharpen your thinking.\n Group discussion: she splits the class into groups of six and runs it as discussion. It felt strange at first, but it does keep everyone's attention, and things stick better. She asks a question and doesn't give the answer, so people have to think. Everyone came from a different background, so you get to hear how other people see things.\n The shape of a class: 20-minute quiz → her teaching → the last 30 minutes with the TA on grammar. At Christmas she taught us carols lol. So the semester was a happy one.",
  "懷念 Miguel 李維晏老師":
    "Remembering 李維晏 (Miguel)",
  "我們敬愛的李維晏老師，大家口中最棒的 Miguel，也是一路帶領寫作教學中心前行的主任，在這個夏日永遠離開了我們。\\n我們總說Miguel是一個肩膀很寬的人。\\n她總會下意識地側過身，替身旁的人多擋一點風雨。學校交付的新任務，她率先承擔；教學的新方向，她率先摸索。當學生陷入迷惘、找不出癥結時，她總會耐心傾聽、細心觀察，再給出犀利而中肯的建議。\\n面對挑戰，Miguel向來從容篤定。當年參加寫作教學中心面試時，創立中心的蘇以文主任問及工作上可能遭遇的難處，她毫不猶豫地回答：「我覺得沒有什麼事情是難的。」\\n這句回應，反映出她性格中直率與堅毅的一面，也成為她日後工作的寫照。幾年之後，Miguel接下寫作教學中心主任的重任。蘇以文主任任內，奠定了寫作教學中心的基礎，而 Miguel 則承續蘇主任的理念，帶領中心成長，不斷拓展服務的深度與廣度，陪伴更多師生在教學與學習的路上前行。\\n而她，也用十幾年的時間，實踐了當年她對蘇主任說的那句話。每當學校交付新任務，她的第一反應永遠是「我們可以試試看」，總是率先站到中心同仁前面，把未知與不確定留給自己。直到真的遇到難以突破的困境，她才會轉身邀請大家攜手面對，說：「我們一起試試看。」正是這份慣於主動擔當的姿態，讓身邊的所有人都感到踏實、安心。\\nMiguel 是一個藏不住創意的人，也是一個藏不住「在意」的人。她願意用盡一切力氣讓學生依靠，多年來，她辦公室的大門永遠為所有人敞開。她相信學英語不應該是孤獨的、焦慮的、也不該只侷限於課堂與課本。所以她創辦Fun with English，培養一批各有所長的輔導員，以一對一的方式陪伴同學，希望透過語言學習的樂趣，點燃學生持續精進的熱情。與此同時，她看見了學生「不敢開口」背後的困惑與迷茫，因此，她也帶領中心建立多元的寫作支援服務，讓學生在寫論文、交報告前能獲得專業的建議，有人一路相伴，一起梳理思路、琢磨文字。\\n這些活動的背後都有著Miguel一貫的教學理念：學習的形式可以是充滿創意、多元的。她從不接受刻板、規律的課程，總是反覆問自己，還能怎麼讓它更有趣、更有效、更讓人想留下來。\\n課堂上的她有著另一面——犀利、好玩、讓人措手不及。\\n「小故事，大世界」這門課融合了歐美大學廣泛運用的故事敘事（storytelling）教學理念，Miguel 則是臺大首位將這套理念系統化引入課堂的老師。課程從故事架構、舞台表達等層面展開訓練，帶領大家把個人的經歷轉化為大眾的話題，培養兼具感染力與能在台上獨當一面的表達者。她充滿創意的教學方式，讓課程在每學期選課時都湧入大量慕名前來的人潮，期末也讓許多學生不捨離去，網路上詢問選課攻略的聲音更是始終不絕。\\n「框架外的思考：五分鐘英文講台」的課程設計同樣能體現她的用心。她鼓勵學生先觀察生活難題，用創意設計解決方案，透過實際驗證與修正落實為企劃書，再以團隊形式完成簡報與英文演講，練習在有限的時間內清晰有力地傳達觀點。在她的引導下，學生跳出課堂邊界，憑藉課程所學參加各類競賽，不僅斬獲獎項，更有幸獲得國際企管大師的指點。或許，她的學生最終都會發覺，Miguel 想教的從來不只是溝通表達，更有推著學生走向未來，逼著他們突破思維框架、勇敢迎向挑戰的韌性。\\n若教學是一場肩並肩的遠行，那麼，做研究對Miguel而言，就是為了幫學生提前探路所點上的燈。\\n她不相信「憑感覺教學」這回事。對Miguel 而言，她要知道學生真正卡在哪裡，她想知道教學究竟是只流於形式，還是能讓學生真正累積能力？當 AI 浪潮襲來，教育又該如何回應科技帶來的改變？帶著來自課堂的困惑與靈感，她紮紮實實地投入研究，將日常教學淬鍊成可被檢驗、傳遞的方法。對她而言，研究背後的數據與文獻，來自於一個純粹的念頭——想為學生們撥開迷霧。一如她的教學初衷：先蹲下來，看清楚學生在哪裡，才知道自己該站在哪裡。\\n從每一門課程的用心準備，到一次次研究成果的累積，她的視線始終緊跟著學生的需求。正是這份不願放手的愛與執著，逼著她必須看得比別人遠、走得比別人快，她要確保當大時代的浪潮拍打過來時，她的學生擁有前瞻性的視野與應對能力。\\n正因如此，早在 2022 年 AI 還未大規模改變世界前，敏銳的她就已經率先推行 Writing with AI 的活動，大膽讓科技成為學生學習的第一份助力，搭配輔導員的實體諮詢，讓學習的速度與品質兼顧。\\n而她大力推動，如今席捲各大校園的 3MT（三分鐘英語學術簡報）比賽，更是她送給全臺灣研究生的禮物。她堅信研究不該孤芳自賞，表達的力量與研究的深度同等重要，因此，這個活動從三所學校（臺大、臺師大、臺科大）一路推廣至全臺，讓學生能夠分享其學術研究成果，與不同背景的聽眾交流。直至 2025 年，敏銳的她再度跨出新的一步，透過視覺化展示的訓練，鼓勵學生打破學科的邊界、鍛鍊創新的思維，只為讓學生提升跨文化溝通的技巧，獲得與國際接軌的絕佳機會。\\nMiguel曾獲頒三次臺大教學優良教師，更榮獲教學傑出教師的最高肯定。然而對 Miguel 而言，真正重要的是那些課堂結束多年後仍推開門找她敘舊的學生，是那些因為她的陪伴終於找到研究方向、找到表達的勇氣與樂趣的每一個學生。\\n「教育是分享快樂的志業。」這是 Miguel常掛在嘴邊的一句話，也是她一生始終相信的信念。而要分享快樂，意味著要先願意毫無保留地敞開自己。這一生，Miguel都在努力打造能夠承接他人的所在，並且希望能再擴大一點，只為了能裝進更多人，擋下更多風雨。\\n寫作教學中心的同仁將會記得Miguel說的，沒有什麼事是難的。\\n而直到她離開之後，我們才明白，原來那些事情之所以沒有那麼難，是因為一直都是她走在前面。\\n如今，我們將帶著她留下的信念，繼續陪伴每一位學生，讓這份對教育的熱忱、溫暖延續下去。":
    "Our much-loved 李維晏 — the Miguel everyone called the best — the director who carried this centre forward, left us for good this summer.\nWe always said Miguel had broad shoulders.\nShe would turn without thinking to take a little more of the weather off whoever stood beside her. A new task from the university, and she took it first; a new direction in teaching, and she went first to find out what it was. When a student was lost and could not name the problem, she listened patiently, watched closely, and then said something sharp and exactly right.\nMiguel met a challenge calmly. At her interview for the centre, its founding director 蘇以文 asked what she thought the difficulties of the job would be. She answered without hesitating: \"I don't think anything is difficult.\"\nThat answer showed the directness and the toughness in her, and it turned out to describe the years that followed. Some time later she took on the directorship herself. 蘇以文 had laid the centre's foundations; Miguel carried her thinking forward, grew the centre, widened and deepened what it offered, and walked alongside a great many more teachers and students.\nOver more than a decade she made good on what she had said. Whenever the university handed down something new, her first reaction was always \"we can give it a go\", and she would step out in front of her colleagues, keeping the unknown for herself. Only when something truly would not yield did she turn round and ask everyone in: \"let's try it together.\" It was that habit of taking things on first that made everyone around her feel steady.\nMiguel could not hide her ideas, and she could not hide how much she cared. She would spend everything she had to be something a student could lean on, and for years her office door stood open to anyone. Learning English, she believed, should not be lonely or anxious, and should not be confined to a classroom and a textbook. So she founded Fun with English, training a group of tutors with different strengths to sit with students one to one, hoping the pleasure of the language would light something that kept burning. She also saw the confusion behind a student's reluctance to speak, and built out the centre's writing support so that anyone facing a thesis or a report could get expert advice — and have company while they untangled their thinking and worked on the words.\nBehind all of it was one conviction: that learning can take many forms, and inventive ones. She would not accept a rigid, routine course, and kept asking herself how it could be made more interesting, more effective, more worth staying for.\nIn class there was another side of her — sharp, playful, and liable to catch you off guard.\n\"Small Stories, Big World\" drew on the storytelling pedagogy widely used in Western universities, and Miguel was the first at NTU to bring it into a classroom systematically. The course trained students in story structure and stage presence, turning personal experience into something an audience could hold, and producing speakers who could carry a room on their own. Her inventiveness meant registration filled with students who had heard about it; at the end of term many did not want to leave; and the requests online for advice on how to get in never stopped.\n\"Thinking Outside the Box\" shows the same care. Students began by observing a real problem, designed something inventive to solve it, tested and revised it into a proposal, then presented and spoke in English as a team, practising how to make a point clearly and forcefully in very little time. Under her guidance they went beyond the classroom, entered competitions on the strength of what they had learned, won prizes, and in some cases were coached by internationally known figures in management. Sooner or later her students realised that what Miguel was teaching was never only communication — it was the resilience to break the frame you think inside, and to walk toward what comes next.\nIf teaching was a long walk taken shoulder to shoulder, then research, for Miguel, was the lamp she lit to scout the path ahead for her students.\nShe did not believe in teaching by feel. She wanted to know where a student was actually stuck, and whether teaching was going through the motions or genuinely building capability. When AI arrived, she wanted to know how education should answer it. Carrying her questions and her hunches out of the classroom, she did the research properly, refining everyday teaching into methods that could be tested and passed on. Behind the data and the literature was one plain motive: to clear the fog for her students. It was the same instinct as her teaching — crouch down first, see exactly where the student is, and only then work out where you should stand.\nFrom the care she put into preparing each course to the research that accumulated year on year, her eye never left what students needed. It was that refusal to let go that made her look further ahead than others and move faster than them: she wanted her students to have the perspective and the means to meet whatever wave was coming.\nWhich is why, in 2022, before AI had changed the world at scale, she was already running Writing with AI — boldly making the technology a student's first assistant, paired with in-person tutoring so that speed did not cost quality.\nAnd the 3MT — the three-minute thesis competition in English that now runs across campuses everywhere — was her gift to graduate students throughout Taiwan. Research, she insisted, should not admire itself in private: the power to express it matters as much as its depth. The event grew from three universities (NTU, NTNU and NTUST) to the whole country, giving students a way to share their work with audiences from other backgrounds. In 2025 she took another step, adding training in visual presentation to push students across disciplinary boundaries and sharpen how they think — all so they could communicate across cultures and meet the world on equal terms.\nShe was named an NTU Distinguished Teacher three times and received the university's highest teaching award. But what mattered to Miguel were the students who pushed her door open years after the course had ended just to catch up — and every student who, because she stayed with them, finally found a direction for their research, and the nerve and the pleasure of speaking.\n\"Teaching is the work of sharing joy.\" She said it often, and she believed it all her life. To share joy you first have to be willing to open yourself completely. All her life Miguel worked at building somewhere that could hold other people — and wanted it a little bigger still, so it could hold more of them and keep more of the weather off.\nHer colleagues at the centre will remember what Miguel said: nothing is difficult.\nAnd only after she was gone did we understand why so little had been difficult: she had been walking in front the whole time.\nWe will carry what she believed and go on walking beside every student, so that the warmth and the conviction keep going.",
  "每次都是第一堂課點名，方式是簽名條。關於這堂課有好多想分享>\\u003c 首先，是許多讓我感到特別用心的地方：\\n 1.設想周到的分組方式 老師會請同學拿不同顏色的紙條，分別代表主動、被動、夜貓子、晨起型人，讓同學選擇組員時有參考依據，真的是十分的貼心!!! 而且還有前三週無痛直接換組的設計，也給予了同學更多的選擇空間\\n 2.更換教室回應需求 由於後來加簽了許多同學，有人反映會沒位子坐，老師馬上就將上課教室改至普通一樓的大教室。有感受到老師盡力想給同學最好的上課體驗\\n 3.超用心的課程提醒信 助教寫的提醒信超用心!!! 除了列出課程要求和內容外，也會分享一些生活裡的小趣事，感覺跟學生沒有什麼距離，每週都很期待提醒信寄來~\\n Miguel：很有魅力的老師，又幽默實力又堅強，讓我每個星期一早上都充滿歡笑和啟發\\n 總結：這門課應該是本學期最愛~ 課程設計十分用心、課程內容也很有意義，除了寫故事之外，更重要的是可以學習演講、練英文寫作和口說。整體來講真是又實用又有趣，大推!!!":
    "Attendance every first class, on a signing sheet. There's so much I want to say about this course >< First, the things that felt especially thought through:\n 1. The grouping. She had us take slips of paper in different colours for proactive, reactive, night owl and early riser, so you had something to go on when choosing teammates. Genuinely considerate!!! And for the first three weeks you could switch groups painlessly, which gave everyone more room.\n 2. Changing rooms when we needed it. So many people added the course that some said there weren't enough seats, and she moved us straight to the big room on the ground floor of the General Building. You could feel her trying to give everyone the best possible experience.\n 3. The weekly reminder emails. The TAs put so much into them!!! Besides the requirements and the content, they'd share little things from their week, so there was no distance between them and us. I looked forward to it arriving every week~\n Miguel: a magnetic teacher, funny and formidable at once. She filled every Monday morning with laughter and with something to think about.\n In short: probably my favourite course this semester~ The design and the content both meant something. Beyond writing stories, you learn to speak, and you practise writing and speaking English. Genuinely useful and genuinely fun. Highly recommend!!!",
  "太愛這堂課 一不小心就寫的有夠長 抱歉了\\n 課程內容：Story of Self -> Story of Us -> Story of Now 老師們一開始會教一些關於說故事的技巧，還有提供一些優秀的範例，之後就是團體與個人的實作與聽同學分享他們的好作品。\\n 分組方式：老師會以兩個面向把教室分成總共四個象限——Day/Night Person x Early Bird/Last Minute Fighter，讓大家按照自己的做事時間和風格找夥伴組成四人一組。個人覺得這個制度超讚的。\\n 李維晏老師（Miguel）上課時間：學期初。感覺很豪爽的一位老師，上課常分享很多有趣的身邊故事，第一堂課真的是被老師的魅力煞到，就死心踏地的留下來了。\\n 老師上課超好笑，常常分享很好笑的故事，如果可以修100遍我絕對修爆那種，非常非常值得修的一門課。":
    "Loved this course so much I've accidentally written far too much, sorry.\n Content: Story of Self -> Story of Us -> Story of Now. They start by teaching storytelling technique and giving you strong examples, then it's group and individual practice and listening to the good work classmates share.\n Grouping: she splits the room into four quadrants on two axes — day/night person × early bird/last-minute fighter — so you find teammates who work the way you do, four to a group. Personally I think the system is brilliant.\n 李維晏 (Miguel), start of term: she comes across as very open-hearted, and often shares funny things from her own life. The first class I was completely won over by her, and after that I was staying no matter what.\n She is hilarious in class and tells very funny stories. If I could take it a hundred times I absolutely would. Enormously worth taking.",
  "Miguel講話真的很有魅力也很好笑，整門讓他上的話會聽到很多精彩好笑的故事XD 我記得某年修她的課，他說他剛回台大時在博雅煮火鍋結果被抓去罵，然後他就跟主管說「歐我們在部落都是想吃飯就直接煮，我想說這裡是我們的土ㄉ….噢抱歉忘記現在是漢人的。」從此再也沒有分心過。":
    "Miguel is magnetic and very funny — take a whole course with her and you'll hear a lot of brilliant, ridiculous stories lol. I remember one year she told us that when she'd just come back to NTU she cooked hotpot in the Boya building and got hauled in for it, and she said to the manager: \"Oh, back in my village we just cook when we want to eat. I thought this was our lan—  sorry, forgot it isn't any more.\" I never drifted off in that class again.",
  "這堂真的是我在台大修最值得的一堂課。李維晏老師講話真的很好笑，常常講很好笑的地獄梗跟有趣的人生經歷。":
    "Honestly the most worthwhile course I took at NTU. 李維晏 is genuinely funny — a lot of very dark jokes and a lot of interesting life.",
  "Miguel之前上課說：「大家看過復仇者聯盟3了嗎」很多人搖頭，「喔～ 鋼鐵人死了」哭啊我剛好那天晚上要去看= =":
    "Miguel once said in class, \"has everyone seen Avengers 3?\" Lots of head-shaking. \"Oh — Iron Man dies.\" I was going that very evening, thanks.",
  "Miguel講話真的都超級好笑…我印象最深刻的是他跟他男友萬聖節去美國的鬼屋玩的故事，那個有夠可怕又好笑。":
    "Miguel is unbelievably funny… the one that stuck with me was her and her boyfriend going to a haunted house in the US at Halloween. Terrifying and hilarious.",
  "我印象最深刻的是電影暴雷……（冰雪奇緣2剛上映的兩天後）老師：你們看冰雪奇緣2了嗎？大家：（搖頭）老師：哦，她妹妹成為了女王。Miguel……但是老師很有趣所以可以原諒老師。":
    "The one I remember best is the spoiler… (two days after Frozen 2 opened) Her: have you all seen Frozen 2? Class: (shakes head) Her: oh, the sister becomes queen. MIGUEL. But she's so entertaining that she gets away with it.",
  "Miguel 說她國外的同學要追學校籃球隊隊長，結果Miguel當軍師幫她成功追到對方的故事XDD 老師出的主意是要同學模仿隊長媽媽的說話習慣、煮菜方式、用的香水（？）等，聽完真的目瞪口呆。":
    "Miguel told us about a friend abroad who wanted to get with the captain of the basketball team, and how Miguel played strategist and got it done lol. Her advice was to copy the way his mother talked, the way she cooked, the perfume she wore (?). I was speechless.",
  "我自己覺得整學期下來老師教你寫出來的故事會比較像Ted上面會聽到的那種，就是story of self, us, now。但還是在輕鬆愉快的氣氛下學到很多東西，覺得很棒，是目前修過最愛的課~\\n Miguel老師的幽默事蹟不再贅述，她也是個很有邏輯的人，可以一針見血指出你故事（或人生?!）的問題點XD":
    "My feeling after a whole semester is that the stories she teaches you to write end up closer to what you'd hear on a TED stage — story of self, us, now. But you learn a lot in a relaxed, cheerful atmosphere, which is great. Favourite course I've taken so far~\n Her comic record needs no repeating. She is also extremely logical, and can put her finger on exactly what's wrong with your story (or your life?!) lol",
  "推薦理由：首先老師上課很好玩就先推一波，上課完全不會無聊。再者老師更新課程內容蠻即時的，如果有新想法老師會蠻即時做為補充或是例子。\\n 課程中教了很多說故事的技巧，作業和發表也都跟著教學進度增加難度或是依照不同用途修正作業要求，就是一門舒服而且收穫滿滿的課。\\n 上課方式是以老師的簡報為主（簡報每個都好美 很用心），上課時很多時間是要和組員討論或分享想法。一學期有三個主題，要依照每個主題寫三篇3分鐘英文故事講稿。老師上課超好笑，常常分享很好笑的故事，如果可以修100遍我絕對修爆那種。":
    "Why I recommend it: first, she's fun in class, so it's never boring. Second, she keeps the content current — a new idea and she'll fold it in as material or an example that same week.\n The course teaches a lot of storytelling technique, and the assignments and presentations get harder in step with the teaching, or shift their requirements depending on what they're for. A comfortable course that gives you a lot.\n It runs mostly off her slides (all of them beautiful, clearly a lot of care), and much of the time is spent discussing and sharing with your group. Three themes a semester, and for each you write a three-minute story script in English. She's hilarious in class and tells very funny stories — if I could take it a hundred times I absolutely would.",
  "老師講解風趣幽默，會時常講講自己的故事及經驗，每次上課都很期待，遇上某些節日時也會突然安排些活動。完全不會有壓力的一門課，沒有考試，只要大概寫3到4篇英文作文並與其他人分享即可，是我在其他重課下的慰藉XD":
    "She explains things with wit and humour, often telling her own stories and experiences, so I looked forward to every class — and around certain holidays she'd suddenly organise something. Completely pressure-free: no exams, just three or four English compositions to write and share with others. It was my consolation among the heavy courses lol",
  "老師講話很好笑，是真的很好笑，每週幾乎都會聽到他講一些他之前發生的故事。因為老師是原住民，所以有時候也會開原住民跟漢族的玩笑XD\\n 我印象最深刻的是老師說他剛回台大教書時在博雅煮火鍋，害警報器響結果被叫去教務處，然後她就說「我不知道啊，以前在我們部落都是想煮就煮，我不知道漢人的規定，我以為這裡是我們的土ㄉ...喔抱歉現在不是了」\\n 除此之外還有很多好笑的事，像是幫之前的助教抓她男友出軌、被電視台問到大學生都在上課吃飯的看法時直接拿東西出來吃之類的，反正很好笑XD":
    "She is funny — genuinely funny — and almost every week you'll hear something that happened to her. She's indigenous, so sometimes there are jokes about Han people and her own people lol\n The one I remember best: when she'd just come back to teach at NTU she cooked hotpot in the Boya building, set off the alarm, and got called to the academic affairs office. She said: \"I didn't know! Back in my village we just cook when we feel like it, I don't know the Han rules, I thought this was our lan— oh, sorry, not any more.\"\n There was plenty else, like helping a former TA catch her boyfriend cheating, or a TV crew asking her what she thought about students eating during class and her simply getting out her food. Very funny lol",
  "上學期修過 推爆 老師人超好超幽默 很有自己的風格 而且也確實能學到很多簡報技巧 認真參與loading就蠻重的 分數紮實甜":
    "Took it last semester, highly recommend. She's lovely and very funny, has a real style of her own, and you genuinely learn a lot of presentation technique. The workload is real if you engage properly, and the marks are solid and generous",
  "英文寫作（二）":
    "English Writing II",
  "課程概述：每節課會有一個當週要練習的寫作技巧/主題，配合著老師的ppt和handout在課堂上練習。對於程度普通的學生來說可能會比較吃力，不過這種在課堂上短時間高壓力的寫作練習是有效的。\\n 優：Miguel老師是少數上大學以來真心感謝有幸遇到的師長。她的大二英文寫作能幫同學打好超級穩固的寫作基礎，就算在課堂上跟不上的同學也能參閱幾乎每堂都有的超精緻ppt來練習。這學期她的內容偏向academic writing，如果希望在大二好好增進自己的學術寫作的話，選Miguel的課絕對是the way to go。\\n 一個學期下來老師也會騰出一些空間讓想要請教她的人可以有機會找他改文章、問生涯問題，更別提Miguel超超超級幽默！上他的課總是可以收穫很多又笑的很痛。":
    "Overview: each class has one writing technique or theme to practise, worked through in class with her slides and handouts. It may be demanding if your English is average, but short, high-pressure writing practice in class does work.\n The good: Miguel is one of very few teachers I've been genuinely grateful to meet since starting university. Her second-year writing course builds an extremely solid foundation, and even if you fall behind in class you can practise from the beautifully made slides she provides almost every week. This semester leaned toward academic writing — if you want to improve your academic writing properly in second year, Miguel is the way to go.\n Over the semester she also makes room for anyone who wants to come and ask her things, whether about a piece of writing or about their career. Not to mention that Miguel is unbelievably funny. You always come away with a lot, and your sides hurt.",
  "Miguel真的是大愛 教得好 學得到東西 上課又好笑 還常常帶東西給大家吃":
    "Love Miguel. Teaches well, you learn things, funny in class, and she often brings food for everyone",
  "Miguel最棒啦！！ 我寫作不知道為什麼像得嗜睡一樣一直睡，Miguel的助教再三警告我不要再睡了不然要把我當掉，我之後就都死活不敢睡（雖然還是有偷睡幾次）結果我還是過了。有學到東西，上課又爆好笑，但講話速度超快，有濃濃的原民腔。":
    "Miguel is the best!! For some reason I kept falling asleep in writing, and her TA warned me repeatedly to stop or I'd fail, so after that I did not dare (although I did sneak a few). I passed anyway. I learned things, the classes were hysterical, but she talks extremely fast, with a strong indigenous accent.",
  "大愛Miguel！而且Miguel還是台大寫作中心主任，她的寫作課真的上得很好！":
    "Love Miguel! And she's the director of the NTU writing centre — her writing course is genuinely excellent!",
  "實用英文寫作":
    "Practical English Writing",
  "我推李維晏老師，不過我之前上的是實用寫作。她人非常幽默風趣，在實務上也非常有經驗，跟她學寫作超棒的～":
    "I recommend 李維晏, though what I took was practical writing. She's very funny and has a lot of real-world experience — learning to write with her is superb~",
  "老師教學風格：老師是位非常好笑的人XD 老師本身講話很好笑，所以上課氣氛活潑有趣。偶爾也會說自己的故事，個人覺得非常勵志和具有啟發性。老師很注重邏輯的思考和批判，這樣子寫出的作文才會大器。因此除了練習到英文寫作技巧外，還可以磨練自己的思考。\\n 團體討論：老師會將班上同學分為6人一組，以討論的方式進行。一開始覺得很不習慣，不過這樣其實會讓同學們比較專心，也更印象深刻。老師會問問題，不先給答案，讓同學去腦力激盪和思考。班上同學都來自不同背景，其實可以了解不同同學的想法。\\n 上課的進行方式是：小考20min->老師上課->最後30min助教帶文法。聖誕節老師有教我們唱聖誕歌XD 因此同學們過了愉快的一學期。":
    "Her teaching style: she is a very funny person lol. She's funny in the way she talks, so the room is lively. Now and then she tells her own stories, which I found genuinely inspiring. She cares a great deal about logic and criticism — that's what makes writing have some scale to it — so alongside the writing technique you sharpen your thinking.\n Group discussion: she splits the class into groups of six and runs it as discussion. It felt strange at first, but it does keep everyone's attention, and things stick better. She asks a question and doesn't give the answer, so people have to think. Everyone came from a different background, so you get to hear how other people see things.\n The shape of a class: 20-minute quiz → her teaching → the last 30 minutes with the TA on grammar. At Christmas she taught us carols lol. So the semester was a happy one.",
  "謝謝老師為我所做的一切。能成為老師的學生是我人生最光榮的一件事情，希望老師能在另外一個世界仍然過得很好。":
    "Thank you for everything you did for me. Being your student is the thing I am proudest of in my life. I hope you are still doing well in the other world.",
  "匿名（台大按摩社前社長）":
    "Anonymous (former president of the NTU massage club)",
  "今天得知一個難過的消息，李維晏老師與世長辭了。她是台大按摩社多年的校內指導老師。社團有校內與校外指導老師，她雖然不是按摩專業，但她願意幫助按摩社在校內行政程序上順利進行。我作為台大按摩社前社長，謝謝李老師長期合作，感謝老師照顧台大按摩社。請您一路好走。":
    "Sad news today: 李維晏 has passed away. She was the NTU massage club's internal adviser for many years. The club has advisers inside and outside the university, and although massage was not her field she was willing to help us through the administrative process. As a former president of the club I want to thank her for the years of working together, and for looking after us. Rest well.",
  "顏競廷":
    "顏競廷",
  "我印象最深刻的，是老師每次和我說「謝謝」的時候。他會帶著很真摯的感情，很溫柔的和你說謝謝。即便那可能是我份內的工作，仍會讓人覺得 I am really valued。\\n \\n— 謝謝Miguel，what you've taught me has influenced my career and my life.":
    "What I remember most is every time she said thank you to me. She would say it with real feeling, and very gently. Even when it was simply my job, it made me feel I was really valued.\n \n— Thank you, Miguel. What you've taught me has influenced my career and my life.",
  "人生畢業典禮留言板":
    "Graduation message board",
  "To Miguel 從小的夢想是幫助偏鄉教育。大一那年，我參加了一次提案競賽，結果輸得落花流水。因此大二時，我走進了 Miguel 的「框架外思考」課堂，雖然收穫滿滿，但最令我印象深刻的，是Miguel 無意中的那句：「你不要告訴我你要做 charity 喔。Charity is never charity; charity is business in the name of charity.」 這句話當頭棒喝般敲醒了台下迷茫的我，我終於知道大一那次失敗的原因了。而現在的我在做專案時，時時刻刻都會用這句話提醒自己、重新校準方向，並正朝著夢想一步步邁進。雖然二十歲的我，還沒辦法寫出一個多麼偉大的故事獻給 Miguel，但希望有一天，我可以創造屬於自己的小天地and Miguel will be proud of that.":
    "To Miguel — ever since I was small, my dream was to help education in rural areas. In my first year I entered a proposal competition and lost badly. So in my second year I walked into Miguel's \"Thinking Outside the Box\". I got a great deal from it, but what stayed with me most was something she said almost in passing: \"Don't tell me you're doing charity. Charity is never charity; charity is business in the name of charity.\" It hit me like a stick across the shoulders, and I finally understood why I had failed the year before. Now, whenever I work on a project, I use that line to check myself and re-aim, and I am walking toward the dream step by step. At twenty I still cannot write a story grand enough to offer Miguel — but I hope that one day I will build a small world of my own, and Miguel will be proud of that.",
  "劉于榕":
    "劉于榕",
  "英文寫作基礎；工程學術英文寫作與口頭報告":
    "Fundamentals of English Writing; Academic English Writing and Oral Presentation for Engineering",
  "博士班一年級尾聲，我的人生第一篇 paper draft 卡到懷疑人生。在覺得自己像在深淵時看到課板上有人推薦寫作中心的課，很幸運地修到了 Miguel 的課。之後的我幾乎變成環工所 Miguel 教傳教士，逢人就說：「去修，真的會得救。」\\n 修課時剛好碰上第一屆 3MT，要在短短幾分鐘內，把自己的研究講得清楚、還不能無聊。那時候很認真地介紹自己的研究，結果 Miguel 還沒等我說完，邊嚼著食物，就直接打斷我：「好無聊。」我當場笑出來。尤其當你的研究主題本身是poop water的時候，難度真的好高。直到現在，我都還在努力。\\n 還記得，每次上課除了期待學到新東西和自己寫的東西如何被打磨拋光，更期待 Miguel 分享的各種 drama。感情的、論文的，不管是他自己的還是 TA 的，都超！精！彩！完全是研究生精神糧食。每次下課都氣力放盡，腦袋沒停過，笑聲也沒停過。\\n 很神奇的是，Miguel 宇宙也一直默默把大家聚在一起。也是因為那些課，認識了萬能的助教夥伴。一路到現在，其實都默默牽回那段時間。\\n 謝謝 Miguel。無論您現在在哪裡，我會記得您對教學的熱情、幽默的靈魂和爽朗的笑聲，很感謝人生有機會遇見您和您的快樂夥伴們。Happy Miguel, You will always be remembered.\\n \\n— 謝謝老師":
    "At the end of my first PhD year, my first ever paper draft had me questioning my life. Feeling like I was at the bottom of a well, I saw someone on the course board recommending the writing centre, and was lucky enough to get into Miguel's class. Afterwards I turned into something close to an evangelist for her in the environmental engineering institute, telling anyone who'd listen: \"Take it. It will genuinely save you.\"\n That semester happened to be the first 3MT, where you had to explain your research clearly in a few minutes and not be boring. I gave a very earnest introduction to my work — and before I'd finished, Miguel, still chewing something, cut straight in: \"Boring.\" I laughed out loud. Especially hard when your research subject is literally poop water. I'm still working on it.\n I remember looking forward not only to learning something new each week and seeing my writing polished, but to whatever drama Miguel would share. Relationships, papers, hers or a TA's — all of it was spectacular. Absolute spiritual sustenance for a graduate student. Every class left me wrung out, brain running the whole time, laughing the whole time.\n The strange thing is that the Miguel universe quietly keeps pulling everyone back together. Those courses are how I met the TAs who can do anything, and it all still traces back to that stretch of time.\n Thank you, Miguel. Wherever you are now, I will remember your appetite for teaching, your humour and that open laugh. I am grateful to have met you and your happy company in this life. Happy Miguel, you will always be remembered.\n \n— Thank you.",
  "許哲榮":
    "許哲榮",
  "You light up my dream, for real!\\n \\n— Miguel, forever in my heart!\\n當年博士班第六年左右，我的學術英文寫作很差，沒上過正統課程，自以為寫得還行卻在投稿時被reject到爆，被老闆電到懷疑人生。那時，台大寫作中心主任Miguel老師有開「工程學術英文寫作與口頭報告」，但是太搶手，印象中每學年至少幾百人要抽籤搶修她的課，我好幾年都沒抽到。直到要去美國千里馬的前一年左右，我仍然沒抽到，我寫信拜託她，我說我夢想就是要走學術路，但是缺了學術論文寫作的功力，博士班已接近尾聲，再修不到她的課就沒機會了，請她給我一個修課的機會，她僅僅回了一字「行！」。開學第一天，我硬著頭皮到她課旁聽，而她真的留了一個名額給我！幾年過後，當我拿到高科大的offer，我很高興地跟她分享這個圓夢的好消息！直到今天，我還留著當年她給我的加選授權碼紙條。":
    "You light up my dream, for real!\n \n— Miguel, forever in my heart!\nAround my sixth year of the PhD my academic English was poor. I had never taken a proper course, thought I was writing well enough, and then got rejected over and over on submission, until my supervisor's feedback had me questioning everything. At the time Miguel, director of the NTU writing centre, was teaching \"Academic English Writing and Oral Presentation for Engineering\" — but it was so oversubscribed that, as I recall, hundreds went into the ballot for it each year, and for several years I never got in. About a year before I left for the US on a Fulbright-style scholarship, I still hadn't. I wrote to her: my dream was an academic career, I lacked the ability to write a paper, the PhD was nearly over, and if I could not take her course now I never would — please give me a place. She replied with a single word: \"Fine!\" On the first day of term I sat in on her class feeling awkward, and she really had kept a place for me. Years later, when I got the offer from NKUST, I was delighted to tell her the dream had come true. I still have the add-code slip she gave me.",
  "蔡璨鴻":
    "蔡璨鴻",
  "記得第一次見到老師的時候，她越過講台坐在第一排的桌子上，講著她在國外留學的一些趣事，那個笑聲爽朗地驅走了我下午第一節課的睡意。記得老師和我說過的第一句話，不知道是不幸還是大幸被分配到給老師點評我的故事，在我講完故事之後，她放下原本拿著我的稿子的手，直勾勾地看著我的眼睛說：「我太喜歡你的文字了！上台分享給同學聽好不好？」我愣了好一陣子，老師的眼睛就那麼望著我，慢慢等著我的回覆。當下突然想不起來上大學之後親耳聽到這麼真摯的稱讚是什麼時候了，我把這個瞬間放在心裡好久，沒有機會和老師說過我的感謝，那時候老師的眼神就像我媽媽小時候稱讚我的時候，說我今天值得一個蛋捲冰淇淋的樣子。 我不過只是一個老師給過A的學生，老師說不定也忘了我們曾經花過一個下午幫我潤我要上台的稿子，但我會記得，記得有一位老師曾經很喜歡很喜歡我的文字，祝老師畢業快樂！":
    "The first time I saw her she had come round the lectern and was sitting on a desk in the front row, telling us funny things from her time studying abroad, and that open laugh chased away the sleepiness of a first afternoon class. I remember the first thing she said to me. I don't know whether it was bad luck or very good luck that she was the one assigned to comment on my story. When I finished, she lowered the hand holding my script, looked straight into my eyes and said: \"I love your writing. Would you read it to the class?\" I froze for a while, and her eyes just stayed on me, waiting. I could not remember the last time since starting university that I had heard praise that sincere out loud. I kept that moment for a long time and never got the chance to thank her. The way she looked at me then was how my mother looked at me as a child when she said I'd earned an ice cream cone. I was only a student she gave an A to; she may well have forgotten the afternoon we spent polishing the script I was going to read. But I will remember. I will remember that a teacher once loved my writing very, very much. Happy graduation, Miguel.",
  "我最印象深刻的其實是老師在台大（可能?）遇見土地公的故事。老師在從活大走進去的時候遇到一個長相很傳統的老人，老人就對她說：「這一切是命，但你會撐過去的、而且你會有福報的。」老師感到納悶之餘，老人就消失了。再繼續走小徑的路上注意到小土地公廟，定睛一看才發現跟那個老人長的一樣！那天傍晚就收到弟弟的噩耗，接下來就開始處理其他事情。\\n 故事之所以精彩，是因為驚心動魄的轉折與意想不到。老師很多故事都很戲劇化，並且在老師的巧言下變得更加有張力。但我希望老師能夠順遂就好，快樂就好。希望在您最後一段旅程之中，能擁有平和與富足。願您與您的神能夠團聚，輪到您講述這精采的一生給其他觀眾!!\\n p.s. 我對於如何設計好的問卷也是透過老師的課！現在一直留在書包，有時候還會拿出來檢查哈哈哈\\n \\n— 雖然跟老師的緣分可能很短、了解老師的面向可能有點少，但是在線上畢業留言板看到大家闡述的老師，感覺又更知道了很多趣事以及老師的影響力！再次感謝您的指導！":
    "What stayed with me most was her story about meeting the earth god at NTU (possibly?). Walking in from the Activity Centre she passed an old man who looked very traditional, and he said to her: \"All of this is fate, but you will get through it, and there will be a blessing for you.\" While she was still puzzling over it, he vanished. Further along the path she noticed a small earth-god shrine, looked closely — and the figure had the same face! That evening she got the news about her younger brother, and everything that followed began.\n A story is gripping because of the turns you don't see coming. So many of hers were dramatic, and her way with words made them more so. But I hope things are simply smooth for her now, and that she is happy. May your last stretch of the journey hold peace and plenty. May you be reunited with your god — and may it be your turn to tell this remarkable life to a new audience!!\n p.s. Everything I know about designing a good questionnaire also came from her course. It's still in my bag, and sometimes I take it out to check something, haha\n \n— My time with her may have been short and I may have known only a few sides of her, but reading what everyone wrote on the online graduation board, I feel I know a lot more of the funny stories, and a lot more of her reach. Thank you again for teaching me.",
  "林澄 Bolt":
    "林澄 Bolt",
  "小故事大世界；框架外思考":
    "Small Stories, Big World; Thinking Outside the Box",
  "大一下的我，意外的選到了小故事大世界，是Miguel老師打開了我對大學生活的另一面，看著總是坐在博雅301桌上，邊上課邊吃零食甜點還瘋狂開著原住民梗的酷老師，讓我對上台有了不一樣的看法，或許有一天也能變成跟老師一樣自帶氣場的講者。\\n 又過了一年，114-1學期好不容易排開必修，再度修到了框架外思考，在這堂課，跟Miguel 老師又更加的熟識，甚至課堂上他都以「外文系的」來稱呼我，並且念老師的簡報內容，成為了老師的御用讀稿機，也在期末時收到了老師的招募成為了EMI tutor加入了寫作中心的大家庭。\\n 是Miguel帶領我進到上台表達自我，並且讓我看見不一樣的風景，也在過程中加入了歡樂的寫作中心，而老師那份對缺點毫不留情的口舌、那些原住民「蠻不講理」的笑話，還有那「桀驁不馴」地坐在博雅桌上吃著零食傳道授業的身影也將永遠留在大家的心中。":
    "In the second semester of my first year I ended up in Small Stories, Big World more or less by accident, and Miguel opened another side of university life to me. Watching this cool teacher perched on a desk in Boya 301, eating snacks while she taught and making wild indigenous jokes, changed how I thought about being on a stage — maybe one day I could be a speaker who carries a room like that too.\n A year later, in autumn 2025, I finally cleared my required courses and got into Thinking Outside the Box. I got to know Miguel much better in that class; she even took to calling me \"the foreign languages one\" and having me read her slides aloud, so I became her official autocue. At the end of term she recruited me as an EMI tutor and I joined the writing centre family.\n Miguel is the one who led me into standing up and speaking for myself, and let me see a different view — and along the way brought me into the writing centre and all its cheerfulness. That tongue of hers that gave no quarter to a weakness, those \"unreasonable\" indigenous jokes, and that unrepentant figure sitting on a desk in Boya eating snacks while she taught, will stay with all of us.",
  "老實說已經過了7、8年，我已經完全想不起來上課的內容，但留下來的印象只有Miguel真的是個非常有趣、每次上課都能帶給我快樂的教師。大一的時光對我來說已經很遙遠，但是相信Miguel的靈魂帶給他教過的學生的喜悅是刻印在大家的心底的～謝謝Miguel一直以來在台大的付出，框架外思考是一堂非常棒的課，是我大一課程增添精彩回憶的重要環節，願Miguel的靈魂可以去到美好的地方，也希望他所愛的家人朋友們能夠得到安慰。\\n \\n— 抱歉不太方便參與追思會，謝謝助教的通知，我才能知道這悲傷的消息，並為親愛的Miguel獻上祈禱。":
    "Honestly it's been seven or eight years and I can no longer remember any of the content. What remains is only that Miguel was genuinely interesting, and that every class made me happy. My first year feels very far away now, but I believe the joy her spirit gave the students she taught is printed on all of us~ Thank you, Miguel, for everything you gave at NTU. Thinking Outside the Box was a wonderful course and a big part of what made my first year memorable. May her spirit go somewhere good, and may the family and friends she loved find comfort.\n \n— Sorry that I can't make the memorial. Thank you to the TA for letting me know, so that I could hear this sad news and say a prayer for dear Miguel.",
  "我的快樂大計畫":
    "My Big Happiness Project",
  "時隔八年，我還記得當初我們這組提出「我的快樂大計畫」的想法時，Miguel的形容是那天窗外下著雨，她喝著咖啡，看向窗外的雨滴落下。一方面想著這個proposal題目很有意義，一方面也想著這個題目很難執行。因此她陷入了兩難，但是真心誠懇地希望我們去試試看。\\n 因為她的鼓勵與支持，這也是我遇到的一門很難得組員都很認真又很團結的通識課。回顧八年前的群組聊天紀錄，原來大家即使有很多期中期末考，還是願意擠出時間密集討論、來回修改這麼多次；原來在大學時期來自不同科系、不同年級的我們，主動提出不同建議的同時，也能虛心接受不同的意見，有禮的尊重不同想法，並在最後共同決定出一版現在看會覺得青澀又不得不佩服當時做出成果的我們。能夠遇到這群好組員，我覺得並非純粹是偶然運氣不錯，而是Miguel為這門課的設計與她教學的風格及影響力，讓我們很願意為世界變好而做出努力。\\n 我還記得Miguel在課堂上分享過去溪頭受訓的故事，當初她一直抱怨爬山好累，幹嘛要來這邊受苦，但怎麼同梯的室友都不會這樣覺得。結果以為室友安靜淡然地接受這一切，但晚上聽到她說夢話：「為什麼要來溪頭？我不要去溪頭...」Miguel告訴我們說這是秘密，原來那位室友其實很壓抑自己的心，很有趣被她發現了。\\n \\n— 謝謝Miguel，也謝謝為這個活動付出的你們！\\n這張照片是當時最後一堂課拍的，Miguel說她要站後面一點，因為這樣臉會比較小xD":
    "Eight years on, I still remember how Miguel described the day our group proposed \"My Big Happiness Project\": rain outside the window, her coffee, watching the drops come down. On one hand she thought the proposal really meant something; on the other she thought it would be very hard to pull off. So she was torn — and she sincerely wanted us to try.\n Because she encouraged and backed us, it turned into the rare general education course where every member of the group was serious and pulled together. Looking back at the group chat from eight years ago: even with midterms and finals, everyone still made time for intense discussion and revised it back and forth that many times. We were from different departments and different years, and we could put forward our own suggestions and take other people's with an open mind and real courtesy, and finally agree on a version that looks green to me now — and that I still can't help admiring us for making. Meeting that group of people was not just luck; it was the way Miguel designed and taught the course, which made us willing to put in the work to make the world a bit better.\n I still remember the story she told about her training at Xitou. She kept complaining about how tiring the climb was and why she was putting herself through it, and wondered why none of her roommates felt the same. She thought her roommate was quietly accepting all of it — until she heard her talking in her sleep that night: \"Why did we come to Xitou? I don't want to go to Xitou…\" Miguel told us it was a secret. The roommate had been holding it all in, and it was very funny that Miguel had found her out.\n \n— Thank you, Miguel, and thank you to everyone who put this together.\nThis photo was taken in the last class. Miguel said she'd stand a bit further back, because it makes your face look smaller lol",
  "七七":
    "七七",
  "作文課（東吳大學）":
    "Composition (Soochow University)",
  "人生光鮮亮麗從來不是重點，真正重要的是實力。\\n \\n影片：https://youtube.com/shorts/nvyRnhsT6AE?si=6-AM3j2L7WdqGD0F\\n \\n— 都在影片裡了":
    "A polished life was never the point. What matters is what you can actually do.\n \nVideo: https://youtube.com/shorts/nvyRnhsT6AE?si=6-AM3j2L7WdqGD0F\n \n— It's all in the video",
  "黃翊晟":
    "黃翊晟",
  "107-1（2018年）":
    "Semester 107-1 (2018)",
  "「If you have something to bullshit about, then you have a story」 Miguel在第一堂課說的這句話，爾後成為我對這門課的記憶點，也是我與文字交會的十字路口，更是我人生志向的指標。課堂上的Miguel，像是將人生把玩在手中的角色，過往一切苦澀猶如魚露，在她幽默風趣的嘴上功夫烹調後，化為整到菜餚的甘甜與鮮美。\\n 同樣發生在第一堂課：「辯論就能讓你贏得勝利，但故事可以讓你贏得人心」是Miguel，教會了我，面對人，重點不在於輸贏，而是能說到對方的心坎裡，站在對方的立場，設身處地為他人設想。\\n 當初選擇這門課，純粹是出自好奇，從沒想過，我有機會站在全班面前，將自己在課堂上寫的作品朗讀出來，對於一個妥瑞氏症患者而言，那是極大的一種鼓勵，還記得當初自願當第一個上台朗讀的人，在說完自己的故事，接受同學喝采的那一刻，是多有成就感及滿足感的時刻。\\n 如今，雖然不是用英文寫這些話，但文字與故事，已經成了我生活的一部分，在畢業後的這七年，我用文字與話語與學生溝通、理解，參與他們的過去、現在，以及未來；也用文字，將日常生活的點滴化為一片片文章；甚至到了最後，文字以書籍的方式，讓我創辦了讀書會，在失速的經濟列島上創造屬於自己的飛地，集結志同道合的友人，一起咀嚼文字、調味文字、創造文字。\\n I know you had tons of things to bullshit about in the living world, then, bring them with you and say them out loud to the God in the heaven!\\n \\n— 雖然在畢業之後，一直沒有機會回去見妳一面，而我也早已忘記最後一次與你見面時，是發在什麼樣的場景，是有點可惜，但想起妳的時候，我的心中只有感激。感謝妳讓我有機會上這堂課；感謝妳邀請我到辦公室為我精進講稿，並且關心我；感謝妳讓我有機會、有勇氣，站在全班面前朗誦；感謝妳讓我愛上文字；感謝妳自此為我的人生帶來的光彩與熱情。":
    "\"If you have something to bullshit about, then you have a story.\" Miguel said it in the first class, and it became the thing I remember the course by — the crossroads where I met writing, and the marker for what I wanted from my life. In class she was someone who held life in her hands and turned it over; everything bitter in her past was like fish sauce, and after her wit had cooked with it, the whole dish came out sweet.\n Also from that first class: \"An argument can win you the victory, but a story can win you the heart.\" It was Miguel who taught me that with people, the point is not winning or losing — it is reaching the place where they actually live, standing where they stand, thinking as they would.\n I chose the course out of pure curiosity. I never imagined I would stand in front of the whole class and read out something I had written there. For someone with Tourette's, that was enormous encouragement. I remember volunteering to go first, and the moment I finished my story and the class applauded — how much that felt like something achieved.\n These words are not in English, but words and stories have become part of my life. In the seven years since I graduated I have used them to talk with students and understand them, to be part of their past and present and future; I have turned the small things of daily life into pieces of writing; and eventually words, in the form of books, led me to found a reading group — an enclave of my own on this runaway economic island, gathering friends who care about the same things to chew over words, season them, make them.\n I know you had tons of things to bullshit about in the living world, then, bring them with you and say them out loud to the God in the heaven!\n \n— I never got the chance to come back and see you after graduating, and I have long since forgotten what the setting was the last time we met, which is a shame. But when I think of you there is only gratitude. Thank you for letting me take that course; thank you for inviting me to your office to work on my script, and for asking how I was; thank you for giving me the chance and the nerve to read in front of everyone; thank you for making me love words; thank you for the colour and the heat you have brought to my life ever since.",
  "天堂上的人有福了\\n Miguel老師是我認識最會講笑話的天使。\\n 我似乎都可以聽到天堂傳來的笑聲\\n 羨慕\\n 可惡我也很想停住眼淚\\n 感覺您正在笑我愛哭\\n 我們的對話要永遠暫停在這一刻了\\n 謝謝老師在我最困難的時候總是不吝對我伸出援手\\n 謝謝總是相信我的建議\\n 我總覺得哪天我們還會在寫作中心一起聊寫作、一起聊研究、一起大聲歡笑。":
    "Blessed are those in heaven.\n Miguel was the funniest angel I ever knew.\n I think I can hear the laughter coming down from up there.\n I'm jealous.\n And I can't get the tears to stop, damn it.\n I can feel you laughing at me for crying.\n Our conversation has to stop here, for good.\n Thank you for never hesitating to help me when things were hardest.\n Thank you for always trusting my advice.\n I keep feeling that one day we'll be back at the writing centre talking about writing, talking about research, laughing far too loudly.",
  "林咕基":
    "林咕基",
  "謝謝老師幫忙 沒有老師不會有現在的我\\n 希望老師能在另外一個世界過得快樂":
    "Thank you for your help. Without you I would not be who I am now.\n I hope you are happy in the other world.",
  "也太突然了……老師一路好走！":
    "So sudden… rest well.",
  "陳承鴻":
    "陳承鴻",
  "感謝老師課堂上教的一切！！\\n 除了寫作與簡報技巧，還有許多做研究與人生的啟發！":
    "Thank you for everything you taught in class!!\n Not only writing and presenting, but so much about research and about life.",
  "喜歡老師的小故事大世界\\n Kept me pursuing writing ever since":
    "I loved Small Stories, Big World.\n Kept me pursuing writing ever since",
  "Kevin Sugianto 林偉明":
    "Kevin Sugianto 林偉明",
  "追思會留言":
    "Memorial service message",
  "梁筠敏":
    "梁筠敏",
  "妳是我這輩子最喜愛和敬重的老師，帶給我有形無形的影響至今都依然存在，謝謝妳，能當妳的學生是件非常幸運且幸福的事。":
    "You are the teacher I have loved and respected most in my life. What you gave me, seen and unseen, is still with me. Thank you. Being your student was a piece of luck and a piece of happiness.",
  "葉紫芳":
    "葉紫芳",
  "老師我好想你喔，你說今年只有收到我給你的生日蛋糕，我還想要跟你繼續慶祝每一年的生日…":
    "I miss you so much. You said the only birthday cake you got this year was mine — I wanted to go on celebrating every birthday with you…",
  "與老師相處總是快樂的. 謝謝老師的指導與帶領\\n 學生 Sophie Syu 敬輓\\n 感謝細心籌辦老師追思會的人員.":
    "Being around you was always a pleasure. Thank you for your guidance and for leading the way.\n With respect, your student Sophie Syu\n And thank you to everyone who organised the memorial so carefully.",
  "王道一":
    "王道一",
  "身為Miguel的啦啦隊，實在不知道怎麼說。不過追思會請不要特別考慮我的時間，因為我可以的時間也是端午節連假，應該對學生不太方便。":
    "As one of Miguel's cheerleaders I don't really know what to say. Please don't schedule the memorial around me, though — the times I can make are over the Dragon Boat holiday, which probably doesn't suit the students.",
  "蘇政維":
    "蘇政維",
  "感謝老師這一個半學期的教導":
    "Thank you for a term and a half of teaching.",
  "廖士翔":
    "廖士翔",
  "謝謝老師":
    "Thank you.",
  "在「框架外的思考」裡，Miguel 帶學生從零寫出一份英文企劃案，並透過真實專案（如幫助「希恩之家」）與校外競賽實際操練。學生說她把艱澀的學術與商業寫作，拆解成清晰好用的架構（SPSE、DE-FEAR、Why-What-How-If），上課幽默又一針見血，常以自身故事啟發思考；不少人因此「被圈粉」、把她當成一生的 role model。":
    "In \"Thinking Outside the Box\", Miguel took students from nothing to a finished proposal in English, tested against real projects (helping the Sheng-En Home, for one) and outside competitions. Students say she broke difficult academic and business writing down into structures that were clear and actually usable — SPSE, DE-FEAR, Why-What-How-If — and taught with humour and a very sharp eye, often using her own life to start people thinking. A good many came away fans for life, and treat her as a role model.",
  "這門專為理工領域設計的課，教學生寫好一篇 paper——從 IMRD 架構、投稿眉角到 3MT 口頭報告。學生說她把寫作要點彙整成「系統化的公式」，配合大量真實文獻案例，讓人克服用英文表達論述的障礙，也學會善用 AI 工具。除了專業，許多人記得的是她的人生態度：「錢永遠不是問題，只要自己夠強」這句話，曾在低潮中給了學生很大的衝擊與力量。":
    "A course built for science and engineering, teaching students to write a good paper — the IMRD structure, the fine print of submission, and the 3MT talk. Students say she distilled the essentials of writing into systematic formulas, backed by a great many real papers, so that the barrier to arguing in English came down and they learned to use AI tools well. Beyond the subject, what many remember is her attitude to life: \"money is never the problem, as long as you are good enough\" — a line that hit hard, and carried more than one student through a bad patch.",
};
