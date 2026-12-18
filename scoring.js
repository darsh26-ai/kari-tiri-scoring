/********************************************
 SCORE CALCULATION + LEADERBOARD
********************************************/

function calculateTotals() {

    let totals = {};

    players.forEach(function (player) {
        totals[player.name] = 0;
    });

    document.querySelectorAll(".score-input").forEach(function (input) {
        let player = input.dataset.player;
        totals[player] += Number(input.value) || 0;
    });

    players.forEach(function (player) {
        let cell = document.getElementById("total-" + player.name);
        if (cell) cell.innerHTML = totals[player.name];
    });

    /* Write totals back into each player object */
    players.forEach(function (player) {
        player.total = totals[player.name] || 0;
    });

    updateHighestScore(totals);
    updateLeader(totals);
    updateRemainingUnderLeader();

    saveGame();
}

function updateHighestScore(totals) {

    let highest = 0;

    Object.values(totals).forEach(function (score) {
        if (score > highest) highest = score;
    });

    document.getElementById("highestScore").innerHTML = highest;
}

function updateLeader(totals) {

    let winner = "";
    let score = -Infinity;

    Object.entries(totals).forEach(function (item) {
        if (item[1] > score) {
            score = item[1];
            winner = item[0];
        }
    });

    document.querySelector(".badge").innerHTML = winner
        ? `🏆 ${winner}<br>${score} Points`
        : "No Scores Yet";
}

function getRemainingRanking() {

    let ranking = players.map(player => ({
        name: player.name,
        total: player.total || 0
    }));

    ranking.sort((a, b) => b.total - a.total);
    ranking.shift(); /* remove leader */

    return ranking;
}

function updateRemainingUnderLeader() {

    let ranking = getRemainingRanking();
    const container = document.getElementById("remainingUnderLeader");

    container.innerHTML = "";

    ranking.forEach((player, index) => {
        container.insertAdjacentHTML("beforeend", `
            <div class="rank-row">
                <span class="rank-number">${index + 2}</span>
                <span class="rank-name">${player.name}</span>
                <span class="rank-points">${player.total} pts</span>
            </div>
        `);
    });
}
