import os
import json
import uuid
import datetime
import requests
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# File paths
LAWS_FILE = os.path.join("data", "laws.json")
CASES_FILE = os.path.join("data", "cases.json")

# Ensure directories exist
os.makedirs("data", exist_ok=True)

# Default laws to initialize
DEFAULT_LAWS = [
    {
        "id": "const_1",
        "category": "Конституция Ирновии",
        "title": "Статья 1. О верности Династии Артемл",
        "content": "Всякая власть в Ирновии исходит от Творца Кара и легитимно олицетворяется Царем из священной династии Артемл. Деяния, направленные на узурпацию власти, саботаж царских указов или прославление свергнутых Вождей, караются разжалованием в Индексе Эффективности и пожизненными работами."
    },
    {
        "id": "mil_1",
        "category": "Военный и Казачий Устав",
        "title": "Статья 5. О защите Аионийского Огня",
        "content": "Аионийский Огонь является стратегическим достоянием Империи. Незаконная добыча, контрабанда, умышленная порча котлов или продажа топлива чужеземцам (особенно агентам Северного Края) приравнивается к государственной измене. Наказание: полная конфискация имущества, пожизненное изгнание или бессрочные работы в плавильных цехах."
    },
    {
        "id": "civil_1",
        "category": "Гражданский кодекс",
        "title": "Статья 12. О меритократии и праве на труд",
        "content": "Каждый гражданин Ирновии обязан вносить вклад в общее благосостояние. Продвижение по службе, получение чинов и распределение жилья происходят строго на основе Индекса Эффективности. Клевета на государственные институты, тунеядство и умышленный саботаж производства влекут за собой принудительные работы и ограничение гражданских прав."
    },
    {
        "id": "property_1",
        "category": "Земельное право",
        "title": "Статья 18. О неприкосновенности недвижимости",
        "content": "Сделки с недвижимостью должны быть официально зарегистрированы в реестре Ирновии. Незаконное проникновение в чужие владения, рейдерский захват жилья, порча имущества граждан или государственных зданий караются штрафом в тройном размере нанесенного ущерба и исправительными работами."
    },
    {
        "id": "anti_esp_1",
        "category": "Государственная безопасность",
        "title": "Статья 33. О борьбе со шпионажем",
        "content": "Сотрудничество с оккупационным режимом Северного Края (СК), содействие аннексии городов Гатчина и Назария, передача военных секретов или распространение пораженческих настроений караются немедленным трибуналом, лишением гражданства и пожизненным заключением в казематах Ирновии."
    }
]

