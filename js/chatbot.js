/* =====================================================================
   chatbot.js — тематический чат-бот FitLife + окно Telegram-бота
   Работает на словаре ключевых слов (симуляция, не настоящий ИИ).
   На медицинские вопросы отвечает отказом с советом обратиться к врачу.
   ===================================================================== */

(function () {
  "use strict";

  var CONFIG = window.FITLIFE_CONFIG || {};
  function t(key, vars) { return window.I18N ? window.I18N.t(key, vars) : key; }
  function lang() { return window.I18N ? window.I18N.lang() : "ru"; }
  var store = window.FitStore;

  var MEDICAL = [
    "болит", "болят", "=боль", "=боли", "=болью", "болезн", "заболев", "лекарств", "таблет", "диагноз", "лечен", "лечит",
    "давлени", "травм", "перелом", "растяжени", "вывих", "беремен", "диабет", "сердц", "астм",
    "температур", "симптом", "гипертон", "операц", "тошн", "головокруж", "инфаркт", "инсульт", "антибиот",
    "ауырад", "ауырып", "ауырсын", "ауру", "науқас", "=дәрі", "дәрілер", "дәрмек", "емде", "жарақат", "сынық", "қан қысым",
    "жүкті", "жүрек", "демікпе", "бас айнал",
    "pain", "hurt", "sick", "illness", "disease", "medicine", "medication", "pill", "diagnos", "treatment",
    "injur", "pregnan", "diabet", "heart", "blood pressure", "symptom", "fever", "asthma", "dizz", "nausea",
    "fracture", "sprain"
  ];

  var INTENTS = [
    { id: "who", keywords: ["=воз", "рекомендации воз", "сколько актив", "сколько минут", "норма актив", "ддсұ", "ұсыным", "аптасына", "=who", "guideline", "how much activity", "how many minutes"] },
    { id: "running", keywords: ["бег", "пробежк", "жүгір", "=run", "running", "runner", "jog"] },
    { id: "warmup", keywords: ["размин", "разогр", "қыздыр", "warm"] },
    { id: "stretching", keywords: ["растяжк", "заминк", "гибкост", "созыл", "созу", "stretch", "cool down", "cooldown"] },
    { id: "strength", keywords: ["силов", "мышц", "гантел", "отжим", "присед", "планк", "күш жаттығ", "бұлшықет", "итеріл", "strength", "muscle", "push-up", "pushup", "squat", "plank"] },
    { id: "home", keywords: ["дома", "домашн", "без инвентар", "үйде", "үй жағдай", "at home", "=home", "no equipment"] },
    { id: "motivation", keywords: ["мотивац", "лень", "ленюсь", "не хочется", "заставить", "ынта", "жалқау", "motivat", "lazy"] },
    { id: "water", keywords: ["=вода", "=воды", "=воду", "пить", "=су", "суды", "су ішу", "water", "drink", "hydrat"] },
    { id: "sleep", keywords: ["=сон", "=сна", "=сну", "=сном", "спать", "сплю", "высып", "ұйқы", "ұйықта", "sleep"] },
    { id: "nutrition", keywords: ["питан", "=еда", "=еду", "белок", "белк", "калори", "рацион", "диет", "тамақ", "ақуыз", "nutrition", "food", "=eat", "eating", "protein", "calorie", "diet"] },
    { id: "weight", keywords: ["похуд", "=вес", "=веса", "лишний вес", "арықта", "салмақ", "weight", "lose", "slim"] },
    { id: "steps", keywords: ["шаг", "ходьб", "прогулк", "гулять", "қадам", "жаяу", "серуен", "step", "walk"] },
    { id: "bmi", keywords: ["имт", "индекс массы", "калькулятор", "=дси", "дене салмағының индексі", "bmi", "calculator"] },
    { id: "about", keywords: ["сайт", "проект", "кто ты", "умеешь", "жоба", "кімсің", "не істей аласың", "who are you", "what can you do", "about", "=site", "project"] },
    { id: "thanks", keywords: ["спасиб", "благодар", "рахмет", "thank", "thx"] },
    { id: "bye", keywords: ["=пока", "до свидан", "сау бол", "көріскенше", "bye", "goodbye"] },
    { id: "greeting", keywords: ["привет", "здравств", "добрый день", "салем", "сәлем", "hello", "=hi", "=hey", "good morning"] }
  ];

  var KB = {
    welcome: {
      kz: "Сәлеметсіз бе! Мен FitLife-ботпын — кілт сөздерге негізделген симуляциямын, нағыз ЖИ емеспін. Дене белсенділігі, дене қыздыру, ұйқы және су туралы жалпы сұрақтарға жауап беремін. Медициналық кеңес бермеймін. Төмендегі сұрақты таңдаңыз немесе өз сұрағыңызды жазыңыз.",
      ru: "Здравствуйте! Я FitLife-бот — симуляция на ключевых словах, не настоящий ИИ. Отвечаю на общие вопросы о физической активности, разминке, сне и воде. Медицинских советов не даю. Выберите вопрос ниже или напишите свой.",
      en: "Hello! I'm the FitLife bot — a keyword-based simulation, not a real AI. I answer general questions about physical activity, warm-ups, sleep and water. I don't give medical advice. Pick a question below or type your own."
    },
    greeting: {
      kz: "Сәлем! Қалай көмектесейін? Мысалы, ДДСҰ ұсынымдары, дене қыздыру немесе ынталандыру туралы сұраңыз.",
      ru: "Привет! Чем помочь? Спросите, например, о рекомендациях ВОЗ, разминке или мотивации.",
      en: "Hi! How can I help? Ask me, for example, about WHO recommendations, warm-ups or motivation."
    },
    who: {
      kz: "ДДСҰ ұсынымдары (2020) бойынша 18–64 жастағы ересектерге аптасына 150–300 минут орташа аэробты белсенділік немесе 75–150 минут қарқынды белсенділік, сондай-ақ аптасына 2+ күн күш жаттығулары қажет. 5–17 жастағыларға — күніне орта есеппен 60 минут белсенділік. Толығырақ — «Жоба туралы» бетінде.",
      ru: "По рекомендациям ВОЗ (2020) взрослым 18–64 лет нужно 150–300 минут умеренной аэробной активности или 75–150 минут интенсивной в неделю (или их сочетание), плюс силовые упражнения на основные группы мышц 2 и более дня в неделю. Детям и подросткам 5–17 лет — в среднем 60 минут активности в день. Подробнее — на странице «О проекте».",
      en: "According to the WHO guidelines (2020), adults aged 18–64 should do 150–300 minutes of moderate or 75–150 minutes of vigorous aerobic activity per week, plus muscle-strengthening activities on 2 or more days a week. Children and adolescents aged 5–17 need an average of 60 minutes per day. More on the About page."
    },
    running: {
      kz: "Жаңадан бастаушыларға жалпы кеңестер: жылдам жүру мен жеңіл жүгіруді алмастырудан бастаңыз (мысалы, 1 мин жүгіру / 2 мин жүру), жүктемені біртіндеп арттырыңыз, ыңғайлы аяқ киім таңдаңыз, алдымен дене қыздырып, соңында созылу жасаңыз.",
      ru: "Общие советы для начинающих: начните с чередования быстрой ходьбы и лёгкого бега (например, 1 мин бега / 2 мин ходьбы), увеличивайте нагрузку постепенно, выбирайте удобную обувь, делайте разминку до и заминку после. При наличии заболеваний сначала проконсультируйтесь с врачом.",
      en: "General tips for beginners: start by alternating brisk walking with easy jogging (e.g., 1 min jogging / 2 min walking), increase load gradually, wear comfortable shoes, warm up before and cool down after."
    },
    warmup: {
      kz: "Дене қыздыру (5–10 минут) денені жүктемеге дайындайды: жеңіл жүру, буындарды айналдыру (мойын, иық, жамбас, тізе, тобық), динамикалық қозғалыстар — қол мен аяқты сермеу, жеңіл отырып-тұру. Баяу бастап, қарқынды біртіндеп арттырыңыз.",
      ru: "Разминка (5–10 минут) постепенно готовит тело к нагрузке: лёгкая ходьба или бег на месте, вращения в суставах (шея, плечи, таз, колени, голеностоп), динамические движения — махи руками и ногами, лёгкие приседания. Начинайте медленно и постепенно увеличивайте темп.",
      en: "A warm-up (5–10 minutes) prepares your body for exercise: easy walking or jogging in place, joint rotations (neck, shoulders, hips, knees, ankles), dynamic moves like arm and leg swings and light squats."
    },
    stretching: {
      kz: "Жаттығудан кейінгі баяулату мен созылу сабақты тыныш аяқтауға көмектеседі: 3–5 минут баяу жүру, содан кейін негізгі бұлшықет топтарын серпінсіз және ауыртпай баяу созу.",
      ru: "Заминка и растяжка после тренировки помогают спокойно завершить занятие: 3–5 минут спокойной ходьбы, затем плавная растяжка основных групп мышц без рывков и без боли. Дышите ровно.",
      en: "A cool-down and stretching after a workout help you finish calmly: 3–5 minutes of easy walking, then gentle stretching of the main muscle groups without bouncing or pain."
    },
    strength: {
      kz: "ДДСҰ ересектерге аптасына 2+ күн негізгі бұлшықет топтарына күш жаттығуларын ұсынады. Бастау үшін өз салмағыңызбен жасалатын жаттығулар жарайды: отырып-тұру, итерілу, выпадтар, планка.",
      ru: "ВОЗ советует взрослым силовые упражнения на основные группы мышц 2 и более дня в неделю. Для начала подойдут упражнения с весом собственного тела: приседания, отжимания, выпады, планка. Правильная техника важнее количества повторений.",
      en: "WHO recommends muscle-strengthening activities for all major muscle groups on 2 or more days a week. Bodyweight exercises are a good start: squats, push-ups, lunges, planks."
    },
    home: {
      kz: "Құралсыз үйде жасалатын қарапайым жаттығу үлгісі: 5 мин дене қыздыру → 3 айналым: 10–15 отырып-тұру, 8–12 итерілу, әр аяққа 10 выпад, 20–30 сек планка → 5 мин баяулату.",
      ru: "Пример простой домашней тренировки без инвентаря: разминка 5 мин → 3 круга: 10–15 приседаний, 8–12 отжиманий от стены или с колен, 10 выпадов на каждую ногу, планка 20–30 сек → заминка 5 мин. Подбирайте нагрузку по самочувствию.",
      en: "A simple no-equipment home workout: 5-min warm-up → 3 rounds: 10–15 squats, 8–12 wall or knee push-ups, 10 lunges per leg, 20–30 s plank → 5-min cool-down."
    },
    motivation: {
      kz: "Ынталандыру идеялары: кішкентай нақты мақсаттар қойыңыз (мысалы, 10 минут серуен), жаттығуларды FitLife трекеріне белгілеңіз, досыңызбен бірге жаттығыңыз және сүйікті музыканы қосыңыз.",
      ru: "Идеи для мотивации: ставьте маленькие конкретные цели (например, 10 минут прогулки после обеда), отмечайте тренировки в трекере FitLife, занимайтесь с другом и включайте любимую музыку. Регулярность важнее идеальности.",
      en: "Motivation ideas: set small concrete goals (e.g., a 10-minute walk after lunch), log workouts in FitLife, train with a friend and play your favourite music."
    },
    water: {
      kz: "Суға деген қажеттілік жеке және ауа райы мен жүктемеге байланысты. Жалпы идеялар: суды қол астында ұстаңыз, жаттығу кезінде және одан кейін су ішіңіз.",
      ru: "Потребность в воде индивидуальна и зависит от погоды, нагрузки и самочувствия. Общие идеи: держите воду под рукой, пейте во время и после тренировки, особенно в жару.",
      en: "Water needs are individual and depend on the weather and activity. Keep water nearby and drink during and after workouts, especially in warm weather."
    },
    sleep: {
      kz: "Ұйқы жүктемеден кейін қалпына келу үшін маңызды. Шамамен бір уақытта жатып-тұру, ұйқы алдында экранды азайту және дәл ұйқы алдында қарқынды жаттықпау пайдалы.",
      ru: "Сон важен для восстановления после нагрузок. Полезные привычки: ложиться и вставать примерно в одно время, меньше пользоваться экранами перед сном, не делать интенсивных тренировок прямо перед сном.",
      en: "Sleep is important for recovery after exercise. Helpful habits: keep a regular sleep schedule, limit screens before bed and avoid intense workouts right before sleep."
    },
    nutrition: {
      kz: "Мен диета мен тамақтану жоспарын құрмаймын. ДДСҰ-ның жалпы ұсынымдары бойынша көкөніс, жеміс, бұршақ тұқымдас және толық дәнді өнімдерді көбірек, тұз бен қантты азырақ тұтынған пайдалы.",
      ru: "Я не составляю диеты и планы питания. По общим рекомендациям ВОЗ полезно питаться разнообразно: больше овощей, фруктов, бобовых и цельнозерновых продуктов, меньше соли, сахара и трансжиров. Персональный рацион составляет врач или диетолог.",
      en: "I don't create diets or meal plans. WHO's general healthy-diet advice is to eat plenty of vegetables, fruit, legumes and whole grains, and limit salt, sugar and trans fats."
    },
    weight: {
      kz: "Салмақты өзгерту — жеке мәселе. «Трекер» бетіндегі калькулятормен болжамды ДСИ-ді есептеуге болады, ал жеке жоспар үшін дәрігерге жүгініңіз.",
      ru: "Изменение веса — индивидуальный вопрос. Ориентировочный ИМТ можно посчитать в калькуляторе на странице «Трекер», а за персональным планом обратитесь к врачу.",
      en: "Changing weight is an individual matter. You can estimate BMI on the Tracker page, and consult a doctor for a personal plan."
    },
    steps: {
      kz: "Қадамдар — күнделікті белсенділікті бақылаудың қарапайым тәсілі. Қысқа қашықтыққа жаяу жүріңіз, лифттің орнына баспалдақты таңдаңыз, ұзақ оқығанда серуенге үзіліс жасаңыз.",
      ru: "Шаги — простой способ следить за повседневной активностью. Ходите пешком на короткие расстояния, выбирайте лестницу вместо лифта, делайте короткие прогулки между занятиями.",
      en: "Steps are an easy way to track everyday movement. Walk short distances, take the stairs instead of the lift and take brief walking breaks between classes."
    },
    bmi: {
      kz: "ДСИ = салмақ (кг) / бой (м)². Оны және тәуліктік калория бағдарын «Трекер» бетіндегі калькулятормен есептеуге болады.",
      ru: "ИМТ (индекс массы тела) = вес (кг) / рост (м)². Его и ориентировочную суточную норму калорий можно посчитать в калькуляторе на странице «Трекер».",
      en: "BMI = weight (kg) / height (m)². You can calculate it and an approximate daily calorie need on the Tracker page."
    },
    about: {
      kz: "FitLife — денсаулық пен фитнеске арналған веб-ассистент. Мұнда ДСИ калькуляторы, жаттығу трекері, апталық белсенділікті талдайтын AI-агент және мен — чат-бот (кілт сөздерге негізделген симуляция) бар.",
      ru: "FitLife — веб-ассистент по здоровью и фитнесу. Здесь есть калькулятор ИМТ, трекер тренировок, AI-агент для анализа недельной активности и я — чат-бот (симуляция на ключевых словах).",
      en: "FitLife is a health and fitness web assistant with a BMI calculator, workout tracker, 7-day activity AI agent and me — a keyword-based chatbot simulation."
    },
    thanks: {
      kz: "Әрқашан көмектесуге дайынмын! Белсенді болыңыз 💚",
      ru: "Пожалуйста! Будьте активны и берегите себя 💚",
      en: "You're welcome! Stay active and take care 💚"
    },
    bye: {
      kz: "Көріскенше! Жаттығуды трекерге белгілеуді ұмытпаңыз.",
      ru: "До встречи! Не забудьте отметить тренировку в трекере.",
      en: "See you! Don't forget to log your workout in the tracker."
    },
    medical: {
      kz: "⚠️ Бұл медициналық сұрақ, ал мен анықтамалық ботпын: медициналық кеңес бере алмаймын, диагноз қоймаймын және дәрі ұсынбаймын. Дәрігерге жүгініңіз. Жағдайыңыз кенет нашарласа, 103 немесе 112 нөміріне қоңырау шалыңыз.",
      ru: "⚠️ Это медицинский вопрос, а я — справочный бот: я не даю медицинских советов, не ставлю диагнозы и не рекомендую лекарства. Пожалуйста, обратитесь к врачу. При резком ухудшении самочувствия звоните 103 или 112.",
      en: "⚠️ This is a medical question, and I'm an informational bot: I can't give medical advice, make diagnoses or recommend medication. Please see a doctor. In an emergency call 103 or 112."
    },
    fallback: {
      kz: "Бұл сұрақтың жауабын әзірге білмеймін — менің сөздігім шектеулі. ДДСҰ ұсынымдары, жүгіру, дене қыздыру, күш жаттығулары, ұйқы, су немесе ынталандыру туралы сұрап көріңіз.",
      ru: "Я пока не знаю ответа на этот вопрос — мой словарь ограничен. Попробуйте спросить о рекомендациях ВОЗ, беге, разминке, силовых упражнениях, сне, воде или мотивации.",
      en: "I don't know the answer to that yet — my vocabulary is limited. Try asking about WHO recommendations, running, warm-ups, strength training, sleep, water or motivation."
    }
  };

  function normalize(text) { return String(text).toLowerCase().replace(/ё/g, "е"); }
  function tokenize(text) { return normalize(text).split(/[^0-9a-zа-яеәіңғүұқөһ-]+/).filter(Boolean); }
  function matches(keyword, text, tokens) {
    keyword = normalize(keyword);
    if (keyword.indexOf(" ") !== -1) return text.indexOf(keyword) !== -1;
    if (keyword.charAt(0) === "=") return tokens.indexOf(keyword.slice(1)) !== -1;
    return tokens.some(function (w) { return w.indexOf(keyword) === 0; });
  }

  function detectIntent(message) {
    var text = normalize(message), tokens = tokenize(message);
    if (MEDICAL.some(function (k) { return matches(k, text, tokens); })) return "medical";
    var bestId = "fallback", bestScore = 0;
    INTENTS.forEach(function (intent) {
      var score = intent.keywords.filter(function (k) { return matches(k, text, tokens); }).length;
      if (score > bestScore) { bestScore = score; bestId = intent.id; }
    });
    return bestId;
  }

  function answerText(intent) {
    var item = KB[intent] || KB.fallback;
    return item[lang()] || item.ru;
  }

  function askServer(message) {
    return fetch(CONFIG.CHAT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message, lang: lang() })
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (data) {
      if (!data || typeof data.reply !== "string") throw new Error("Bad response");
      return data.reply;
    });
  }

  var chatBox = document.getElementById("chat-messages");
  if (chatBox) initChat();

  function initChat() {
    var CHAT_KEY = "fitlife-chat";
    var form = document.getElementById("chat-form");
    var input = document.getElementById("chat-input");
    var clearBtn = document.getElementById("chat-clear");
    var status = document.getElementById("chat-status");
    var busy = false;

    var history = store ? store.get(CHAT_KEY, []) : [];
    if (!Array.isArray(history) || !history.length) history = [{ role: "bot", intent: "welcome" }];

    function save() { if (store) store.set(CHAT_KEY, history.slice(-50)); }
    function renderMessage(m) {
      var div = document.createElement("div");
      div.className = "msg " + (m.role === "user" ? "msg--user" : "msg--bot");
      if (m.intent === "medical") div.className += " msg--warn";
      div.textContent = m.role === "user" ? m.text : (m.text || answerText(m.intent));
      chatBox.appendChild(div);
    }
    function renderAll() { chatBox.innerHTML = ""; history.forEach(renderMessage); chatBox.scrollTop = chatBox.scrollHeight; }

    function showTyping() {
      var div = document.createElement("div"); div.className = "msg msg--bot"; div.id = "typing";
      div.innerHTML = '<span class="typing" aria-hidden="true"><span></span><span></span><span></span></span>';
      var sr = document.createElement("span"); sr.className = "visually-hidden"; sr.textContent = t("chat.typing");
      div.appendChild(sr); chatBox.appendChild(div); chatBox.scrollTop = chatBox.scrollHeight;
      if (status) status.textContent = t("chat.typing");
    }
    function hideTyping() {
      var el = document.getElementById("typing"); if (el) el.remove();
      if (status) status.textContent = t("chat.online");
    }
    function addBotMessage(msg) {
      hideTyping(); history.push(msg); save(); renderMessage(msg); chatBox.scrollTop = chatBox.scrollHeight; busy = false;
    }

    function send(text) {
      text = String(text || "").trim();
      if (!text || busy) return;
      if (text.length > 500) text = text.slice(0, 500);
      busy = true;
      var userMsg = { role: "user", text: text };
      history.push(userMsg); save(); renderMessage(userMsg); showTyping();
      var intent = detectIntent(text);
      if (CONFIG.CHAT_API_URL && intent !== "medical") {
        askServer(text)
          .then(function (reply) { addBotMessage({ role: "bot", text: reply }); })
          .catch(function () { addBotMessage({ role: "bot", intent: intent }); });
        return;
      }
      var delay = Math.min(1400, 450 + answerText(intent).length * 2.5);
      setTimeout(function () { addBotMessage({ role: "bot", intent: intent }); }, delay);
    }

    form.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); input.value = ""; input.focus(); });
    document.querySelectorAll("[data-quick]").forEach(function (btn) { btn.addEventListener("click", function () { send(btn.textContent); }); });
    clearBtn.addEventListener("click", function () { history = [{ role: "bot", intent: "welcome" }]; save(); renderAll(); });
    document.addEventListener("langchange", renderAll);
    renderAll();
  }

  var tgBody = document.getElementById("tg-body");
  if (tgBody) initTelegram();

  function initTelegram() {
    var tips = ["tg.r.tip1", "tg.r.tip2", "tg.r.tip3"];
    var replies = { "/start": "tg.r.start", "/help": "tg.r.help", "/goal": "tg.r.goal" };
    var msgs = [{ out: false, key: "tg.welcome", time: now() }];
    function now() { var d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
    function render() {
      tgBody.innerHTML = "";
      msgs.forEach(function (m) {
        var div = document.createElement("div");
        div.className = "tg__msg" + (m.out ? " tg__msg--out" : "");
        div.textContent = m.key ? t(m.key) : m.text;
        var time = document.createElement("time"); time.textContent = m.time; div.appendChild(time);
        tgBody.appendChild(div);
      });
      tgBody.scrollTop = tgBody.scrollHeight;
    }
    document.querySelectorAll("[data-tg-cmd]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cmd = btn.getAttribute("data-tg-cmd");
        msgs.push({ out: true, text: cmd, time: now() });
        var key = cmd === "/tip" ? tips[Math.floor(Math.random() * tips.length)] : replies[cmd];
        render();
        setTimeout(function () {
          msgs.push({ out: false, key: key, time: now() });
          if (msgs.length > 30) msgs = msgs.slice(-30);
          render();
        }, 450);
      });
    });
    document.addEventListener("langchange", render);
    render();
  }

  window.FitBot = { detectIntent: detectIntent };
})();
