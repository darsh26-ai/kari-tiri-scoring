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

    // Enable only when a round is active and voice is ON
    speakButton.disabled =
        !currentRound || !voiceEnabled;
}


/********************************************
 ADD ROUND
********************************************/

function addRound() {

    /* Prevent creating a second unfinished round */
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

    /* Unlock result buttons for this new round */
    setResultButtonsEnabled(true);

    /* Enable speaker only when Voice is ON */
    updateSpeakButtonState();

    let tbody = document.getElementById("scoreBody");
    let row = document.createElement("tr");

    row.dataset.round = roundCount;
    row.innerHTML = `<td>Game ${roundCount}</td>`;

    players.forEach(function (player) {
        row.insertAdjacentHTML("beforeend", `
            <td>
                <input type="number" value="0" class="score-input"
                    data-player="${player.name}" readonly>
            </td>
        `);
    });

    tbody.appendChild(row);

    clearRoundSelections();

    /* Round is active, so allow bidder selection */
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

    currentRound.bidder = document.getElementById("highestBidder").value;
    currentRound.bid = Number(document.getElementById("bidPoints").value);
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

    if (!prepareCurrentRound()) return;

    let rows = document.querySelectorAll("#scoreBody tr");
    let row = rows[rows.length - 1];

    if (!row) {
        alert("Round row not found.");
        return;
    }

    let inputs = row.querySelectorAll(".score-input");

    /* ----- CALCULATE SCORES ----- */
    inputs.forEach(function (input) {

        let player = input.dataset.player;
        let score = 0;

        if (player === currentRound.bidder) {
            /* Bidder */
            if (result === "WIN") {
                score = currentRound
