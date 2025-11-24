
document.addEventListener("DOMContentLoaded", () => {
    const slideContainer = document.querySelector(".slide-container");
    const slides = document.querySelectorAll(".slide");
    if (!slideContainer || slides.length <= 1) return; // 슬라이드 1장이면 동작 X

    // 첫 번째 슬라이드를 복제해 맨 뒤에 추가
    const clone = slides[0].cloneNode(true);
    slideContainer.appendChild(clone);

    let index = 0;
    const slideCount = slides.length;
    const time = 5000; // 전환 주기 (3초)

    // 슬라이드 이동 함수
    function moveSlide() {
        index++;
        slideContainer.style.transition = "transform 0.8s ease-in-out";
        slideContainer.style.transform = `translateX(-${index * 100}%)`;

        // 마지막 복제 슬라이드에 도달했을 때 자연스럽게 처음으로 돌아감
        if (index === slideCount) {
            setTimeout(() => {
                slideContainer.style.transition = "none";
                slideContainer.style.transform = "translateX(0)";
                index = 0;
            }, 800); // transition 시간과 동일하게 설정
        }
    }

    setInterval(moveSlide, time);
});
