document.addEventListener("DOMContentLoaded", () => {
  const userList = document.getElementById("userList");
  const nameInput = document.getElementById("nameInput");
  const ageInput = document.getElementById("ageInput");
  const addBtn = document.getElementById("addBtn");

  let currentEditUser = null;
  let deleteUserId = null;

  let users = [];

  function showPopup(message) {
    const popup = document.createElement("div");
    popup.className = "popup-message";
    popup.innerText = message;

    document.body.appendChild(popup);

    setTimeout(() => popup.classList.add("show"), 10);

    setTimeout(() => {
      popup.classList.remove("show");
      setTimeout(() => popup.remove(), 300);
    }, 1500);
  }

  function markError(inputs) {
    inputs.forEach((input) => {
      input.classList.add("input-error", "shake");

      setTimeout(() => {
        input.classList.remove("shake");
      }, 300);
    });
  }

  function fetchUsers() {
    fetch("/tasks")
      .then((res) => res.json())
      .then((data) => {
        users = data;
        renderUsers();
      })
      .catch((err) => {
        console.error("API Error", err);
      });
  }

  function renderUsers() {
    userList.innerHTML = "";

    users.forEach((u) => {
      const div = document.createElement("div");
      div.className = "user";

      div.innerHTML = `
        <div class="user-header">
          <span class="user-id"><b>ID:</b> ${u.id}</span>

          <div class="actions">
            <button class="editBtn">✏️</button>
            <button class="deleteBtn">🗑️</button>
          </div>
        </div>
         <div class="user-body">
          <div><b>Name:</b> ${u.name}</div>
          <div><b>Age:</b> ${u.age}</div>
        </div>

      `;

      // EDIT
      div.querySelector(".editBtn").addEventListener("click", () => {
        currentEditUser = u;

        document.getElementById("oldName").innerText = u.name;
        document.getElementById("oldAge").innerText = u.age;

        document.getElementById("editNameInput").value = "";
        document.getElementById("editAgeInput").value = "";

        document.getElementById("editPopup").style.display = "flex";
      });

      // DELETE
      div.querySelector(".deleteBtn").addEventListener("click", () => {
        deleteUserId = u.id;
        document.getElementById("deletePopup").style.display = "flex";
      });

      userList.appendChild(div);
    });
  }

  //addlistener
  document.getElementById("addBtn").addEventListener("click", addUser);

  function addUser() {
    const name = nameInput.value.trim();
    const age = ageInput.value.trim();

    if (!name || !age) {
      showPopup("⚠️ Please fill all the inputs!");
      markError([nameInput, ageInput]);
      return;
    }

    const newUser = {
      id: Date.now(),
      name,
      age,
    };

    fetch("/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newUser),
    })
      .then((res) => res.json())
      .then((data) => {
        users.push(data);
        renderUsers();
        nameInput.value = "";
        ageInput.value = "";
        showPopup("✅ User added successfully!");
      })
      .catch((err) => {
        console.error("POST Error", err);
      });
  }

  document.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      input.classList.remove("input-error");
    });
  });

  addBtn.addEventListener("click", addUser);

  fetchUsers();

  //editlistener
  const editPopup = document.getElementById("editPopup");
  const saveEditBtn = document.getElementById("saveEditBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  saveEditBtn.addEventListener("click", () => {
    const newName = document.getElementById("editNameInput").value.trim();
    const newAge = document.getElementById("editAgeInput").value.trim();

    if (!newName || !newAge) {
      showPopup("⚠️ Please fill all fields!");
      markError([
        document.getElementById("editNameInput"),
        document.getElementById("editAgeInput"),
      ]);
      return;
    }

    fetch(`/tasks/${currentEditUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        age: newAge,
      }),
    })
      .then((res) => res.json())
      .then((updatedUser) => {
        const index = users.findIndex((user) => user.id === currentEditUser.id);
        users[index] = updatedUser;
        renderUsers();
        editPopup.style.display = "none";
      })
      .catch((err) => console.error("UPDATE error", err));
  });

  const deletePopup = document.getElementById("deletePopup");
  const deleteOkBtn = document.getElementById("deleteOkBtn");
  const deleteCancelBtn = document.getElementById("deleteCancelBtn");

  //deletelistener
  deleteOkBtn.addEventListener("click", () => {
    if (!deleteUserId) return;

    fetch(`/tasks/${deleteUserId}`, {
      method: "DELETE",
    })
      .then(() => {
        users = users.filter((user) => user.id !== deleteUserId);
        renderUsers();

        deletePopup.classList.remove("show");
        deletePopup.style.display = "none";
        deleteUserId = null;

        setTimeout(() => {
          showPopup("🗑️ API deleted successfully!");
        }, 200);
      })
      .catch((err) => console.error("DELETE error", err));
  });

  deleteCancelBtn.addEventListener("click", () => {
    deletePopup.style.display = "none";
    deleteUserId = null;
  });

  cancelEditBtn.addEventListener("click", () => {
    editPopup.style.display = "none";
  });
});
