    /**
 * @file geolocation.js
 * @description Geolocation API
 */
/**

 * @returns {Promise<{lat: number, lon: number}>}
 */
function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            return reject(new Error('Geolocation을 지원하지 않는 브라우저입니다.'));
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                resolve({ lat, lon });
            },
            (error) => {
                let errorMessage = "위치 정보를 가져올 수 없습니다.";


                reject(new Error(errorMessage));
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
    });
}