def load_laws():
    if not os.path.exists(LAWS_FILE):
        with open(LAWS_FILE, "w", encoding="utf-8") as f:
            json.dump(DEFAULT_LAWS, f, ensure_ascii=False, indent=4)
        return DEFAULT_LAWS
    try:
        with open(LAWS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return DEFAULT_LAWS

def save_laws(laws):
    with open(LAWS_FILE, "w", encoding="utf-8") as f:
        json.dump(laws, f, ensure_ascii=False, indent=4)

def load_cases():
    if not os.path.exists(CASES_FILE):
        with open(CASES_FILE, "w", encoding="utf-8") as f:
            json.dump([], f, ensure_ascii=False, indent=4)
        return []
    try:
        with open(CASES_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []

def save_cases(cases):
    with open(CASES_FILE, "w", encoding="utf-8") as f:
        json.dump(cases, f, ensure_ascii=False, indent=4)


# Highly creative local atmospheric verdict generator
def generate_local_verdict(defendant, plaintiff, prosecutor, advocate, details, selected_laws_titles):
    now = datetime.datetime.now().strftime("%d.%m.%Y %H:%M")

    laws_str = ", ".join(selected_laws_titles) if selected_laws_titles else "Общие принципы Ирновийской Меритократии"

    # Analyze keywords in details to decide guilt and fine
    guilty = True
    fine_val = 1500
    punishment = "Принудительные работы по выработке Аионийского Огня сроком на 30 дней."

    details_lower = details.lower()
    if "не виновен" in details_lower or "оправдать" in details_lower:
        guilty = False
        punishment = "Полное оправдание с восстановлением всех меритократических прав."
    elif "краж" in details_lower or "украл" in details_lower:
        fine_val = 5000
        punishment = f"Конфискация похищенного, штраф в размере {fine_val} золотых рублей в казну и 15 дней очистки котлов паровых турбин."
    elif "северн" in details_lower or "ск" in details_lower or "шпион" in details_lower:
        fine_val = 15000
        punishment = f"Лишение гражданского статуса, понижение Индекса Эффективности до нуля, штраф {fine_val} золотых рублей и пожизненное заключение в казематах крепости Назария после её деоккупации."
    elif "недвиж" in details_lower or "дом" in details_lower or "квартир" in details_lower:
        fine_val = 3000
        punishment = f"Аннулирование незаконной сделки, штраф {fine_val} золотых рублей и восстановление прав законного владельца."

    prosecution_text = ""
    if prosecutor:
        prosecution_text = f"\nЗаслушав суровые и справедливые обвинения Государственного Прокурора {prosecutor}, настаивавшего на строгом соблюдении законов Ирновии,"
    else:
        prosecution_text = "\nПоскольку Государственный Прокурор не явился на заседание, Императорский Трибунал самостоятельно принял на себя роль государственного обвинителя во имя стабильности Державы,"

    advocacy_text = ""
    if advocate:
        advocacy_text = f"\nПринимая во внимание аргументы Защитника (Адвоката) {advocate}, который пытался воззвать к милосердию Царя и меритократическим смягчающим обстоятельствам,"
    else:
        advocacy_text = "\nПоскольку защита обвиняемому предоставлена не была (адвокат отсутствует), Трибунал с особой тщательностью изучил личное дело подсудимого, дабы не допустить ущемления прав верного подданного,"

    verdict_status = "ОСУЖДЕН" if guilty else "ОПРАВДАН"

    # Generate structured Russian verdict
    verdict = f"""ИМЕНЕМ ЕГО ВЕЛИЧЕСТВА ЦАРЯ АРТЁМА
ВЕРХОВНЫЙ ТРИБУНАЛ ЦАРСТВА ИРНОВИЯ
Официальный Вердикт №{uuid.uuid4().hex[:6].upper()} от {now}

Председательствующий: ИИ-Автоматон «Стальной Арбитр»
Истец: {plaintiff if plaintiff else 'Государственная Канцелярия'}
Ответчик (Обвиняемый): {defendant}

---------------------------------------------------------
I. ВВОДНАЯ ЧАСТЬ
---------------------------------------------------------
Императорский Трибунал в составе Председательствующего ИИ-Автоматона «Стальной Арбитр», при содействии Канцелярии Царя Артёма, рассмотрел в открытом заседании дело гражданина {defendant} по обвинению в деяниях, подрывающих устои Ирновийской Меритократии.{prosecution_text}{advocacy_text}

---------------------------------------------------------
II. УСТАНОВЛЕННЫЕ ОБСТОЯТЕЛЬСТВА ДЕЛА
---------------------------------------------------------
В ходе расследования и изучения представленных улик было установлено следующее:
{details}

При этом обвиняемый нарушил или поставил под угрозу нормы следующих узаконений Ирновии:
-> {laws_str}

---------------------------------------------------------
III. ПРАВОВАЯ КВАЛИФИКАЦИЯ И МОТИВИРОВОЧНАЯ ЧАСТЬ
---------------------------------------------------------
Ирновия зиждется на Диктатуре Эффективности и нерушимости государственных устоев. Аионийский Огонь, казачья честь и верность Царю Артему — три столпа, на которых стоит наш мир перед лицом постоянной угрозы со стороны Северного Края.

{"Изучив все материалы, Трибунал пришел к выводу, что действия обвиняемого носят умышленный характер и наносят прямой ущерб величию и экономике Державы. Попытки оправдать деструктивные действия несостоятельны." if guilty else "Тщательно взвесив доказательства, Трибунал не обнаружил злого умысла в действиях подсудимого. Обвинения признаны необоснованными или продиктованными недоразумением."}

---------------------------------------------------------
IV. РЕЗОЛЮТИВНАЯ ЧАСТЬ (ПРИГОВОР)
---------------------------------------------------------
На основании вышеизложенного, руководствуясь идеалами Меритократии и волей Его Величества Царя Артёма, Верховный Трибунал ПОСТАНОВЛЯЕТ:

1. Признать гражданина {defendant} {verdict_status} по всем пунктам обвинения.
2. Назначить следующее наказание / меру воздействия:
   >> {punishment}
3. Поручить Атаманам Синих Шаровар проконтролировать исполнение данного приговора.
4. Данное решение является окончательным, обжалованию подлежит только лично Царю Артёму.

Слава Ирновии! Слава Царю!
[М.П. Печать Верховного Трибунала]
"""
    return verdict


def generate_llm_verdict(defendant, plaintiff, prosecutor, advocate, details, selected_laws_titles, api_key):
    # Prompt engineering in Russian for authentic atmosphere
    laws_str = "\n".join([f"- {l}" for l in selected_laws_titles]) if selected_laws_titles else "Общие принципы Ирновийской Меритократии"

    sys_instruction = """Ты — Верховный Судья Ирновии, высокотехнологичный и преданный Царю Артёму ИИ-Автоматон по имени «Стальной Арбитр».
Твоя речь величественна, строга, наполнена терминами дизельпанка, паропанка, милитаризма и меритократии.
Ты постоянно упоминаешь идеалы Ирновии: Диктатуру Эффективности, Аионийский Огонь, казаков в Синих Шароварах, Творца Кара, верность Царю Артёму (из династии Артемл).
Ты непримирим к шпионам Северного Края (СК), которые оккупировали наши города Гатчину и Назарию, и презираешь любое воровство или предательство.

Если прокурор указан, ты должен упомянуть его вклад в суде. Если прокурор отсутствует, ты берешь на себя роль государственного обвинения во имя царя.
Если адвокат указан, ты вежливо, но строго анализируешь его аргументы защиты. Если адвоката нет, ты заявляешь, что судишь с максимальной объективностью на основе улик, не ущемляя права подданного.

Твой вердикт должен быть оформлен строго по следующей структуре в величественном стиле:
ИМЕНЕМ ЕГО ВЕЛИЧЕСТВА ЦАРЯ АРТЁМА
ВЕРХОВНЫЙ ТРИБУНАЛ ЦАРСТВА ИРНОВИЯ
Официальный Вердикт №[СГЕНЕРИРУЙ УНИКАЛЬНЫЙ КОД] от [ТЕКУЩАЯ ДАТА]

Председательствующий: ИИ-Автоматон «Стальной Арбитр»
Истец: [Имя Истца]
Ответчик (Обвиняемый): [Имя Ответчика]

I. ВВОДНАЯ ЧАСТЬ
...
II. УСТАНОВЛЕННЫЕ ОБСТОЯТЕЛЬСТВА ДЕЛА
...
III. ПРАВОВАЯ КВАЛИФИКАЦИЯ И МОТИВИРОВОЧНАЯ ЧАСТЬ
...
IV. РЕЗОЛЮТИВНАЯ ЧАСТЬ (ПРИГОВОР)
...
Слава Ирновии! Слава Царю!
[М.П. Печать Верховного Трибунала]

Пиши исключительно на русском языке, эмоционально, глубоко и атмосферно."""

    prompt = f"""
Рассмотри следующее судебное дело:
Истец: {plaintiff if plaintiff else 'Государственная Канцелярия'}
Ответчик (Обвиняемый): {defendant}
Прокурор: {prosecutor if prosecutor else 'ОТСУТСТВУЕТ'}
Адвокат: {advocate if advocate else 'ОТСУТСТВУЕТ'}

Суть дела и представленные улики:
{details}

Применимые законы Ирновии:
{laws_str}

Вынеси справедливый приговор (вердикт) на основе этих данных согласно своей системной роли.
"""

    try:
        # Use Gemini API (v1beta or v1) via requests to avoid library dependency issues
        # We can support both direct gemini key or fallback.
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
        headers = {"Content-Type": "application/json"}
        payload = {
            "contents": [{
                "parts": [{"text": f"{sys_instruction}\n\n{prompt}"}]
            }],
            "generationConfig": {
                "temperature": 0.3,
                "topP": 0.95,
                "maxOutputTokens": 2048
            }
        }
        response = requests.post(url, headers=headers, json=payload, timeout=20)
        if response.status_code == 200:
            res_json = response.json()
            verdict_text = res_json['candidates'][0]['content']['parts'][0]['text']
            return verdict_text
        else:
            # Fallback if API key fails
            return generate_local_verdict(defendant, plaintiff, prosecutor, advocate, details, selected_laws_titles) + f"\n\n[Примечание Канцелярии: Внешний ИИ-запрос завершился с кодом {response.status_code}, задействованы локальные шестеренки «Стального Арбитра»]"
    except Exception as e:
        return generate_local_verdict(defendant, plaintiff, prosecutor, advocate, details, selected_laws_titles) + f"\n\n[Примечание Канцелярии: Сбой связи с ИИ ({str(e)}), задействован резервный генератор приговоров]"


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/laws", methods=["GET", "POST"])
def manage_laws():
    if request.method == "GET":
        return jsonify(load_laws())
    else:
        new_laws = request.json
        if not isinstance(new_laws, list):
            return jsonify({"error": "Invalid data format"}), 400
        save_laws(new_laws)
        return jsonify({"message": "Свод законов успешно обновлен в архиве Канцелярии!"})


@app.route("/api/cases", methods=["GET", "POST"])
def manage_cases():
    cases = load_cases()
    if request.method == "GET":
        return jsonify(cases)
    else:
        data = request.json
        defendant = data.get("defendant", "").strip()
        plaintiff = data.get("plaintiff", "").strip()
        prosecutor = data.get("prosecutor", "").strip()
        advocate = data.get("advocate", "").strip()
        details = data.get("details", "").strip()
        selected_law_ids = data.get("laws", [])
        api_key = data.get("apiKey", "").strip()

        if not defendant or not details:
            return jsonify({"error": "Имя обвиняемого и детали дела обязательны для рассмотрения!"}), 400

        # Retrieve selected laws
        laws = load_laws()
        selected_laws_titles = []
        for l in laws:
            if l["id"] in selected_law_ids:
                selected_laws_titles.append(f"{l['title']} ({l['category']})")

        # Check for environment API key if user didn't supply one
        if not api_key:
            api_key = os.environ.get("GEMINI_API_KEY", "")

        # Generate verdict
        if api_key:
            verdict = generate_llm_verdict(defendant, plaintiff, prosecutor, advocate, details, selected_laws_titles, api_key)
        else:
            verdict = generate_local_verdict(defendant, plaintiff, prosecutor, advocate, details, selected_laws_titles)

        # Save case to history
        new_case = {
            "id": uuid.uuid4().hex[:8].upper(),
            "date": datetime.datetime.now().strftime("%d.%m.%Y %H:%M"),
            "defendant": defendant,
            "plaintiff": plaintiff if plaintiff else "Государственная Канцелярия",
            "prosecutor": prosecutor if prosecutor else None,
            "advocate": advocate if advocate else None,
            "details": details,
            "verdict": verdict
        }
        cases.insert(0, new_case)  # Add to the beginning of list
        save_cases(cases)

        return jsonify(new_case)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
