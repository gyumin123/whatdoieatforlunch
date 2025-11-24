if (typeof anime !== "undefined") {
    anime.createDraggable = function (target) {
        if (typeof interact === "undefined") return;

        interact(target).draggable({
            listeners: {
                move: function (event) {
                    const el = event.target;

                    let x = parseFloat(el.getAttribute("data-x"));
                    let y = parseFloat(el.getAttribute("data-y"));

                    if (isNaN(x)) x = 0;
                    if (isNaN(y)) y = 0;

                    x = x + event.dx;
                    y = y + event.dy;

                    el.style.transform = `translate(${x}px, ${y}px)`;
                    el.setAttribute("data-x", x);
                    el.setAttribute("data-y", y);
                }
            }
        });
    };
}

function initCalorieModal() {

    const searchBtn = document.getElementById("searchBtn");
    const input = document.getElementById("foodInput");
    const resultArea = document.getElementById("resultArea");
    const historyList = document.getElementById("historyList");
    const modal = document.getElementById("calorieModal");
    const form = document.querySelector(".search-box");

    let closeBtn = null;
    let overlay = null;

    if (modal) {
        closeBtn = modal.querySelector(".modal-close");
        overlay = modal.querySelector(".modal-overlay");
    }

    if (!searchBtn || !input || !resultArea || !historyList || !modal || !form) {
        setTimeout(initCalorieModal, 100);
        return;
    }

    const modalContent = modal.querySelector(".modal-content");

    if (modalContent && typeof anime !== "undefined" && typeof anime.createDraggable === "function") {
        anime.createDraggable(modalContent);
    }

    const API_KEY = "10353964cd5352bbb1ad71fa1763e9d741d80f385cdce65b01afce14d847e05d";
    const BASE_URL = "https://apis.data.go.kr/1471000/FoodNtrCpntDbInfo02/getFoodNtrCpntDbInq02";

    function searchFood() {

        const foodName = input.value.trim();

        input.classList.remove("input-error");
        input.placeholder = "음식명을 입력하세요";

        if (foodName === "") {
            input.value = "";
            input.placeholder = "검색어를 입력해주세요";
            input.classList.add("input-error");
            input.focus();
            return;
        }

        const url =
            BASE_URL +
            "?serviceKey=" + API_KEY +
            "&pageNo=1&numOfRows=5&type=xml&FOOD_NM_KR=" + encodeURIComponent(foodName);

        resultArea.innerHTML = `<div class='loading'>검색 중입니다...</div>`;

        const xhr = new XMLHttpRequest();
        xhr.open("GET", url);

        xhr.onreadystatechange = function () {

            if (xhr.readyState === XMLHttpRequest.DONE) {

                if (xhr.status >= 200 && xhr.status < 400) {

                    const parser = new DOMParser();
                    let xmlData = null;

                    try {
                        xmlData = parser.parseFromString(xhr.responseText, "text/xml");
                    } catch (error) {
                        resultArea.innerHTML = `<p>XML 파싱 실패</p>`;
                        return;
                    }

                    const items = xmlData.getElementsByTagName("item");

                    if (!items || items.length === 0) {
                        resultArea.innerHTML = `<p>검색 결과가 없습니다.</p>`;
                        return;
                    }

                    saveHistory(foodName);
                    renderHistory();

                    let html = "";
                    let i = 0;

                    while (i < items.length) {
                        const item = items[i];

                        let nameNode = item.getElementsByTagName("FOOD_NM_KR")[0];
                        let energyNode = item.getElementsByTagName("AMT_NUM1")[0];
                        let carboNode = item.getElementsByTagName("AMT_NUM2")[0];
                        let proteinNode = item.getElementsByTagName("AMT_NUM3")[0];
                        let fatNode = item.getElementsByTagName("AMT_NUM4")[0];
                        let dateNode = item.getElementsByTagName("RESEARCH_YMD")[0];

                        let name = nameNode ? nameNode.textContent : "-";
                        let energy = energyNode ? energyNode.textContent : "-";
                        let carbo = carboNode ? carboNode.textContent : "-";
                        let protein = proteinNode ? proteinNode.textContent : "-";
                        let fat = fatNode ? fatNode.textContent : "-";
                        let research = dateNode ? dateNode.textContent : "-";

                        html += `
                            <div class='food-card'>
                                <strong>${name}</strong>
                                <p>에너지: <b>${energy}</b> kcal</p>
                                <p>탄수화물: ${carbo} g | 단백질: ${protein} g | 지방: ${fat} g</p>
                                <p class='date'>분석일자: ${research}</p>
                            </div>
                        `;

                        i = i + 1;
                    }

                    resultArea.innerHTML = html;

                } else {
                    resultArea.innerHTML = `<p>서버 응답 오류 (상태코드: ${xhr.status})</p>`;
                }
            }
        };

        xhr.send();
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        searchFood();
    });

    searchBtn.addEventListener("click", function (e) {
        e.preventDefault();
        searchFood();
    });

    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            searchFood();
        }
    });

    function saveHistory(keyword) {
        if (!keyword) return;

        let cleaned = keyword.trim().toLowerCase();
        if (cleaned === "") return;

        let list = JSON.parse(localStorage.getItem("foodHistory"));
        if (!list) list = [];

        let cleanList = [];
        let i = 0;

        while (i < list.length) {
            const item = list[i].trim().toLowerCase();
            if (item !== cleaned) {
                cleanList.push(item);
            }
            i = i + 1;
        }

        cleanList.unshift(cleaned);

        if (cleanList.length > 5) {
            cleanList = cleanList.slice(0, 5);
        }

        localStorage.setItem("foodHistory", JSON.stringify(cleanList));
    }

    function renderHistory() {

        let list = JSON.parse(localStorage.getItem("foodHistory"));
        if (!list) list = [];

        historyList.innerHTML = "";

        if (list.length === 0) {
            historyList.innerHTML = `<li><span>최근 검색어가 없습니다.</span></li>`;
            return;
        }

        let i = 0;
        while (i < list.length) {
            const word = list[i];

            const li = document.createElement("li");
            li.classList.add("history-item");

            const span = document.createElement("span");
            span.textContent = word;

            const btn = document.createElement("button");
            btn.textContent = "x";

            span.addEventListener("click", function () {
                input.value = word;
                searchFood();
            });

            btn.addEventListener("click", function () {
                deleteHistory(word);
            });

            li.appendChild(span);
            li.appendChild(btn);

            historyList.appendChild(li);

            i = i + 1;
        }
    }

    function deleteHistory(keyword) {
        let list = JSON.parse(localStorage.getItem("foodHistory"));
        if (!list) list = [];

        let newList = [];
        let i = 0;

        while (i < list.length) {
            if (list[i] !== keyword) {
                newList.push(list[i]);
            }
            i = i + 1;
        }

        localStorage.setItem("foodHistory", JSON.stringify(newList));
        renderHistory();
    }

    renderHistory();

    const floatingBtn = document.querySelector(".floating-calorie-btn");

    if (floatingBtn) {
        floatingBtn.addEventListener("click", function (e) {
            e.preventDefault();
            modal.classList.add("show");
            document.body.classList.add("no-scroll");
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", function () {
            modal.classList.remove("show");
            document.body.classList.remove("no-scroll");
        });
    }
}

document.addEventListener("DOMContentLoaded", initCalorieModal);
