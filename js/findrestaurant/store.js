/**
 * @file store.js
 * @description 대구 맛집 데이터를 불러와 필터링하고 매장 목록을 동적으로 생성
 */

const storeListElement = document.querySelector('.store-list');
const url = new URL('https://api.odcloud.kr/api/15052602/v1/uddi:855807e2-fe8a-4e47-8a5a-ce1894e410d7_201909031553');
url.searchParams.set('page', '1');             // 페이지 번호 설정
url.searchParams.set('perPage', '10000');        // 페이지당 항목 수 설정
url.searchParams.set('serviceKey', '733d84b195c8b540dbe7b1d1d5417b8e2d164ab276a1d9f22efbf6a8b65aff60'); // 발급받은 서비스 키 설정


const categoryMap = {
    '한식': '한식',
    '중식': '중식',
    '일식': '일식',
    '양식': '양식',
    '양식&외국식': '양식',
    '찜갈비': '한식',      // '한식'으로 매핑
    '별식': '별식',
    '디저트': '디저트',
    '술한잔하기 좋은 집': '술한잔하기 좋은 집',
    '차': '차'

};

/**
 * @param {number} lat1 - 지점 1의 위도
 * @param {number} lon1 - 지점 1의 경도
 * @param {number} lat2 - 지점 2의 위도
 * @param {number} lon2 - 지점 2의 경도
 * @returns {number} 두 지점 간의 거리 (km)
 */
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    function deg2rad(deg) {
        return deg * (Math.PI / 180);
    }
    const R = 6371; // 지구 반지름 (km)
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // 거리 (km)
}

// 목록 비우기
const clearStoreList = () => {
    if (storeListElement) {
        storeListElement.innerHTML = '';
    }
};

/**

 * @param {object} storeData
 * @returns {HTMLLIElement | null}
 */
const createStoreListItem = (storeData) => {
    // API 필드 매핑
    const name = storeData['상호'] || '이름 없음';
    const address = storeData['도로명주소'] || storeData['지번주소'] || '주소 정보 없음';
    const time = storeData['이용시간'] ? `영업중 ${storeData['이용시간']}` : '영업시간 정보 없음';
    const menu = storeData['메뉴'] ? `메뉴:${storeData['메뉴']}` : `메뉴정보 없음`;
    const parking = storeData['주차장'] || '주차 정보 없음';
    const distance = storeData.distanceKm;
    const kmText = (distance !== null) ? `${distance.toFixed(2)}km` : '거리 계산불가';
    const category = categoryMap[storeData['업태']] || '한식';

    const domParser = new DOMParser();
    const itemHTML = `
        <li class="store">
            <div class="store-wrapper">
                <img class="image" src="../images/findrestaurant/${category}.jpg" alt="${name} 이미지">
                <div class="store-info">
                    <div class="firstLine">
                        <span class="name">${name}</span>
                        <span class="km">${kmText}</span>
                    </div>
                    <div class="address">${address}</div>
                    <div class="time">${time}</div>
                    <div class="menu">${menu}</div>
                    <div class="tag-area">
                        <span class="tag ${storeData['주차장'] ? 'parking-available' : 'parking-none'}">주차장:${parking}</span>
                        <span class="tag">종류: ${storeData['업태'] || '정보 없음'}</span>
                    </div>
                </div>
            </div>
        </li>
    `;
    return domParser.parseFromString(itemHTML, 'text/html').querySelector('li.store');
};

