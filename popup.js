document.addEventListener('DOMContentLoaded', function () {
    const filterButtons = document.querySelectorAll('.filter');
    const emojiButtons = document.querySelectorAll('.emoji');
    const toolboxButton = document.getElementById("toolboxButton");
    const toolboxDiv = document.getElementById("toolboxDiv");
    const seperator = document.getElementById("seperator");
    const userTextmoji = document.getElementById("userTextmoji");

    toolboxButton.addEventListener('click', function () {
        toolboxDiv.classList.toggle("hidden");
        seperator.classList.toggle("hidden");
        toolboxButton.classList.toggle("active");
    });

    filterButtons.forEach(button => {
        button.addEventListener('click', function () {
            const filterClass = button.classList[1]; // Target second class
            const updatedEmojiButtons = document.querySelectorAll('.emoji');

            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const customHint = document.getElementById('customHint');
            if (customHint) customHint.classList.toggle('hidden', filterClass !== 'custom');

            // Show all emojis if "all" is selected
            if (filterClass === "all") {
                updatedEmojiButtons.forEach(emoji => emoji.style.display = "block");
            } else {
                updatedEmojiButtons.forEach(emoji => {
                    emoji.style.display = emoji.classList.contains(filterClass) ? "block" : "none";
                });
            }
        });
    });

    // Emoji copy functionality
    function showToast(message) {
        const toast = document.createElement('div');
        toast.textContent = message;
        toast.className = 'copy-toast';
        document.body.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 200);
        }, 1000);
    }

    function attachEmojiCopyListeners() {
        document.querySelectorAll(".emoji").forEach(button => {
            button.addEventListener('click', function () {
                const emoji = button.getAttribute('data-emoji');

                navigator.clipboard.writeText(emoji).then(() => {
                    showToast('Copied!');
                }).catch(err => console.error('Failed to copy text: ', err));
            });
        });
    }
    attachEmojiCopyListeners(); // Call function after initial page load

    // Add new emoji functionality
    const addTextmojiButton = document.getElementById("addTextmoji");
    if (addTextmojiButton) {
        addTextmojiButton.addEventListener('click', function () {
            const addFilterDiv = document.getElementById('addFilterDiv');
            addFilterDiv.classList.toggle("hidden");

            const filterAddButtons = document.querySelectorAll('.filterAdd');

            filterAddButtons.forEach(button => {
                button.addEventListener('click', function () {
                    const userTextmojiValue = userTextmoji.value.trim();

                    if (userTextmojiValue !== '') {
                        const newButton = document.createElement('button');
                        newButton.classList.add('emoji');

                        if (button.classList.contains("happyBtn")) {
                            newButton.classList.add('happy');
                        } else if (button.classList.contains("angryBtn")) {
                            newButton.classList.add('angry');
                        } else if (button.classList.contains("danceBtn")) {
                            newButton.classList.add('dance');
                        }

                        newButton.setAttribute('data-emoji', userTextmojiValue);
                        newButton.textContent = userTextmojiValue;

                        document.querySelector('.emoji-list').appendChild(newButton);
                        userTextmoji.value = '';
                        addFilterDiv.classList.toggle("hidden");
                        toolboxDiv.classList.toggle("hidden");
                        seperator.classList.toggle("hidden");

                        attachEmojiCopyListeners(); // Reattach event listeners to new buttons
                    }
                });
            });
        });
    }

    // ---- CUSTOM EMOJI ----
    const eyesBtn = document.getElementById("eyesBtn");
    const armsBtn = document.getElementById("armsBtn");
    const mouthBtn = document.getElementById("mouthBtn");

    const partFilterButtons = document.querySelectorAll(".partFilter");
    const allPartsBtn = document.getElementById("allPartsBtn");

    function showCategory(category, activeBtn) {
        const emojiParts = document.querySelectorAll(".emojiPart");
        emojiParts.forEach(part => {
            if (category === "all") {
                part.style.display = "block";
            } else {
                part.style.display = part.classList.contains(category) ? "block" : "none";
            }
        });
        partFilterButtons.forEach(btn => btn.classList.remove("active"));
        activeBtn.classList.add("active");
    }

    if (allPartsBtn) allPartsBtn.addEventListener("click", () => showCategory("all", allPartsBtn));
    if (eyesBtn) eyesBtn.addEventListener("click", () => showCategory("eyes", eyesBtn));
    if (armsBtn) armsBtn.addEventListener("click", () => showCategory("arm", armsBtn));
    if (mouthBtn) mouthBtn.addEventListener("click", () => showCategory("mouth", mouthBtn));

    // Add clicked emoji to text input
    function attachEmojiPartListeners() {
        document.querySelectorAll(".emojiPart").forEach(button => {
            button.addEventListener("click", function () {
                const emoji = this.getAttribute("data-emoji");
                userTextmoji.value += emoji;
            });
        });
    }
    attachEmojiPartListeners();

    // ---- Copy TextMoji Button ----
    const copyTextMoji = document.getElementById("copyTextMoji");
    copyTextMoji.addEventListener("click", function () {
        const emojiText = userTextmoji.value.trim();
        if (emojiText !== "") {
            // Copy text to clipboard
            navigator.clipboard.writeText(emojiText).then(() => {
                showToast('Copied!');
            }).catch(err => console.error('Failed to copy text: ', err));
        }
    });

    // ---- Reset Button ----
    const resetBtn = document.getElementById("resetBtn");
    resetBtn.addEventListener("click", function(){
        userTextmoji.value= "";
    })

    // ---- Saved Custom Textmojis ----
    const STORAGE_KEY = "customTextmojis";
    const emojiList = document.querySelector(".emoji-list");

    function getActiveFilter() {
        const active = document.querySelector(".filter.active");
        return active ? active.classList[1] : "all";
    }

    function applyCurrentFilter(btn) {
        const filter = getActiveFilter();
        if (filter === "all") {
            btn.style.display = "block";
        } else {
            btn.style.display = btn.classList.contains(filter) ? "block" : "none";
        }
    }

    function renderSavedEmoji(text) {
        const btn = document.createElement("button");
        btn.className = "emoji custom";
        btn.setAttribute("data-emoji", text);
        btn.textContent = text;
        btn.title = "Click to copy · Right-click to delete";

        btn.addEventListener("click", function () {
            navigator.clipboard.writeText(text).then(() => {
                showToast('Copied!');
            }).catch(err => console.error('Failed to copy text: ', err));
        });

        btn.addEventListener("contextmenu", function (e) {
            e.preventDefault();
            if (confirm(`Delete "${text}"?`)) {
                deleteSavedEmoji(text);
                btn.remove();
            }
        });

        emojiList.appendChild(btn);
        applyCurrentFilter(btn);
    }

    const hasChromeStorage = typeof chrome !== "undefined" && chrome?.storage?.local;

    function readSaved() {
        return new Promise((resolve) => {
            if (hasChromeStorage) {
                chrome.storage.local.get([STORAGE_KEY], (result) => {
                    resolve(result[STORAGE_KEY] || []);
                });
            } else {
                try {
                    resolve(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
                } catch {
                    resolve([]);
                }
            }
        });
    }

    function writeSaved(list) {
        return new Promise((resolve) => {
            if (hasChromeStorage) {
                chrome.storage.local.set({ [STORAGE_KEY]: list }, resolve);
            } else {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
                resolve();
            }
        });
    }

    async function loadSavedEmojis() {
        const saved = await readSaved();
        saved.forEach(renderSavedEmoji);
    }

    async function saveEmoji(text) {
        const saved = await readSaved();
        if (saved.includes(text)) {
            showToast('Already saved');
            return;
        }
        saved.push(text);
        await writeSaved(saved);
        renderSavedEmoji(text);
        showToast('Saved!');
    }

    async function deleteSavedEmoji(text) {
        const saved = (await readSaved()).filter(t => t !== text);
        await writeSaved(saved);
    }

    const saveTextMoji = document.getElementById("saveTextMoji");
    if (saveTextMoji) {
        saveTextMoji.addEventListener("click", function () {
            const text = userTextmoji.value.trim();
            if (text !== "") saveEmoji(text);
        });
    }

    loadSavedEmojis();

});