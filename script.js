
const startScreen = document.getElementById('startScreen');
const modeScreen = document.getElementById('modeScreen');
const gameScreen = document.getElementById('gameScreen');

const playBtn = document.getElementById('playBtn');
const friendBtn = document.getElementById('friendBtn');
const computerBtn = document.getElementById('computerBtn');
const backToStart = document.getElementById('backToStart');
const backToMode = document.getElementById('backToMode');

const boxes = document.querySelectorAll('.box');
const msgContainer = document.querySelector('.msg-container');
const msg = document.getElementById('msg');
const resetButton = document.querySelector('.reset-btn');
const newGameButton = document.querySelector('.newgame-btn');


let gameNumber = 1;
let currentHuman = 'X';
let currentAI = 'O';
let isHumanTurn = true;
let board = Array(9).fill('');
let moveCount = 0;
let isVsComputer = false;
let gameOver = false;
let player1Symbol = 'X';
let player2Symbol = 'O';
let isPlayer1Turn = true;
let player1Score = 0;
let player2Score = 0;
let humanScore = 0;
let aiScore = 0;

const player1ScoreEl = document.getElementById('player1Score');
const player2ScoreEl = document.getElementById('player2Score');
const turnIndicator = document.getElementById('turnIndicator');


const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];


playBtn.onclick = () => {
    startScreen.classList.add('hide');
    modeScreen.classList.remove('hide');
};

backToStart.onclick = () => {
    modeScreen.classList.add('hide');
    startScreen.classList.remove('hide');
};

backToMode.onclick = () => {
    stopGame();

    gameNumber = 1;
    player1Score = player2Score = humanScore = aiScore = 0;

    gameScreen.classList.add('hide');
    modeScreen.classList.remove('hide');
};


friendBtn.onclick = () => {
    isVsComputer = false;
    startGame();
};

computerBtn.onclick = () => {
    isVsComputer = true;
    startGame();
};


function startGame() {
    modeScreen.classList.add('hide');
    gameScreen.classList.remove('hide');

    if (isVsComputer) {
        player1ScoreEl.innerText = `You: ${humanScore}`;
        player2ScoreEl.innerText = `Computer: ${aiScore}`;
    } else {
        player1ScoreEl.innerText = `Player 1: ${player1Score}`;
        player2ScoreEl.innerText = `Player 2: ${player2Score}`;
    }

    resetBoard();
}


function stopGame() {
    gameOver = true;
}


function resetBoard() {
    board = Array(9).fill('');
    moveCount = 0;
    gameOver = false;
    msgContainer.classList.add('hide');

    
    if (gameNumber % 2 === 1) {
        
        player1Symbol = 'X';
        player2Symbol = 'O';
        isPlayer1Turn = true;

        currentHuman = 'X';
        currentAI = 'O';
        isHumanTurn = true;
    } else {
       
        player1Symbol = 'O';
        player2Symbol = 'X';
        isPlayer1Turn = false;

        currentHuman = 'O';
        currentAI = 'X';
        isHumanTurn = false;
    }

    boxes.forEach(box => {
        box.innerText = '';
        box.disabled = false;
    });

    
    if (isVsComputer && !isHumanTurn) {
        setTimeout(aiMove, 400);
    }
    updateTurnIndicator();
}

function updateTurnIndicator() {
    if (gameOver) return;

    if (isVsComputer) {
        if (isHumanTurn) {
            turnIndicator.innerText = `Your turn (${currentHuman})`;
        } else {
            turnIndicator.innerText = `Computer's turn (${currentAI})`;
        }
    } else {
        if (isPlayer1Turn) {
            turnIndicator.innerText = `Player 1's turn (${player1Symbol})`;
        } else {
            turnIndicator.innerText = `Player 2's turn (${player2Symbol})`;
        }
    }
}




boxes.forEach((box, index) => {
    box.addEventListener('click', () => {
        if (gameOver || board[index] !== '') return;

       
        if (isVsComputer) {
            if (!isHumanTurn) return;

            makeMove(index, currentHuman);

            if (!gameOver) {
                setTimeout(aiMove, 400);
            }
        }
       
        else {
            const symbol = isPlayer1Turn ? player1Symbol : player2Symbol;
            makeMove(index, symbol);
        }

    });
});



function makeMove(index, player) {
    board[index] = player;
    boxes[index].innerText = player;
    boxes[index].disabled = true;
    moveCount++;

    if (checkWinner(player)) {
        if (isVsComputer) {
            if (player === currentHuman) {
                humanScore++;
            } else {
                aiScore++;
            }

            player1ScoreEl.innerText = `You: ${humanScore}`;
            player2ScoreEl.innerText = `Computer: ${aiScore}`;

            endRound(player === currentHuman ? "You win!" : "Computer wins!");
        } else {
            if (player === player1Symbol) {
                player1Score++;
            } else {
                player2Score++;
            }

            player1ScoreEl.innerText = `Player 1: ${player1Score}`;
            player2ScoreEl.innerText = `Player 2: ${player2Score}`;

            endRound(player === player1Symbol ? "Player 1 wins!" : "Player 2 wins!");
        }
        return;
    }

    if (moveCount === 9) {
        endRound("It's a tie!");
        return;
    }

    
    if (isVsComputer) {
        isHumanTurn = !isHumanTurn;
    } else {
        isPlayer1Turn = !isPlayer1Turn;
    }

    updateTurnIndicator(); 
}





function endRound(message) {
    gameOver = true;
    msg.innerText = message;
    msgContainer.classList.remove('hide');

    setTimeout(() => {
        gameNumber++;
        resetBoard();
    }, 1300);
}




function checkWinner(player) {
    return winPatterns.some(pattern =>
        pattern.every(i => board[i] === player)
    );
}


function aiMove() {
    let bestScore = -Infinity;
    let bestMove = null;

    for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
            board[i] = currentAI;
            let score = minimax(board, 0, false);
            board[i] = '';
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    if (bestMove !== null) {
        makeMove(bestMove, currentAI);
    }
    updateTurnIndicator();
}


function minimax(boardState, depth, isMaximizing) {
    if (checkWinnerFor(boardState, currentAI)) return 10 - depth;
    if (checkWinnerFor(boardState, currentHuman)) return depth - 10;
    if (!boardState.includes('')) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === '') {
                boardState[i] = currentAI;
                bestScore = Math.max(
                    bestScore,
                    minimax(boardState, depth + 1, false)
                );
                boardState[i] = '';
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === '') {
                boardState[i] = currentHuman;
                bestScore = Math.min(
                    bestScore,
                    minimax(boardState, depth + 1, true)
                );
                boardState[i] = '';
            }
        }
        return bestScore;
    }
}

function checkWinnerFor(boardState, player) {
    return winPatterns.some(pattern =>
        pattern.every(i => boardState[i] === player)
    );
}


function startFreshGame() {
    
    gameNumber = 1;
    player1Score = 0;
    player2Score = 0;
    humanScore = 0;
    aiScore = 0;

    
    player1Symbol = 'X';
    player2Symbol = 'O';
    currentHuman = 'X';
    currentAI = 'O';

    isPlayer1Turn = true;
    isHumanTurn = true;

    
    if (isVsComputer) {
        player1ScoreEl.innerText = `You: 0`;
        player2ScoreEl.innerText = `Computer: 0`;
    } else {
        player1ScoreEl.innerText = `Player 1: 0`;
        player2ScoreEl.innerText = `Player 2: 0`;
    }

    resetBoard();
}


resetButton.onclick = resetBoard;
newGameButton.onclick = startFreshGame;

