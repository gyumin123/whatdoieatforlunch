window.handleVWorldResponse = (data) => {
    // 3. API 응답 상태가 'OK'인지 확인
    if (data.status && data.status === 'OK' && data.result) {
        const xCoord = data.result.point.x;
        const yCoord = data.result.point.y;

        console.log("✅ JSONP 좌표 추출 성공");
        console.log(`경도 (x): ${xCoord}`);
        console.log(`위도 (y): ${yCoord}`);
    } else {
        console.log("경도위도정보:", data);
    }

    // 4. 사용이 끝난 스크립트 태그 제거 및 함수 삭제 (정리)
    const scriptTag = document.getElementById('vworld_script');
    if (scriptTag) {
        document.head.removeChild(scriptTag);
    }
    delete window.handleVWorldResponse;
};

const jsonpUrl = "https://api.vworld.kr/req/address?service=address&request=getcoord&version=2.0&crs=epsg:4326&address=%ED%99%94%EC%95%94%EB%A1%9C%20120&refine=true&simple=false&format=json&type=road&key=C04D1049-4C65-3C26-BFB7-C1F476F9B224&callback=handleVWorldResponse";

const script = document.createElement('script');
script.id = 'vworld_script';
script.src = jsonpUrl;
document.head.appendChild(script);