function getWeatherInfo(code) {
    const map = {
        0:  { text: '맑음',         icon: '☀️' },
        1:  { text: '대체로 맑음',   icon: '🌤️' },
        2:  { text: '부분 흐림',     icon: '⛅' },
        3:  { text: '흐림',         icon: '☁️' },

        45: { text: '안개',         icon: '🌫️' },
        48: { text: '착빙 안개',     icon: '🌫️' },

        51: { text: '이슬비',       icon: '🌦️' },
        53: { text: '이슬비',       icon: '🌦️' },
        55: { text: '이슬비',       icon: '🌦️' },

        61: { text: '약한 비',      icon: '🌧️' },
        63: { text: '비',          icon: '🌧️' },
        65: { text: '강한 비',      icon: '🌧️' },

        71: { text: '눈',          icon: '❄️' },
        73: { text: '눈',          icon: '❄️' },
        75: { text: '강한 눈',      icon: '❄️' },

        80: { text: '소나기',       icon: '🌧️' },
        81: { text: '소나기',       icon: '🌧️' },
        82: { text: '강한 소나기',   icon: '🌧️' },

        95: { text: '뇌우',         icon: '⛈️' },
        96: { text: '뇌우',         icon: '⛈️' },
        99: { text: '뇌우',         icon: '⛈️' }
    };

    return map[code] || { text: '알 수 없음', icon: '❔' };
}

function getFood(temp, condition) {
    const t = typeof temp === 'number' ? temp : 20;
    const c = condition || '';

    if (c.includes('비') || c.includes('소나기')) {
        return '비 오는 날엔 따끈한 국물! 🍜 우동/라멘/찌개 추천!';
    }
    if (c.includes('눈')) {
        return '눈 오는 날엔 전골/찌개/어묵탕이 잘 어울려요 ❄️';
    }
    if (t <= 0) {
        return '매우 추워요 🥶 따뜻한 국물류가 최고!';
    }
    if (t <= 10) {
        return '약간 쌀쌀! 🍛 카레/제육/돈까스 추천!';
    }
    if (t <= 22) {
        return '적당한 날씨! 🍝 파스타/덮밥/분식 다 좋아요 😺';
    }
    if (t > 22) {
        return '더워요 ❄️ 냉면/소바/초밥 같은 시원한 메뉴 추천!';
    }

    return '오늘은 어떤 메뉴를 골라도 무난해요 😺';
}



// 날씨 api 통해서 불러오기

const loadWeather = () => {
    const xhr = new XMLHttpRequest();
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', '35.87');
    url.searchParams.set('longitude', '128.60');
    url.searchParams.set('daily', 'weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max');
    url.searchParams.set('current_weather', 'true');
    url.searchParams.set('timezone', 'Asia/Seoul');
    url.searchParams.set('forecast_days', '7');

    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 400) {
            console.log('error');
            return;
        }

        /**@type {{current_weather?: object, daily?: object}}*/
        const weather = JSON.parse(xhr.responseText);

        //불러오는 함수 적기
        renderTodayCard(weather);
        renderWeekList(weather);
    }
    xhr.open('GET', url);
    xhr.send();

}

// 오늘 날씨 카드
function renderTodayCard(weatherData) {
    const current = weatherData.current_weather || {};
    const daily = weatherData.daily || {};
    const max0 = daily.temperature_2m_max?.[0];
    const min0 = daily.temperature_2m_min?.[0];
    const code0 = current.weathercode ?? daily.weathercode?.[0];
    const cond = getWeatherInfo(code0);
    const tempNow = current.temperature != null ? Math.round(current.temperature) : Math.round(max0 || 0);

    document.getElementById('wpLocation').textContent = '대구';
    document.getElementById('wpConditionMain').textContent = cond.text;
    document.getElementById('wpTempNow').textContent = tempNow + '°';
    document.getElementById('wpFeels').textContent = '체감온도' + tempNow + '°';
    document.getElementById('wpRange').textContent =  '↑ ' + Math.round(max0 || tempNow) + '° / ↓ ' + Math.round(min0 || tempNow) + '°';

    // 오늘 날씨에 따른 메뉴 추천
    const food = getFood(tempNow, cond.text);
    const foodEl = document.getElementById('wpFoodText');
    if (foodEl) {
        foodEl.textContent = food;
    }
}

