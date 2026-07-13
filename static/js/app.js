document.addEventListener('DOMContentLoaded', () => {
    // State management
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

    // --- API Interactions ---

    // Fetch laws from backend
    async function fetchLaws() {
        try {
            const res = await fetch('/api/laws');
            if (res.ok) {
                lawsData = await res.json();
                renderLaws();
            } else {
                lawsContainer.innerHTML = '<div class="loading-text">Не удалось загрузить архив законов...</div>';
            }
        } catch (err) {
            console.error('Error fetching laws:', err);
            lawsContainer.innerHTML = '<div class="loading-text">Произошел сбой при получении законов.</div>';
        }
    }

    // Save laws to backend
    async function saveLawsToServer(updatedLaws) {
        try {
            const res = await fetch('/api/laws', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedLaws)
            });
            if (res.ok) {
                const data = await res.json();
                alert(data.message || 'Свод законов успешно обновлен!');
                lawsData = updatedLaws;
                isEditingLaws = false;
                toggleLawEditButtons();
                renderLaws();
            } else {
                alert('Не удалось обновить законы в архиве Канцелярии.');
            }
        } catch (err) {
            console.error('Error saving laws:', err);
            alert('Сбой при сохранении законов.');
        }
    }

    // Fetch case history
    async function fetchCases() {
        try {
            const res = await fetch('/api/cases');
            if (res.ok) {
                casesData = await res.json();
                renderCases();
            } else {
                casesHistoryList.innerHTML = '<div class="loading-text">Не удалось загрузить Книгу Прецедентов...</div>';
            }
        } catch (err) {
            console.error('Error fetching cases:', err);
            casesHistoryList.innerHTML = '<div class="loading-text">Сбой при загрузке истории дел.</div>';
        }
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
        fetchLaws(); // Re-fetch to discard edits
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

        saveLawsToServer(editedLaws);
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

        const requestData = {
            defendant,
            plaintiff: inputPlaintiff.value.trim(),
            prosecutor: inputProsecutor.value.trim(),
            advocate: inputAdvocate.value.trim(),
            details,
            laws: selectedLawIds,
            apiKey: inputApiKey.value.trim()
        };

        try {
            const res = await fetch('/api/cases', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });

            if (res.ok) {
                const caseResult = await res.json();
                displayVerdict(caseResult.verdict);

                // Refresh case history list
                await fetchCases();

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
            } else {
                const errData = await res.json();
                alert('Ошибка трибунала: ' + (errData.error || 'Непредвиденный сбой'));
            }
        } catch (err) {
            console.error('Error submitting case:', err);
            alert('Ошибка связи с канцелярией трибунала. Проверьте запуск сервера.');
        } finally {
            tribunalProcessing.classList.add('hide');
            btnLaunchTribunal.disabled = false;
        }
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
    fetchLaws();
    fetchCases();
});
