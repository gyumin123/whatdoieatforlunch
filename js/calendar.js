// calendar js

// === 날짜 유틸 ===
function formatYmd(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}


// 그리드용 날짜 배열 만들기
function getMonthMatrix(year, monthIndex) {
    // monthIndex: 0~11
    const first = new Date(year, monthIndex, 1);
    const firstDay = first.getDay();          // 0 = 일요일

    // 이 달이 며칠까지 있는지
    const last = new Date(year, monthIndex + 1, 0);
    const daysInMonth = last.getDate();       // 28~31

    // 이 달을 그리기 위해 필요한 칸 수 (5주 or 6주)
    // 예: firstDay=3(수), days=30 → (3 + 30) = 33 → 5주(35칸)
    //     firstDay=6(토), days=31 → (6 + 31) = 37 → 6주(42칸)
    const weeks = Math.ceil((firstDay + daysInMonth) / 7); // 5 또는 6
    const cellCount = weeks * 7;                           // 35 또는 42

    // 달력의 첫 칸(맨 위 일요일)에 들어갈 날짜
    const start = new Date(year, monthIndex, 1 - firstDay);

    const days = [];
    for (let i = 0; i < cellCount; i++) {
        const d = new Date(
            start.getFullYear(),
            start.getMonth(),
            start.getDate() + i
        );
        days.push(d);
    }
    return days;
}

// 상태
const today = new Date();
const state = {
    year: today.getFullYear(),
    month: today.getMonth(),
    selectedDate: formatYmd(today)
};


// ==== 메인 렌더 함수 ====
function renderCalendar() {
    const calendarRoot = document.getElementById('calendar');
    if (!calendarRoot) return;

    const container = calendarRoot.querySelector('.calendar-container');
    const monthLabel = container.querySelector('.currentMonth');

    // 기존에 있던 그리드 비우고 새로 생성
    let grid = container.querySelector('.calendar-grid');
    if (!grid) {
        grid = document.createElement('div');
        grid.className = 'calendar-grid';
        container.append(grid);
    } else {
        grid.innerHTML = '';
    }
    const {year, month} = state;
    const matrix = getMonthMatrix(year, month);
    const thisMonthIndex = month;
    const todayStr = formatYmd(today);
// 타이틀 11월 이런 느낌
    monthLabel.innerText = `${month + 1}월`;

    matrix.forEach((dateObj) => {
        const dateStr = formatYmd(dateObj);
        const isOtherMonth = dateObj.getMonth() !== thisMonthIndex;
        const isToday = dateStr === todayStr;
        const isSelected = dateStr === state.selectedDate;

        // 셀 래퍼
        const cell = document.createElement('div');
        cell.classList.add('date-cell');
        cell.classList.add(isOtherMonth ? 'other' : 'current');
        if (isToday) {
            cell.classList.add('today');
        }
        if (isSelected && !isOtherMonth) {
            cell.classList.add('selected');
        }

        // 버튼
        const btn = document.createElement('button');
        btn.className = 'date-button';

        const num = document.createElement('div');
        num.className = 'date-number';
        num.innerText = dateObj.getDate();

        btn.append(num);
        cell.append(btn);

        //날짜 클릭 이벤트
        if (!isOtherMonth) {
            btn.addEventListener('click', () => {
                state.selectedDate = dateStr;
                window.currentSelectedDate = dateStr; // 일기 작성 버튼에서 쓰는 날짜(날짜 클릭 시 모달 열림)
                renderCalendar();
                openDiaryModal(dateStr);
            });
        }

        grid.append(cell);
    });
}

// ==== 월 이동 버튼 바인딩 ====
function setupCalendarNav() {
    const prevBtn = document.querySelector('.calendar-header .prevBtn');
    const nextBtn = document.querySelector('.calendar-header .nextBtn');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            let {year, month} = state;
            month -= 1;
            if (month < 0) {
                month = 11;
                year -= 1
            }
            state.year = year;
            state.month = month;
            renderCalendar();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            let {year, month} = state;
            month += 1;
            if (month > 11) {
                month = 0;
                year += 1;
            }
            state.year = year;
            state.month = month;
            renderCalendar();
        });
    }
}

