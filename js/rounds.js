/********************************************
 ROUNDS: add, result, undo, reset
********************************************/

/********************************************
 UPDATE SPEAK BUTTON STATE
********************************************/

function updateSpeakButtonState() {

    const speakButton =
        document.getElementById("speakPartnerCards");

    const voiceToggle =
        document.getElementById("voiceToggle");

    if (!speakButton) {
        return;
    }

    const voiceEnabled =
        voiceToggle ? voiceToggle.checked : true;

    speakButton.disabled =
        !currentRound || !voiceEnabled;
}


/********************************************
 ADD ROUND
********************************************/

function addRound() {

    // Prevent creating a second unfinished round
    if (currentRound) {
        alert(
            "⚠️ This round is still waiting for a result.\n\n" +
            "Please select Bidder Won or Bidder Lost first."
        );
        return;
    }

    if (players.length === 0) {
        alert("Add players first");
        return;
    }

    roundCount++;

    currentRound = {
        number: roundCount,
        bidder: "",
        bid: 0,
        partners: [],
        result: ""
    };

    // Enable result buttons
    setResultButtonsEnabled(true);

    // Enable speaker only when Voice is ON
    updateSpeakButtonState();

    const tbody = document.getElementById("scoreBody");
    const row = document.createElement("tr");

    row.dataset.round = roundCount;
    row.innerHTML = `<td>Game ${roundCount}</td>`;

    players.forEach(function (player) {

        row.insertAdjacentHTML("beforeend", `
            <td>
                <input
                    type="number"
                    value="0"
                    class="score-input"
                    data-player="${player.name}"
                    readonly
                >
            </td>
        `);

    });

    tbody.appendChild(row);

    // Reset previous round selections
    clearRoundSelections();

    // Enable Highest Bidder
    setBidderEnabled(true);

    saveGame();
    updateStatistics();

    alert(
        "Round created.\n\n" +
        "Select the bidder, bid points and partners."
    );
}


/********************************************
 PREPARE CURRENT ROUND
********************************************/

function prepareCurrentRound() {

    if (!currentRound) {
        alert("Add a round first");
        return false;
    }

    currentRound.bidder =
        document.getElementById("highestBidder").value;

    currentRound.bid =
        Number(document.getElementById("bidPoints").value);

    currentRound.partners = [...partners];

    if (!currentRound.bidder) {
        alert("Select Highest Bidder");
        return false;
    }

    return true;
}


/********************************************
 APPLY ROUND RESULT
********************************************/

function applyResult(result) {

    if (!currentRound) {
        alert(
            "⚠️ No active round.\n\n" +
            "Click Add Round to start a new round."
        );
        return;
    }

    if (roundLocked) {
        alert("⚠️ This round has already been completed.");
        return;
    }

    if (!prepareCurrentRound()) {
        return;
    }

    const rows =
        document.querySelectorAll("#scoreBody tr");

    const row = rows[rows.length - 1];

    if (!row) {
        alert("Round row not found.");
        return;
    }

    const inputs =
        row.querySelectorAll(".score-input");

    /* ========================================
       CALCULATE SCORES
    ======================================== */

    inputs.forEach(function (input) {

        const player = input.dataset.player;
        let score = 0;

        // Bidder
        if (player === currentRound.bidder) {

            if (result === "WIN") {
                score = currentRound.bid * 2;
            }
            else if (result === "LOSE") {
                score = -currentRound.bid;
            }

        }

        // Partners
        else if (currentRound.partners.includes(player)) {

            if (result === "WIN") {
                score = currentRound.bid;
            }
            else if (result === "LOSE") {
                score = 0;
            }

        }

        // Non-partners
        else {

            if (result === "LOSE") {
                score = currentRound.bid;
            }
            else if (result === "WIN") {
                score = 0;
            }

        }

        input.value = score;

    });


    /* ========================================
       SAVE ROUND RESULT
    ======================================== */

    currentRound.result = result;

    const roundData = {

        number: currentRound.number,

        bidder: currentRound.bidder,

        bid: currentRound.bid,

        partners: [...currentRound.partners],

        result: currentRound.result,

        scores: {}

    };

    inputs.forEach(function (input) {

        roundData.scores[input.dataset.player] =
            Number(input.value);

    });

    rounds.push(roundData);


    /* ========================================
       LOCK COMPLETED ROUND
    ======================================== */

    setResultButtonsEnabled(false);

    calculateTotals();

    row.cells[0].innerHTML = `
        Game ${currentRound.number}
        <br>
        <small>
            ${result === "WIN"
                ? "🏆 Bidder Won"
                : "❌ Bidder Lost"}
        </small>
    `;

    currentRound = null;

    // Disable speaker
    updateSpeakButtonState();

    // Disable bidder
    setBidderEnabled(false);

    // Clear selections
    clearRoundSelections();

    saveGame();
    updateStatistics();

    alert(
        result === "WIN"
            ? "🏆 Bidder Won!\n\nRound has been completed and locked."
            : "❌ Bidder Lost!\n\nRound has been completed and locked."
    );
}


/********************************************
 UNDO LAST ROUND
********************************************/

function undoLastRound() {

    const password =
        prompt("My bad");

    if (password === null) {
        return;
    }

    if (password !== UNDO_PASSWORD) {
        alert("❌ Incorrect password!");
        return;
    }

    if (rounds.length === 0) {
        alert("No rounds to undo");
        return;
    }

    const removed = rounds.pop();

    roundCount = rounds.length;

    const tbody =
        document.getElementById("scoreBody");

    if (tbody.lastElementChild) {
        tbody.removeChild(tbody.lastElementChild);
    }

    calculateTotals();
    saveGame();

    alert(
        "Last round undone: Game " + removed.number
    );
}


/********************************************
 RESET GAME
********************************************/

function resetGame() {

    const password =
        prompt("Restart");

    if (password === null) {
        return;
    }

    if (password !== RESET_PASSWORD) {
        alert("❌ Incorrect password!");
        return;
    }

    if (!confirm("Start a new game?")) {
        return;
    }

    try {
        localStorage.removeItem(STORAGE_KEY);
    }
    catch (e) {
        console.log("Storage unavailable");
    }

    players = [];
    rounds = [];
    roundCount = 0;
    currentRound = null;
    partners = [];
    partnerCards = [];

    // Disable speaker
    updateSpeakButtonState();

    // Stop voice announcement
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    document.getElementById("scoreBody").innerHTML = "";

    document.getElementById("playerName").value = "";

    document.getElementById("highestBidder").innerHTML =
        '<option value="">Select Player</option>';

    buildTableHeader();
    buildTotalRow();
    updateStatistics();

    document.getElementById("highestScore").innerHTML = "0";

    document.querySelector(".badge").innerHTML =
        "No Scores Yet";

    createPartnerCardSelectors();
    createPartnerNameSelectors();

    setResultButtonsEnabled(false);
    setBidderEnabled(false);

    alert("✅ Game has been reset successfully.");
}
