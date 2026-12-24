/********************************************
 VOICE: on/off slider for Partner Cards
********************************************/

document.addEventListener("DOMContentLoaded", function () {

    const KEY = "kariNiTiriVoice";
    const toggle = document.getElementById("speakToggle");
    const button = document.getElementById("speakCards");
    const container = document.getElementById("partnerCardsContainer");

    if (!("speechSynthesis" in window)) {
        toggle.disabled = true;
        toggle.closest("label").title = "Voice not supported";
        return;
    }

    const suitNames = { "♠": "Spades", "♥": "Hearts", "♦": "Diamonds", "♣": "Clubs" };
    const rankNames = { A: "Ace", K: "King", Q: "Queen", J: "Jack", "3": "Three" };

    const guSuits = { "♠": "કાળી", "♥": "લાલ", "♦": "ચરકટ", "♣": "ફલ્લી" };
    /* [card name, "of", First, Second] - endings follow the card's gender */
    const male = ["નો", "પહેલો", "બીજો"];
    const female = ["ની", "પહેલી", "બીજી"];
    const guRanks = {
        A: ["એક્કો", ...male], K: ["બાદશાહ", ...male], Q: ["રાણી", ...female],
        J: ["ગલ્લુ", ...male], "3": ["તીરી", ...female]
    };

    const phrases = {
        en: { intro: "Partner cards. ", none: "No partner cards selected" },
        gu: { intro: "તમારા શુભ ચિંતક ના પત્તાં. ", none: "કોઈ પાર્ટનર પત્તું પસંદ કર્યું નથી" }
    };

    const language = document.getElementById("speakLang");
    const LANG_KEY = "kariNiTiriVoiceLang";
    let warned = false;

    function gujaratiVoice() {
        return speechSynthesis.getVoices().find(v => /^gu([-_]|$)/i.test(v.lang));
    }

    function hindiVoice() {
        return speechSynthesis.getVoices().find(v => /^hi([-_]|$)/i.test(v.lang));
    }

    /* Gujarati script sits exactly 0x180 above Devanagari, so a Hindi voice can read it */
    function toDevanagari(text) {
        return text.replace(/[\u0A81-\u0AEF]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x180));
    }

    /* Gujarati if chosen, unless this device has voices but none is Gujarati */
    function currentLang() {
        if (language.value !== "gu") return "en";
        if (gujaratiVoice() || hindiVoice() || !speechSynthesis.getVoices().length) return "gu";
        if (!warned) {
            warned = true;
            alert("No Gujarati or Hindi voice on this device, so English will be used.");
        }
        return "en";
    }

    /* "First Ace of Spades", or "" until suit and card are both picked */
    function describe(row) {
        const suit = row.querySelector(".partner-suit").value;
        const rank = row.querySelector(".partner-rank").value;
        if (!suit || !rank) return "";
        const position = row.querySelector(".card-position").value;
        if (currentLang() === "gu") {
            const [name, of, first, second] = guRanks[rank];
            const order = position === "First" ? first + " "
                : position === "Second" ? second + " " : "";
            return order + guSuits[suit] + of + " " + name;
        }
        return (position ? position + " " : "") + rankNames[rank] + " of " + suitNames[suit];
    }

    function speak(text) {
        if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
        speechSynthesis.resume();
        const message = new SpeechSynthesisUtterance(text);
        const gujarati = currentLang() === "gu";
        const voice = gujarati ? gujaratiVoice() || hindiVoice() : null;
        message.lang = gujarati ? "gu-IN" : "en-US";
        if (voice) {
            message.voice = voice;
            message.lang = voice.lang;
            if (/^hi/i.test(voice.lang)) message.text = toDevanagari(text);
        }
        message.rate = 0.9;
        speechSynthesis.speak(message);
    }

    function allCards() {
        const cards = [...container.querySelectorAll(".partner-card-row")]
            .map(describe)
            .filter(Boolean);
        return cards.length
            ? phrases[currentLang()].intro + cards.join(". ")
            : phrases[currentLang()].none;
    }

    function showState() {
        button.disabled = !toggle.checked;
    }

    try { language.value = localStorage.getItem(LANG_KEY) || "en"; } catch (e) {}
    speechSynthesis.getVoices(); /* starts loading the voice list */

    language.addEventListener("change", function () {
        try { localStorage.setItem(LANG_KEY, language.value); } catch (e) {}
        warned = false;
    });

    try { toggle.checked = localStorage.getItem(KEY) === "on"; } catch (e) {}
    showState();

    toggle.addEventListener("change", function () {
        try { localStorage.setItem(KEY, toggle.checked ? "on" : "off"); } catch (e) {}
        showState();
        if (toggle.checked) {
            /* Silent utterance on this tap: phones may block speech until one */
            const unlock = new SpeechSynthesisUtterance(" ");
            unlock.volume = 0;
            speechSynthesis.speak(unlock);
        } else {
            speechSynthesis.cancel();
        }
    });

    button.addEventListener("click", function () {
        speak(allCards());
    });

    /* Announce a card as soon as it is picked */
    container.addEventListener("change", function (event) {
        if (!toggle.checked) return;
        const text = describe(event.target.closest(".partner-card-row"));
        if (text) speak(text);
    });
});
