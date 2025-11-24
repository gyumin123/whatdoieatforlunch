

document.addEventListener("DOMContentLoaded", function () {


    const form = document.getElementById("authForm");
    if (!form) return;

    const email = document.getElementById("email");
    const password = document.getElementById("password");

    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");
    const formStatus = document.getElementById("formStatus");

    const toggleForm = document.getElementById("toggleForm");
    const authTitle = document.getElementById("authTitle");
    const authDesc = document.getElementById("authDesc");
    const authBg = document.getElementById("authBg");
    const submitBtn = document.querySelector(".btn-submit");
    const logoutBtn = document.getElementById("logoutBtn");

    const tagSection = document.getElementById("tagSection");
    const tagInput = document.getElementById("tagInput");
    const tagList = document.getElementById("tagList");
    const tagMessage = document.getElementById("tagMessage");

    let isLogin = true;
    let tags = [];

    tagSection.style.display = "none";

    function hideAfterDelay(element) {
        setTimeout(() => {
            element.classList.remove("active");
            element.textContent = "";
        }, 1000);
    }

    function getUsers() {
        const saved = localStorage.getItem("users");
        if (!saved) return [];
        return JSON.parse(saved);
    }

    function saveUsers(users) {
        localStorage.setItem("users", JSON.stringify(users));
    }

    function saveTagToUser() {
        const logged = localStorage.getItem("loggedInUser");
        if (!logged) return;

        const users = getUsers();
        let i = 0;
        while (i < users.length) {
            if (users[i].email === logged) {
                users[i].tags = tags;
            }
            i++;
        }
        saveUsers(users);
    }

    function renderTags() {
        let html = "";
        let i = 0;
        while (i < tags.length) {
            html += `
                <li>
                    #${tags[i]}
                    <span class="delete-tag" data-index="${i}">×</span>
                </li>
            `;
            i++;
        }
        tagList.innerHTML = html;
    }

    function showTagMessage(msg, type) {
        if (!type) type = "error";
        tagMessage.textContent = msg;
        tagMessage.className = `msg ${type} active`;
        hideAfterDelay(tagMessage);
    }

    function showMessage(msg, type) {
        if (!type) type = "error";
        formStatus.textContent = msg;
        formStatus.className = `form-status msg ${type} active`;


        hideAfterDelay(formStatus);
    }

    tagInput.addEventListener("keydown", async function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();

        let value = tagInput.value.trim();
        if (value.startsWith("#")) value = value.substring(1);
        if (value === "") return;

        if (tags.length >= 3) {
            showTagMessage("태그는 최대 3개까지 가능합니다.");
            tagInput.value = "";
            return;
        }

        let duplicated = false;
        let x = 0;
        while (x < tags.length) {
            if (tags[x] === value) duplicated = true;
            x++;
        }
        if (duplicated) {
            showTagMessage("이미 등록된 태그입니다.");
            return;
        }

        const tempId = "pending-" + Date.now();
        const li = document.createElement("li");
        li.className = "pending-tag";
        li.id = tempId;
        li.innerHTML = `
            #${value}
            <span class="delete-tag">×</span>
        `;
        tagList.appendChild(li);

        showTagMessage("");
        tagInput.value = "";

        const allowed = [
            "파스타","돈까스","햄버거","라멘","라면","샌드위치","포케","꿔바로우",
            "칠리새우","피자","푸아그라","부르기뇽","초밥","스시","김밥","카레",
            "스테이크","광어","돌돔","우럭","에스까르고","과메기","석화","홍게"
        ];

        let allowedMatch = false;
        let i = 0;
        while (i < allowed.length) {
            if (allowed[i] === value) allowedMatch = true;
            i++;
        }

        if (allowedMatch) {
            document.getElementById(tempId).remove();
            tags.push(value);
            renderTags();
            saveTagToUser();
            return;
        }

        try {
            const API_KEY = "10353964cd5352bbb1ad71fa1763e9d741d80f385cdce65b01afce14d847e05d";
            const base = "https://apis.data.go.kr/1471000/FoodNtrCpntDbInfo02/getFoodNtrCpntDbInq02";
            const url = `${base}?serviceKey=${API_KEY}&pageNo=1&numOfRows=100&type=xml&FOOD_NM_KR=${value}`;

            const res = await fetch(url);
            const xmlText = await res.text();

            const parser = new DOMParser();
            const xml = parser.parseFromString(xmlText, "text/xml");
            const items = xml.getElementsByTagName("item");

            if (!items || items.length === 0) {
                document.getElementById(tempId).remove();
                showTagMessage("존재하지 않는 음식명입니다.");
                return;
            }

            let found = false;
            let k = 0;
            while (k < items.length) {
                const node = items[k].getElementsByTagName("FOOD_NM_KR")[0];
                if (node) {
                    const name = node.textContent.trim();
                    if (name === value) found = true;
                    if (value === "돈까스" && name.indexOf("돈가스") !== -1) found = true;
                    if (value === "라멘" && name.indexOf("라면") !== -1) found = true;
                }
                k++;
            }

            if (!found) {
                document.getElementById(tempId).remove();
                showTagMessage("공공데이터에 존재하지 않는 음식입니다.");
                return;
            }

            document.getElementById(tempId).remove();
            tags.push(value);
            renderTags();
            saveTagToUser();

        } catch (err) {
            document.getElementById(tempId).remove();
            showTagMessage("데이터 확인 중 문제가 발생했습니다.");
        }
    });

    tagList.addEventListener("click", function (e) {
        if (!e.target.classList.contains("delete-tag")) return;

        const li = e.target.parentElement;
        const text = li.textContent.replace("×", "").trim().substring(1);

        tags = tags.filter(function (t) {
            return t !== text;
        });

        renderTags();
        saveTagToUser();
    });

    function validateInputs() {
        emailError.textContent = "";
        passwordError.textContent = "";
        formStatus.textContent = "";

        let ok = true;

        if (email.value.trim() === "") {
            emailError.textContent = "이메일을 입력해주세요.";
            emailError.classList.add("active");
            hideAfterDelay(emailError);
            ok = false;
        } else if (email.value.indexOf("@") === -1) {
            emailError.textContent = "이메일 형식이 올바르지 않습니다.";
            emailError.classList.add("active");
            hideAfterDelay(emailError);
            ok = false;
        }

        const logged = localStorage.getItem("loggedInUser");
        if (!logged) {
            if (password.value.trim() === "") {
                passwordError.textContent = "비밀번호를 입력해주세요.";
                passwordError.classList.add("active");
                hideAfterDelay(passwordError);
                ok = false;
            } else if (password.value.length < 6) {
                passwordError.textContent = "6자리 이상이어야 합니다.";
                passwordError.classList.add("active");
                hideAfterDelay(passwordError);
                ok = false;
            }
        }
        return ok;
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!validateInputs()) return;

        const users = getUsers();
        const inputEmail = email.value.trim();

        let userIndex = -1;
        let i = 0;
        while (i < users.length) {
            if (users[i].email === inputEmail) userIndex = i;
            i++;
        }

        const user = users[userIndex];
        const logged = localStorage.getItem("loggedInUser");

        if (logged) {
            const currentPw = document.getElementById("currentPassword");
            const newPw = document.getElementById("newPassword");

            if (currentPw.value !== user.password) {
                const err = document.getElementById("currentPasswordError");
                err.textContent = "비밀번호가 일치하지 않습니다.";
                err.classList.add("active");
                hideAfterDelay(err);
                return;
            }
            if (newPw.value.length < 6) {
                const err = document.getElementById("newPasswordError");
                err.textContent = "새 비밀번호는 6자리 이상이어야 합니다.";
                err.classList.add("active");
                hideAfterDelay(err);
                return;
            }

            user.password = newPw.value;
            user.tags = tags;
            saveUsers(users);

            // 🔥 요청사항: 정보 저장 성공 → 메인 화면 이동
            window.location.href = "../index.html";
            return;
        }

        if (isLogin) {
            if (!user) {
                showMessage("가입되지 않은 이메일입니다.");
                return;
            }
            if (user.password !== password.value.trim()) {
                showMessage("비밀번호가 올바르지 않습니다.");
                return;
            }

            localStorage.setItem("loggedInUser", user.email);
            setTimeout(function () {
                window.location.href = "../index.html";
            }, 500);
        } else {
            if (user) {
                showMessage("이미 가입된 이메일입니다.");
                return;
            }

            const newUser = {
                email: inputEmail,
                password: password.value.trim(),
                tags: tags.slice(0, 3)
            };

            users.push(newUser);
            saveUsers(users);
            localStorage.setItem("loggedInUser", newUser.email);

            setTimeout(function () {
                window.location.href = "../index.html";
            }, 500);
        }
    });

    toggleForm.addEventListener("click", function (e) {
        e.preventDefault();

        isLogin = !isLogin;

        form.reset();
        tags = [];
        renderTags();
        formStatus.textContent = "";
        showTagMessage("");

        if (isLogin) {
            authTitle.textContent = "LOGIN";
            submitBtn.textContent = "로그인";
            toggleForm.textContent = "회원가입";
            // authBg.src = "../images/log-in.jpg";
            tagSection.style.display = "none";
        } else {
            authTitle.textContent = "SIGN UP";
            submitBtn.textContent = "회원가입";
            toggleForm.textContent = "로그인";
            // authBg.src = "../images/sign-up.jpg";

            setTimeout(function () {
                tagSection.style.display = "block";
                tagInput.focus();
            }, 30);
        }
    });

    const initial = localStorage.getItem("loggedInUser");

    if (initial) {
        const users = getUsers();
        let found = null;
        let j = 0;
        while (j < users.length) {
            if (users[j].email === initial) found = users[j];
            j++;
        }

        if (found) {
            form.classList.add("profile-mode");

            authTitle.textContent = "PROFILE";
            submitBtn.textContent = "정보 저장";
            toggleForm.classList.add("hidden");
            logoutBtn.classList.remove("hidden");
            document.querySelector(".auth-links").style.display = "none";

            email.value = found.email;
            email.readOnly = true;

            password.insertAdjacentHTML("afterend", `
                <label>현재 비밀번호</label>
                <input type="password" id="currentPassword">
                <p class="error-text msg error" id="currentPasswordError"></p>

                <label>새 비밀번호</label>
                <input type="password" id="newPassword">
                <p class="error-text msg error" id="newPasswordError"></p>
            `);

            password.style.display = "none";

            tags = found.tags ? found.tags.slice() : [];
            tagSection.style.display = "block";
            renderTags();

            const currentPwInput = document.getElementById("currentPassword");
            const currentPwError = document.getElementById("currentPasswordError");

            currentPwInput.addEventListener("input", function () {
                if (currentPwInput.value === found.password) {
                    currentPwError.className = "error-text msg success active";
                    hideAfterDelay(currentPwError);
                } else {
                    currentPwError.textContent = "비밀번호가 일치하지 않습니다.";
                    currentPwError.className = "error-text msg error active";
                    hideAfterDelay(currentPwError);
                }
            });
        }
    }

    logoutBtn.addEventListener("click", function (e) {
        e.preventDefault();
        localStorage.removeItem("loggedInUser");
        window.location.href = "../index.html";
    });

});
