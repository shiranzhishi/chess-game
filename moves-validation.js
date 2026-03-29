// 棋子移动规则和验证相关函数
function isValidMove(fromRow, fromCol, toRow, toCol, allowKingCapture = false) {
    // 不能移动到自己的棋子上或吃国王
    const targetPiece = window.board[toRow][toCol];
    if (targetPiece) {
        // 不能吃国王，除非是在检查将军状态
        if (!allowKingCapture && targetPiece.toLowerCase() === 'k') {
            return false;
        }
        // 不能移动到自己的棋子上
        if ((window.currentPlayer === 'white' && targetPiece === targetPiece.toUpperCase()) ||
            (window.currentPlayer === 'black' && targetPiece === targetPiece.toLowerCase())) {
            return false;
        }
    }

    const piece = window.board[fromRow][fromCol];
    // 简化版移动规则 - 实际游戏中需要实现完整规则
    let isBasicMoveValid = false;
    switch (piece.toLowerCase()) {
        case 'p': // 兵
            isBasicMoveValid = isValidPawnMove(fromRow, fromCol, toRow, toCol, piece === 'P');
            break;
        case 'r': // 车
            isBasicMoveValid = isValidRookMove(fromRow, fromCol, toRow, toCol);
            break;
        case 'n': // 马
            isBasicMoveValid = isValidKnightMove(fromRow, fromCol, toRow, toCol);
            break;
        case 'b': // 象
            isBasicMoveValid = isValidBishopMove(fromRow, fromCol, toRow, toCol);
            break;
        case 'q': // 后
            isBasicMoveValid = isValidRookMove(fromRow, fromCol, toRow, toCol) || isValidBishopMove(fromRow, fromCol, toRow, toCol);
            break;
        case 'k': // 王
            isBasicMoveValid = isValidKingMove(fromRow, fromCol, toRow, toCol);
            break;
        default:
            isBasicMoveValid = false;
            break;
    }

    if (!isBasicMoveValid) {
        return false;
    }

    // 模拟移动以检查是否导致自方将军
    const originalPiece = window.board[toRow][toCol];
    window.board[toRow][toCol] = piece;
    window.board[fromRow][fromCol] = null;
    // 临时更新国王位置（如果移动的是国王）
    let originalKingPosition = null;
    if (piece.toLowerCase() === 'k') {
        if (window.currentPlayer === 'white') {
            originalKingPosition = [...window.whiteKingPosition];
            window.whiteKingPosition = [toRow, toCol];
        } else {
            originalKingPosition = [...window.blackKingPosition];
            window.blackKingPosition = [toRow, toCol];
        }
    }

    // 检查移动后是否导致当前玩家被将军
    const selfInCheck = isKingInCheck(window.currentPlayer);

    // 恢复国王位置
    if (originalKingPosition) {
        if (window.currentPlayer === 'white') {
            window.whiteKingPosition = originalKingPosition;
        } else {
            window.blackKingPosition = originalKingPosition;
        }
    }

    // 恢复棋盘状态
    window.board[fromRow][fromCol] = piece;
    window.board[toRow][toCol] = originalPiece;

    if (selfInCheck) {
        return false;
    }

    return true;
}

// 各种棋子的移动规则实现
function isValidPawnMove(fromRow, fromCol, toRow, toCol, isWhite) {
    const direction = isWhite ? -1 : 1;
    const startRow = isWhite ? 6 : 1;

    // 常规移动和吃子逻辑
    const rowDiff = toRow - fromRow;
    const colDiff = Math.abs(toCol - fromCol);

    // 向前移动
    if (colDiff === 0) {
        if (rowDiff === direction && !window.board[toRow][toCol]) {
            return true;
        }
        // 起始位置可移动两格
        if (rowDiff === 2 * direction && fromRow === startRow &&
            !window.board[toRow][toCol] && !window.board[fromRow + direction][fromCol]) {
            return true;
        }
    }
    // 斜向吃子
    else if (colDiff === 1 && rowDiff === direction) {
        // 常规吃子
        if (window.board[toRow][toCol] && isEnemy(window.board[toRow][toCol], isWhite)) {
            return true;
        }
        // 吃过路兵
        if (!window.board[toRow][toCol] && window.lastEnPassantPawn) {
            if (window.lastEnPassantPawn.row === (toRow + (isWhite ? 1 : -1)) && window.lastEnPassantPawn.col === toCol &&
                window.lastEnPassantPawn.color !== (isWhite ? 'white' : 'black')) {
                return true;
            }
        }
    }
    return false;
}

