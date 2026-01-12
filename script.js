// 게임 상태
let score = 0;
let selectedApples = [];
let apples = [];
let gameOver = false;

// DOM 요소
const applesContainer = document.getElementById('applesContainer');
const scoreElement = document.getElementById('score');
const messageElement = document.getElementById('message');
const gameOverModal = document.getElementById('gameOverModal');
const finalScoreElement = document.getElementById('finalScore');
const restartButton = document.getElementById('restartButton');
const endGameButton = document.getElementById('endGameButton');

// 사과 생성 함수
function createApples() {
    const appleCount = 49; // 7x7 = 49개
    apples = [];
    
    // 1~9 사이의 숫자를 가진 사과 생성
    for (let i = 0; i < appleCount; i++) {
        const number = Math.floor(Math.random() * 9) + 1; // 1~9 사이의 랜덤 숫자
        apples.push({
            id: i,
            number: number,
            element: null,
            removed: false
        });
    }
    
    renderApples();
}

// 사과 렌더링 함수
function renderApples() {
    applesContainer.innerHTML = '';
    
    apples.forEach(apple => {
        const appleElement = document.createElement('div');
        appleElement.className = 'apple';
        appleElement.dataset.id = apple.id;
        
        if (!apple.removed) {
            const numberElement = document.createElement('div');
            numberElement.className = 'apple-number';
            numberElement.textContent = apple.number;
            
            appleElement.appendChild(numberElement);
            appleElement.addEventListener('click', () => handleAppleClick(apple.id));
        } else {
            // 제거된 사과는 빈 칸으로 표시
            appleElement.classList.add('empty');
        }
        
        applesContainer.appendChild(appleElement);
        apple.element = appleElement;
    });
}

// 사과 클릭 핸들러
function handleAppleClick(appleId) {
    if (gameOver) return;
    
    const apple = apples.find(a => a.id === appleId);
    if (!apple || !apple.element || apple.removed) return;
    
    // 이미 선택된 사과인지 확인
    const isSelected = selectedApples.includes(appleId);
    
    if (isSelected) {
        // 선택 해제
        apple.element.classList.remove('selected');
        selectedApples = selectedApples.filter(id => id !== appleId);
        clearMessage();
    } else {
        // 선택
        if (selectedApples.length < 2) {
            apple.element.classList.add('selected');
            selectedApples.push(appleId);
            
            // 2개 선택되었는지 확인
            if (selectedApples.length === 2) {
                checkMatch();
            }
        } else {
            // 이미 2개가 선택되어 있으면 메시지 표시
            showMessage('이미 2개의 사과가 선택되었습니다!', 'error');
        }
    }
}

// 매칭 확인 함수
function checkMatch() {
    const [id1, id2] = selectedApples;
    const apple1 = apples.find(a => a.id === id1);
    const apple2 = apples.find(a => a.id === id2);
    
    if (!apple1 || !apple2) return;
    
    const sum = apple1.number + apple2.number;
    
    if (sum === 9) {
        // 성공! 점수 추가
        score += 2;
        updateScore();
        showMessage(`성공! ${apple1.number} + ${apple2.number} = 9 (점수 +2)`, 'success');
        
        // 선택된 사과 제거 애니메이션
        setTimeout(() => {
            apple1.element.classList.add('matched');
            apple2.element.classList.add('matched');
            
            setTimeout(() => {
                // 사과를 제거 상태로 표시 (배열에서 제거하지 않음)
                apple1.removed = true;
                apple2.removed = true;
                
                // 빈 칸으로 변경
                apple1.element.classList.remove('matched', 'selected');
                apple1.element.classList.add('empty');
                apple1.element.innerHTML = '';
                apple1.element.style.pointerEvents = 'none';
                
                apple2.element.classList.remove('matched', 'selected');
                apple2.element.classList.add('empty');
                apple2.element.innerHTML = '';
                apple2.element.style.pointerEvents = 'none';
                
                selectedApples = [];
                
                // 게임 종료 조건 확인
                if (!canMakeMatch()) {
                    endGame();
                }
            }, 600);
        }, 1000);
    } else {
        // 실패
        showMessage(`${apple1.number} + ${apple2.number} = ${sum} (9가 아닙니다)`, 'error');
        
        // 선택 해제
        setTimeout(() => {
            apple1.element.classList.remove('selected');
            apple2.element.classList.remove('selected');
            selectedApples = [];
            clearMessage();
            
            // 게임 종료 조건 확인
            if (!canMakeMatch()) {
                endGame();
            }
        }, 1500);
    }
}

// 매칭 가능 여부 확인 함수
function canMakeMatch() {
    const activeApples = apples.filter(a => !a.removed);
    if (activeApples.length < 2) return false;
    
    // 모든 사과 쌍을 확인하여 합이 9가 되는 쌍이 있는지 확인
    for (let i = 0; i < activeApples.length; i++) {
        for (let j = i + 1; j < activeApples.length; j++) {
            if (activeApples[i].number + activeApples[j].number === 9) {
                return true;
            }
        }
    }
    
    return false;
}

// 게임 종료 함수
function endGame() {
    gameOver = true;
    finalScoreElement.textContent = score;
    gameOverModal.classList.add('show');
}

// 다시하기 버튼 이벤트
restartButton.addEventListener('click', () => {
    gameOverModal.classList.remove('show');
    initGame();
});

// 게임 종료 버튼 이벤트
endGameButton.addEventListener('click', () => {
    if (!gameOver) {
        endGame();
    }
});

// 점수 업데이트 함수
function updateScore() {
    scoreElement.textContent = score;
    scoreElement.parentElement.style.animation = 'none';
    setTimeout(() => {
        scoreElement.parentElement.style.animation = 'messagePop 0.3s ease';
    }, 10);
}

// 메시지 표시 함수
function showMessage(text, type = '') {
    messageElement.textContent = text;
    messageElement.className = `message ${type}`;
}

// 메시지 지우기 함수
function clearMessage() {
    messageElement.textContent = '';
    messageElement.className = 'message';
}

// 게임 초기화
function initGame() {
    gameOver = false;
    score = 0;
    selectedApples = [];
    updateScore();
    clearMessage();
    createApples();
}

// 게임 시작
initGame();