// 날씨 / 일기 패널 토글
function initSidePanels() {
    const weatherPanel = document.getElementById('weatherPanel');
    const diaryPanel   = document.getElementById('diaryPanel');
    const weatherBtn   = document.getElementById('weatherToggle');
    const diaryBtn     = document.getElementById('diaryToggle');

    if (!weatherPanel || !diaryPanel || !weatherBtn || !diaryBtn) return;

    // 공통으로 쓰는 helper
    const closeAll = () => {
        weatherPanel.classList.remove('open');
        diaryPanel.classList.remove('open');
        weatherBtn.classList.remove('open');
        diaryBtn.classList.remove('open');
    };

    weatherBtn.addEventListener('click', () => {
        const willOpen = !weatherPanel.classList.contains('open');
        closeAll();
        if (willOpen) {
            weatherPanel.classList.add('open');
            weatherBtn.classList.add('open');
        }
    });

    diaryBtn.addEventListener('click', () => {
        const willOpen = !diaryPanel.classList.contains('open');
        closeAll();
        if (willOpen) {
            diaryPanel.classList.add('open');
            diaryBtn.classList.add('open');
        }
    });
}

// ====  초기화 ====
document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('weatherToggle');
    const weatherPanel = document.getElementById('weatherPanel');

    // 일기 패널 (새로 만든 버튼/패널)
    const diaryToggle = document.getElementById('diaryToggle');
    const diaryPanel = document.getElementById('diaryPanel');

    // 공통: 둘 다 닫기
    const closeAllPanels = () => {
        if (weatherPanel) weatherPanel.classList.remove('open');
        if (toggleBtn) toggleBtn.classList.remove('open');
        if (diaryPanel) diaryPanel.classList.remove('open');
        if (diaryToggle) diaryToggle.classList.remove('open');
    };

    if (weatherPanel) {
        weatherPanel.addEventListener('click', (close) => {
            close.stopPropagation();
        });
    }

    if (diaryPanel) {
        diaryPanel.addEventListener('click', (close) => {
            close.stopPropagation();
        });
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', (close) => {
            close.stopPropagation();

            const willOpen = !weatherPanel.classList.contains('open');
            closeAllPanels();
            if (willOpen) {
                weatherPanel.classList.add('open');
                toggleBtn.classList.add('open');
            }
        });
    }

    if (diaryToggle) {
        diaryToggle.addEventListener('click', (close) => {
            close.stopPropagation();

            const willOpen = !diaryPanel.classList.contains('open');
            closeAllPanels();
            if (willOpen) {
                diaryPanel.classList.add('open');
                diaryToggle.classList.add('open');
            }
        });
    }

    document.addEventListener('click', () => {

        const anyOpen = (weatherPanel && weatherPanel.classList.contains('open')) ||
            (diaryPanel && diaryPanel.classList.contains('open'));

        if (!anyOpen) return;

        closeAllPanels();

    });

    setupCalendarNav();
    renderCalendar();

    //일기 모달 + 일기 모음 초기화
    initDiaryFeature();

});


// 날짜별 일기 관리

const DIARY_KEY = 'lunchDiary';
let diaryCurrentDate = null; // 모달에서 현재 편집 중인 날짜 (YYYY-MM-DD)

/** localStorage에서 일기 map 불러오기 { 'YYYY-MM-DD': '내용', ... } */
function loadDiaryMap() {
    try {
        const raw = localStorage.getItem(DIARY_KEY);
        if (!raw) return {};
        const json = JSON.parse(raw);
        return json && typeof json === 'object' ? json : {};
    } catch (e) {
        console.error('diary load error', e);
        return {};
    }
}

