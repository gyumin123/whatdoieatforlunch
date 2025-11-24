function initFloatingPeco() {

    const peco = document.getElementById("floatingPeco");
    const pecoText = document.getElementById("pecoText");
    const profileBtn = document.getElementById("floatingProfile");


    if (!peco || !pecoText) {
        setTimeout(initFloatingPeco, 50);
        return;
    }


    let isLoggedIn = false;
    if (localStorage.getItem("loggedInUser")) {
        isLoggedIn = true;
    }


    function updatePecoText() {
        if (isLoggedIn === true) {
            pecoText.textContent = "LOG OUT";
        } else {
            pecoText.textContent = "LOGIN";
        }

        if (profileBtn) {
            if (isLoggedIn === true) {
                profileBtn.style.display = "block";
            } else {
                profileBtn.style.display = "none";
            }
        }
    }

    updatePecoText();



    peco.addEventListener("click", function () {
        const currentPath = window.location.pathname;


        if (isLoggedIn === false) {


            if (currentPath.includes("/pages/")) {
                window.location.href = "./auth.html";
            } else {
                window.location.href = "./pages/auth.html";
            }
            return;
        }


        localStorage.removeItem("loggedInUser");
        isLoggedIn = false;
        updatePecoText();


        if (currentPath.includes("/pages/")) {
            window.location.href = "../index.html";
        } else {
            window.location.href = "./index.html";
        }
    });



    if (profileBtn) {
        profileBtn.addEventListener("click", function () {
            const currentPath = window.location.pathname;

            if (currentPath.includes("/pages/")) {
                window.location.href = "./auth.html";
            } else {
                window.location.href = "./pages/auth.html";
            }
        });
    }
}

document.addEventListener("DOMContentLoaded", initFloatingPeco);
