/********************************************
 VOICE: on/off slider for Partner Cards
********************************************/

document.addEventListener("DOMContentLoaded", function () {

    const KEY = "kariNiTiriVoice";
    const toggle = document.getElementById("speakToggle");
    const button = document.getElementById("speakCards");
    const label = document.getElementById("speakState");
    const container = document.getElementById("partnerCardsContainer");

    if (!("speechSynthesis" in window)) {
        toggle.disabled = true;
        label.textContent = "Voice not supported";
        return;
    }

    const suitNames = { "♠": "Spades", "♥": "Hearts", "♦": "Diamonds", "♣": "Clubs" };
    const rankNames = { A: "Ace", K: "King", Q: "Queen", J: "Jack", "3": "Three" };

    /* "First Ace of Spades", or "" until suit and card are both picked */
    function describe(row) {
        const suit = row.querySelector(".partner-suit").value;
        const rank = row.querySelector(".partner-rank").value;
        if (!suit || !rank) return "";
        const position = row.querySelector(".card-position").value;
        return (position ? position + " " : "") + rankNames[rank] + " of " + suitNames[suit];
    }

    function speak(text) {
        speechSynthesis.cancel();
        const message = new SpeechSynthesisUtterance(text);
        message.lang = "en-US";
        message.rate = 0.9;
        speechSynthesis.speak(message);
    }

    function allCards() {
        const cards = [...container.querySelectorAll(".partner-card-row")]
            .map(describe)
            .filter(Boolean);
        return cards.length
            ? "Partner cards. " + cards.join(". ")
            : "No partner cards selected";
    }

    function showState() {
        label.textContent = toggle.checked ? "Voice on" : "Voice off";
        button.disabled = !toggle.checked;
    }

    try { toggle.checked = localStorage.getItem(KEY) === "on"; } catch (e) {}
    showState();

    toggle.addEventListener("change", function () {
        try { localStorage.setItem(KEY, toggle.checked ? "on" : "off"); } catch (e) {}
        showState();
        if (toggle.checked) speak("Voice on");
        else speechSynthesis.cancel();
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
