
//스크롤이벤트 함수
function scrollToResults() {
    const resultsSection = document.getElementById('reservation');

    if (resultsSection) {

        resultsSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}
// 프로그레스 바 업데이트 함수
function updateProgress(slider, progressBar) {
    const value = slider.value;
    const min = slider.min;
    const max = slider.max;
    const percentage = ((value - min) / (max - min)) * 100;
    progressBar.style.width = percentage + '%';
}

// 초기 프로그레스 바 설정
const lazinessSlider = document.getElementById('laziness');
const lazinessProgress = document.getElementById('laziness-progress');
const hungerSlider = document.getElementById('hunger');
const hungerProgress = document.getElementById('hunger-progress');

updateProgress(lazinessSlider, lazinessProgress);
updateProgress(hungerSlider, hungerProgress);

// 슬라이더 변경 시 프로그레스 바 업데이트
lazinessSlider.addEventListener('input', function() {
    updateProgress(this, lazinessProgress);
});

hungerSlider.addEventListener('input', function() {
    updateProgress(this, hungerProgress);
});


document.getElementById('searchForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const formData = new FormData(this);
    const data = Object.fromEntries(formData);

    let locationData;
    try {
        const { lat, lon } = await getCurrentLocation();
        locationData = { latitude: lat, longitude: lon };
    } catch (error) {
        console.warn('위치 정보를 가져오는데 실패했습니다:', error.message);
        locationData = { latitude: null, longitude: null };
    }

    const mergedData = { ...data, ...locationData };

    console.log('검색 데이터 (위치 포함):', mergedData);
    localStorage.setItem('검색데이터', JSON.stringify(mergedData));


    loadStoreList();
});


// 퀵메뉴 구현위해 함수추가

document.addEventListener('DOMContentLoaded', async () => {

    const storedDataString = localStorage.getItem('검색데이터');
    scrollToResults();

    const populateForm = (data) => {
        document.getElementById('menu').value = data.menu || "";
        document.getElementById('region').value = data.region || "중구";
        document.getElementById('dong').value = data.dong || "";

        const lazinessSlider = document.getElementById('laziness');
        const hungerSlider = document.getElementById('hunger');
        lazinessSlider.value = data.laziness || "50";
        hungerSlider.value = data.hunger || "50";

        updateProgress(lazinessSlider, document.getElementById('laziness-progress'));
        updateProgress(hungerSlider, document.getElementById('hunger-progress'));
    };

    if (storedDataString) {
        let storedData = JSON.parse(storedDataString);
        populateForm(storedData);

        if (!storedData.hasOwnProperty('latitude')) {
            try {
                const { lat, lon } = await getCurrentLocation();
                storedData.latitude = lat;
                storedData.longitude = lon;
            } catch (error) {
                storedData.latitude = null;
                storedData.longitude = null;
            }

            // 완성된 '검색데이터'로 localStorage 덮어쓰기
            localStorage.setItem('검색데이터', JSON.stringify(storedData));

        } else {
            console.log("[페이지 로드] 기존 검색 데이터로 목록을 로드합니다.");
        }

        if (typeof loadStoreList === 'function') {
            loadStoreList();
        } else {
            console.error('loadStoreList 함수를 찾을 수 없습니다. (store.js 로드 순서 확인)');
        }
    }
});
const $reservationForm = document.getElementById('reservation');
const $alertMessage = $reservationForm.querySelector(':scope> #shop >.title >.alert');



document.getElementById('searchForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    scrollToResults();
    $alertMessage.classList.add('hidden');
    const formData = new FormData(this);
    const data = Object.fromEntries(formData);

    let locationData;
    try {
        const { lat, lon } = await getCurrentLocation();
        locationData = { latitude: lat, longitude: lon };
    } catch (error) {
        locationData = { latitude: null, longitude: null };
    }

    const mergedData = { ...data, ...locationData };

    localStorage.setItem('검색데이터', JSON.stringify(mergedData));


    if (typeof loadStoreList === 'function') {
        loadStoreList();
    } else {

    }
});