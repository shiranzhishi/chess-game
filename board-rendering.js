// 棋盘渲染和用户交互相关函数
function renderBoard() {
    const chessboard = document.getElementById('chessboard');
    chessboard.innerHTML = '';
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.classList.add('square', (row + col) % 2 === 0 ? 'white' : 'black');
            square.dataset.row = row;
            square.dataset.col = col;

            const piece = window.board[row][col];
            if (piece) {
                square.innerHTML = getPieceSymbol(piece);
                square.classList.add('piece');
            }

            square.addEventListener('click', () => handleSquareClick(row, col));
            chessboard.appendChild(square);
        }
    }
}

// 获取棋子符号
function getPieceSymbol(piece) {
    const symbols = {
        'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
        'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'
    };
    return symbols[piece] || '';
}

// 处理棋盘点击
function handleSquareClick(row, col) {
    if (window.gameOver) return;
    const piece = window.board[row][col];

    // 如果点击了当前玩家的棋子(只考虑白棋)
    if (piece && ((window.currentPlayer === 'white' && piece === piece.toUpperCase()))) {
        selectPiece(row, col);
        return;
    }

    // 如果已经选择了棋子且点击了目标位置
    if (window.selectedSquare) {
        const [selectedRow, selectedCol] = window.selectedSquare;
        if (isValidMove(selectedRow, selectedCol, row, col)) {
            movePiece(selectedRow, selectedCol, row, col);
            if (!window.gameOver && !window.pendingPromotion) {
                switchPlayer();
            }
        }
        deselectPiece();
    }
}

// 选择棋子
function selectPiece(row, col) {
    deselectPiece();
    window.selectedSquare = [row, col];
    const square = document.querySelector(`.square[data-row="${row}"][data-col="${col}"]`);
    square.classList.add('selected');
    highlightValidMoves(row, col);
}

// 取消选择棋子
function deselectPiece() {
    if (window.selectedSquare) {
        const [row, col] = window.selectedSquare;
        const square = document.querySelector(`.square[data-row="${row}"][data-col="${col}"]`);
        if (square) square.classList.remove('selected');
        window.selectedSquare = null;
    }
    removeHighlights();
}

// 高亮有效移动
function highlightValidMoves(row, col) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (isValidMove(row, col, r, c)) {
                const square = document.querySelector(`.square[data-row="${r}"][data-col="${c}"]`);
                square.classList.add('valid-move');
            }
        }
    }
}

// 移除高亮
function removeHighlights() {
    document.querySelectorAll('.valid-move').forEach(square => {
        square.classList.remove('valid-move');
    });
}