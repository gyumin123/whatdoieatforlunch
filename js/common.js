document.addEventListener("DOMContentLoaded", function () {


    const currentPath = window.location.pathname;


    let isInPages = false;
    if (currentPath.includes("/pages/") || currentPath.includes("/pages")) {
        isInPages = true;
    }


    const pathPrefix = isInPages ? "../" : "./";


    loadComponent("header", pathPrefix + "components/header.html", function () {

        const loggedIn = localStorage.getItem("loggedInUser");
        const $deletelocal = document.getElementById("delete-localstorage");

        if ($deletelocal) {
            $deletelocal.addEventListener("click", function (e) {
                const keysToDelete = ['검색데이터', '검색결과'];
                deleteLocalStorageItems(keysToDelete);
            });
        } else {
            return;
        }
        let isDiaryPage = false;
        if (currentPath.includes("diary") || currentPath.includes("calendar")) {
            isDiaryPage = true;
        }


        if (!loggedIn && isDiaryPage) {
            const headerBox = document.getElementById("header");

            if (headerBox) {
                const warnBox = document.createElement("div");
                warnBox.className = "warning-guest";
                headerBox.insertAdjacentElement("afterend", warnBox);
            }
        }


        if (!loggedIn) {
            const diaryLink = document.querySelector('nav a[href*="calendar"]');

            if (diaryLink) {
                diaryLink.classList.add("diary-link");

                diaryLink.addEventListener("click", function (e) {
                    e.preventDefault();


                    const old = diaryLink.parentElement.querySelector(".diary-locked-text");
                    if (old) old.remove();


                    const msg = document.createElement("div");
                    msg.className = "diary-locked-text";
                    msg.textContent = "로그인을 해주세요";

                    diaryLink.insertAdjacentElement("beforeend", msg);

                    // 1초 뒤에 사라짐
                    setTimeout(function () {
                        msg.style.opacity = "0";
                        setTimeout(function () {
                            msg.remove();
                        }, 400);
                    }, 1000);
                });
            }
        }
    });


    loadComponent("footer", pathPrefix + "components/footer.html");


    loadComponent("floating", pathPrefix + "components/floating.html", function () {
        const script = document.createElement("script");
        script.src = pathPrefix + "js/floating.js";
        script.defer = true;
        document.body.appendChild(script);

        setTimeout(function () {
            if (typeof initFloatingPeco === "function") {
                initFloatingPeco();
            } else {
                console.warn("⚠ initFloatingPeco() 함수가 아직 없습니다.");
            }
        }, 50);
    });


    loadComponent("calorie-floating", pathPrefix + "components/calorie-floating.html", function () {
        const script = document.createElement("script");
        script.src = pathPrefix + "js/floating-calorie.js";
        script.defer = true;
        document.body.appendChild(script);
    });


    loadComponent("calorieModalWrapper", pathPrefix + "components/calorie-modal.html", function () {
        setTimeout(function () {
            const script = document.createElement("script");
            script.src = pathPrefix + "js/calorie-modal.js";
            script.defer = true;
            document.body.appendChild(script);
        }, 100);
    });

});



function loadComponent(id, filePath, callback) {
    const request = new XMLHttpRequest();
    request.open("GET", filePath, true);

    request.onload = function () {
        if (request.status === 200) {
            const target = document.getElementById(id);

            if (target) {
                target.innerHTML = request.responseText;
            } else {
                console.warn("⚠ id가 '" + id + "'인 요소를 찾을 수 없습니다.");
            }

            if (callback) {
                callback();
            }

        } else {
            console.error(filePath + " 파일을 불러오지 못했습니다. (코드: " + request.status + ")");
        }
    };

    request.onerror = function () {
        console.error(filePath + " 파일 요청 중 오류 발생");
    };

    request.send();
}

const deleteLocalStorageItems = (keys) => {
    if (!window.localStorage) {
        console.error("이 브라우저는 Local Storage를 지원하지 않습니다.");
        return;
    }

    keys.forEach(key => {
        window.localStorage.removeItem(key);
        console.log(`Local Storage 키 '${key}'가 삭제되었습니다.`);
    });


};

const initializeDeleteButton = () => {
    const $deletelocal = document.getElementById("delete-localstorage");
    if ($deletelocal) {
        $deletelocal.addEventListener("click", function (e) {
            const keysToDelete = ['검색데이터', '검색결과'];
            deleteLocalStorageItems(keysToDelete);
        });
    } else {
        console.error("ID 'delete-localstorage'를 가진 요소를 찾을 수 없습니다. (HTML ID를 확인하세요)");
    }
};

document.addEventListener('DOMContentLoaded', initializeDeleteButton);