/* =====================================================================
   config.js — настройки сайта и данные портфолио авторов.
   В этом файле нет API-ключей и паролей.
   ===================================================================== */

window.FITLIFE_CONFIG = {
  /* Адрес опубликованного сайта для QR-кода.
     Пусто ("") = QR-код автоматически строится по текущему адресу сайта. */
  SITE_URL: "",

  /* Язык по умолчанию: "kz" | "ru" | "en" */
  DEFAULT_LANG: "ru",

  /* Контактный e-mail проекта */
  CONTACT_EMAIL: "jonydeps3@gmail.com",

  /* Ссылка на Telegram-бота */
  TELEGRAM_URL: "https://t.me/Fitlifeqwbot",
  TELEGRAM_NAME: "@Fitlifeqwbot",

  /* Ссылка на страницу проекта в Google Sites */
  GOOGLE_SITES_URL: "https://sites.google.com/view/fitlife-narxoz-2026",

  /* Серверная функция для подключения внешнего LLM (необязательно) */
  CHAT_API_URL: "",

  /* Ссылки для встраивания Google Forms / Sheets / Slides (iframe).
     Если поле пустое, лишние пустые блоки автоматически скрываются. */
  EMBEDS: {
    forms: "",
    sheets: "",
    slides: ""
  },

  /* Данные портфолио авторов */
  AUTHORS: [
    {
      initials: "ҚА",
      name: {
        kz: "Қанат Аймен Айдосқызы",
        ru: "Қанат Аймен Айдосқызы",
        en: "Kanat Aimen Aidoskyzy"
      },
      role: {
        kz: "Тең автор • Архитектура, дизайн және аналитика",
        ru: "Соавтор • Архитектура, дизайн и аналитика",
        en: "Co-author • Architecture, UI Design & Analytics"
      },
      education: {
        kz: "Нархоз университеті, «Мейрамхана ісі және мейманхана бизнесі» мамандығының 1-курс студенті",
        ru: "Университет Нархоз, студентка 1 курса специальности «Ресторанное дело и гостиничный бизнес»",
        en: "Narxoz University, 1st-year student in Restaurant and Hospitality Business"
      },
      bio: {
        kz: "Мектеп кезінде 2 жыл президент болып, түрлі шараларды ұйымдастырдым, облыстық тіл олимпиадаларынан жүлделі орын алдым. ҰБТ-дан 110 балл, IELTS-тан 6.0 (B2) жинадым. Қазақ, орыс және ағылшын тілдерін еркін меңгергенмін.\n\nҚазір қонақжайлылық, аналитика және заманауи технологиялар бағытында жобалар жасап жүрмін: «Green Hills» эко-қонақ үйінің концепциясын, Нархоз туралы веб-сайт, Apple акцияларына талдау және генеративті ЖИ туралы мақала әзірледім. Дебаттарға қатысып, AI-анимациялар мен мерекелік шақырулар дизайнын жасаймын. Бос уақытымда фитнес және пилатеспен айналысамын.",
        ru: "В школе 2 года была президентом, организовывала различные мероприятия и занимала призовые места на областных языковых олимпиадах. Набрала 110 баллов на ЕНТ и 6.0 (B2) по IELTS, свободно владею казахским, русским и английским языками.\n\nСейчас развиваю проекты в сфере гостеприимства, аналитики и современных технологий: разработала концепцию эко-отеля «Green Hills», веб-сайт о Нархозе, анализ акций Apple и статью о генеративном ИИ. Участвую в дебатах, создаю AI-анимации и дизайн праздничных пригласительных. В свободное время занимаюсь фитнесом и пилатесом.",
        en: "During high school I served as student president for two years, organised school events and won prizes at regional language olympiads. I scored 110 on the UNT and 6.0 (B2) on IELTS, and speak Kazakh, Russian and English fluently.\n\nToday I build projects across hospitality, analytics and modern tech: the “Green Hills” eco-hotel concept, a Narxoz website, an Apple stock analysis and an article on generative AI. I take part in debates, create AI animations and design event invitations, and enjoy fitness and pilates in my free time."
      },
      skills: [
        { label: "HTML5 / CSS3 & UI-дизайн", level: 86 },
        { label: "AI-анимации и графический дизайн", level: 90 },
        { label: "Аналитика и презентация проектов", level: 88 },
        { label: "Казахский / Русский / Английский (B2)", level: 92 }
      ],
      contribution: {
        kz: [
          "Сайт құрылымын, дизайн-жүйені және ашық/қараңғы тақырыптарды әзірлеу",
          "Басты бетті (Hero, ЖИ-галерея, бейне және аудио блоктар) беттеу",
          "ДДСҰ деректері негізінде аналитикалық бөлім мен APA дереккөздерін дайындау",
          "Үштілді сөздікті (KZ / RU / EN) редакциялау және бейімделуді тестілеу"
        ],
        ru: [
          "Проектирование структуры сайта, дизайн-системы и светлой/тёмной тем",
          "Вёрстка главной страницы (Hero-баннер, галерея с lightbox, видео и аудио)",
          "Подготовка аналитического раздела по данным ВОЗ и списка источников в стиле APA",
          "Редактура трёхъязычного интерфейса (KZ / RU / EN) и тестирование адаптивности"
        ],
        en: [
          "Designed site architecture, color system and Light/Dark themes",
          "Built the Home page (Hero banner, AI gallery with lightbox, video & audio)",
          "Prepared the WHO analytical article and APA 7 reference list",
          "Edited the trilingual interface (KZ / RU / EN) and tested mobile responsiveness"
        ]
      },
      achievements: {
        kz: [
          "ҰБТ — 110 балл, IELTS — 6.0 (B2), 3 тілді еркін меңгеру",
          "Мектеп президенті (2 жыл) және облыстық тіл олимпиадаларының жүлдегері",
          "Авторлық жобалар: «Green Hills» эко-қонақ үйі, Нархоз сайты, Apple акцияларын талдау және генеративті ЖИ туралы мақала"
        ],
        ru: [
          "ЕНТ — 110 баллов, IELTS — 6.0 (B2), свободное владение 3 языками",
          "Президент школы (2 года) и призёр областных языковых олимпиад",
          "Проекты: эко-отель «Green Hills», сайт о Нархозе, анализ акций Apple и статья о генеративном ИИ"
        ],
        en: [
          "UNT 110, IELTS 6.0 (B2), fluent in Kazakh, Russian and English",
          "High school president (2 years) and regional language olympiad prize winner",
          "Projects: “Green Hills” eco-hotel concept, Narxoz website, Apple stock analysis & generative AI article"
        ]
      }
    },
    {
      initials: "СҚ",
      name: {
        kz: "Сейтжан Қарақат Нұржанқызы",
        ru: "Сейтжан Қарақат Нұржанқызы",
        en: "Seitzhan Karakat Nurzhankyzy"
      },
      role: {
        kz: "Тең автор • Интерактивті модульдер, ЖИ-агент және чат-бот",
        ru: "Соавтор • Интерактивные модули, AI-агент и чат-бот",
        en: "Co-author • Interactive Tools, AI Agent & Chatbot"
      },
      education: {
        kz: "Нархоз университеті, «Мейрамхана ісі және мейманхана бизнесі» мамандығының 1-курс студенті",
        ru: "Университет Нархоз, студентка 1 курса специальности «Ресторанное дело и гостиничный бизнес»",
        en: "Narxoz University, 1st-year student in Restaurant and Hospitality Business"
      },
      bio: {
        kz: "Менің өнер мен спортқа деген құштарлығым кішкентай кезімнен басталды. Балалық шағымда балетпен айналысып, өнерім «QAZAQSTAN» ұлттық телеарнасынан көрсетілді. Кейін акробатика және гимнастика салаларында өзімді дамытып, 5 жыл бойы волейболмен кәсіби деңгейде әуестендім. Мектепішілік жарыстарға белсене қатысып, II және III жүлделі орындарды иелендім.\n\nОқу мен қоғамдық жұмысты қатар алып жүріп, мектептің премьер-министрі қызметін атқардым және Алматыдағы №173 лицей мектебін «Қызыл аттестатпен» тәмамдадым. Білім жолындағы табандылығымның нәтижесінде ҰБТ-дан 114 балл жинап, халықаралық IELTS емтиханынан 6.5 нәтижесіне қол жеткіздім. Мектеп бітірген соң өзімнің сүйікті ісім — би өнеріне заманауи бағытта қайта оралып, сонымен қатар тренажер залында жаттығу арқылы өзімді жаңа қырымнан шыңдап жүрмін.",
        ru: "Моя любовь к искусству и спорту началась с самого детства. В детстве я занималась балетом, и мои выступления показывали на национальном телеканале «QAZAQSTAN». Позже развивалась в акробатике и гимнастике, а затем 5 лет серьёзно занималась волейболом и занимала II и III призовые места на школьных соревнованиях.\n\nСовмещая учёбу с общественной работой, была премьер-министром школы и окончила лицей №173 города Алматы с «Красным аттестатом». Благодаря упорству набрала 114 баллов на ЕНТ и получила 6.5 по международному экзамену IELTS. После школы вернулась к любимому делу — современным танцам, а также регулярно тренируюсь в тренажёрном зале.",
        en: "My passion for art and sports started in early childhood. I trained in ballet and performed on the national “QAZAQSTAN” TV channel, later explored acrobatics and gymnastics, and spent 5 years playing competitive volleyball, winning 2nd and 3rd places in school tournaments.\n\nBalancing academics and leadership, I served as school prime minister and graduated from Lyceum No. 173 in Almaty with honours (“Red Diploma”), scoring 114 on the UNT and 6.5 on IELTS. Since graduation I have returned to modern dance and stay active through regular gym training."
      },
      skills: [
        { label: "JavaScript (DOM, Events, Canvas)", level: 85 },
        { label: "Логика AI-агента, чат-бота и Telegram-бота", level: 88 },
        { label: "Спортивная дисциплина и лидерство", level: 94 },
        { label: "Английский язык (IELTS 6.5)", level: 92 }
      ],
      contribution: {
        kz: [
          "ДСИ және тәуліктік калория калькуляторын, динамикалық жаттығулар кестесін әзірлеу",
          "7 күндік деректерді талдайтын AI-агентті және Canvas графигін бағдарламалау",
          "Үш тілдегі тақырыптық чат-ботты және @Fitlifeqwbot Telegram-ботын іске асыру",
          "Кері байланыс формасын, QR-кодты, Google Maps және жариялауды баптау"
        ],
        ru: [
          "Разработка калькулятора ИМТ и калорий, а также динамической таблицы тренировок с CSV-экспортом",
          "Программирование AI-агента анализа активности за 7 дней и графика на HTML5 Canvas",
          "Реализация трёхъязычного чат-бота и Telegram-бота @Fitlifeqwbot",
          "Настройка формы обратной связи, QR-кода, карты Google Maps и публикации сайта"
        ],
        en: [
          "Developed the BMI & calorie calculator and dynamic workout table with CSV export",
          "Programmed the 7-day activity AI agent and HTML5 Canvas bar chart",
          "Implemented the trilingual chatbot and @Fitlifeqwbot Telegram bot",
          "Configured the feedback form, QR code generator, Google Maps and deployment"
        ]
      },
      achievements: {
        kz: [
          "№173 лицейді (Алматы) «Қызыл аттестатпен» тәмамдау, ҰБТ — 114 балл, IELTS — 6.5",
          "Мектептің премьер-министрі",
          "«QAZAQSTAN» ұлттық телеарнасында балет өнерімен өнер көрсету, волейболдан 5 жылдық тәжірибе (II–III орындар)"
        ],
        ru: [
          "«Красный аттестат» лицея №173 (Алматы), ЕНТ — 114 баллов, IELTS — 6.5",
          "Премьер-министр школы",
          "Выступление по балету на телеканале «QAZAQSTAN», 5 лет волейбола (II и III места на соревнованиях)"
        ],
        en: [
          "Honours graduate of Lyceum No. 173 (Almaty), UNT 114, IELTS 6.5",
          "School Prime Minister",
          "Ballet performance broadcast on “QAZAQSTAN” TV, 5 years of volleyball (2nd & 3rd place awards)"
        ]
      }
    }
  ]
};
