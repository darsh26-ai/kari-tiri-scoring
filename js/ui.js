/********************************************
 GENERAL UI HELPERS
********************************************/

function populateBidPoints() {
    const bid = document.getElementById("bidPoints");

    for (let i = 275; i <= 500; i += 5) {
        bid.insertAdjacentHTML("beforeend",
            `<option value="${i}">${i}</option>`);
    }
}

/* Bidder Won / Bidder Lost buttons */
function setResultButtonsEnabled(enabled) {
    const winButton = document.getElementById("bidWin");
    const loseButton = document.getElementById("bidLose");

    if (winButton) winButton.disabled = !enabled;
    if (loseButton) loseButton.disabled = !enabled;

    roundLocked = !enabled;
}

/* Highest Bidder dropdown - only usable after Add Round */
function setBidderEnabled(enabled) {
    const bidder = document.getElementById("highestBidder");

    if (bidder) bidder.disabled = !enabled;
}

function updateStatistics() {
    document.getElementById("playerCount").innerHTML = players.length;
    document.getElementById("roundCount").innerHTML = roundCount;
}

/* Clears bidder, partner names and partner cards */
function clearRoundSelections() {
    document.getElementById("highestBidder").value = "";

    partners = [];
    partnerCards = [];

    document.querySelectorAll(".partner-name").forEach(function (select) {
        select.value = "";
    });

    document.querySelectorAll(".card-position").forEach(function (select) {
        select.value = "";
    });

    document.querySelectorAll(".partner-suit").forEach(function (select) {
        select.value = "";
        select.className = "partner-suit";
    });

    document.querySelectorAll(".partner-rank").forEach(function (select) {
        select.value = "";
    });
}