function renderWeekList(forecastData) {
    const daily = forecastData.daily || {};
    const times = daily.time || [];
    const maxArr = daily.temperature_2m_max || [];
    const minArr = daily.temperature_2m_min || [];
    const codes = daily.weathercode || [];
    const pops = daily.precipitation_probability_max || [];

    const body = document.getElementById('wpWeekBody');
    if (!body) return;
    body.innerHTML = '';

    for (let i = 0; i < times.length; i++) {
        const dateStr = times[i];
        const dateObj = new Date(dateStr);
        const label = i === 0 ? '오늘' : ['일', '월', '화', '수', '목', '금', '토'][dateObj.getDay()];
        const info = getWeatherInfo(codes[i]);
        const max = maxArr[i];
        const min = minArr[i];
        const pop = pops[i];

        const row = document.createElement('div');
        row.className = 'weather-week-row';

        const colDay = document.createElement('span');
        colDay.className = 'w-col-day';
        colDay.textContent = label;

        const colRain = document.createElement('span');
        colRain.className = 'w-col-rain';
        colRain.textContent = (pop ?? 0) + '%';

        const colIcon = document.createElement('span');
        colIcon.className = 'w-col-icon';
        colIcon.textContent = info.icon;

        const colTemp = document.createElement('span');
        colTemp.className = 'w-col-temp';
        colTemp.textContent = `${Math.round(max)}° / ${Math.round(min)}°`;

        row.append(colDay, colRain, colIcon, colTemp);
        body.appendChild(row);
    }
}

// 먹고 싶은 거 저장
const WISH_KEY = 'lunchWish';

// localStorage에서 불러오기
function loadWishList() {
    try {
        const raw = localStorage.getItem(WISH_KEY);
        if (!raw) return [];
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : [];
    } catch (e) {
        console.error('wish load error', e);
        return [];
    }
}

// localStorage에 저장하기
function saveWishList(list) {
    localStorage.setItem(WISH_KEY, JSON.stringify(list));
}

// 화면에 칩 렌더링
function renderWishList() {
    const container = document.getElementById('wishList');
    if (!container) return;

    const list = loadWishList();
    container.innerHTML = '';

    if (list.length === 0) {
        const empty = document.createElement('p');
        empty.textContent = '지금 먹고 싶은 메뉴를 위 입력칸에 적고 추가해 보세요.';
        empty.style.fontSize = '0.8rem';
        empty.style.color = '#888888';
        container.appendChild(empty);
        return;
    }

    list.forEach((text, index) => {
        const item = document.createElement('div');
        item.className = 'wish-item';
        item.dataset.index = String(index);

        const span = document.createElement('span');
        span.className = 'wish-text';
        span.textContent = text;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wish-remove';
        btn.textContent = '×';

        item.append(span, btn);
        container.appendChild(item);
    });
}

// 입력칸에서 추가하기
function addWishFromInput() {
    const input = document.getElementById('wishInput');
    if (!input) return;

    const text = input.value.trim();
    if (!text) return;

    const list = loadWishList();

    if (list.length >= 7) {
        alert('최대 7개까지 저장할 수 있습니다요.');
        return;
    }

    // 같은 내용 중복 저장 막고 싶으면 이 줄 유지
    if (list.includes(text)) {
        alert('이미 목록에 있는 메뉴입니다요.');
        return;
    }

    list.push(text);
    saveWishList(list);
    input.value = '';
    input.focus();
    renderWishList();
}

// 이벤트 연결
function initWishBox() {
    const input = document.getElementById('wishInput');
    const addBtn = document.getElementById('wishAddBtn');
    const listBox = document.getElementById('wishList');

    if (!input || !addBtn || !listBox) return;

    // 추가 버튼
    addBtn.addEventListener('click', () => {
        addWishFromInput();
    });

    // 엔터키로도 추가
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addWishFromInput();
        }
    });

    // x 버튼으로 삭제 (이벤트 위임)
    listBox.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.wish-remove');
        if (!removeBtn) return;

        const itemEl = removeBtn.closest('.wish-item');
        if (!itemEl) return;

        const index = Number(itemEl.dataset.index);
        const list = loadWishList();
        if (index >= 0 && index < list.length) {
            list.splice(index, 1);
            saveWishList(list);
            renderWishList();
        }
    });

    // 처음 로드 시 그려주기
    renderWishList();
}


// 실행
document.addEventListener('DOMContentLoaded', () => {
    loadWeather();
    initWishBox();
});