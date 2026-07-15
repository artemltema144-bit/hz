document.addEventListener('DOMContentLoaded', () => {
    // Default Laws Initializer
    const DEFAULT_LAWS = [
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
    ];

    // State management using localStorage
    let lawsData = [];
    let casesData = [];
    let isEditingLaws = false;

    // DOM Elements
    const lawsContainer = document.getElementById('laws-container');
    const casesHistoryList = document.getElementById('cases-history-list');
    const courtForm = document.getElementById('court-form');
    const btnLaunchTribunal = document.getElementById('btn-launch-tribunal');
    const tribunalProcessing = document.getElementById('tribunal-processing');
    const verdictPlaceholder = document.getElementById('verdict-placeholder');
    const verdictScroll = document.getElementById('verdict-scroll');
    const verdictText = document.getElementById('verdict-text');

    const btnEditLaws = document.getElementById('btn-edit-laws');
    const btnSaveLaws = document.getElementById('btn-save-laws');
    const btnCancelLaws = document.getElementById('btn-cancel-laws');

    const btnCopyDiscord = document.getElementById('btn-copy-discord');
    const btnDownloadTxt = document.getElementById('btn-download-txt');

    // Inputs
    const inputPlaintiff = document.getElementById('plaintiff');
    const inputDefendant = document.getElementById('defendant');
    const inputProsecutor = document.getElementById('prosecutor');
    const inputAdvocate = document.getElementById('advocate');
    const inputDetails = document.getElementById('details');
    const inputApiKey = document.getElementById('api-key');

    // Load from LocalStorage
    function loadLawsFromStorage() {
        const stored = localStorage.getItem('irnovia_laws');
        if (stored) {
            try {
                lawsData = JSON.parse(stored);
            } catch (e) {
                lawsData = [...DEFAULT_LAWS];
            }
        } else {
            lawsData = [...DEFAULT_LAWS];
            localStorage.setItem('irnovia_laws', JSON.stringify(lawsData));
        }
        renderLaws();
    }

    function saveLawsToStorage(updatedLaws) {
        lawsData = updatedLaws;
        localStorage.setItem('irnovia_laws', JSON.stringify(updatedLaws));
        alert('Свод законов успешно обновлен в архивах!');
        isEditingLaws = false;
        toggleLawEditButtons();
        renderLaws();
    }

    function loadCasesFromStorage() {
        const stored = localStorage.getItem('irnovia_cases');
        if (stored) {
            try {
                casesData = JSON.parse(stored);
            } catch (e) {
                casesData = [];
            }
        } else {
            casesData = [];
        }
        renderCases();
    }

    function saveCaseToStorage(newCase) {
        casesData.unshift(newCase);
        localStorage.setItem('irnovia_cases', JSON.stringify(casesData));
        renderCases();
    }

    // --- Local Atmospheric Verdict Generator (Rule-based Fallback) ---
    function generateLocalVerdict(defendant, plaintiff, prosecutor, advocate, details, selectedLawsTitles) {
        const now = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
        const lawsStr = selectedLawsTitles.length > 0 ? selectedLawsTitles.join(", ") : "Общие принципы Ирновийской Меритократии";

        let guilty = true;
        let fineVal = 1500;
        let punishment = "Принудительные работы по выработке Аионийского Огня сроком на 30 дней.";

        const detailsLower = details.toLowerCase();
        if (detailsLower.includes("не виновен") || detailsLower.includes("оправдать")) {
            guilty = false;
            punishment = "Полное оправдание с восстановлением всех меритократических прав.";
        } else if (detailsLower.includes("краж") || detailsLower.includes("украл")) {
            fineVal = 5000;
            punishment = `Конфискация похищенного, штраф в размере ${fineVal} золотых рублей в казну и 15 дней очистки котлов паровых турбин.`;
        } else if (detailsLower.includes("северн") || detailsLower.includes("ск") || detailsLower.includes("шпион")) {
            fineVal = 15000;
            punishment = `Лишение гражданского статуса, понижение Индекса Эффективности до нуля, штраф ${fineVal} золотых рублей и пожизненное заключение в казематах крепости Назария после её деоккупации.`;
        } else if (detailsLower.includes("недвиж") || detailsLower.includes("дом") || detailsLower.includes("квартир")) {
            fineVal = 3000;
            punishment = `Аннулирование незаконной сделки, штраф ${fineVal} золотых рублей и восстановление прав законного владельца.`;
        }

        let prosecutionText = "";
        if (prosecutor) {
            prosecutionText = `\nЗаслушав суровые и справедливые обвинения Государственного Прокурора ${prosecutor}, настаивавшего на строгом соблюдении законов Ирновии,`;
        } else {
            prosecutionText = "\nПоскольку Государственный Прокурор не явился на заседание, Императорский Трибунал самостоятельно принял на себя роль государственного обвинителя во имя стабильности Державы,";
        }

        let advocacyText = "";
        if (advocate) {
            advocacyText = `\nПринимая во внимание аргументы Защитника (Адвоката) ${advocate}, который пытался воззвать к милосердию Царя и меритократическим смягчающим обстоятельствам,`;
        } else {
            advocacyText = "\nПоскольку защита обвиняемому предоставлена не была (адвокат отсутствует), Трибунал с особой тщательностью изучил личное дело подсудимого, дабы не допустить ущемления прав верного подданного,";
        }

        const verdictStatus = guilty ? "ОСУЖДЕН" : "ОПРАВДАН";
        const verdictId = Math.random().toString(36).substring(2, 8).toUpperCase();

        return `ИМЕНЕМ ЕГО ВЕЛИЧЕСТВА ЦАРЯ АРТЁМА
ВЕРХОВНЫЙ ТРИБУНАЛ ЦАРСТВА ИРНОВИЯ
Официальный Вердикт №${verdictId} от ${now}

Председательствующий: ИИ-Автоматон «Стальной Арбитр»
Истец: ${plaintiff ? plaintiff : 'Государственная Канцелярия'}
Ответчик (Обвиняемый): ${defendant}

---------------------------------------------------------
I. ВВОДНАЯ ЧАСТЬ
---------------------------------------------------------
Императорский Трибунал в составе Председательствующего ИИ-Автоматона «Стальной Арбитр», при содействии Канцелярии Царя Артёма, рассмотрел в открытом заседании дело гражданина ${defendant} по обвинению в деяниях, подрывающих устои Ирновийской Меритократии.${prosecutionText}${advocacyText}

---------------------------------------------------------
II. УСТАНОВЛЕННЫЕ ОБСТОЯТЕЛЬСТВА ДЕЛА
---------------------------------------------------------
В ходе расследования и изучения представленных улик было установлено следующее:
${details}

При этом обвиняемый нарушил или поставил под угрозу нормы следующих узаконений Ирновии:
-> ${lawsStr}

---------------------------------------------------------
III. ПРАВОВАЯ КВАЛИФИКАЦИЯ И МОТИВИРОВОЧНАЯ ЧАСТЬ
---------------------------------------------------------
Ирновия зиждется на Диктатуре Эффективности и нерушимости государственных устоев. Аионийский Огонь, казачья честь и верность Царю Артему — три столпа, на которых стоит наш мир перед лицом постоянной угрозы со стороны Северного Края.

${guilty ? "Изучив все материалы, Трибунал пришел к выводу, что действия обвиняемого носят умышленный характер и наносят прямой ущерб величию и экономике Державы. Попытки оправдать деструктивные действия несостоятельны." : "Тщательно взвесив доказательства, Трибунал не обнаружил злого умысла в действиях подсудимого. Обвинения признаны необоснованными или продиктованными недоразумением."}

---------------------------------------------------------
IV. РЕЗОЛЮТИВНАЯ ЧАСТЬ (ПРИГОВОР)
---------------------------------------------------------
На основании вышеизложенного, руководствуясь идеалами Меритократии и волей Его Величества Царя Артёма, Верховный Трибунал ПОСТАНОВЛЯЕТ:

1. Признать гражданина ${defendant} ${verdictStatus} по всем пунктам обвинения.
2. Назначить следующее наказание / меру воздействия:
   >> ${punishment}
3. Поручить Атаманам Синих Шаровар проконтролировать исполнение данного приговора.
4. Данное решение является окончательным, обжалованию подлежит только лично Царю Артёму.

Слава Ирновии! Слава Царю!
[М.П. Печать Верховного Трибунала]
`;
    }

    // --- Gemini AI Request (with Fallback Chain for ultimate reliability) ---
    async function generateLlmVerdict(defendant, plaintiff, prosecutor, advocate, details, selectedLawsTitles, apiKey) {
        const lawsStr = selectedLawsTitles.length > 0 ? selectedLawsTitles.map(l => `- ${l}`).join("\n") : "Общие принципы Ирновийской Меритократии";

        const sysInstruction = `Ты — Верховный Судья Ирновии, высокотехнологичный и преданный Царю Артёму ИИ-Автоматон по имени «Стальной Арбитр».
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

Пиши исключительно на русском языке, эмоционально, глубоко и атмосферно.`;

        const prompt = `
Рассмотри следующее судебное дело:
Истец: ${plaintiff ? plaintiff : 'Государственная Канцелярия'}
Ответчик (Обвиняемый): ${defendant}
Прокурор: ${prosecutor ? prosecutor : 'ОТСУТСТВУЕТ'}
Advocate: ${advocate ? advocate : 'ОТСУТСТВУЕТ'}

Суть дела и представленные улики:
${details}

Применимые законы Ирновии:
${lawsStr}

Вынеси справедливый приговор (вердикт) на основе этих данных согласно своей системной роли.
`;

        // Correct, existing, active models
        const modelsToTry = [
            'gemini-2.0-flash',
            'gemini-1.5-flash',
            'gemini-1.5-pro'
        ];

        let lastError = null;
        let isQuotaExceeded = false;

        for (const modelName of modelsToTry) {
            try {
                const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{ text: `${sysInstruction}\n\n${prompt}` }]
                        }],
                        generationConfig: {
                            temperature: 0.3,
                            topP: 0.95,
                            maxOutputTokens: 2048
                        }
                    })
                });

                if (response.ok) {
                    const resJson = await response.json();
                    if (resJson.candidates && resJson.candidates[0] && resJson.candidates[0].content && resJson.candidates[0].content.parts[0]) {
                        return resJson.candidates[0].content.parts[0].text;
                    }
                } else {
                    const errorJson = await response.json().catch(() => ({}));
                    const msg = (errorJson.error && errorJson.error.message) || '';
                    if (msg.includes("quota") || msg.includes("Quota") || response.status === 429) {
                        isQuotaExceeded = true;
                    }
                    lastError = `Model ${modelName} returned status ${response.status}: ${msg}`;
                }
            } catch (err) {
                lastError = `Model ${modelName} fetch error: ${err.message}`;
            }
        }

        // Detailed help context if quota exceeded or offline
        let explanation = "";
        if (isQuotaExceeded) {
            explanation = `\n\n[Предупреждение Канцелярии: На вашем бесплатном ключе Google Gemini закончился суточный лимит запросов (Quota Exceeded)! Пожалуйста, создайте новый ключ в Google AI Studio или подождите сброса лимитов. Задействован резервный генератор «Стального Арбитра»]`;
        } else {
            explanation = `\n\n[Предупреждение Канцелярии: Все современные ИИ-модели Google (включая Gemini 2.0-flash, 1.5-flash, 1.5-pro) вернули ошибку или недоступны. Ошибка: ${lastError}. Задействован шестереночный резервный генератор Ирновии]`;
        }

        return generateLocalVerdict(defendant, plaintiff, prosecutor, advocate, details, selectedLawsTitles) + explanation;
    }

    // --- Render Functions ---

    // Render laws in left panel
    function renderLaws() {
        lawsContainer.innerHTML = '';
        if (isEditingLaws) {
            // Render Editable Cards
            lawsData.forEach((law, idx) => {
                const div = document.createElement('div');
                div.className = 'law-edit-card';
                div.innerHTML = `
                    <input type="text" class="edit-category" value="${escapeHtml(law.category)}" placeholder="Категория закона...">
                    <input type="text" class="edit-title" value="${escapeHtml(law.title)}" placeholder="Название / Статья...">
                    <textarea class="edit-content" rows="4" placeholder="Текст закона...">${escapeHtml(law.content)}</textarea>
                    <button class="btn btn-danger btn-delete-law" data-idx="${idx}" style="padding: 4px 8px; font-size: 0.75rem;">🗑️ Удалить</button>
                `;
                lawsContainer.appendChild(div);
            });

            // Add new law button at bottom
            const divAdd = document.createElement('div');
            divAdd.style.textAlign = 'center';
            divAdd.style.marginTop = '10px';
            divAdd.innerHTML = `<button id="btn-add-law-item" class="btn btn-secondary" style="font-size:0.8rem;">➕ Добавить статью</button>`;
            lawsContainer.appendChild(divAdd);

            document.getElementById('btn-add-law-item').addEventListener('click', () => {
                lawsData.push({
                    id: 'custom_' + Date.now(),
                    category: 'Новый кодекс',
                    title: 'Новая статья',
                    content: 'Текст закона...'
                });
                renderLaws();
            });

            // Attach delete handlers
            document.querySelectorAll('.btn-delete-law').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = parseInt(e.target.dataset.idx);
                    lawsData.splice(idx, 1);
                    renderLaws();
                });
            });
        } else {
            // Render Interactive Selectable Items
            if (lawsData.length === 0) {
                lawsContainer.innerHTML = '<div class="loading-text">Архив пуст. Нажмите Редактировать для добавления законов.</div>';
                return;
            }

            lawsData.forEach(law => {
                const div = document.createElement('div');
                div.className = 'law-item';
                div.dataset.id = law.id;
                div.innerHTML = `
                    <div class="law-category">${escapeHtml(law.category)}</div>
                    <div class="law-title-row">
                        <input type="checkbox" class="law-checkbox">
                        <div class="law-title">${escapeHtml(law.title)}</div>
                    </div>
                    <div class="law-content">${escapeHtml(law.content)}</div>
                `;

                // Handle click on card (selecting/deselecting)
                div.addEventListener('click', (e) => {
                    if (e.target.tagName === 'INPUT') return; // let checkbox handle it
                    const checkbox = div.querySelector('.law-checkbox');
                    checkbox.checked = !checkbox.checked;
                    div.classList.toggle('selected', checkbox.checked);
                });

                div.querySelector('.law-checkbox').addEventListener('change', (e) => {
                    div.classList.toggle('selected', e.target.checked);
                });

                lawsContainer.appendChild(div);
            });
        }
    }

    // Render case history cards
    function renderCases() {
        casesHistoryList.innerHTML = '';
        if (casesData.length === 0) {
            casesHistoryList.innerHTML = '<div class="loading-text">Книга Прецедентов пуста. Проведите первый трибунал!</div>';
            return;
        }

        casesData.forEach(c => {
            const card = document.createElement('div');
            card.className = 'case-card';

            let optionalRoles = '';
            if (c.prosecutor || c.advocate) {
                optionalRoles = ` <span style="color:var(--text-muted); font-size: 0.75rem;">(`;
                if (c.prosecutor) optionalRoles += `Прокурор: ${escapeHtml(c.prosecutor)}`;
                if (c.prosecutor && c.advocate) optionalRoles += ' | ';
                if (c.advocate) optionalRoles += `Адвокат: ${escapeHtml(c.advocate)}`;
                optionalRoles += `)</span>`;
            }

            card.innerHTML = `
                <div class="case-card-header">
                    <span class="case-card-num">ДЕЛО №${escapeHtml(c.id)}</span>
                    <span class="case-card-date">${escapeHtml(c.date)}</span>
                </div>
                <div class="case-card-title">
                    <span>Подсудимый: <span class="case-card-accused">${escapeHtml(c.defendant)}</span></span>
                </div>
                <div style="margin-bottom: 8px;">
                    <span style="font-size: 0.8rem; color: var(--copper);">Истец: ${escapeHtml(c.plaintiff)}</span>${optionalRoles}
                </div>
                <div class="case-card-desc">${escapeHtml(c.details)}</div>
            `;

            // Clicking on history card displays its verdict in the right panel
            card.addEventListener('click', () => {
                displayVerdict(c.verdict);
                // Scroll right panel into view if mobile
                if (window.innerWidth <= 1200) {
                    document.querySelector('.right-panel').scrollIntoView({ behavior: 'smooth' });
                }
            });

            casesHistoryList.appendChild(card);
        });
    }

    // Helper to safely display the verdict in the right scroll panel
    function displayVerdict(text) {
        verdictText.textContent = text;
        verdictPlaceholder.classList.add('hide');
        verdictScroll.classList.remove('hide');
    }

    // Toggle law buttons editing state
    function toggleLawEditButtons() {
        if (isEditingLaws) {
            btnEditLaws.classList.add('hide');
            btnSaveLaws.classList.remove('hide');
            btnCancelLaws.classList.remove('hide');
        } else {
            btnEditLaws.classList.remove('hide');
            btnSaveLaws.classList.add('hide');
            btnCancelLaws.classList.add('hide');
        }
    }

    // --- Event Listeners ---

    // Toggle to Law Editor Mode
    btnEditLaws.addEventListener('click', () => {
        isEditingLaws = true;
        toggleLawEditButtons();
        renderLaws();
    });

    // Cancel editing laws
    btnCancelLaws.addEventListener('click', () => {
        isEditingLaws = false;
        toggleLawEditButtons();
        loadLawsFromStorage(); // Re-fetch from localStorage to discard edits
    });

    // Save edited laws
    btnSaveLaws.addEventListener('click', () => {
        const editedLaws = [];
        const cards = lawsContainer.querySelectorAll('.law-edit-card');

        cards.forEach((card, idx) => {
            const category = card.querySelector('.edit-category').value.trim();
            const title = card.querySelector('.edit-title').value.trim();
            const content = card.querySelector('.edit-content').value.trim();

            if (category && title && content) {
                editedLaws.push({
                    id: lawsData[idx]?.id || 'custom_' + Date.now() + '_' + idx,
                    category,
                    title,
                    content
                });
            }
        });

        if (editedLaws.length === 0) {
            alert('Свод законов не может быть полностью пустым!');
            return;
        }

        saveLawsToStorage(editedLaws);
    });

    // Handle Tribunal Launch Form Submission
    courtForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const defendant = inputDefendant.value.trim();
        const details = inputDetails.value.trim();
        if (!defendant || !details) return;

        // Gather checked law IDs
        const selectedLawIds = [];
        document.querySelectorAll('.law-item.selected').forEach(div => {
            selectedLawIds.push(div.dataset.id);
        });

        // Show processing state
        tribunalProcessing.classList.remove('hide');
        btnLaunchTribunal.disabled = true;

        const plaintiff = inputPlaintiff.value.trim();
        const prosecutor = inputProsecutor.value.trim();
        const advocate = inputAdvocate.value.trim();
        const apiKey = inputApiKey.value.trim();

        // Retrieve selected laws titles/categories
        const selectedLawsTitles = [];
        lawsData.forEach(l => {
            if (selectedLawIds.includes(l.id)) {
                selectedLawsTitles.push(`${l.title} (${l.category})`);
            }
        });

        let verdict = '';
        if (apiKey) {
            verdict = await generateLlmVerdict(defendant, plaintiff, prosecutor, advocate, details, selectedLawsTitles, apiKey);
        } else {
            // Simulated minimal loading delay for atmosphere
            await new Promise(r => setTimeout(r, 800));
            verdict = generateLocalVerdict(defendant, plaintiff, prosecutor, advocate, details, selectedLawsTitles);
        }

        displayVerdict(verdict);

        // Save case
        const now = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
        const newCase = {
            id: Math.random().toString(36).substring(2, 10).toUpperCase(),
            date: now,
            defendant,
            plaintiff: plaintiff ? plaintiff : "Государственная Канцелярия",
            prosecutor: prosecutor ? prosecutor : null,
            advocate: advocate ? advocate : null,
            details,
            verdict
        };

        saveCaseToStorage(newCase);

        // Clear input form but keep API key
        inputDefendant.value = '';
        inputPlaintiff.value = '';
        inputProsecutor.value = '';
        inputAdvocate.value = '';
        inputDetails.value = '';

        // Deselect selected laws
        document.querySelectorAll('.law-item.selected').forEach(div => {
            div.classList.remove('selected');
            div.querySelector('.law-checkbox').checked = false;
        });

        // Scroll right panel into view on mobile
        if (window.innerWidth <= 1200) {
            document.querySelector('.right-panel').scrollIntoView({ behavior: 'smooth' });
        }

        tribunalProcessing.classList.add('hide');
        btnLaunchTribunal.disabled = false;
    });

    // Discord Markdown Copy
    btnCopyDiscord.addEventListener('click', () => {
        const text = verdictText.textContent;
        // Format to discord code block
        const formatted = "```\n" + text + "\n```";

        navigator.clipboard.writeText(formatted).then(() => {
            // Flash feedback
            const originalText = btnCopyDiscord.textContent;
            btnCopyDiscord.textContent = '✅ СКОПИРОВАНО!';
            btnCopyDiscord.style.backgroundColor = '#248046';
            setTimeout(() => {
                btnCopyDiscord.textContent = originalText;
                btnCopyDiscord.style.backgroundColor = '';
            }, 2000);
        }).catch(err => {
            console.error('Could not copy text: ', err);
            alert('Не удалось скопировать автоматически. Скопируйте текст вручную.');
        });
    });

    // TXT File Download
    btnDownloadTxt.addEventListener('click', () => {
        const text = verdictText.textContent;
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `VERDICT_IRNOVIA_${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // Utilities
    function escapeHtml(text) {
        if (!text) return '';
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // --- Init ---
    loadLawsFromStorage();
    loadCasesFromStorage();
});
