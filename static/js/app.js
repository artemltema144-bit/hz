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
    let casesData = [];       // Completed cases (history)
    let pendingQueue = [];    // Pending cases queue
    let selectedCabinetCaseId = null;
    let selectedAdminCaseId = null;
    let isEditingLaws = false;

    // --- Tab Switching Logic ---
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active-content'));

            btn.classList.add('active');
            const tabId = btn.dataset.tab;
            document.getElementById(tabId).classList.add('active-content');
        });
    });

    // --- Dynamic DOM Elements ---
    const lawsContainerClaim = document.getElementById('laws-container-claim');
    const lawsContainerAdmin = document.getElementById('laws-container-admin');

    const pendingQueueCabinet = document.getElementById('pending-queue-list-cabinet');
    const pendingQueueAdmin = document.getElementById('pending-queue-list-admin');

    const casesHistoryList = document.getElementById('cases-history-list');

    // Forms
    const claimForm = document.getElementById('claim-form');
    const cabinetRoleForm = document.getElementById('cabinet-role-form');

    // UI Interactive Panels
    const cabinetPlaceholder = document.getElementById('cabinet-case-details-placeholder');
    const cabinetDetails = document.getElementById('cabinet-case-details');
    const adminPlaceholder = document.getElementById('admin-case-details-placeholder');
    const adminDetails = document.getElementById('admin-case-details');

    const tribunalProcessing = document.getElementById('tribunal-processing');
    const verdictPlaceholder = document.getElementById('verdict-placeholder');
    const verdictScroll = document.getElementById('verdict-scroll');
    const verdictText = document.getElementById('verdict-text');

    // Buttons
    const btnEditLaws = document.getElementById('btn-edit-laws');
    const btnSaveLaws = document.getElementById('btn-save-laws');
    const btnCancelLaws = document.getElementById('btn-cancel-laws');
    const btnLaunchTribunal = document.getElementById('btn-launch-tribunal');
    const btnCopyDiscord = document.getElementById('btn-copy-discord');
    const btnDownloadTxt = document.getElementById('btn-download-txt');

    // Input fields
    const inputClaimPlaintiff = document.getElementById('claim-plaintiff');
    const inputClaimDefendant = document.getElementById('claim-defendant');
    const inputClaimDetails = document.getElementById('claim-details');

    const inputCabinetProsecutor = document.getElementById('cabinet-prosecutor');
    const inputCabinetAdvocate = document.getElementById('cabinet-advocate');
    const inputCabinetDefenseText = document.getElementById('cabinet-defense-text');

    const inputAdminApiKey = document.getElementById('admin-api-key');

    // --- LocalStorage Loader / Saver Functions ---
    function loadLaws() {
        const stored = localStorage.getItem('irnovia_laws');
        if (stored) {
            try { lawsData = JSON.parse(stored); } catch (e) { lawsData = [...DEFAULT_LAWS]; }
        } else {
            lawsData = [...DEFAULT_LAWS];
            localStorage.setItem('irnovia_laws', JSON.stringify(lawsData));
        }
    }

    function saveLaws(updated) {
        lawsData = updated;
        localStorage.setItem('irnovia_laws', JSON.stringify(updated));
        alert('Архив законов успешно перезаписан!');
    }

    function loadPendingQueue() {
        const stored = localStorage.getItem('irnovia_pending');
        if (stored) {
            try { pendingQueue = JSON.parse(stored); } catch (e) { pendingQueue = []; }
        } else {
            pendingQueue = [];
        }
    }

    function savePendingQueue() {
        localStorage.setItem('irnovia_pending', JSON.stringify(pendingQueue));
    }

    function loadHistory() {
        const stored = localStorage.getItem('irnovia_cases');
        if (stored) {
            try { casesData = JSON.parse(stored); } catch (e) { casesData = []; }
        } else {
            casesData = [];
        }
    }

    function saveHistory() {
        localStorage.setItem('irnovia_cases', JSON.stringify(casesData));
    }

    // --- Law List Renderer ---
    function renderLawsClaim() {
        lawsContainerClaim.innerHTML = '';
        if (lawsData.length === 0) {
            lawsContainerClaim.innerHTML = '<div class="loading-text">Нет действующих законов. Обратитесь к Админу.</div>';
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

            // Handlers for selection
            div.addEventListener('click', (e) => {
                if (e.target.tagName === 'INPUT') return;
                const cb = div.querySelector('.law-checkbox');
                cb.checked = !cb.checked;
                div.classList.toggle('selected', cb.checked);
            });
            div.querySelector('.law-checkbox').addEventListener('change', (e) => {
                div.classList.toggle('selected', e.target.checked);
            });

            lawsContainerClaim.appendChild(div);
        });
    }

    function renderLawsAdmin() {
        lawsContainerAdmin.innerHTML = '';
        if (isEditingLaws) {
            lawsData.forEach((law, idx) => {
                const div = document.createElement('div');
                div.className = 'law-edit-card';
                div.innerHTML = `
                    <input type="text" class="edit-category" value="${escapeHtml(law.category)}" placeholder="Категория...">
                    <input type="text" class="edit-title" value="${escapeHtml(law.title)}" placeholder="Название статьи...">
                    <textarea class="edit-content" rows="3" placeholder="Текст статьи...">${escapeHtml(law.content)}</textarea>
                    <button class="btn btn-danger btn-delete-law" data-idx="${idx}" style="padding: 2px 6px; font-size: 0.75rem; margin-top:5px;">🗑️ Удалить</button>
                `;
                lawsContainerAdmin.appendChild(div);
            });

            const divAdd = document.createElement('div');
            divAdd.style.textAlign = 'center';
            divAdd.style.marginTop = '10px';
            divAdd.innerHTML = `<button id="btn-add-law-item" class="btn btn-secondary" style="font-size:0.75rem;">➕ Добавить статью</button>`;
            lawsContainerAdmin.appendChild(divAdd);

            document.getElementById('btn-add-law-item').addEventListener('click', () => {
                lawsData.push({
                    id: 'custom_' + Date.now(),
                    category: 'Новый Кодекс',
                    title: 'Новая Статья',
                    content: 'Текст закона...'
                });
                renderLawsAdmin();
            });

            document.querySelectorAll('.btn-delete-law').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = parseInt(e.target.dataset.idx);
                    lawsData.splice(idx, 1);
                    renderLawsAdmin();
                });
            });
        } else {
            if (lawsData.length === 0) {
                lawsContainerAdmin.innerHTML = '<div class="loading-text">Архив пуст. Нажмите Редактировать.</div>';
                return;
            }
            lawsData.forEach(law => {
                const div = document.createElement('div');
                div.className = 'law-item';
                div.style.cursor = 'default';
                div.innerHTML = `
                    <div class="law-category">${escapeHtml(law.category)}</div>
                    <div class="law-title" style="font-weight: bold; margin-bottom: 4px;">${escapeHtml(law.title)}</div>
                    <div class="law-content">${escapeHtml(law.content)}</div>
                `;
                lawsContainerAdmin.appendChild(div);
            });
        }
    }

    // --- Pending Queue Renderer ---
    function renderPendingQueue() {
        // 1. Cabinet Queue
        pendingQueueCabinet.innerHTML = '';
        if (pendingQueue.length === 0) {
            pendingQueueCabinet.innerHTML = '<div class="loading-text">В очереди нет новых исков.</div>';
        } else {
            pendingQueue.forEach(item => {
                const div = document.createElement('div');
                div.className = `pending-queue-card ${selectedCabinetCaseId === item.id ? 'active' : ''}`;
                div.innerHTML = `
                    <div class="case-header-row">
                        <span class="case-id">ИСК №${item.id}</span>
                        <span class="case-date">${item.date}</span>
                    </div>
                    <div class="case-title">🔴 Подсудимый: <strong>${escapeHtml(item.defendant)}</strong></div>
                    <div class="case-author">Истец: ${escapeHtml(item.plaintiff)}</div>
                `;
                div.addEventListener('click', () => {
                    selectedCabinetCaseId = item.id;
                    renderPendingQueue();
                    openCabinetCase(item);
                });
                pendingQueueCabinet.appendChild(div);
            });
        }

        // 2. Admin Queue
        pendingQueueAdmin.innerHTML = '';
        if (pendingQueue.length === 0) {
            pendingQueueAdmin.innerHTML = '<div class="loading-text">В очереди нет новых исков.</div>';
        } else {
            pendingQueue.forEach(item => {
                const div = document.createElement('div');
                div.className = `pending-queue-card ${selectedAdminCaseId === item.id ? 'active' : ''}`;
                div.innerHTML = `
                    <div class="case-header-row">
                        <span class="case-id">ИСК №${item.id}</span>
                        <span class="case-date">${item.date}</span>
                    </div>
                    <div class="case-title">🔴 Подсудимый: <strong>${escapeHtml(item.defendant)}</strong></div>
                    <div class="case-author">Истец: ${escapeHtml(item.plaintiff)}</div>
                `;
                div.addEventListener('click', () => {
                    selectedAdminCaseId = item.id;
                    renderPendingQueue();
                    openAdminCase(item);
                });
                pendingQueueAdmin.appendChild(div);
            });
        }
    }

    // --- Interactive Case Details Viewers ---
    function openCabinetCase(item) {
        cabinetPlaceholder.classList.add('hide');
        cabinetDetails.classList.remove('hide');

        document.getElementById('cabinet-case-defendant').textContent = item.defendant;
        document.getElementById('cabinet-case-plaintiff').textContent = item.plaintiff;
        document.getElementById('cabinet-case-desc').textContent = item.details;

        inputCabinetProsecutor.value = item.prosecutor || '';
        inputCabinetAdvocate.value = item.advocate || '';
        inputCabinetDefenseText.value = item.defenseText || '';
    }

    function openAdminCase(item) {
        adminPlaceholder.classList.add('hide');
        adminDetails.classList.remove('hide');

        document.getElementById('admin-case-defendant').textContent = item.defendant;
        document.getElementById('admin-case-plaintiff').textContent = item.plaintiff;
        document.getElementById('admin-case-desc').textContent = item.details;

        // Retrieve applied laws
        const appliedTitles = [];
        lawsData.forEach(l => {
            if (item.laws && item.laws.includes(l.id)) {
                appliedTitles.push(`${l.title} (${l.category})`);
            }
        });
        document.getElementById('admin-case-laws').textContent = appliedTitles.length > 0 ? appliedTitles.join(", ") : "Общие устои Ирновии";

        // Optional roles
        document.getElementById('admin-case-prosecutor').textContent = item.prosecutor ? item.prosecutor : "ОТСУТСТВУЕТ";
        document.getElementById('admin-case-advocate').textContent = item.advocate ? item.advocate : "ОТСУТСТВУЕТ";
        document.getElementById('admin-case-defense-text').textContent = item.defenseText ? item.defenseText : "ОТСУТСТВУЮТ";
    }

    // --- Submit New Lawsuit ---
    claimForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const plaintiff = inputClaimPlaintiff.value.trim();
        const defendant = inputClaimDefendant.value.trim();
        const details = inputClaimDetails.value.trim();

        if (!plaintiff || !defendant || !details) return;

        // Get selected laws
        const selectedLawIds = [];
        document.querySelectorAll('#laws-container-claim .law-item.selected').forEach(el => {
            selectedLawIds.push(el.dataset.id);
        });

        // Add to pending queue
        const newClaim = {
            id: Math.random().toString(36).substring(2, 8).toUpperCase(),
            date: new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" }),
            plaintiff,
            defendant,
            details,
            laws: selectedLawIds,
            prosecutor: null,
            advocate: null,
            defenseText: null
        };

        pendingQueue.push(newClaim);
        savePendingQueue();
        renderPendingQueue();

        // Reset Form
        inputClaimPlaintiff.value = '';
        inputClaimDefendant.value = '';
        inputClaimDetails.value = '';
        document.querySelectorAll('#laws-container-claim .law-item.selected').forEach(el => {
            el.classList.remove('selected');
            el.querySelector('.law-checkbox').checked = false;
        });

        alert(`Иск №${newClaim.id} успешно подан в Канцелярию и добавлен в очередь на рассмотрение!`);

        // Auto-switch to Page 2
        document.querySelector('[data-tab="tab-defense"]').click();
    });

    // --- Cabinet Add Advocacy & Defense Arguments ---
    cabinetRoleForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!selectedCabinetCaseId) return;

        const caseIdx = pendingQueue.findIndex(c => c.id === selectedCabinetCaseId);
        if (caseIdx === -1) return;

        const prosecutorVal = inputCabinetProsecutor.value.trim();
        const advocateVal = inputCabinetAdvocate.value.trim();
        const defenseTextVal = inputCabinetDefenseText.value.trim();

        pendingQueue[caseIdx].prosecutor = prosecutorVal ? prosecutorVal : null;
        pendingQueue[caseIdx].advocate = advocateVal ? advocateVal : null;
        pendingQueue[caseIdx].defenseText = defenseTextVal ? defenseTextVal : null;

        savePendingQueue();
        renderPendingQueue();

        alert('Аргументы обвинения и защиты успешно сохранены в дело!');
    });

    // --- Admin Law Editing Controls ---
    btnEditLaws.addEventListener('click', () => {
        isEditingLaws = true;
        btnEditLaws.classList.add('hide');
        btnSaveLaws.classList.remove('hide');
        btnCancelLaws.classList.remove('hide');
        renderLawsAdmin();
    });

    btnCancelLaws.addEventListener('click', () => {
        isEditingLaws = false;
        btnEditLaws.classList.remove('hide');
        btnSaveLaws.classList.add('hide');
        btnCancelLaws.classList.add('hide');
        loadLaws();
        renderLawsAdmin();
    });

    btnSaveLaws.addEventListener('click', () => {
        const editedLaws = [];
        const cards = lawsContainerAdmin.querySelectorAll('.law-edit-card');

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

        saveLaws(editedLaws);
        isEditingLaws = false;
        btnEditLaws.classList.remove('hide');
        btnSaveLaws.classList.add('hide');
        btnCancelLaws.classList.add('hide');

        renderLawsClaim();
        renderLawsAdmin();
    });

    // --- Rule-based Fallback Verdict Generator ---
    function generateLocalVerdict(defendant, plaintiff, prosecutor, advocate, details, defenseText, selectedLawsTitles) {
        const now = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
        const lawsStr = selectedLawsTitles.length > 0 ? selectedLawsTitles.join(", ") : "Общие принципы Ирновийской Меритократии";

        let guilty = true;
        let fineVal = 1500;
        let punishment = "Принудительные работы по выработке Аионийского Огня сроком на 30 дней.";

        // Analyze lawsuit details + defense arguments
        const detailsLower = (details + " " + (defenseText || "")).toLowerCase();
        if (detailsLower.includes("не виновен") || detailsLower.includes("оправдать")) {
            guilty = false;
            punishment = "Полное оправдание с восстановлением всех меритократических прав.";
        } else if (detailsLower.includes("краж") || detailsLower.includes("украл")) {
            fineVal = 5000;
            punishment = `Конфискация похищенного, штраф в размере ${fineVal} золотых рублей в казну и 15 дней очистки котлов паровых турбин.`;
        } else if (detailsLower.includes("северн") || detailsLower.includes("ск") || detailsLower.includes("шпион")) {
            fineVal = 15000;
            punishment = `Лишение гражданского статуса, понижение Индекса Эффективности до нуля, штраф {fineVal} золотых рублей и пожизненное заключение в казематах крепости Назария после её деоккупации.`;
        } else if (detailsLower.includes("недвиж") || detailsLower.includes("дом") || detailsLower.includes("квартир")) {
            fineVal = 3000;
            punishment = `Аннулирование незаконной сделки, штраф ${fineVal} золотых рублей и восстановление прав законного владельца.`;
        }

        let prosecutionText = "";
        if (prosecutor) {
            prosecutionText = `\nЗаслушав суровые обвинения Государственного Прокурора ${prosecutor}, настаивавшего на строгом соблюдении законов Ирновии,`;
        } else {
            prosecutionText = "\nПоскольку Государственный Прокурор не явился на заседание, Императорский Трибунал самостоятельно принял на себя роль государственного обвинителя во имя стабильности Державы,";
        }

        let advocacyText = "";
        if (advocate) {
            advocacyText = `\nПринимая во внимание аргументы Защитника (Адвоката) ${advocate}, который пытался воззвать к милосердию Царя и меритократическим смягчающим обстоятельствам,`;
        } else {
            advocacyText = "\nПоскольку официальный защитник отсутствовал, Трибунал с особой тщательностью изучил личное дело подсудимого, дабы не допустить ущемления прав верного подданного,";
        }

        let defenseBodyText = "";
        if (defenseText) {
            defenseBodyText = `\n\nВ защиту подсудимого были представлены следующие официальные показания и аргументы:\n"${defenseText}"`;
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
${details}${defenseBodyText}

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
    async function generateLlmVerdict(defendant, plaintiff, prosecutor, advocate, details, defenseText, selectedLawsTitles, apiKey) {
        const lawsStr = selectedLawsTitles.length > 0 ? selectedLawsTitles.map(l => `- ${l}`).join("\n") : "Общие принципы Ирновийской Меритократии";

        const sysInstruction = `Ты — Верховный Судья Ирновии, высокотехнологичный и преданный Царю Артёму ИИ-Автоматон по имени «Стальной Арбитр».
Твоя речь величественна, строга, наполнена терминами дизельпанка, паропанка, милитаризма и меритократии.
Ты постоянно упоминаешь идеалы Ирновии: Диктатуру Эффективности, Аионийский Огонь, казаков в Синих Шароварах, Творца Кара, верность Царю Артёму (из династии Артемл).
Ты непримирим к шпионам Северного Края (СК), которые оккупировали наши города Гатчину и Назарию, и презираешь любое воровство или предательство.

Ты судишь на основе обвинений и представленных защитных аргументов.
Если прокурор указан, ты должен упомянуть его вклад в суде. Если прокурор отсутствует, ты берешь на себя роль государственного обвинения во имя царя.
Если адвокат указан, ты вежливо, но строго анализируешь его аргументы защиты. Если адвоката нет, ты заявляешь, что судишь с максимальной объективностью на основе улик, не ущемляя права подданного.
Учти оправдательные аргументы и показания свидетелей, если они были поданы.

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
Истец: ${plaintiff}
Ответчик (Обвиняемый): ${defendant}
Прокурор: ${prosecutor ? prosecutor : 'ОТСУТСТВУЕТ'}
Адвокат: ${advocate ? advocate : 'ОТСУТСТВУЕТ'}

Суть дела и представленные улики:
${details}

Показания в защиту обвиняемого / оправдания / смягчающие факторы:
${defenseText ? defenseText : 'ОТСУТСТВУЮТ'}

Применимые законы Ирновии:
${lawsStr}

Вынеси справедливый приговор (вердикт) на основе этих данных согласно своей системной роли.
`;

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

        let explanation = "";
        if (isQuotaExceeded) {
            explanation = `\n\n[Предупреждение Канцелярии: На вашем бесплатном ключе Google Gemini закончился суточный лимит запросов (Quota Exceeded)! Пожалуйста, создайте новый ключ в Google AI Studio или подождите сброса лимитов. Задействован резервный генератор «Стального Арбитра»]`;
        } else {
            explanation = `\n\n[Предупреждение Канцелярии: Все современные ИИ-модели Google (включая Gemini 2.0-flash, 1.5-flash, 1.5-pro) вернули ошибку или недоступны. Ошибка: ${lastError}. Задействован шестереночный резервный генератор Ирновии]`;
        }

        return generateLocalVerdict(defendant, plaintiff, prosecutor, advocate, details, defenseText, selectedLawsTitles) + explanation;
    }

    // --- Admin Launch Tribunal (ВРУБИТЬ ИИ) ---
    btnLaunchTribunal.addEventListener('click', async () => {
        if (!selectedAdminCaseId) return;

        const caseIdx = pendingQueue.findIndex(c => c.id === selectedAdminCaseId);
        if (caseIdx === -1) return;

        const c = pendingQueue[caseIdx];

        // Gather checked law details
        const selectedLawsTitles = [];
        lawsData.forEach(l => {
            if (c.laws && c.laws.includes(l.id)) {
                selectedLawsTitles.push(`${l.title} (${l.category})`);
            }
        });

        tribunalProcessing.classList.remove('hide');
        btnLaunchTribunal.disabled = true;

        const apiKey = inputAdminApiKey.value.trim();

        let verdict = '';
        if (apiKey) {
            verdict = await generateLlmVerdict(c.defendant, c.plaintiff, c.prosecutor, c.advocate, c.details, c.defenseText, selectedLawsTitles, apiKey);
        } else {
            await new Promise(r => setTimeout(r, 1000)); // Cinematic delay
            verdict = generateLocalVerdict(c.defendant, c.plaintiff, c.prosecutor, c.advocate, c.details, c.defenseText, selectedLawsTitles);
        }

        displayVerdict(verdict);

        // Move case from pendingQueue to archived history (casesData)
        const completedCase = {
            id: c.id,
            date: new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" }),
            defendant: c.defendant,
            plaintiff: c.plaintiff,
            prosecutor: c.prosecutor,
            advocate: c.advocate,
            details: c.details,
            defenseText: c.defenseText,
            verdict: verdict
        };

        casesData.unshift(completedCase);
        saveHistory();
        renderHistory();

        // Remove from pending queue
        pendingQueue.splice(caseIdx, 1);
        savePendingQueue();

        // Reset Admin panels
        selectedAdminCaseId = null;
        selectedCabinetCaseId = null;
        adminDetails.classList.add('hide');
        adminPlaceholder.classList.remove('hide');
        cabinetDetails.classList.add('hide');
        cabinetPlaceholder.classList.remove('hide');

        renderPendingQueue();

        tribunalProcessing.classList.add('hide');
        btnLaunchTribunal.disabled = false;

        alert(`Трибунал успешно завершен! Приговор по Делу №${completedCase.id} занесен в вечную Книгу Прецедентов.`);
    });

    // --- History Renderer ---
    function renderHistory() {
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

            // Display case verdict in right panel when clicked
            card.addEventListener('click', () => {
                displayVerdict(c.verdict);

                // On mobile, scroll to verdict panel
                if (window.innerWidth <= 1200) {
                    document.querySelector('.admin-right-panel').scrollIntoView({ behavior: 'smooth' });
                }
            });

            casesHistoryList.appendChild(card);
        });
    }

    function displayVerdict(text) {
        verdictText.textContent = text;
        verdictPlaceholder.classList.add('hide');
        verdictScroll.classList.remove('hide');
    }

    // --- Discord Copy & TXT Download ---
    btnCopyDiscord.addEventListener('click', () => {
        const text = verdictText.textContent;
        const formatted = "```\n" + text + "\n```";

        navigator.clipboard.writeText(formatted).then(() => {
            const originalText = btnCopyDiscord.textContent;
            btnCopyDiscord.textContent = '✅ СКОПИРОВАНО!';
            btnCopyDiscord.style.backgroundColor = '#248046';
            setTimeout(() => {
                btnCopyDiscord.textContent = originalText;
                btnCopyDiscord.style.backgroundColor = '';
            }, 2000);
        }).catch(err => {
            console.error(err);
            alert('Скопируйте текст приговора вручную.');
        });
    });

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

    // Helper
    function escapeHtml(text) {
        if (!text) return '';
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // --- Initialization ---
    loadLaws();
    loadPendingQueue();
    loadHistory();

    renderLawsClaim();
    renderLawsAdmin();
    renderPendingQueue();
    renderHistory();
});