function loadStoreList() {
    clearStoreList(); // 목록 비우기

    if (storeListElement) {
        // 1. 로딩 메시지 표시
        storeListElement.innerHTML = `
        <li class="loading">
            <img class="image" src="../../images/peco.png" alt="" draggable="false">
            <span class="caption">검색결과를 받아오는 중입니다</span> 
        </li>
    `;
    }
    let searchCriteria = null;
    const searchCriteriaString = localStorage.getItem('검색데이터');
    if (searchCriteriaString) {
        searchCriteria = JSON.parse(searchCriteriaString);
    }

    const xhr = new XMLHttpRequest();


    const startTime = Date.now();

    xhr.onreadystatechange = () => {

        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }

        const elapsedTime = Date.now() - startTime;
        const minimumDelay = 2000;
        const delayToWait = Math.max(0, minimumDelay - elapsedTime);

        setTimeout(() => {

            clearStoreList();

            if (xhr.status >= 200 && xhr.status < 400) {
                try {
                    const data = JSON.parse(xhr.responseText);

                    if (!data || !data.data) {
                        if (storeListElement) {
                            storeListElement.innerHTML = '<li class="no-result">데이터를 불러오는 데 실패했습니다.</li>';
                        }
                        return;
                    }
                    // ---필터링 로직
                    const storesWithDistance = data.data.map(store => {
                        const storeLat = parseFloat(store['위도']);
                        const storeLon = parseFloat(store['경도']);
                        let distanceKm = null;


                        if (searchCriteria && searchCriteria.latitude && searchCriteria.longitude && !isNaN(storeLat) && !isNaN(storeLon)) {
                            distanceKm = getDistanceFromLatLonInKm(searchCriteria.latitude, searchCriteria.longitude, storeLat, storeLon);
                        }
                        return { ...store, distanceKm: distanceKm };
                    });

                    let storesToDisplay = storesWithDistance;

                    if (searchCriteria) {
                        const userMenu = searchCriteria.menu;
                        const userDong = searchCriteria.dong;
                        const criteriaSum = (Number(searchCriteria.laziness) + Number(searchCriteria.hunger));

                        storesToDisplay = storesWithDistance.filter(store => {
                            const storeCategory = categoryMap[store['업태']] || '한식';
                            const menuMatch = (userMenu === "" || userMenu === "상관없음") || (storeCategory === userMenu);

                            const distance = store.distanceKm;
                            const distanceMatch = (criteriaSum <= 100) ||
                                (criteriaSum > 100 && distance !== null && distance <= 5);

                            const roadAddress = store['도로명주소'] || '';
                            const lotAddress = store['지번주소'] || '';

                            const dongMatch = (userDong === "") ||
                                (roadAddress.includes(userDong)) ||
                                (lotAddress.includes(userDong));

                            return menuMatch && distanceMatch && dongMatch;
                        });
                    }
                    localStorage.setItem('검색결과', JSON.stringify(storesToDisplay));

                    if (storeListElement) {

                        if (storesToDisplay.length === 0) {
                            storeListElement.innerHTML = '<li class="no-result">조건에 맞는 식당이 없습니다.</li>';
                            const $reservationForm = document.getElementById('reservation');
                            const $alertMessage = $reservationForm.querySelector(':scope> #shop >.title >.alert');
                            $alertMessage.classList.add('hidden');
                            openBtn.classList.add('hidden');
                            car.classList.add('hidden');
                            return;
                        }
                        const storeItems = storesToDisplay
                            .map((storeData, index) => createStoreListItem(storeData, index))
                            .filter(item => item !== null);
                        if (storeItems.length > 0) {

                            storeListElement.append(...storeItems);
                            const $reservationForm = document.getElementById('reservation');
                            const $alertMessage = $reservationForm.querySelector(':scope> #shop >.title >.alert');
                            $alertMessage.classList.remove('hidden');
                            document.querySelectorAll('.store').forEach((el, idx) => {
                                el.addEventListener('click', () => {
                                    const stores = JSON.parse(localStorage.getItem('검색결과') || '[]');
                                    const s = stores[idx];
                                    if (!s) return;

                                    const x = s["경도"];
                                    const y = s["위도"];
                                    const name = encodeURIComponent(s["상호"]);

                                    // parking.html로 좌표 전달
                                    window.location.href = `/whatdoieatforlunch/pages/parking.html?x=${x}&y=${y}&name=${name}`;

                                });

                            });

                            console.log(` ${storeItems.length}`);

                            openBtn.classList.remove('hidden');
                            car.classList.remove('hidden');
                            // 스크롤 이벤트함수

                        } else {
                            storeListElement.innerHTML = '<li class="no-result">조건에 맞는 식당이 없습니다. (항목 생성 실패)</li>';

                            openBtn.classList.add('hidden');
                            car.classList.add('hidden');
                        }
                    } else {
                    }

                } catch (e) {
                    if (storeListElement) {
                        storeListElement.innerHTML = '<li class="no-result">데이터 처리 중 오류가 발생했습니다.</li>';
                    }
                }

            } else {
                if (storeListElement) {
                    storeListElement.innerHTML = `<li class="no-result">서버 통신 오류가 발생했습니다. (상태: ${xhr.status})</li>`;
                }
            }
        }, delayToWait); // 계산된 지연 시간 적용
    };

    xhr.open('GET', url);
    xhr.send();
}
