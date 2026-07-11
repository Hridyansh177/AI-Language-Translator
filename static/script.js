/* =====================================================
                    DOM ELEMENTS
===================================================== */

const inputText = document.getElementById("inputText");
const output = document.getElementById("output");

const source = document.getElementById("source");
const target = document.getElementById("target");

const translateBtn = document.getElementById("translateBtn");

const loading = document.getElementById("loading");

const characterCount = document.getElementById("characterCount");

const detectedLang = document.getElementById("detectedLang");

const toast = document.getElementById("toast");

const MAX_CHARACTERS = 5000;


/* =====================================================
                CHARACTER COUNTER
===================================================== */

inputText.addEventListener("input", () => {

    const length = inputText.value.length;

    characterCount.textContent =
        `${length} / ${MAX_CHARACTERS} Characters`;

});


/* =====================================================
                    LOADING
===================================================== */

function showLoading() {

    loading.style.display = "block";

    translateBtn.disabled = true;

}

function hideLoading() {

    loading.style.display = "none";

    translateBtn.disabled = false;

}


/* =====================================================
                    TOAST
===================================================== */

let toastTimer;

function showToast(message, type = "success") {

    clearTimeout(toastTimer);

    toast.innerText = message;

    if (type === "error") {

        toast.style.background = "#dc2626";

    }

    else {

        toast.style.background = "#111827";

    }

    toast.classList.add("show");

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


/* =====================================================
                TRANSLATE
===================================================== */

async function translateText() {

    const text = inputText.value.trim();

    if (!text) {

        showToast("Please enter some text.", "error");

        inputText.focus();

        return;

    }

    showLoading();

    try {

        const response = await fetch("/translate", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                text: text,

                source: source.value,

                target: target.value

            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error);

        }

        output.innerText = data.translated_text;

        const languageNames = {

            en: "English",

            hi: "Hindi",

            fr: "French",

            es: "Spanish"

        };

        detectedLang.innerHTML =
            `<strong>Detected:</strong> ${
            languageNames[data.detected_language] ||
            data.detected_language
            }`;

        showToast("Translation completed.");

    }

    catch (error) {

        console.error(error);

        showToast("Translation failed.", "error");

    }

    finally {

        hideLoading();

    }

}


/* =====================================================
                SWAP LANGUAGES
===================================================== */

function swapLanguages() {

    if (source.value === "auto") {

        showToast("Auto Detect cannot be swapped.");

        return;

    }

    const temp = source.value;

    source.value = target.value;

    target.value = temp;

    if (output.innerText.trim() !== "") {

        const oldInput = inputText.value;

        inputText.value = output.innerText;

        output.innerText = oldInput;

    }

}


/* =====================================================
                    CLEAR
===================================================== */

function clearAll() {

    inputText.value = "";

    output.innerHTML = "Your translated text will appear here.";

    detectedLang.innerHTML = "";

    characterCount.textContent =
        `0 / ${MAX_CHARACTERS} Characters`;

    inputText.focus();

    showToast("Translator cleared.");

}

/* =====================================================
                    COPY
===================================================== */

async function copyText() {

    const text = output.innerText.trim();

    if (
        text === "" ||
        text === "Your translated text will appear here."
    ) {

        showToast("Nothing to copy.", "error");

        return;

    }

    try {

        await navigator.clipboard.writeText(text);

        showToast("Copied to clipboard.");

    }

    catch {

        showToast("Unable to copy.", "error");

    }

}


/* =====================================================
                    SPEAK
===================================================== */

async function speakText(event) {

    const text = output.innerText.trim();

    if (
        text === "" ||
        text === "Your translated text will appear here."
    ) {

        showToast("Nothing to speak.", "error");

        return;

    }

    const button = event.currentTarget;

    const original = button.innerHTML;

    button.disabled = true;

    button.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Speaking...';

    try {

        const response = await fetch("/speak", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                text: text,

                language: target.value

            })

        });

        if (!response.ok) {

            throw new Error();

        }

        const blob = await response.blob();

        const url = URL.createObjectURL(blob);

        const audio = new Audio(url);

        audio.play();

        audio.onended = () => {

            URL.revokeObjectURL(url);

        };

    }

    catch {

        showToast("Unable to generate speech.", "error");

    }

    finally {

        button.disabled = false;

        button.innerHTML = original;

    }

}


/* =====================================================
                KEYBOARD SHORTCUT
===================================================== */

inputText.addEventListener("keydown", (event) => {

    if (event.ctrlKey && event.key === "Enter") {

        event.preventDefault();

        translateText();

    }

});


/* =====================================================
                ENTER TRANSLATION
===================================================== */

inputText.addEventListener("keydown", (event) => {

    if (event.key === "Tab") {

        return;

    }

});


/* =====================================================
                INITIALIZE
===================================================== */

window.onload = () => {

    output.innerHTML =
        "Your translated text will appear here.";

    detectedLang.innerHTML = "";

    characterCount.textContent =
        `0 / ${MAX_CHARACTERS} Characters`;

    hideLoading();

};