/** 일기 map 저장하기 */
function saveDiaryMap(map) {
    localStorage.setItem(DIARY_KEY, JSON.stringify(map));
}

/** 일기 목록 렌더링 (아코디언) */
function renderDiaryList() {
    const listEl = document.getElementById('diaryList');
    if (!listEl) return;

    const map = loadDiaryMap();
    const entries = Object.entries(map); // [ [date, content], ... ]

    // 최신 날짜순으로 정렬
    entries.sort((a, b) => (a[0] < b[0] ? 1 : -1));

    listEl.innerHTML = '';

    if (entries.length === 0) {
        const empty = document.createElement('p');
        empty.textContent = '아직 작성된 일기가 없습니다. 날짜를 눌러 첫 일기를 적어보세요.';
        empty.style.fontSize = '0.8rem';
        empty.style.color = '#888888';
        listEl.appendChild(empty);
        return;
    }

    entries.forEach(([date, text]) => {
        const item = document.createElement('details');
        item.className = 'diary-item';

        const summary = document.createElement('summary');
        summary.className = 'diary-summary';

        const dateSpan = document.createElement('span');
        dateSpan.className = 'diary-date';
        dateSpan.textContent = date;

        const previewSpan = document.createElement('span');
        previewSpan.className = 'diary-preview';
        previewSpan.textContent = text.length > 20 ? text.slice(0, 20) + '…' : text;

        const actionBox = document.createElement('span');
        actionBox.className = 'diary-summary-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'diary-action-btn edit';
        editBtn.textContent = '수정';
        editBtn.dataset.date = date;

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'diary-action-btn delete';
        deleteBtn.textContent = '삭제';
        deleteBtn.dataset.date = date;

        actionBox.append(editBtn, deleteBtn);
        summary.append(dateSpan, previewSpan, actionBox);

        const body = document.createElement('div');
        body.className = 'diary-body';
        body.textContent = text;

        item.append(summary, body);
        listEl.appendChild(item);
    });
}

