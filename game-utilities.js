// 游戏辅助函数和工具方法
function checkForValidMoves(playerColor) {
    for (let fromRow = 0; fromRow < 8; fromRow++) {
        for (let fromCol = 0; fromCol < 8; fromCol++) {
            const piece = window.board[fromRow][fromCol];
            if (piece && ((playerColor === 'white' && piece === piece.toUpperCase()) || 
                (playerColor === 'black' && piece === piece.toLowerCase()))) {
                for (let toRow = 0; toRow < 8; toRow++) {
                    for (let toCol = 0; toCol < 8; toCol++) {
                        if (isValidMove(fromRow, fromCol, toRow, toCol)) {
                            return true;
                        }
                    }
                }
            }
        }
    }
    return false;
}

function isEnemy(piece, isWhite) {
    if (!piece) return false;
    return (isWhite && piece === piece.toLowerCase()) || (!isWhite && piece === piece.toUpperCase());
}