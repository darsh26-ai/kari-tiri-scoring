/********************************************
 SAVE / LOAD (localStorage)
********************************************/

function saveGame() {

    let data = {
        players: players,
        rounds: rounds,
        roundCount: roundCount,
        partners: partners,
        partnerCards: partnerCards,
        bidder: document.getElementById("highestBidder").value,
        bid: document.getElementById("bidPoints").value,
        wild: document.getElementById("wildSuit").value
    };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
        console.log("Local storage unavailable");
    }
}

function loadGame() {

    let saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return;

    let data = JSON.parse(saved);

    players = data.players || [];
    rounds = data.rounds || [];
    roundCount = data.roundCount || 0;
    partners = data.partners || [];
    partnerCards = data.partnerCards || [];

    refreshPlayerUI();
    restoreRounds();

    document.getElementById("highestBidder").value = data.bidder || "";
    document.getElementById("bidPoints").value = data.bid || "275";
    document.getElementById("wildSuit").value = data.wild || "♠ Spades";

    calculateTotals();
}

/* Rebuilds the score table from saved rounds */
function restoreRounds() {

    let tbody = document.getElementById("scoreBody");
    tbody.innerHTML = "";

    rounds.forEach(function (round) {

        let row = document.createElement("tr");
        row.dataset.round = round.number;
        row.innerHTML = `<td>Game ${round.number}</td>`;

        players.forEach(function (player) {

            let score = round.scores[player.name] || 0;

            row.insertAdjacentHTML("beforeend", `
                <td>
                    <input type="number" class="score-input"
                        value="${score}"
                        data-player="${player.name}" readonly>
                </td>
            `);
        });

        tbody.appendChild(row);
    });

    calculateTotals();
}
