const tabs = document.querySelectorAll(".tab-btn");
const newsList = document.getElementById("newsList");
const themeList = document.querySelector(".theme-list");

const isLoggedIn = !!localStorage.getItem("loggedInUser");



function getDiaryArray() {
    try {
        const raw = localStorage.getItem("lunchDiary");
        if (!raw) return [];
        const obj = JSON.parse(raw);

        return Object.entries(obj).map(([date, text]) => ({
            title: date,
            desc: text
        }));
    } catch (e) {
        console.error("Diary load error:", e);
        return [];
    }
}



const newsData = {
    food: [
        {
            title: "수복찜갈비",
            desc: "50년 전통의 찜갈비 전문점으로, 부드럽고 쫄깃한 한우 갈비의 감칠맛이 일품입니다.",
            addr: "대구광역시 중구 동인동1가 334-1",
            tel: "053-423-8667",
            hours: "10:00 ~ 21:00",
            parking: "주차 10대 가능",
            menu: "한우 찜갈비(200g) 30,000원, 쇠고기 찌개 9,000원",
            img: '../images/main/soobok.jpg'
        },
        {
            title: "부창생갈비",
            desc: "40년 동안 생갈비 단일 메뉴로 승부하는 한우갈비 전문점. 참숯에 구운 갈비와 집된장찌개가 별미입니다.",
            addr: "대구광역시 중구 동산동 120",
            tel: "053-255-0968",
            hours: "11:00 ~ 21:30",
            parking: "20대 가능",
            menu: "부창생갈비(150g) 32,000원, 된장찌개, 비지찌개",
            img: '../images/main/boochang.png'
        },
        {
            title: "대동면옥",
            desc: "55년 전통의 평양냉면 전문점. 뜨거운 육수와 냉면의 조화가 일품이며, 대구를 대표하는 노포입니다.",
            addr: "대구광역시 중구 동산동 180-20",
            tel: "053-255-4450",
            hours: "11:30 ~ 20:30",
            parking: "유료주차장 이용",
            menu: "평양물냉면 10,000원, 한우갈비탕 15,000원",
            img: '../images/main/daedong.jpg'
        }
    ],

    cafe: [
        {
            title: "종로초밥",
            desc: "편안한 분위기에서 합리적인 가격으로 즐기는 초밥 전문점. 오뎅탕이 별미입니다.",
            addr: "대구광역시 중구 종로1가 41-35",
            tel: "053-252-0321",
            hours: "11:00 ~ 22:00",
            parking: "유료주차 가능",
            menu: "광어회 50,000원, 모둠초밥 40,000원",
            img: '../images/main/jongro.png'
        },
        {
            title: "부산안면옥",
            desc: "56년 전통을 자랑하는 평양냉면의 원조. 한우 사골 육수의 깊은 맛으로 유명합니다.",
            addr: "대구광역시 중구 공평동 8-4",
            tel: "053-424-9389",
            hours: "11:00 ~ 20:30",
            parking: "유료주차장 이용",
            menu: "평양냉면 12,000원, 어복쟁반 75,000원",
            img: '../images/main/boosan.png'
        },
        {
            title: "한우장식당",
            desc: "25년 전통의 한우설렁탕 전문점으로, 진한 사골국물의 깊은 맛이 일품입니다.",
            addr: "대구광역시 중구 전동 20-1",
            tel: "053-257-1125",
            hours: "24시간 영업",
            parking: "유료주차 이용",
            menu: "설렁탕 9,000원, 꼬리곰탕 15,000원",
            img: '../images/main/hanwoo.png'
        }
    ]
};



const postItColors = [
    "#FFF9C4", "#FFECB3", "#FFE0B2",
    "#F8BBD0", "#C8E6C9", "#BBDEFB"
];



function renderCards(container, data) {
    if (!container) return;

    container.innerHTML = data
        .map((item) => {
            const color = postItColors[Math.floor(Math.random() * postItColors.length)];
            const isDummy = item.title === "나의 식단일기";

            return `
    <div class="card postit-card" style="background:${color}" spellcheck="false">
        ${!isDummy ? `
            <div class="card-btns">
                <button class="edit-btn" data-title="${item.title}">✎</button>
                <button class="delete-btn" data-title="${item.title}">×</button>
            </div>
        ` : ""} 
        <div class="postit-content">
            <h4>${item.title}</h4>
            <p>${item.desc}</p>
        </div>
    </div>
`;
        })
        .join("");
}



const diaryData = isLoggedIn ? getDiaryArray() : [];

const dummyCards = [
    {title: "나의 식단일기", desc: "식사기록에서 시작해보세요!"},
    {title: "나의 식단일기", desc: "식사기록에서 시작해보세요!"},
    {title: "나의 식단일기", desc: "식사기록에서 시작해보세요!"},
    {title: "나의 식단일기", desc: "식사기록에서 시작해보세요!"}
];

let finalCards = [];

if (diaryData.length > 0) {
    const sorted = diaryData.sort((a, b) => (a.title < b.title ? 1 : -1));
    finalCards = sorted.slice(0, 4);

    while (finalCards.length < 4) {
        finalCards.push(dummyCards[finalCards.length]);
    }
} else {
    finalCards = dummyCards;
}

if (themeList) renderCards(themeList, finalCards);



