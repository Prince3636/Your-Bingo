const BINGO_SIZE = 5;

export const generateBotBoard = () => {
    const numbers = Array.from({ length: 25 }, (_, i) => i + 1);
    // Fisher-Yates shuffle
    for (let i = numbers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }

    const board = [];
    for (let i = 0; i < BINGO_SIZE; i++) {
        const row = [];
        for (let j = 0; j < BINGO_SIZE; j++) {
            row.push({ number: numbers[i * BINGO_SIZE + j], marked: false });
        }
        board.push(row);
    }
    return board;
};


export const countBingos = (board) => {
    const size = board.length;
    let bingoCount = 0;

    // Check rows
    for (let i = 0; i < size; i++) {
        if (board[i].every(cell => cell.marked)) {
            bingoCount++;
        }
    }

    // Check columns
    for (let i = 0; i < size; i++) {
        let allMarked = true;
        for (let j = 0; j < size; j++) {
            if (!board[j][i].marked) {
                allMarked = false;
                break;
            }
        }
        if (allMarked) {
            bingoCount++;
        }
    }

    // Check diagonal (top-left to bottom-right)
    let diag1Marked = true;
    for (let i = 0; i < size; i++) {
        if (!board[i][i].marked) {
            diag1Marked = false;
            break;
        }
    }
    if (diag1Marked) {
        bingoCount++;
    }

    // Check diagonal (top-right to bottom-left)
    let diag2Marked = true;
    for (let i = 0; i < size; i++) {
        if (!board[i][size - 1 - i].marked) {
            diag2Marked = false;
            break;
        }
    }
    if (diag2Marked) {
        bingoCount++;
    }

    return bingoCount;
};
