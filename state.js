/********************************************
 STATE + SETTINGS
 (shared by every other file)
********************************************/

let players = [];
let rounds = [];
let roundCount = 0;
let currentRound = null;

let partners = [];
let partnerCards = [];

/* Prevents Bidder Won/Lost from being used twice */
let roundLocked = true;

const STORAGE_KEY = "kariNiTiri";

/* Change passwords here */
const UNDO_PASSWORD = "Innocent mistake";
const RESET_PASSWORD = "Restart";

const playerColors = [
    "#3498db", "#2ecc71", "#9b59b6", "#f39c12",
    "#e74c3c", "#16a085", "#d35400", "#34495e"
];
