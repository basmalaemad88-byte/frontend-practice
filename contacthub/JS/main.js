
const addBtn = [...document.querySelectorAll("button")]
  .find(btn => btn.innerText.includes("Add Contact"));

const modal = document.createElement("div");
modal.style.cssText = `
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.5);
  display: none;
  justify-content: center;
  align-items: center;
  z-index: 9999;
`;

modal.innerHTML = `
  <div style="background:#fff;padding:20px;border-radius:10px;width:350px">
    <h4 class="mb-3">Add Contact</h4>

    <input id="name" class="form-control mb-2" placeholder="Name">
    <input id="phone" class="form-control mb-2" placeholder="Phone">
    <input id="email" class="form-control mb-3" placeholder="Email">

    <button id="saveContact" class="btn btn-primary w-100 mb-2">Save</button>
    <button id="closeModal" class="btn btn-secondary w-100">Close</button>
  </div>
`;

document.body.appendChild(modal);


addBtn.addEventListener("click", () => {
  modal.style.display = "flex";
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

document.getElementById("closeModal").onclick = () => {
  modal.style.display = "none";
};

let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
let editIndex = null;


const leftSection = document.querySelector(".left-section");
const emptyState = document.querySelector(".left-section .mt-5");

const contactsContainer = document.createElement("div");
contactsContainer.className = "mt-4";
leftSection.appendChild(contactsContainer);


function validate(name, phone, email) {
  const phoneRegex = /^[0-9]{10,15}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || !phone || !email) {
    Swal.fire("Error", "All fields are required", "error");
    return false;
  }

  if (!phoneRegex.test(phone)) {
    Swal.fire("Error", "Invalid phone number", "error");
    return false;
  }

  if (!emailRegex.test(email)) {
    Swal.fire("Error", "Invalid email address", "error");
    return false;
  }

  return true;
}


document.getElementById("saveContact").addEventListener("click", () => {
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();

  if (!validate(name, phone, email)) return;

  const contact = { name, phone, email, favorite: false };

  if (editIndex === null) {
    contacts.push(contact);
    Swal.fire("Success", "Contact Added", "success");
  } else {
    contacts[editIndex] = contact;
    Swal.fire("Updated", "Contact Updated", "success");
    editIndex = null;
  }

  localStorage.setItem("contacts", JSON.stringify(contacts));
  modal.style.display = "none";
  clearForm();
  displayContacts();
});

function displayContacts(list = contacts) {
  contactsContainer.innerHTML = "";

  if (list.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  list.forEach((c, i) => {
    contactsContainer.innerHTML += `
      <div class="bg-white rounded-3 p-3 mb-3 box-shadow-cards d-flex justify-content-between align-items-center">
        <div>
          <h6 class="mb-1">${c.name}</h6>
          <small class="text-muted">${c.phone}</small><br>
          <small class="text-muted">${c.email}</small>
        </div>

        <div class="d-flex gap-3 align-items-center">
          <a href="tel:${c.phone}" class="text-dark">
            <i class="fa-solid fa-phone"></i>
          </a>

          <a href="mailto:${c.email}" class="text-dark">
            <i class="fa-solid fa-envelope"></i>
          </a>

          <i class="fa-solid fa-star ${c.favorite ? "text-warning" : "text-muted"}"
             style="cursor:pointer"
             onclick="toggleFavorite(${i})"></i>

          <i class="fa-solid fa-pen text-primary"
             style="cursor:pointer"
             onclick="editContact(${i})"></i>

          <i class="fa-solid fa-trash text-danger"
             style="cursor:pointer"
             onclick="deleteContact(${i})"></i>
        </div>
      </div>
    `;
  });
}


window.editContact = function (index) {
  editIndex = index;
  const c = contacts[index];

  document.getElementById("name").value = c.name;
  document.getElementById("phone").value = c.phone;
  document.getElementById("email").value = c.email;

  modal.style.display = "flex";
};

window.deleteContact = function (index) {
  Swal.fire({
    title: "Are you sure?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
  }).then(res => {
    if (res.isConfirmed) {
      contacts.splice(index, 1);
      localStorage.setItem("contacts", JSON.stringify(contacts));
      displayContacts();
      Swal.fire("Deleted", "Contact Removed", "success");
    }
  });
};

window.toggleFavorite = function (index) {
  contacts[index].favorite = !contacts[index].favorite;
  localStorage.setItem("contacts", JSON.stringify(contacts));
  displayContacts();
};


document.querySelector(".search-box input").addEventListener("input", e => {
  const value = e.target.value.toLowerCase();

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(value) ||
    c.phone.includes(value) ||
    c.email.toLowerCase().includes(value)
  );

  displayContacts(filtered);
});


function clearForm() {
  document.getElementById("name").value = "";
  document.getElementById("phone").value = "";
  document.getElementById("email").value = "";
}


displayContacts();
