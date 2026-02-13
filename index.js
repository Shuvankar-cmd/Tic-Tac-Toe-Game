const cells = document.querySelectorAll(".cell");
const statusText = document.querySelector("#statusText");
const restartBtn = document.querySelector("#restartBtn");
const modeSelect = document.querySelector("#mode");

const winConditions = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

let options = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let running = false;
let vsBot = false;

initializeGame();

function initializeGame(){
    cells.forEach(cell => cell.addEventListener("click", cellClicked));
    restartBtn.addEventListener("click", restartGame);
    modeSelect.addEventListener("change", changeMode);

    statusText.textContent = `${currentPlayer}'s turn`;
    running = true;
}

function changeMode(){
    vsBot = modeSelect.value === "bot";
    restartGame();
}

function cellClicked(){
    const index = this.getAttribute("cellIndex");

    if(options[index] !== "" || !running) return;

    updateCell(this, index);
    checkWinner();

    if(running && vsBot && currentPlayer === "O"){
        setTimeout(botMove, 300);
    }
}

function updateCell(cell, index){
    options[index] = currentPlayer;
    cell.textContent = currentPlayer;
}

function changePlayer(){
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `${currentPlayer}'s turn`;
}

function checkWinner(){
    let winner = getWinner(options);

    if(winner){
        statusText.textContent = `${winner} wins!`;
        running = false;
    }
    else if(!options.includes("")){
        statusText.textContent = "Draw!";
        running = false;
    }
    else{
        changePlayer();
    }
}

/* ---------- UNBEATABLE BOT ---------- */

function botMove(){
    let bestScore = -Infinity;
    let move;

    for(let i = 0; i < options.length; i++){
        if(options[i] === ""){
            options[i] = "O";
            let score = minimax(options, 0, false);
            options[i] = "";

            if(score > bestScore){
                bestScore = score;
                move = i;
            }
        }
    }

    updateCell(cells[move], move);
    checkWinner();
}

function minimax(board, depth, isMaximizing){
    let result = getWinner(board);

    if(result !== null){
        const scores = {
            "O": 10,
            "X": -10,
            "draw": 0
        };
        return scores[result];
    }

    if(isMaximizing){
        let bestScore = -Infinity;

        for(let i = 0; i < board.length; i++){
            if(board[i] === ""){
                board[i] = "O";
                let score = minimax(board, depth + 1, false);
                board[i] = "";
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore - depth; // prefer faster win
    }
    else{
        let bestScore = Infinity;

        for(let i = 0; i < board.length; i++){
            if(board[i] === ""){
                board[i] = "X";
                let score = minimax(board, depth + 1, true);
                board[i] = "";
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore + depth; // prefer slower loss
    }
}

function getWinner(board){
    for(let condition of winConditions){
        const [a,b,c] = condition;

        if(board[a] && board[a] === board[b] && board[b] === board[c]){
            return board[a];
        }
    }

    if(!board.includes("")) return "draw";

    return null;
}

/* ---------- RESTART ---------- */

function restartGame(){
    currentPlayer = "X";
    options = ["", "", "", "", "", "", "", "", ""];
    statusText.textContent = `${currentPlayer}'s turn`;
    cells.forEach(cell => cell.textContent = "");
    running = true;
}