function isValidRookMove(fromRow, fromCol, toRow, toCol) {
    // 车可以横向或纵向移动任意格，但不能斜着走
    if (fromRow !== toRow && fromCol !== toCol) return false;

    // 检查路径上是否有棋子阻挡
    if (fromRow === toRow) {
        const minCol = Math.min(fromCol, toCol);
        const maxCol = Math.max(fromCol, toCol);
        for (let col = minCol + 1; col < maxCol; col++) {
            if (window.board[fromRow][col]) return false;
        }
    } else if (fromCol === toCol) {
        const minRow = Math.min(fromRow, toRow);
        const maxRow = Math.max(fromRow, toRow);
        for (let row = minRow + 1; row < maxRow; row++) {
            if (window.board[row][fromCol]) return false;
        }
    }

    return true;
}

function isValidKnightMove(fromRow, fromCol, toRow, toCol) {
    // 马走日字
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
}

function isValidBishopMove(fromRow, fromCol, toRow, toCol) {
    // 象走斜线
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    if (rowDiff !== colDiff) return false;

    // 检查路径上是否有棋子阻挡
    const rowStep = toRow > fromRow ? 1 : -1;
    const colStep = toCol > fromCol ? 1 : -1;

    let currentRow = fromRow + rowStep;
    let currentCol = fromCol + colStep;

    // 修复循环条件，确保检查所有中间格子
    while (currentRow !== toRow) {
        if (currentRow < 0 || currentRow >= 8 || currentCol < 0 || currentCol >= 8 || window.board[currentRow][currentCol]) return false;
        currentRow += rowStep;
        currentCol += colStep;
    }

    return true;
}

function isValidKingMove(fromRow, fromCol, toRow, toCol) {
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);

    // 常规移动（一格任意方向）
    if (rowDiff <= 1 && colDiff <= 1) {
        return true;
    }

    // 王车易位（横向两格移动）
    if (rowDiff === 0 && colDiff === 2) {
        const isWhite = window.board[fromRow][fromCol] === 'K';
        const kingMoved = isWhite ? window.whiteKingMoved : window.blackKingMoved;
        if (kingMoved) return false;

        // 检查王是否处于被将军状态
        if (isKingInCheck(isWhite ? 'white' : 'black')) return false;

        // 短易位（右移两格）
        if (toCol > fromCol) {
            const rookCol = 7;
            const rookMoved = isWhite ? window.whiteRookHMoved : window.blackRookHMoved;
            if (rookMoved) return false;

            // 验证 rook 存在且路径清空
            if (window.board[fromRow][rookCol] !== (isWhite ? 'R' : 'r')) return false;
            if (window.board[fromRow][fromCol + 1] || window.board[fromRow][fromCol + 2]) return false;

            // 检查经过的格子是否被攻击
            if (isSquareAttacked(fromRow, fromCol + 1, isWhite ? 'white' : 'black') ||
                isSquareAttacked(fromRow, fromCol + 2, isWhite ? 'white' : 'black')) return false;

            return true;
        }
        // 长易位（左移两格）
        else {
            const rookCol = 0;
            const rookMoved = isWhite ? window.whiteRookAMoved : window.blackRookAMoved;
            if (rookMoved) return false;

            // 验证 rook 存在且路径清空
            if (window.board[fromRow][rookCol] !== (isWhite ? 'R' : 'r')) return false;
            if (window.board[fromRow][fromCol - 1] || window.board[fromRow][fromCol - 2] || window.board[fromRow][fromCol - 3]) return false;

            // 检查经过的格子是否被攻击
            if (isSquareAttacked(fromRow, fromCol - 1, isWhite ? 'white' : 'black') ||
                isSquareAttacked(fromRow, fromCol - 2, isWhite ? 'white' : 'black')) return false;

            return true;
        }
    }

    return false;
}

// 判断是否为敌方棋子
function isEnemy(piece, isWhite) {
    if (!piece) return false;
    return (isWhite && piece === piece.toLowerCase()) || (!isWhite && piece === piece.toUpperCase());
}