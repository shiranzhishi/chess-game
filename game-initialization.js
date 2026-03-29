document.addEventListener('DOMContentLoaded', () => {
    const statusElement = document.querySelector('.status');
    const restartButton = document.getElementById('restart-btn');
    window.pendingPromotion = null;
    window.currentPlayer = 'white';
    window.selectedSquare = null;
    window.board = [];
    window.whiteKingPosition = [7, 4];
    window.blackKingPosition = [0, 4];
    window.gameOver = false;
    window.whiteCastlingPerformed = false;
    window.blackCastlingPerformed = false;
    window.lastEnPassantPawn = null;
    window.whiteKingMoved = false;
    window.blackKingMoved = false;
    window.whiteRookAMoved = false;
    window.whiteRookHMoved = false;
    window.blackRookAMoved = false;
    window.blackRookHMoved = false;
    window.lastCheckPlayer = null;

    // 初始化游戏
    initializeBoard();
    document.querySelectorAll('.promotion-options div').forEach(option => {
        option.addEventListener('click', () => {
            handlePromotion(option.dataset.piece);
        });
    });

    // 重新开始游戏
    restartButton.addEventListener('click', () => {
        currentPlayer = 'white';
        statusElement.textContent = '轮到白方下棋';
        resetGame();
        deselectPiece();
        initializeBoard();
    });
});