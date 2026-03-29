// AI走棋逻辑函数
function makeAIMove() {
    if (window.gameOver) return;

    // 棋子价值评估系统
    const PIECE_VALUES = {
        'q': 900, 'r': 500, 'b': 300, 'n': 300, 'p': 100, 'k': 0
    };

    // 位置评分表
    const POSITION_SCORES = {
        'p': [
            [0, 0, 0, 0, 0, 0, 0, 0],
            [5, 10, 10, -20, -20, 10, 10, 5],
            [5, -5, -10, 0, 0, -10, -5, 5],
            [0, 0, 0, 20, 20, 0, 0, 0],
            [5, 5, 10, 25, 25, 10, 5, 5],
            [10, 10, 20, 30, 30, 20, 10, 10],
            [50, 50, 50, 50, 50, 50, 50, 50],
            [0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'n': [
            [-50, -40, -30, -30, -30, -30, -40, -50],
            [-40, -20, 0, 5, 5, 0, -20, -40],
            [-30, 5, 10, 15, 15, 10, 5, -30],
            [-30, 0, 15, 20, 20, 15, 0, -30],
            [-30, 5, 15, 20, 20, 15, 5, -30],
            [-30, 0, 10, 15, 15, 10, 0, -30],
            [-40, -20, 0, 0, 0, 0, -20, -40],
            [-50, -40, -30, -30, -30, -30, -40, -50]
        ],
        'b': [
            [-20, -10, -10, -10, -10, -10, -10, -20],
            [-10, 5, 0, 0, 0, 0, 5, -10],
            [-10, 10, 10, 10, 10, 10, 10, -10],
            [-10, 0, 10, 10, 10, 10, 0, -10],
            [-10, 5, 5, 10, 10, 5, 5, -10],
            [-10, 0, 5, 10, 10, 5, 0, -10],
            [-10, 0, 0, 0, 0, 0, 0, -10],
            [-20, -10, -10, -10, -10, -10, -10, -20]
        ],
        'r': [
            [0, 0, 0, 5, 5, 0, 0, 0],
            [-5, 0, 0, 0, 0, 0, 0, -5],
            [-5, 0, 0, 0, 0, 0, 0, -5],
            [-5, 0, 0, 0, 0, 0, 0, -5],
            [-5, 0, 0, 0, 0, 0, 0, -5],
            [-5, 0, 0, 0, 0, 0, 0, -5],
            [5, 10, 10, 10, 10, 10, 10, 5],
            [0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'q': [
            [-20, -10, -10, -5, -5, -10, -10, -20],
            [-10, 0, 5, 0, 0, 0, 0, -10],
            [-10, 5, 5, 5, 5, 5, 0, -10],
            [-5, 0, 5, 5, 5, 5, 0, -5],
            [0, 0, 5, 5, 5, 5, 0, -5],
            [-10, 0, 5, 5, 5, 5, 0, -10],
            [-10, 0, 0, 0, 0, 0, 0, -10],
            [-20, -10, -10, -5, -5, -10, -10, -20]
        ]
    };

    // Minimax算法实现
    function minimax(depth, maxDepth, isMaximizingPlayer, alpha, beta) {
        // 到达搜索深度或游戏结束时返回评估值
        if (depth === maxDepth || window.gameOver) {
            return evaluateBoard('black'); // 始终从AI（黑方）视角评估
        }

        // 收集所有合法移动
        const moves = generateAllValidMoves(isMaximizingPlayer ? 'black' : 'white');
        if (moves.length === 0) {
            // 没有合法移动，检查是否被将死
            return isKingInCheck(isMaximizingPlayer ? 'black' : 'white') ? -Infinity : 0;
        }

        if (isMaximizingPlayer) {
            let maxScore = -Infinity;
            for (const move of moves) {
                // 模拟移动
                const moveData = simulateMove(move);
                // 计算当前移动的吃子评分
                const tempBoard = JSON.parse(JSON.stringify(window.board));
                const isWhite = move.piece === move.piece.toUpperCase();
                const captureScore = calculateCaptureScore(
                    move.piece, move.fromRow, move.fromCol, move.toRow, move.toCol,
                    isWhite, tempBoard
                );
                // 递归调用minimax
                const score = captureScore + minimax(depth + 1, maxDepth, false, alpha, beta);
                // 撤销移动
                undoMove(move, moveData);

                maxScore = Math.max(maxScore, score);
                alpha = Math.max(alpha, score);
                // Alpha-beta剪枝
                if (beta <= alpha) break;
            }
            return maxScore;
        } else {
            let minScore = Infinity;
            for (const move of moves) {
                // 模拟移动
                const moveData = simulateMove(move);
                // 计算当前移动的吃子评分
                const tempBoard = JSON.parse(JSON.stringify(window.board));
                const isWhite = move.piece === move.piece.toUpperCase();
                const captureScore = calculateCaptureScore(
                    move.piece, move.fromRow, move.fromCol, move.toRow, move.toCol,
                    isWhite, tempBoard
                );
                // 递归调用minimax
                const score = captureScore + minimax(depth + 1, maxDepth, true, alpha, beta);
                // 撤销移动
                undoMove(move, moveData);

                minScore = Math.min(minScore, score);
                beta = Math.min(beta, score);
                // Alpha-beta剪枝
                if (beta <= alpha) break;
            }
            return minScore;
        }
    }

    // 生成所有合法移动
    function generateAllValidMoves(color) {
        const moves = [];
        const originalCurrentPlayer = window.currentPlayer;
        window.currentPlayer = color;
        for (let fromRow = 0; fromRow < 8; fromRow++) {
            for (let fromCol = 0; fromCol < 8; fromCol++) {
                const piece = window.board[fromRow][fromCol];
                if (piece && ((color === 'white' && piece === piece.toUpperCase()) ||
                    (color === 'black' && piece === piece.toLowerCase()))) {
                    for (let toRow = 0; toRow < 8; toRow++) {
                        for (let toCol = 0; toCol < 8; toCol++) {
                            if (isValidMove(fromRow, fromCol, toRow, toCol)) {
                                moves.push({ fromRow, fromCol, toRow, toCol, piece });
                            }
                        }
                    }
                }
            }
        }
        window.currentPlayer = originalCurrentPlayer;
        return moves;
    }

    // 模拟移动并返回移动前的数据用于撤销
    function simulateMove(move) {
        const { fromRow, fromCol, toRow, toCol, piece } = move;
        const capturedPiece = window.board[toRow][toCol];
        const originalKingPos = piece.toLowerCase() === 'k' ? 
            (piece === 'K' ? [...window.whiteKingPosition] : [...window.blackKingPosition]) : null;

        // 执行移动
        window.board[fromRow][fromCol] = null;
        window.board[toRow][toCol] = piece;

        // 更新国王位置
        if (originalKingPos) {
            if (piece === 'K') {
                window.whiteKingPosition = [toRow, toCol];
            } else {
                window.blackKingPosition = [toRow, toCol];
            }
        }

        return { capturedPiece, originalKingPos };
    }

    // 撤销移动
    function undoMove(move, moveData) {
        const { fromRow, fromCol, toRow, toCol, piece } = move;
        const { capturedPiece, originalKingPos } = moveData;

        // 恢复棋子
        window.board[fromRow][fromCol] = piece;
        window.board[toRow][toCol] = capturedPiece;

        // 恢复国王位置
        if (originalKingPos) {
            if (piece === 'K') {
                window.whiteKingPosition = originalKingPos;
            } else {
                window.blackKingPosition = originalKingPos;
            }
        }
    }

    // 评估当前棋盘状态
    function calculateCaptureScore(piece, fromRow, fromCol, toRow, toCol, isWhite, tempBoard) {
        const PIECE_VALUES = {
            'q': 900, 'r': 500, 'b': 300, 'n': 300, 'p': 100, 'k': 0
        };
        let score = 0;
        const targetPiece = tempBoard[toRow][toCol];
        if (!targetPiece) return 0;
    
        const targetValue = PIECE_VALUES[targetPiece.toLowerCase()];
        const attackerValue = PIECE_VALUES[piece.toLowerCase()];
        const valueDiff = targetValue - attackerValue;
    
        // 基础吃子价值差
        score += isWhite ? -valueDiff : valueDiff;
    
        // 临时执行吃子
        const originalPiece = tempBoard[fromRow][fromCol];
        tempBoard[toRow][toCol] = piece;
        tempBoard[fromRow][fromCol] = null;
    
        // 检查目标位置是否被攻击
        const isAttacked = isSquareAttacked(toRow, toCol, isWhite ? 'black' : 'white', tempBoard);
    
        // 如果会被反吃，根据价值差调整评分
        if (isAttacked) {
            if (targetValue > attackerValue) {
                score += isWhite ? -valueDiff * 0.5 : valueDiff * 0.5;
            } else {
                score += isWhite ? valueDiff * 0.7 : -valueDiff * 0.7;
            }
        }
    
        // 恢复棋盘状态
        tempBoard[fromRow][fromCol] = originalPiece;
        tempBoard[toRow][toCol] = targetPiece;
    
        return score;
    }

    function evaluateBoard(aiColor) {
        const opponentColor = aiColor === 'white' ? 'black' : 'white';
        const originalCurrentPlayer = window.currentPlayer;
    
        // 检查将死情况
        window.currentPlayer = opponentColor;
        const opponentCheckmate = isCheckmate(opponentColor);
        window.currentPlayer = aiColor;
        const aiCheckmate = isCheckmate(aiColor);
        window.currentPlayer = originalCurrentPlayer;
    
        if (opponentCheckmate) {
            return Infinity; // AI获胜
        } else if (aiCheckmate) {
            return -Infinity; // AI失败
        }

        // 评估棋子价值和位置
        let score = 0;
        const tempBoard = JSON.parse(JSON.stringify(window.board));

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = window.board[row][col];
                if (piece) {
                    const isWhite = piece === piece.toUpperCase();
                    const pieceValue = PIECE_VALUES[piece.toLowerCase()];
                    const pieceType = piece.toLowerCase();
                    const pieceScores = POSITION_SCORES[pieceType] || [];
                    const rowIndex = isWhite ? row : 7 - row;
                    const positionScore = pieceScores[rowIndex]?.[col] || 0;

                    // 基础价值和位置评分
                    score += isWhite ? -pieceValue : pieceValue;
                    score += isWhite ? -positionScore : positionScore;
                }
            }
        }

        // 中心控制评分
        const centerSquares = [[3,3], [3,4], [4,3], [4,4]];
        for (const [row, col] of centerSquares) {
            const piece = window.board[row][col];
            if (piece) {
                const isWhite = piece === piece.toUpperCase();
                score += isWhite ? -50 : 50;
            }
        }

        // 兵升变潜力评分
        for (let col = 0; col < 8; col++) {
            // 黑兵升变潜力
            if (window.board[0][col]?.toLowerCase() === 'p') {
                score += 300; // 接近升变的兵有较高价值
            }
            // 白兵升变潜力
            if (window.board[7][col]?.toUpperCase() === 'P') {
                score -= 300;
            }
        }

        return score;
    }

    // 使用Minimax算法选择最佳移动
    const maxDepth = 3; // 搜索深度
    const moves = generateAllValidMoves('black');
    let bestMove = null;
    let bestScore = -Infinity;

    for (const move of moves) {
        // 模拟移动
        const moveData = simulateMove(move);
        // 递归调用minimax
        const score = minimax(1, maxDepth, false, -Infinity, Infinity);
        // 撤销移动
        undoMove(move, moveData);

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    if (bestMove) {
        movePiece(bestMove.fromRow, bestMove.fromCol, bestMove.toRow, bestMove.toCol);
        if (!window.gameOver) {
            switchPlayer();
        }
    } else {
        document.querySelector('.status').textContent = `白方获胜！游戏结束`;
        window.gameOver = true;
    }
}
