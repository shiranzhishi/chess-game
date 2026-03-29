// 游戏规则和状态检查函数
function isKingInCheck(color) {
    const [kingRow, kingCol] = color === 'white' ? window.whiteKingPosition : window.blackKingPosition;
    return isSquareAttacked(kingRow, kingCol, color);
}

function isSquareAttacked(row, col, color) {
    const opponentColor = color === 'white' ? 'black' : 'white';

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = window.board[r][c];
            if (piece && ((opponentColor === 'white' && piece === piece.toUpperCase()) ||
                (opponentColor === 'black' && piece === piece.toLowerCase()))) {
                const originalPlayer = window.currentPlayer;
                window.currentPlayer = opponentColor;
                const canAttack = isValidMove(r, c, row, col, true);
                window.currentPlayer = originalPlayer;
                if (canAttack) {
                    return true;
                }
            }
        }
    }
    return false;
}

function isCheckmate(color) {
    if (!isKingInCheck(color)) return false;

    // 检查其他棋子是否能通过移动解除将军
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = window.board[row][col];
            if (!piece) continue;

            // 跳过敌方棋子
            if (
                (color === 'white' && piece === piece.toLowerCase()) ||
                (color === 'black' && piece === piece.toUpperCase())) {
                continue;
            }

            // 尝试该棋子的所有可能移动
            for (let targetRow = 0; targetRow < 8; targetRow++) {
                for (let targetCol = 0; targetCol < 8; targetCol++) {
                    if (row === targetRow && col === targetCol) continue;

                    // 检查移动是否合法
                    if (isValidMove(row, col, targetRow, targetCol)) {
                        const originalPiece = window.board[targetRow][targetCol];
                        const originalKingPos = color === 'white' ? [...window.whiteKingPosition] : [...window.blackKingPosition];
                        const movedPiece = window.board[row][col];

                        // 模拟移动
                        window.board[row][col] = null;
                        window.board[targetRow][targetCol] = movedPiece;
                        if (movedPiece.toLowerCase() === 'k') {
                            if (color === 'white') {
                                window.whiteKingPosition = [targetRow, targetCol];
                            } else {
                                window.blackKingPosition = [targetRow, targetCol];
                            }
                        }

                        // 检查移动后是否解除将军
                        const stillInCheck = isKingInCheck(color);

                        // 恢复状态
                        window.board[row][col] = movedPiece;
                        window.board[targetRow][targetCol] = originalPiece;
                        if (movedPiece.toLowerCase() === 'k') {
                            if (color === 'white') {
                                window.whiteKingPosition = originalKingPos;
                            } else {
                                window.blackKingPosition = originalKingPos;
                            }
                        }

                        if (!stillInCheck) return false;
                    }
                }
            }
        }
    }

    return true; // 无法逃脱，将死
}