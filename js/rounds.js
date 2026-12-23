/********************************************
 ROUNDS: add, result, undo, reset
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

   document.getElementById("speakPartnerCards").disabled = false;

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
            if (result === "WIN") score = currentRound.bid * 2;
            else if (result === "LOSE") score = -currentRound.bid;
        }
        else if (currentRound.partners.includes(player)) {
            /* Partners */
            if (result === "WIN") score = currentRound.bid;
            else if (result === "LOSE") score = 0;
        }
        else {
            /* Non-partners */
            if (result === "LOSE") score = currentRound.bid;
            else if (result === "WIN") score = 0;
        }

        input.value = score;
    });

    /* ----- SAVE RESULT ----- */
    currentRound.result = result;

    let roundData = {
        number: currentRound.number,
        bidder: currentRound.bidder,
        bid: currentRound.bid,
        partners: [...currentRound.partners],
        result: currentRound.result,
        scores: {}
    };

    inputs.forEach(function (input) {
        roundData.scores[input.dataset.player] = Number(input.value);
    });

    rounds.push(roundData);

    /* ----- LOCK THIS ROUND ----- */
    setResultButtonsEnabled(false);

    calculateTotals();

    row.cells[0].innerHTML = `
        Game ${currentRound.number}
        <br>
        <small>${result === "WIN" ? "🏆 Bidder Won" : "❌ Bidder Lost"}</small>
    `;

    currentRound = null;

    document.getElementById("speakPartnerCards").disabled = true;
 
    setResultButtonsEnabled(false);

    /* Lock bidder until the next Add Round */
    setBidderEnabled(false);

    clearRoundSelections();

    saveGame();
    updateStatistics();

    alert(
        result === "WIN"
            ? "🏆 Bidder Won!\n\nRound has been completed and locked."
            : "❌ Bidder Lost!\n\nRound has been completed and locked."
    );
}

function undoLastRound() {

    const password = prompt("Enter password to undo last round:");

    if (password === null) return;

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

    const tbody = document.getElementById("scoreBody");
    if (tbody.lastElementChild) {
        tbody.removeChild(tbody.lastElementChild);
    }

    calculateTotals();
    saveGame();

    alert("Last round undone: Game " + removed.number);
}

function resetGame() {

    const password = prompt("Enter password to reset the game:");

    if (password === null) return;

    if (password !== RESET_PASSWORD) {
        alert("❌ Incorrect password!");
        return;
    }

    if (!confirm("Start a new game?")) return;

    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}

    players = [];
    rounds = [];
    roundCount = 0;
    currentRound = null;
    partners = [];
    partnerCards = [];

    document.getElementById("speakPartnerCards").disabled = true;
    document.getElementById("scoreBody").innerHTML = "";
    document.getElementById("playerName").value = "";
    document.getElementById("highestBidder").innerHTML =
        '<option value="">Select Player</option>';

    buildTableHeader();
    buildTotalRow();
    updateStatistics();

    document.getElementById("highestScore").innerHTML = "0";
    document.querySelector(".badge").innerHTML = "No Scores Yet";

    createPartnerCardSelectors();
    createPartnerNameSelectors();

    setResultButtonsEnabled(false);
    setBidderEnabled(false);

    alert("✅ Game has been reset successfully.");
}