if (themeList) {
    themeList.addEventListener("click", (e) => {
        if (!e.target.classList.contains("delete-btn")) return;

        const title = e.target.dataset.title;

        const raw = JSON.parse(localStorage.getItem("lunchDiary"));
        if (raw && raw[title]) {
            delete raw[title];
            localStorage.setItem("lunchDiary", JSON.stringify(raw));
        }

        updateDiaryCards();
    });
}



// 인라인 수정 기능
if (themeList) {
    themeList.addEventListener("click", (e) => {
        if (!e.target.classList.contains("edit-btn")) return;

        const title = e.target.dataset.title;

        const raw = JSON.parse(localStorage.getItem("lunchDiary"));
        if (!raw || !raw[title]) return;

        const card = e.target.closest(".postit-card");
        const pTag = card.querySelector("p");

        const originalText = raw[title];

        const textarea = document.createElement("textarea");
        textarea.value = originalText;
        textarea.spellcheck = false;
        textarea.style.width = "100%";
        textarea.style.height = "auto";
        textarea.style.minHeight = "12rem";
        textarea.style.fontSize = "0.9rem";
        textarea.style.fontWeight = "500";
        textarea.style.border = "none";
        textarea.style.outline = "none";
        textarea.style.resize = "none";
        textarea.style.background = "transparent";
        textarea.style.color = "#444";
        textarea.style.lineHeight = "1.4";
        textarea.style.fontFamily = "inherit";
        textarea.style.zIndex = "10";
        textarea.style.overflow = "hidden";

        function autoResize(el) {
            el.style.height = "auto";
            el.style.height = (el.scrollHeight) + "px";
        }

        textarea.addEventListener("input", () => autoResize(textarea));
        autoResize(textarea);

        pTag.replaceWith(textarea);
        textarea.focus();

        function finishEdit() {
            const newValue = textarea.value.trim();
            if (newValue !== "") raw[title] = newValue;

            localStorage.setItem("lunchDiary", JSON.stringify(raw));
            updateDiaryCards();
        }

        textarea.addEventListener("blur", finishEdit);

        textarea.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter") {
                ev.preventDefault();
                textarea.blur();
            }
        });
    });
}




function updateDiaryCards() {
    const updatedDiary = getDiaryArray();
    let newCards = [];

    if (updatedDiary.length > 0) {
        const sorted = updatedDiary.sort((a, b) => (a.title < b.title ? 1 : -1));
        newCards = sorted.slice(0, 4);

        while (newCards.length < 4) {
            newCards.push(dummyCards[newCards.length]);
        }
    } else {
        newCards = dummyCards;
    }

    renderCards(themeList, newCards);
}




let currentIndex = { food: 0, cafe: 0 };

function renderNews(type) {
    if (!newsList || !newsData[type]) return;

    const item = newsData[type][currentIndex[type]];

    newsList.innerHTML = `
    <div class="store-view">
      <div class="store-img">
        <img src="${item.img}" alt="${item.title}" draggable="false">
      </div>
      <div class="store-info">
        <h4>${item.title}</h4>
        <p class="store-desc">"${item.desc}"</p>
        <p><strong>주소:</strong> ${item.addr}</p>
        <p><strong>영업시간:</strong> ${item.hours}</p>
        <p><strong>주차:</strong> ${item.parking}</p>
        <p><strong>추천메뉴:</strong> ${item.menu}</p>
        <p><strong>연락처:</strong> ${item.tel}</p>
      </div>
      <button class="next-btn" data-type="${type}">›</button>
    </div>
  `;
}

if (newsList) renderNews("food");

if (tabs.length > 0 && newsList) {
    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            tabs.forEach((t) => t.classList.remove("active"));
            tab.classList.add("active");
            renderNews(tab.dataset.type);
        });
    });
}

if (newsList) {
    newsList.addEventListener("click", (e) => {
        if (!e.target.classList.contains("next-btn")) return;

        const type = e.target.dataset.type;
        currentIndex[type] = (currentIndex[type] + 1) % newsData[type].length;
        renderNews(type);
    });
}




document.addEventListener("DOMContentLoaded", () => {
    const slideContainer = document.querySelector(".slide-container");
    const slides = document.querySelectorAll(".slide");

    if (!slideContainer || slides.length <= 1) return;

    const clone = slides[0].cloneNode(true);
    slideContainer.appendChild(clone);

    let index = 0;
    const slideCount = slides.length;
    const time = 3000;

    function moveSlide() {
        index++;
        slideContainer.style.transition = "transform 0.8s ease-in-out";
        slideContainer.style.transform = `translateX(-${index * 100}%)`;

        if (index === slideCount) {
            setTimeout(() => {
                slideContainer.style.transition = "none";
                slideContainer.style.transform = "translateX(0)";
                index = 0;
            }, 800);
        }
    }

    setInterval(moveSlide, time);
});



//퀵메뉴구현
document.addEventListener('DOMContentLoaded', () => {
    const locationButtons = document.querySelectorAll('.location-list button');

    locationButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const dongName = e.target.textContent;

            const quickSearchData = {
                menu: "", // 상관없음
                region: "중구",// 고정
                dong: dongName, // 클릭한 '동'
                laziness: "50",// 고정
                hunger: "50"// 고정
            };

            localStorage.setItem('검색데이터', JSON.stringify(quickSearchData));

            window.location.href = './pages/findrestaurant.html';
        });
    });
});
