/********************************************
 PLAYER MANAGEMENT
********************************************/

function addPlayer() {

    let input = document.getElementById("playerName");
    let name = input.value.trim();

    if (!name) {
        alert("Enter player name");
        return;
    }

    if (players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        alert("Player already exists");
        return;
    }

    players.push({
        name: name,
        color: playerColors[players.length % playerColors.length]
    });

    input.value = "";

    refreshPlayerUI();
    restoreRounds();
}

function removePlayer(name) {

    if (!confirm("Remove " + name + "?")) return;

    players = players.filter(p => p.name !== name);

    refreshPlayerUI();
}

function editPlayerName(oldName) {

    const entered = prompt("Enter new name for " + oldName + ":");

    if (entered === null) return; /* cancelled */

    const newName = entered.trim();

    if (!newName) {
        alert("Name cannot be empty");
        return;
    }

    if (players.some(p => p.name.toLowerCase() === newName.toLowerCase())) {
        alert("A player with this name already exists");
        return;
    }

    players = players.map(p =>
        p.name === oldName ? { ...p, name: newName } : p
    );

    const totalCell = document.getElementById("total-" + oldName);
    if (totalCell) totalCell.id = "total-" + newName;

    document.querySelectorAll(`input[data-player="${oldName}"]`)
        .forEach(input => { input.dataset.player = newName; });

    rounds.forEach(r => {
        if (r.scores[oldName] !== undefined) {
            r.scores[newName] = r.scores[oldName];
            delete r.scores[oldName];
        }
    });

    partners = partners.map(p => p === oldName ? newName : p);

    refreshPlayerUI();
    restoreRounds();
    calculateTotals();
    saveGame();

    alert("Player name updated successfully.");
}

function refreshPlayerUI() {
    buildTableHeader();
    buildTotalRow();
    updateBidderDropdown();
    updateStatistics();
    refreshPartnerDropdowns();
}

function buildTableHeader() {

    const header = document.getElementById("headerRow");

    header.innerHTML = `<th>Round</th>`;

    players.forEach(function (player) {
        header.insertAdjacentHTML("beforeend", `
            <th style="background:${player.color}">
                ${player.name}
                <br>
                <button class="edit-btn" data-player="${player.name}">✎ Edit</button>
                <button class="remove-btn" data-player="${player.name}">✖ Remove</button>
            </th>
        `);
    });
}

function buildTotalRow() {

    const row = document.getElementById("totalRow");

    row.innerHTML = `<td>Total</td>`;

    players.forEach(function (player) {
        row.insertAdjacentHTML("beforeend",
            `<td id="total-${player.name}">0</td>`);
    });
}

function updateBidderDropdown() {

    const box = document.getElementById("highestBidder");

    box.innerHTML = `<option value="">Select Player</option>`;

    players.forEach(function (player) {
        box.insertAdjacentHTML("beforeend",
            `<option value="${player.name}">${player.name}</option>`);
    });
}
