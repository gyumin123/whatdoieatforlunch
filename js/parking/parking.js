document.addEventListener("DOMContentLoaded", () => {

    // 지도 가져오기
    const container = document.getElementById('map');
    if (!container) {
        console.error("#map 요소가 없습니다.");
        return;
    }

    const listContainer = document.getElementById('parking-list');
    const sortCheckbox = document.getElementById('sortByDistance');
    const toggleBtn = document.getElementById('toggleParkingList');
    const sortCaption = document.querySelector('.parking-sort-control .caption');

    // 이모티콘 누르면 주차장 리스트 토글
    if (toggleBtn && listContainer) {
        toggleBtn.addEventListener('click', () => {
            listContainer.classList.toggle('collapsed');
        });
    }

    const params = new URLSearchParams(window.location.search);
    const storeX = parseFloat(params.get('x'));
    const storeY = parseFloat(params.get('y'));
    const storeName = params.get('name') || "가게";

    let originalParkingItems = null;

    // 마커 이미지
    const STORE_MARKER_SRC = "../images/parking/marker.png";
    const STORE_MARKER_ACTIVE_SRC = "../images/parking/marker_active.png"
    const PARKING_MARKER_SRC = "../images/parking/markerP.png";
    const ACTIVE_PARKING_MARKER_SRC = "../images/parking/markerP_active.png";

    // 음식점 마커이미지
    const STORE_MARKER_IMAGE = new kakao.maps.MarkerImage(
        STORE_MARKER_SRC,
        new kakao.maps.Size(50, 50),
        { offset: new kakao.maps.Point(20, 40) }
    );
    // 음식점 클릭시 이미지
    const STORE_MARKER_ACTIVE_IMAGE = new kakao.maps.MarkerImage(
        STORE_MARKER_ACTIVE_SRC,
        new kakao.maps.Size(50, 50),
        { offset: new kakao.maps.Point(20, 40) }
    );

    const PARKING_MARKER_IMAGE = new kakao.maps.MarkerImage(
        PARKING_MARKER_SRC,
        new kakao.maps.Size(40, 40),
        { offset: new kakao.maps.Point(16, 32) }
    );

    const ACTIVE_PARKING_MARKER_IMAGE = new kakao.maps.MarkerImage(
        ACTIVE_PARKING_MARKER_SRC,
        new kakao.maps.Size(40, 40),
        { offset: new kakao.maps.Point(16, 32) }
    );

    // 공통 인포창
    function createBubbleHtml(text, bgColor) {
        return `
            <div style="
                position: relative;
                padding: 0.5rem 1rem;
                background: ${bgColor};
                color: #ffffff;
                border-radius: 0.625rem;
                font-weight: 500;
                text-align: center;
            ">
                ${text}
               <div style="
                 position:absolute;
                 left:50%; 
                 transform:translateX(-50%);
                 width:0;height:0;
                 border-left:0.5rem solid transparent;
                 border-right:0.5rem solid transparent;
                 border-top-width:0.5rem;
                 border-top-style:solid;
                 border-top-color:${bgColor};
            "></div>
        `;
    }
    if (isNaN(storeX) || isNaN(storeY)) {
        console.error("가게 좌표가 없습니다.");
        return;
    }

    // 가게 기준으로 지도 생성
    const storePos = new kakao.maps.LatLng(storeY, storeX);
    const map = new kakao.maps.Map(container, {
        center: storePos,
        level: 3
    });

    // 지도 빈 부분 클릭 하면 주차장 리스트 토글
    if (listContainer) {
        kakao.maps.event.addListener(map, 'click', () => {
            listContainer.classList.toggle('collapsed');
        });
    }

    let parkingMarkers = [];
    let activeParkingIndex = null;
    let storeMarker = null;
    let storeOverlay = null;


    function setActiveParking(index) {
        if (activeParkingIndex === index) {
            const obj = parkingMarkers[index];

            if (obj?.customOverlay) obj.customOverlay.setMap(null);
            if (obj?.item) obj.item.classList.remove('active');
            if (obj?.marker) {
                obj.marker.setImage(PARKING_MARKER_IMAGE);
            }

            if (storeOverlay) storeOverlay.setMap(null);

            activeParkingIndex = null;
            // isFocusMode = false;
            showAllParkingMarkers();
            return;
        }
        // 원래 마커핀으로
        if (activeParkingIndex !== null) {
            const prev = parkingMarkers[activeParkingIndex];
            if (prev?.marker) {
                prev.marker.setImage(PARKING_MARKER_IMAGE);
            }
        }

        activeParkingIndex = index;

        parkingMarkers.forEach(obj => {
            if (obj.customOverlay) obj.customOverlay.setMap(null);
            if (obj.item) obj.item.classList.remove('active');
        });

        if (storeMarker) {
            storeMarker.setImage(STORE_MARKER_IMAGE);
        }

        if (storeOverlay) storeOverlay.setMap(null);

        const obj = parkingMarkers[index];
        if (obj) {
            if (obj.customOverlay) obj.customOverlay.setMap(map);
            if (obj.item) obj.item.classList.add('active');
        }

        if (obj.marker) {
            obj.marker.setImage(ACTIVE_PARKING_MARKER_IMAGE);
        }

    }

    // 거리 정렬 (가까운 순 / 원래대로)
    function sortParkingListByDistance() {
        if (!listContainer) return;
        const body = listContainer.querySelector('.parking-list-body');
        const inner = body?.querySelector('.parking-list-inner');
        if (!inner) return;

        const items = Array.from(inner.querySelectorAll('.parking-item'));

        // 체크 해제하면 원래 순서대로, 캡션도 변경
        if (!sortCheckbox?.checked) {
            if (originalParkingItems) {
                inner.innerHTML = '';
                originalParkingItems.forEach(i => inner.appendChild(i));
            }
            if (sortCaption) {
                sortCaption.textContent = '최단거리';
            }
            return;
        }

        // 체크 하면 가까운 순 정렬
        const sorted = items.slice().sort((a, b) => {
            const da = Number(a.dataset.distance) || Infinity;
            const db = Number(b.dataset.distance) || Infinity;
            return da - db;
        });

        inner.innerHTML = '';
        sorted.forEach(i => inner.appendChild(i));

        // 캡션 변경
        if (sortCaption) {
            sortCaption.textContent = '기본정렬';
        }
    }

    function loadParking(x, y) {
        const xhr = new XMLHttpRequest();
        const url = `https://dapi.kakao.com/v2/local/search/category.json?category_group_code=PK6&x=${x}&y=${y}&radius=2000`;

        xhr.open('GET', url);
        xhr.setRequestHeader('Authorization', 'KakaoAK e297077e33ee7a7c3fb75e41781326d3');

        xhr.onload = () => {
            if (xhr.status !== 200) return console.error(xhr.status, xhr.responseText);
            const data = JSON.parse(xhr.responseText);

            parkingMarkers.forEach(obj => obj.marker.setMap(null));
            parkingMarkers = [];
            activeParkingIndex = null;
            isFocusMode = false;

            let body = listContainer.querySelector('.parking-list-body');
            if (body) body.remove();

            body = document.createElement('div');
            body.className = 'parking-list-body';
            const inner = document.createElement('div');
            inner.className = 'parking-list-inner';

            data.documents.forEach((parking, index) => {
                const pos = new kakao.maps.LatLng(parking.y, parking.x);

                // 주차장 마커
                const marker = new kakao.maps.Marker({
                    map: map,
                    position: pos,
                    image: PARKING_MARKER_IMAGE
                });

                const item = document.createElement('div');
                item.className = 'parking-item';
                item.dataset.index = index;
                if (parking.distance) item.dataset.distance = String(parking.distance);

                const topLine = document.createElement('div');
                topLine.className = 'parking-item-topline';

                const titleEl = document.createElement('div');
                titleEl.className = 'parking-item-title';
                titleEl.textContent = parking.place_name;

                const distEl = document.createElement('div');
                distEl.className = 'parking-item-distance';
                if (parking.distance) distEl.textContent = `${(parking.distance/1000).toFixed(2)} km`;

                topLine.appendChild(titleEl);
                topLine.appendChild(distEl);

                const addrEl = document.createElement('div');
                addrEl.className = 'parking-item-addr';
                addrEl.textContent = parking.road_address_name || parking.address_name || '';

                item.appendChild(topLine);
                item.appendChild(addrEl);

                // 주차장 인포창
                const overlayContent = createBubbleHtml(parking.place_name, '#f18888');
                const customOverlay = new kakao.maps.CustomOverlay({
                    position: pos,
                    content: overlayContent,
                    yAnchor: 2,
                    zIndex: 10
                });

                marker.addListener('click', () => { /*바운스문제:위치계산해서가져오늘걸로개선*/
                    setActiveParking(index);
                    map.panTo(pos);

                    const listInner = item.parentElement;
                    if (listInner) {
                        const targetScrollTop = item.offsetTop - (listInner.offsetHeight / 2) + (item.offsetHeight / 2);
                        listInner.scrollTo({
                            top: targetScrollTop,
                            behavior: 'smooth'
                        });
                    }
                });

                item.addEventListener('click', () => {
                    setActiveParking(index);
                    map.panTo(pos);
                });

                parkingMarkers.push({marker, item, customOverlay});
                inner.appendChild(item);
            });

            body.appendChild(inner);
            listContainer.appendChild(body);

            // 원래 순서 저장
            originalParkingItems = Array.from(inner.querySelectorAll('.parking-item'));

            // 체크박스 상태에 맞게 정렬/문구 맞추기
            if (sortCheckbox) {
                sortParkingListByDistance();
            }

        };

        xhr.onerror = () => console.error("주차장 API 요청 중 네트워크 오류");
        xhr.send();
    }

    if (sortCheckbox) {
        sortCheckbox.addEventListener('change', sortParkingListByDistance);
    }

    // 음식점 마커
    storeMarker = new kakao.maps.Marker({
        map: map,
        position: storePos,
        image: STORE_MARKER_IMAGE
    });

    // 음식점 인포창
    const storeOverlayContent = createBubbleHtml(storeName, '#fa9256');
    storeOverlay = new kakao.maps.CustomOverlay({
        position: storePos,
        content: storeOverlayContent,
        xAnchor: 0.45,
        yAnchor: 2.2,
        zIndex: 10
    });

    // 페이지 들어가면 바로 음식점 인포창 뜨기
    storeOverlay.setMap(map);

    storeMarker.addListener('click', () => {
        // 모든 주차장 인포창 닫고 리스트 active 제거, 마커 이미지 기본으로
        parkingMarkers.forEach(obj => {
            if (obj.customOverlay) obj.customOverlay.setMap(null);
            if (obj.item) obj.item.classList.remove('active');
            if (obj.marker) obj.marker.setImage(PARKING_MARKER_IMAGE);
        });

        activeParkingIndex = null;

        // 음식점 인포창
        if (storeOverlay.getMap()) {
            // 이미 떠 있으면 인포창 닫고 마커도 기본 이미지로
            storeOverlay.setMap(null);
            if (storeMarker) {
                storeMarker.setImage(STORE_MARKER_IMAGE);
            }
        } else {
            // 안 떠 있으면 → 인포창 켜고 마커를 "활성 이미지"로
            storeOverlay.setMap(map);
            if (storeMarker) {
                storeMarker.setImage(STORE_MARKER_ACTIVE_IMAGE);
            }
        }
    });

    loadParking(storeX, storeY);
});
