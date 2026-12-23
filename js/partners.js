/********************************************
 PARTNER CARDS + PARTNER NAMES
********************************************/

function createPartnerCardSelectors() {

    const container = document.getElementById("partnerCardsContainer");
    container.innerHTML = "";

    const suits = [
        { symbol: "♠", name: "Spade", color: "black" },
        { symbol: "♥", name: "Heart", color: "red" },
        { symbol: "♦", name: "Diamond", color: "red" },
        { symbol: "♣", name: "Club", color: "black" }
    ];

    const ranks = ["A", "K", "Q", "J", "3"];

    for (let i = 1; i <= 4; i++) {

        const row = document.createElement("div");
        row.className = "partner-card-row";

        let position = document.createElement("select");
        position.className = "card-position";
        position.innerHTML = `
            <option value="">Select</option>
            <option value="First">First</option>
            <option value="Second">Second</option>
        `;

        let suitSelect = document.createElement("select");
        suitSelect.className = "partner-suit";
        suitSelect.innerHTML = `
            <option value="">Color</option>
            ${suits.map(s =>
                `<option value="${s.symbol}" style="color:${s.color};">${s.symbol} ${s.name}</option>`
            ).join("")}
        `;

        let rankSelect = document.createElement("select");
        rankSelect.className = "partner-rank";
        rankSelect.innerHTML = `
            <option value="">Card</option>
            ${ranks.map(r => `<option value="${r}">${r}</option>`).join("")}
        `;

        row.appendChild(position);
        row.appendChild(suitSelect);
        row.appendChild(rankSelect);
        container.appendChild(row);

        suitSelect.addEventListener("change", savePartnerCards);
        rankSelect.addEventListener("change", savePartnerCards);

        suitSelect.addEventListener("change", function () {
            if (suitSelect.value === "♥" || suitSelect.value === "♦") {
                suitSelect.className = "partner-suit red-card-selected";
            } else if (suitSelect.value === "♠" || suitSelect.value === "♣") {
                suitSelect.className = "partner-suit black-card-selected";
            } else {
                suitSelect.className = "partner-suit";
            }
        });
    }
}

function createPartnerNameSelectors() {

    const container = document.getElementById("partnerNamesContainer");
    container.innerHTML = "";

    for (let i = 1; i <= 4; i++) {

        let select = document.createElement("select");
        select.className = "partner-name";
        select.style.marginBottom = "10px";
        select.innerHTML = `<option value="">Partner ${i}</option>`;

        select.addEventListener("change", validatePartners);

        container.appendChild(select);
    }

    refreshPartnerDropdowns();
}

function refreshPartnerDropdowns() {

    document.querySelectorAll(".partner-name").forEach(function (select) {

        let oldValue = select.value;

        select.innerHTML = `<option value="">Select Partner</option>`;

        players.forEach(function (player) {
            select.insertAdjacentHTML("beforeend",
                `<option value="${player.name}">${player.name}</option>`);
        });

        select.value = oldValue;
    });
}

function validatePartners() {

    let selected = [];

    document.querySelectorAll(".partner-name").forEach(function (select) {
        if (select.value) selected.push(select.value);
    });

    let duplicate = selected.some(function (name, index) {
        return selected.indexOf(name) !== index;
    });

    if (duplicate) {
        alert("Same player cannot be selected twice");
        this.value = "";
    }

    savePartners();
}

function savePartnerCards() {

    partnerCards = [];

    const suitSelects = document.querySelectorAll(".partner-suit");
    const rankSelects = document.querySelectorAll(".partner-rank");

    for (let i = 0; i < suitSelects.length; i++) {
        let suit = suitSelects[i].value;
        let rank = rankSelects[i].value;

        partnerCards.push(suit && rank ? suit + rank : "");
    }

    saveGame();
}

function savePartners() {

    partners = [];

    document.querySelectorAll(".partner-name").forEach(function (select) {
        if (select.value) partners.push(select.value);
    });
}

/********************************************
 SPEAK PARTNER CARDS
********************************************/

function speakPartnerCards() {

    if (!("speechSynthesis" in window)) {
        alert("Voice announcement is not supported.");
        return;
    }

    const positions = document.querySelectorAll(".card-position");
    const suits = document.querySelectorAll(".partner-suit");
    const ranks = document.querySelectorAll(".partner-rank");

    const suitNames = {
        "♠": "Spades",
        "♥": "Hearts",
        "♦": "Diamonds",
        "♣": "Clubs"
    };

    const rankNames = {
        "A": "Ace",
        "K": "King",
        "Q": "Queen",
        "J": "Jack",
        "3": "Three"
    };

    let announcements = [];

    for (let i = 0; i < suits.length; i++) {

        const position = positions[i].value;
        const suit = suits[i].value;
        const rank = ranks[i].value;

        if (!position && !suit && !rank) {
            continue;
        }

        if (!suit || !rank) {
            alert("Complete partner card " + (i + 1));
            return;
        }

        const cardName =
            rankNames[rank] + " of " + suitNames[suit];

        announcements.push(
            (position ? position + " selected card" : "Card " + (i + 1))
            + ", " + cardName
        );
    }

    if (announcements.length === 0) {
        alert("Please select partner cards first.");
        return;
    }

    const message =
        "Partner cards confirmation. " +
        announcements.join(". ") +
        ". Please confirm.";

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-US";
    speech.rate = 0.85;
    speech.pitch = 1;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);
}
