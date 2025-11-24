


(() => {
    const calorieObserver = new MutationObserver(() => {
        const btn = document.getElementById("floatingCalorieBtn");
        const modal = document.getElementById("calorieModal");


        if (btn && modal) {
            console.log("칼로리 버튼과 모달 모두 DOM에 로드");

            initFloatingCalorie(btn, modal);


            calorieObserver.disconnect();
        }
    });


    calorieObserver.observe(document.body, { childList: true, subtree: true });


    function initFloatingCalorie(btn, modal) {

        if (btn.dataset.bound === "true") return;
        btn.dataset.bound = "true";

        console.log("칼로리 버튼 클릭 이벤트 연결 완료");


        btn.addEventListener("click", () => {
            console.log("버튼 클릭 → 모달 오픈 시도");
            modal.classList.add("show");
            document.body.style.overflow = "hidden";
        });


        const closeBtn = modal.querySelector(".modal-close");
        const overlay = modal.querySelector(".modal-overlay");


        const closeModal = () => {
            console.log("모달 닫기");
            modal.classList.remove("show");
            document.body.style.overflow = "";
        };


        if (closeBtn) closeBtn.addEventListener("click", closeModal);


        if (overlay) overlay.addEventListener("click", closeModal);


        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.classList.contains("show")) {
                closeModal();
            }
        });
    }
})();
