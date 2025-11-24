
const modal = document.getElementById('roulette-modal');
const openBtn = document.getElementById('open-roulette-btn');
const closeBtn = document.getElementById('close-roulette-btn');
const spinBtn = document.getElementById('spin-roulette-btn');
const resetBtn = document.getElementById('reset-roulette-btn');
const resultDisplay = document.getElementById('result-display');
const resultText = document.getElementById('result-text');
const resultMenu = document.getElementById('result-menu');
const wheelContainer = document.getElementById('roulette-wheel');
const svgElement = wheelContainer.querySelector('svg');


let isOpen = false;
let isSpinning = false;
let rotation = 0;
let result = '';
let resultMenuContent = '';

let menuItems = [];


/**
 * @param {string} category - '업태' (예: '중식', '한식')
 * @returns {string} 이모지
 */
const getEmojiForCategory = (category) => {

    switch (category) {
        case '중식': return '🥢';
        case '한식': return '🍚';
        case '일식': return '🍣';
        case '양식': return '🍽️';
        case '디저트': return '🍰';
        case '차': return '☕';
        case '술한잔하기 좋은 집': return '🍻';
        case '별식': return '🌟';
        default: return '🍴'; // 기본값
    }
};


const colorPalette = [
    '#FFB6C1', '#FFE4B5', '#E0BBE4', '#B4E7CE', '#FFDAB9',
    '#C7CEEA', '#FFE4E1', '#D4F1F4', '#F0E68C', '#98FB98'
];

/**

 * @param {number} index
 * @returns {string}
 */
const getColor = (index) => colorPalette[index % colorPalette.length];


const drawRoulette = () => {
    svgElement.innerHTML = ''; // 기존 내용 초기화

    if (menuItems.length === 0) return; // 그릴 아이템이 없으면 종료

    const segmentAngle = 360 / menuItems.length;

    menuItems.forEach((item, index) => {
        const startAngle = segmentAngle * index;
        const endAngle = segmentAngle * (index + 1);

        const startRad = ((startAngle - 90) * Math.PI) / 180;
        const endRad = ((endAngle - 90) * Math.PI) / 180;

        const startX = 50 + 50 * Math.cos(startRad);
        const startY = 50 + 50 * Math.sin(startRad);
        const endX = 50 + 50 * Math.cos(endRad);
        const endY = 50 + 50 * Math.sin(endRad);


        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

        const largeArcFlag = segmentAngle > 180 ? 1 : 0;
        path.setAttribute('d', `M 50 50 L ${startX} ${startY} A 50 50 0 ${largeArcFlag} 1 ${endX} ${endY} Z`);
        path.setAttribute('fill', item.color);
        path.setAttribute('stroke', 'white');
        path.setAttribute('stroke-width', '0.5');
        svgElement.appendChild(path);


        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");

        const textAngle = startAngle + segmentAngle / 2;
        g.setAttribute('transform', `rotate(${textAngle} 50 50)`);

        const parts = item.name.split(' ');
        const emoji = parts[0]; // 첫 번째 부분 (이모지)
        const storeName = parts.slice(1).join(' '); // 나머지 부분 (상호명)

        const emojiY = 22; // 이모지 Y좌표
        const nameY = 15;  // 상호명 Y좌표


        const text1 = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text1.setAttribute('x', '50');
        text1.setAttribute('y', String(emojiY));
        text1.setAttribute('text-anchor', 'middle');
        text1.setAttribute('font-size', '8');
        text1.setAttribute('fill', '#333');
        text1.textContent = emoji;
        g.appendChild(text1);

        if (storeName) {
            const text2 = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text2.setAttribute('x', '50');
            text2.setAttribute('y', String(nameY));
            text2.setAttribute('text-anchor', 'middle');
            text2.setAttribute('font-size', '4.5');
            text2.setAttribute('font-weight', 'bold');
            text2.setAttribute('fill', '#333');
            text2.textContent = storeName;
            g.appendChild(text2);
        }

        svgElement.appendChild(g);
    });
};

const updateDOM = () => {
    // 모달 표시/숨김
    modal.classList.toggle('hidden', !isOpen);

    // 룰렛 회전 적용
    wheelContainer.style.transform = `rotate(${rotation}deg)`;
    wheelContainer.style.transition = isSpinning
        ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)'
        : 'none';

    // 스핀 버튼 상태 및 텍스트
    spinBtn.disabled = isSpinning || menuItems.length === 0;
    spinBtn.textContent = isSpinning ? '돌리는 중...' : '룰렛 돌리기 🎰';
    spinBtn.classList.toggle('is-spinning', isSpinning);

    // --- 🔽 [수정된 부분] 🔽 ---
    // 결과 표시 영역
    resultDisplay.classList.toggle('hidden', !result);
    resultText.textContent = result; // 상호명 표시

    // [추가] result-menu 요소 찾아서 메뉴 텍스트 설정
    const resultMenu = document.getElementById('result-menu');
    if (resultMenu) {
        resultMenu.textContent = resultMenuContent;
    }


    resetBtn.classList.toggle('hidden', !result);
};

const resetRoulette = () => {
    rotation = 0;
    result = '';
    resultMenuContent = '';
    isSpinning = false;
    updateDOM();
};

const spinRoulette = () => {
    if (isSpinning || menuItems.length === 0) return;

    isSpinning = true;
    result = '';


    const spins = 5 + Math.random() * 3;
    const extraDegrees = Math.random() * 360;
    const totalRotation = rotation + (360 * spins) + extraDegrees;

    rotation = totalRotation;
    updateDOM();
    setTimeout(() => {
        const normalizedRotation = totalRotation % 360;
        const segmentAngle = 360 / menuItems.length;
        const markerAngle = (360 - normalizedRotation) % 360;
        const selectedIndex = Math.floor(markerAngle / segmentAngle) % menuItems.length;
        const winningItem = menuItems[selectedIndex];
        result = winningItem.name;
        resultMenuContent = winningItem.menu;
        localStorage.setItem('추천결과', JSON.stringify(winningItem));
        isSpinning = false;
        updateDOM();
    }, 4000);
};




openBtn.addEventListener('click', () => {
    modal.classList.toggle('active');
    const storedDataString = localStorage.getItem('검색결과');
    const storedData = JSON.parse(storedDataString || '[]');

    if (storedData.length === 0) {
        alert('검색 결과가 없습니다. 먼저 식당을 검색해주세요.');
        return;
    }

    const limitedData = storedData.slice(0, 10);
    menuItems = limitedData.map((store, index) => {

        const storeName = store['상호'] || '이름 없음';
        const emoji = getEmojiForCategory(store['업태']);
        const menuInfo = store['메뉴'] ? store['메뉴'] : '메뉴 정보 없음';

        return {
            name: `${emoji} ${storeName}`,
            color: getColor(index),
            menu: menuInfo
        };
    });

    drawRoulette();
    isOpen = true;
    updateDOM();
});

closeBtn.addEventListener('click', () => {
    modal.classList.toggle('active');
    isOpen = false;
    resetRoulette();
    updateDOM();

    menuItems = [];
    svgElement.innerHTML = '';
});

spinBtn.addEventListener('click', spinRoulette);
resetBtn.addEventListener('click', resetRoulette);

document.addEventListener('DOMContentLoaded', () => {

    updateDOM();
});