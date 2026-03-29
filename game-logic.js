// 游戏核心逻辑函数
function initializeBoard() {
    window.board = Array(8).fill().map(() => Array(8).fill(null));
    // 设置黑方棋子
    window.board[0] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    window.board[1] = Array(8).fill('p');
    // 设置白方棋子
    window.board[6] = Array(8).fill('P');
    window.board[7] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
    window.whiteKingPosition = [7, 4];
    window.blackKingPosition = [0, 4];
    window.gameOver = false;
    renderBoard();
}

function resetGame() {
    window.board = Array(8).fill().map(() => Array(8).fill(null));
    window.currentPlayer = 'white';
    window.pendingPromotion = null;
    window.whiteCastlingPerformed = false;
    window.blackCastlingPerformed = false;
    window.lastEnPassantPawn = null;
    window.whiteKingMoved = false;
    window.blackKingMoved = false;
    window.whiteRookAMoved = false;
    window.whiteRookHMoved = false;
    window.blackRookAMoved = false;
    window.blackRookHMoved = false;
    renderBoard();
}

function movePiece(fromRow, fromCol, toRow, toCol) {
    const piece = window.board[fromRow][fromCol];
    const isWhite = piece === piece.toUpperCase();
    let enPassantCapture = false;

    // 处理吃过路兵
    if (piece.toLowerCase() === 'p' && Math.abs(fromCol - toCol) === 1 && !window.board[toRow][toCol] && window.lastEnPassantPawn &&
        toCol === window.lastEnPassantPawn.col && toRow === window.lastEnPassantPawn.row + (isWhite ? -1 : 1)) {
        window.board[window.lastEnPassantPawn.row][window.lastEnPassantPawn.col] = null;
        enPassantCapture = true;
        window.lastEnPassantPawn = null;
    }

    // 移动棋子
    window.board[toRow][toCol] = piece;
    window.board[fromRow][fromCol] = null;

    // 设置或重置吃过路兵标记
    if (piece.toLowerCase() === 'p') {
        const rowDiff = Math.abs(toRow - fromRow);
        if (rowDiff === 2) {
            // 记录两格移动的过路兵位置
            window.lastEnPassantPawn = {
                row: toRow,
                col: toCol,
                color: isWhite ? 'white' : 'black'
            };
        } else if (!enPassantCapture) {
            window.lastEnPassantPawn = null;
        }
    } else {
        window.lastEnPassantPawn = null;
    }

    // 检查当前玩家是否已执行过王车易位
    const hasChanged = (isWhite && window.whiteCastlingPerformed) || (!isWhite && window.blackCastlingPerformed);
    // 王车易位时移动车
    if ((piece === 'K' || piece === 'k') && Math.abs(toCol - fromCol) === 2 && !hasChanged) {
        // 显示确认弹窗
        const confirmMessage = isWhite ? '白方是否执行王车易位？' : '黑方是否执行王车易位？';
        if (confirm(confirmMessage)) {
            // 标记当前玩家已执行王车易位
            if (isWhite) window.whiteCastlingPerformed = true;
            else window.blackCastlingPerformed = true;

            const row = fromRow;

            // 短易位（王右移两格）
            if (toCol > fromCol) {
                // 移动h线车到王侧
                window.board[row][7] = null;
                window.board[row][toCol - 1] = isWhite ? 'R' : 'r';
                // 更新车移动状态
                if (isWhite) window.whiteRookHMoved = true;
                else window.blackRookHMoved = true;
            }
            // 长易位（王左移两格）
            else {
                // 移动a线车到王侧
                window.board[row][0] = null;
                window.board[row][toCol + 1] = isWhite ? 'R' : 'r';
                // 更新车移动状态
                if (isWhite) window.whiteRookAMoved = true;
                else window.blackRookAMoved = true;
            }
        }
    }

    // 更新国王位置
    if (piece === 'K') {
        window.whiteKingPosition = [toRow, toCol];
        window.whiteKingMoved = true;
    } else if (piece === 'k') {
        window.blackKingPosition = [toRow, toCol];
        window.blackKingMoved = true;
    }

    // 更新车移动状态
    if (piece.toLowerCase() === 'r') {
        if (isWhite) {
            if (fromCol === 0) window.whiteRookAMoved = true;
            if (fromCol === 7) window.whiteRookHMoved = true;
        } else {
            if (fromCol === 0) window.blackRookAMoved = true;
            if (fromCol === 7) window.blackRookHMoved = true;
        }
    }

    renderBoard();

    // 检查是否将死
    const opponentColor = window.currentPlayer === 'white' ? 'black' : 'white';
    if (isCheckmate(opponentColor)) {
        document.querySelector('.status').textContent = `${window.currentPlayer === 'white' ? '白' : '黑'}方将死！游戏结束`;
        window.gameOver = true;
        return;
    }

    // 检查是否将军
    if (isKingInCheck(opponentColor)) {
        document.querySelector('.status').textContent = `轮到${opponentColor === 'white' ? '白' : '黑'}方下棋 (将军)`;
    }

    // 检查兵升变条件
    if ((piece === 'P' && toRow === 0) || (piece === 'p' && toRow === 7)) {
        const isWhite = piece === 'P';
        if (!isWhite) { // AI黑棋升变，随机选择
            const pieces = ['queen', 'rook', 'bishop', 'knight'];
            const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
            window.board[toRow][toCol] = randomPiece.charAt(0).toLowerCase();
            renderBoard();
            // 检查是否将军
            if (isKingInCheck(opponentColor)) {
                document.querySelector('.status').textContent = `轮到${opponentColor === 'white' ? '白' : '黑'}方下棋 (将军)`;
            }
        } else { // 玩家白棋升变，显示弹窗
            window.pendingPromotion = {
                position: { row: toRow, col: toCol },
                isWhite: true
            };
            showPromotionModal();
            return; // 升变完成前不切换玩家
        }
    }
}

function switchPlayer() {
    window.currentPlayer = window.currentPlayer === 'white' ? 'black' : 'white';

    // 仅在当前玩家与设置en passant的玩家相同时重置，确保机会只持续一回合
    if (window.lastEnPassantPawn && window.lastEnPassantPawn.color === window.currentPlayer) {
        window.lastEnPassantPawn = null;
    }
    const checkStatus = isKingInCheck(window.currentPlayer) ? ' (将军)' : '';
    document.querySelector('.status').textContent = `轮到${window.currentPlayer === 'white' ? '白' : '黑'}方下棋${checkStatus}`;
    // AI自动走棋（黑方）
    if (window.currentPlayer === 'black' && !window.gameOver) {
        setTimeout(makeAIMove, 10);
    }
}

function showPromotionModal() {
    document.getElementById('promotion-modal').style.display = 'flex';
}

function handlePromotion(selectedPiece) {
    if (!window.pendingPromotion) return;

    const { row, col } = window.pendingPromotion.position;
    const newPiece = {
        queen: window.pendingPromotion.isWhite ? 'Q' : 'q',
        rook: window.pendingPromotion.isWhite ? 'R' : 'r',
        bishop: window.pendingPromotion.isWhite ? 'B' : 'b',
        knight: window.pendingPromotion.isWhite ? 'N' : 'n'
    }[selectedPiece];

    document.getElementById('promotion-modal').style.display = 'none';
    window.board[row][col] = newPiece;
    window.pendingPromotion = null;

    renderBoard();
    switchPlayer();
}