/** 모달 열기 */
function openDiaryModal(dateStr) {
    const modal = document.getElementById('diaryModal');
    const dateSpan = document.getElementById('diaryModalDate');
    const textarea = document.getElementById('diaryModalContent');
    if (!modal || !dateSpan || !textarea) return;

    diaryCurrentDate = dateStr;
    const map = loadDiaryMap();
    const existing = map[dateStr] || '';

    dateSpan.textContent = dateStr;
    textarea.value = existing;

    // 룰렛 결과 따라 placeholder 변경
    const  todayStr = formatYmd(new Date());
    if (dateStr === todayStr) {
        // 오늘 -> 룰렛 결과 기반 플레이스 홀더
        updateDiaryPlaceholderFromRoulette();
    } else {
        // 오늘이 아닐 때는 기본 문구
        textarea.placeholder = DIARY_PLACEHOLDER_DEFAULT;
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    textarea.focus();
}

/** 모달 닫기 (단순 닫기) */
function closeDiaryModal() {
    const modal = document.getElementById('diaryModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
}

/** 모달에서 저장 */
function handleDiarySave() {
    if (!diaryCurrentDate) {
        closeDiaryModal();
        return;
    }
    const textarea = document.getElementById('diaryModalContent');
    if (!textarea) return;
    const text = textarea.value.trim();

    const map = loadDiaryMap();

    if (!text) {
        // 빈 내용이면 삭제 처리
        delete map[diaryCurrentDate];
    } else {
        map[diaryCurrentDate] = text;
    }

    saveDiaryMap(map);
    renderDiaryList();
    closeDiaryModal();
}

/** 모달에서 삭제 버튼 */
function handleDiaryDelete() {
    if (!diaryCurrentDate) {
        closeDiaryModal();
        return;
    }
    const map = loadDiaryMap();
    if (map[diaryCurrentDate]) {
        delete map[diaryCurrentDate];
        saveDiaryMap(map);
    }
    renderDiaryList();
    closeDiaryModal();
}

/** 일기 패널 / 모달 전체 초기화 */
function initDiaryFeature() {
    const writeBtn = document.getElementById('diaryWriteBtn');
    const listEl = document.getElementById('diaryList');

    const modal = document.getElementById('diaryModal');
    const cancelBtn = document.getElementById('diaryCancelBtn');
    const saveBtn = document.getElementById('diarySaveBtn');
    const deleteBtn = document.getElementById('diaryDeleteBtn');
    const backdrop = document.querySelector('.diary-modal-backdrop');

    // 패널의 "작성하기" 버튼: 현재 선택된 날짜가 있다면 그 날짜, 없으면 오늘
    if (writeBtn) {
        writeBtn.addEventListener('click', () => {
            let dateStr = null;
            // 선택된 날짜를 추적하는 전역 변수가 있다면 쓰고,
            // 없으면 오늘 날짜를 기본값으로 사용
            if (window.currentSelectedDate) {
                dateStr = window.currentSelectedDate;
            } else {
                dateStr = formatYmd(new Date());
            }
            openDiaryModal(dateStr);
        });
    }

    // 모달 버튼들
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            closeDiaryModal();
        });
    }
    if (backdrop) {
        backdrop.addEventListener('click', () => {
            closeDiaryModal();
        });
    }
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            handleDiarySave();
        });
    }
    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
            handleDiaryDelete();
        });
    }

    // 아코디언 리스트에서 수정/삭제 버튼 위임
    if (listEl) {
        listEl.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.diary-action-btn.edit');
            const delBtn = e.target.closest('.diary-action-btn.delete');

            if (editBtn) {
                const dateStr = editBtn.dataset.date;
                if (dateStr) {
                    openDiaryModal(dateStr);
                }
            } else if (delBtn) {
                const dateStr = delBtn.dataset.date;
                if (dateStr) {
                    const map = loadDiaryMap();
                    if (map[dateStr]) {
                        delete map[dateStr];
                        saveDiaryMap(map);
                        renderDiaryList();
                    }
                }
            }
        });
    }

    // 최초 렌더
    renderDiaryList();
}

const DIARY_PLACEHOLDER_DEFAULT =
    '오늘 식사는 어땠는지 기록해 보세요.';

// 룰렛 결과 여부에 따라 일기 placeholder 변경
function updateDiaryPlaceholderFromRoulette() {
    const textarea = document.getElementById('diaryModalContent');
    if (!textarea) return;

    const stored = localStorage.getItem('추천결과');
    if (!stored) {
        // 룰렛 안 돌렸거나 결과 없음 → 기본 문구
        textarea.placeholder = DIARY_PLACEHOLDER_DEFAULT;
        return;
    }

    try {
        const data = JSON.parse(stored);
        if (!data || !data.name) {
            textarea.placeholder = DIARY_PLACEHOLDER_DEFAULT;
            return;
        }

        // data.name 예: "스시집"
        const rawName = data.name;
        const parts = rawName.split(' ');
        // 이모지를 떼고 상호명만 남기기
        const storeName =
            parts.length > 1 ? parts.slice(1).join(' ') : rawName;

        // 여기서 룰렛 결과(식당 이름) 들어간 문구 생성
        textarea.placeholder =
            `‘${storeName}’에 다녀오셨나요? 그곳의 식사는 어떠셨나요?`;
    } catch (e) {
        // JSON 파싱 실패 시 안전하게 기본 문구
        textarea.placeholder = DIARY_PLACEHOLDER_DEFAULT;
    }
}


const resetRoulette = () => {
    rotation = 0;
    result = '';
    resultMenuContent = '';
    isSpinning = false;
    localStorage.removeItem('추천결과'); // 이 줄 추가
    updateDOM();
};