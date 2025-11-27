function getWeatherInfo(code) {
    const weatherMap = {
        0:  { text: '맑음', icon: '☀️' },
        1:  { text: '대체로 맑음', icon: '🌤️' },
        2:  { text: '부분 흐림', icon: '⛅' },
        3:  { text: '흐림', icon: '☁️' },

        45: { text: '안개', icon: '🌫️' },

        51: { text: '이슬비', icon: '🌦️' },
        61: { text: '비', icon: '🌧️' },
        80: { text: '소나기', icon: '🌧️' },

        71: { text: '눈', icon: '❄️' },

        95: { text: '뇌우', icon: '⛈️' }
    };
    const c = Number(code);
    let normalized = c;
    if ([53, 55].includes(c)) normalized = 51;
    else if ([63, 65].includes(c)) normalized = 61;
    else if ([81, 82].includes(c)) normalized = 80;
    else if ([73, 75].includes(c)) normalized = 71;
    else if ([96, 99].includes(c)) normalized = 95;
    return weatherMap[normalized] || { text: '알 수 없음', icon: '❔' };

}

function getFood(temp, condition) {
    const t = typeof temp === 'number' ? temp : 20;
    const c = condition || '';

    if (c.includes('비') || c.includes('소나기')) {
        return '비 오는 날엔 따끈한 국물! 🍜 우동/라멘/찌개 추천!';
    }
    if (c.includes('눈')) {
        return '눈 오는 날엔 전골/찌개/어묵탕이 잘 어울려요! ❄️';
    }
    if (t <= 0) {
        return '매우 추워요 🥶 따뜻한 국물류가 최고!';
    }
    if (t <= 10) {
        return '약간 쌀쌀! 🍛 카레/제육/돈가스 추천!';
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

const ALLOWED_MENUS = [
    // 한식
    "김치찌개", "된장찌개", "비빔밥", "불고기", "삼겹살", "제육볶음", "떡볶이", "순두부찌개", "갈비찜", "닭볶음탕", "삼계탕", "감자탕", "족발", "보쌈", "육개장", "설렁탕", "국밥", "낙지볶음", "게장", "잡채", "제육",
    // 디저트
    "두바이 초콜릿", "크루키", "요거트 아이스크림(요아정)", "탕후루", "소금빵", "휘낭시에", "약과 쿠키", "크로플", "베이글", "카이막", "수플레 팬케이크", "마카롱", "다쿠아즈", "까눌레", "빙수", "츄러스", "에그타르트", "티라미수", "푸딩", "그릭요거트", "두바이초코쫀득쿠키",
    // 중식
    "짜장면", "짬뽕", "탕수육", "마라탕", "마라샹궈", "꿔바로우", "양꼬치", "볶음밥", "군만두", "깐풍기", "유린기", "동파육", "팔보채", "양장피", "마파두부", "유산슬", "멘보샤", "크림새우", "칠리새우", "고추잡채",
    // 양식
    "스테이크", "토마토 파스타", "크림 파스타", "오일 파스타", "로제 파스타", "피자", "리조또", "햄버거", "샌드위치", "샐러드", "감바스", "라자냐", "그라탕", "뇨끼", "바비큐 폭립", "에그 인 헬", "브런치 플래터", "스프", "프렌치 토스트", "퀘사디아", "파스타",
    // 일식
    "초밥", "사시미", "돈가스", "규카츠", "라멘", "우동", "소바", "텐동", "규동", "가츠동", "사케동", "오코노미야키", "타코야키", "나베", "스키야키", "야키소바", "오니기리", "하이라이스", "카레", "후토마키",
    // 음료
    "아메리카노", "카페라떼", "바닐라라떼", "카푸치노", "아인슈페너", "버블티", "밀크티", "녹차라떼", "초코라떼", "스무디", "프라페", "레모네이드", "자몽에이드", "청포도에이드", "제로 콜라", "탄산수", "식혜", "수정과", "콤부차", "하이볼", "소주", "맥주", "칵테일", "커피", "위스키", "보드카",
    // 국수
    "잔치국수", "비빔국수", "칼국수", "수제비", "물냉면", "비빔냉면", "쫄면", "콩국수", "쌀국수", "탄탄면", "막국수", "열무국수", "김치말이국수", "우동", "라면", "야키소바", "팟타이", "분짜", "메밀소바", "쟁반국수",
    // 김밥
    "야채김밥", "참치김밥", "치즈김밥", "소고기김밥", "돈가스김밥", "묵은지참치김밥", "계란말이김밥", "스팸김밥", "진미채김밥", "멸치땡초김밥", "새우튀김김밥", "키토김밥", "충무김밥", "삼각김밥", "유부초밥", "마약김밥", "꼬마김밥", "샐러드김밥", "매운어묵김밥", "날치알김밥",
    // 치킨
    "후라이드 치킨", "양념 치킨", "반반 치킨", "간장 치킨", "마늘 치킨", "파닭", "닭강정", "오븐구이치킨", "옛날 통닭", "치즈 시즈닝 치킨", "핫 크리스피 치킨", "고추 바사삭 치킨", "슈프림 양념 치킨", "순살 치킨", "바비큐 치킨", "지코바 치킨", "통다리 구이", "버팔로 윙", "치킨",
    //돈가스
    "등심 돈가스", "안심 돈가스", "치즈 돈가스", "고구마 치즈 돈가스", "왕돈가스", "경양식 돈가스", "카레 돈가스", "매운 돈가스", "돈가스 김치 나베", "멘치카츠", "생선가스", "함박 스테이크", "치킨 가스", "피자 돈가스", "규카츠", "돈가스",
    //우동
    "가케 우동", "튀김 우동", "유부 우동", "김치 우동", "어묵 우동", "야키 우동", "볶음 우동", "카레 우동", "크림 우동", "명란 크림 우동", "냉우동", "붓카케 우동", "자루 우동", "니꾸 우동", "냄비 우동", "투움바 우동", "우동",
    //튀김
    "새우 튀김", "오징어 튀김", "고구마 튀김", "김말이 튀김", "야채 튀김", "고추 튀김", "왕교자 튀김", "단호박 튀김", "치즈 스틱", "감자 튀김", "해쉬 브라운", "오뎅 튀김", "순대 튀김", "게맛살 튀김", "깻잎 튀김", "멘보샤", "가라아게", "튀김",
    //떡볶이
    "쌀떡볶이", "밀떡볶이", "국물떡볶이", "치즈떡볶이", "로제떡볶이", "마라떡볶이", "짜장떡볶이", "궁중떡볶이", "기름떡볶이", "즉석떡볶이", "라볶이", "통가래떡떡볶이", "크림떡볶이", "엽기떡볶이", "엽떡", "신전떡볶이", "떡볶이",
    // 비빔밥
    "전주 비빔밥", "돌솥 비빔밥", "육회 비빔밥", "꼬막 비빔밥", "참치 비빔밥", "제육 비빔밥", "낙지 비빔밥", "열무 비빔밥", "산채 비빔밥", "불고기 비빔밥", "멍게 비빔밥", "콩나물 비빔밥", "무생채 비빔밥", "날치알 비빔밥", "비빔밥",
    //솥밥
    "스테이크 솥밥", "도미 솥밥", "전복 솥밥", "장어 솥밥", "연어 솥밥", "가지 솥밥", "버섯 솥밥", "명란 솥밥", "꼬막 솥밥", "갈비 솥밥", "영양 솥밥", "곤드레 솥밥", "해물 솥밥", "차돌박이 솥밥", "고등어 솥밥", "솥밥",
    //솥밥
    "스테이크 솥밥", "도미 솥밥", "전복 솥밥", "장어 솥밥", "연어 솥밥", "가지 솥밥", "버섯 솥밥", "명란 솥밥", "꼬막 솥밥", "갈비 솥밥", "영양 솥밥", "곤드레 솥밥", "해물 솥밥", "차돌박이 솥밥", "고등어 솥밥", "솥밥",
    "전골", "불고기 전골", "버섯 전골", "곱창 전골", "만두 전골", "두부 전골", "해물 전골", "부대 전골", "낙곱새", "밀푀유나베", "소고기 전골", "샤브샤브", "어묵 전골", "김치 만두 전골", "모츠나베", "대창 전골",
    "찌개", "김치찌개", "참치 김치찌개", "돼지고기 김치찌개", "된장찌개", "차돌 된장찌개", "해물 된장찌개", "우렁 된장찌개", "순두부찌개", "해물 순두부찌개", "부대찌개", "청국장", "고추장찌개", "비지찌개", "동태찌개", "짜글이", "스팸 김치찌개",
    "탕", "갈비탕", "설렁탕", "곰탕", "삼계탕", "감자탕", "육개장", "매운탕", "알탕", "추어탕", "꼬리곰탕", "도가니탕", "꽃게탕", "연포탕", "나가사키 짬뽕탕", "홍합탕", "조개탕", "누룽지탕", "어묵탕",
    "국", "해장국", "미역국", "소고기 무국", "콩나물국", "북어국", "떡국", "떡만두국", "시래기국", "황태 해장국", "뼈해장국", "선지 해장국", "올갱이 해장국", "우거지국", "순대국", "수구레 국밥", "재첩국", "굴국밥",
    "제육덮밥", "불고기덮밥", "오징어덮밥", "낙지덮밥", "쭈꾸미덮밥", "차돌박이덮밥", "삼겹살덮밥", "항정살덮밥", "스테이크덮밥", "김치제육덮밥", "소고기덮밥", "우삼겹덮밥", "대창덮밥", "치킨마요덮밥", "참치마요덮밥", "스팸마요덮밥", "돈가스마요덮밥", "불닭마요덮밥", "갈릭치킨마요덮밥", "규동", "가츠동", "부타동", "오야코동", "에비동", "사케동", "텐동", "우나기동", "카이센동", "차슈덮밥", "네기도로동", "가라아게덮밥", "믹스동", "연어덮밥", "장어덮밥", "회덮밥", "꼬막덮밥", "간장새우덮밥", "양념새우덮밥", "멍게덮밥", "전복덮밥", "성게알덮밥", "마파두부덮밥", "잡채밥", "중화비빔밥", "유산슬밥", "어향가지덮밥", "고추잡채밥", "카레덮밥", "짜장밥", "하이라이스", "덮밥"
];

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
//11월26일추가: ALERT창 대체문구 목적
let wishErrorTimer1, wishErrorTimer2, wishErrorTimer3;
function showWishError(msg) {
    const err = document.getElementById('wishError');
    if (!err) return;

    clearTimeout(wishErrorTimer1);
    clearTimeout(wishErrorTimer2);
    clearTimeout(wishErrorTimer3);

    err.textContent = msg;
    err.style.display = 'block';

    err.style.opacity = '1';
    err.style.height = '1rem';
    err.style.marginTop = '-0.5rem';
    err.style.marginBottom = '0.5rem';


    wishErrorTimer1 = setTimeout(function () {
        err.style.transition = 'all 0.4s ease'
        err.style.opacity = '0';

        wishErrorTimer2 = setTimeout(function () {
            err.style.height = '0';
            err.style.marginTop = '0';
            err.style.marginBottom = '0';

            wishErrorTimer3 = setTimeout(function () {
                err.style.display = 'none';
            }, 400);
        }, 400);
    }, 1000);
}

// function clearWishError() {
//     const err = document.getElementById('wishError');
//     if (err) {
//         err.textContent = '';
//         err.style.display = 'none';
//     }
// }

// 입력칸에서 추가하기
function addWishFromInput() {
    const input = document.getElementById('wishInput');
    if (!input) return;

    const text = input.value.trim();
    if (!text) return;

    if (!ALLOWED_MENUS.includes(text)) {
        //11월26일수정: ALERT창 대체문구 목적
        showWishError('등록된 메뉴가 아닙니다. 음식 이름을 입력해 주세요.');
        input.value = '';
        input.focus();
        return;
    }

    const list = loadWishList();

    if (list.length >= 7) {
        //11월26일수정: ALERT창 대체문구 목적
        showWishError('최대 7개까지 저장할 수 있습니다.');
        return;
    }

    if (list.includes(text)) {
        //11월26일수정: ALERT창 대체문구 목적
        showWishError('이미 목록에 있는 메뉴입니다.');
        return;
    }

    list.push(text);
    saveWishList(list);
    renderWishList();
    input.value = '';
    input.focus();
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


    renderWishList();
}


// 실행
document.addEventListener('DOMContentLoaded', () => {
    loadWeather();
    initWishBox();
});