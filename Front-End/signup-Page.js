document.addEventListener("DOMContentLoaded", () => {
  function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString();
  }

  function showPopup(message) {
    const popup = document.createElement("div");
    popup.className = "popup-message";
    popup.innerText = message;

    document.body.appendChild(popup);

    setTimeout(() => popup.classList.add("show"), 10);

    setTimeout(() => {
      popup.classList.remove("show");
      setTimeout(() => popup.remove(), 400);
    }, 2500);
  }

  function markError(inputs) {
    inputs.forEach((input) => {
      input.classList.add("input-error", "shake");

      setTimeout(() => {
        input.classList.remove("shake");
      }, 300);
    });
  }

  const container = document.getElementById("container");
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const username = loginForm
        .querySelector('input[name="username"]')
        .value.trim();
      const password = loginForm
        .querySelector('input[name="password"]')
        .value.trim();

      if (!username || !password) {
        showPopup("📝Please fill all fields‼");
        markError(Array.from(loginForm.querySelectorAll("input")));
        return;
      }
      const savedUser = JSON.parse(sessionStorage.getItem("registeredUser"));

      if (
        savedUser &&
        username === savedUser.username &&
        // password === savedUser.password
        simpleHash(password) === savedUser._hash
      ) {
        showPopup("🎉Login successful!");
        fetch("/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        }).then(() => {
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 2000);
        });
      } else {
        setTimeout(() => {
          showPopup("🚫Invalid user!");
          markError(Array.from(loginForm.querySelectorAll("input")));
        }, 100);
        setTimeout(() => {
          showPopup("‼ User Not Found!");
          markError(Array.from(loginForm.querySelectorAll("input")));
        }, 500);
      }

      loginForm.reset();
    });
  }

  const registerForm = document.getElementById("registerForm");

  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const username = registerForm
        .querySelector('input[name="username"]')
        .value.trim();
      const email = registerForm
        .querySelector('input[name="email"]')
        .value.trim();
      const password = registerForm
        .querySelector('input[name="password"]')
        .value.trim();

      if (!username || !email || !password) {
        showPopup("📝Please fill all fields‼");
        markError(Array.from(registerForm.querySelectorAll("input")));

        return;
      }

      const usernameRegex = /^[a-zA-Z0-9]{6}$/;

      if (!usernameRegex.test(username)) {
        showPopup("👤 Username must be 6 letters or numbers!");
        return;
      }

      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z.-]+\.[a-zA-Z]{2,}$/;

      if (!emailRegex.test(email)) {
        showPopup("📧 Please enter a valid email address!");
        return;
      }

      // const passwordRegex = /^[a-zA-Z!@#$%^&*()_+=\-{}[0-9\]:;"'<>,.?/]{8}$/;
      const passwordRegex =
        /^(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])(?=.*[0-9]).{8}$/;

      if (!passwordRegex.test(password)) {
        showPopup(
          "🔐 Password must be 8 characters (1 upercase, 1 lowercase letters, 1 symbols or 1 numbers)"
        );
        return;
      }

      container.classList.add("switching");

      // const userData = { username, password };

      const userData = {
        username,
        password: "You are login",
        _hash: simpleHash(password),
      };
      sessionStorage.setItem("registeredUser", JSON.stringify(userData));

      showPopup("🎊Registration successful!");

      registerForm.reset();

      setTimeout(() => {
        container.classList.remove("active");
        container.classList.remove("switching");
      }, 800);
    });
  }

  const openRegister = document.getElementById("openRegister");
  const openLogin = document.getElementById("openLogin");

  if (openRegister && openLogin) {
    openRegister.onclick = (e) => {
      e.preventDefault();
      container.classList.add("active");
    };

    openLogin.onclick = (e) => {
      e.preventDefault();
      container.classList.remove("active");
    };
  }
  document.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      input.classList.remove("input-error");
    });
  });

  document.querySelectorAll(`input[type ="password"]`).forEach((input) => {
    input.addEventListener("mouseenter", () => {
      input.type = "text";
    });

    input.addEventListener("mouseleave", () => {
      input.type = "password";
    });
  });
});
