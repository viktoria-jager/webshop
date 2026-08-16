const API_URL = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("addBtn").addEventListener("click", addProduct);
  document.getElementById("cancelEditBtn").addEventListener("click", cancelEdit);
  document.getElementById("loadOrdersBtn").addEventListener("click", loadOrders);
  document.getElementById("saveChangesBtn").addEventListener("click", saveEdit);
  document.getElementById("hairdresser").addEventListener("change", loadCurrentSchedule);
  document.getElementById("loadAppointmentsBtn").addEventListener("click", loadAppointments);
  loadProducts();
  loadHairdressersForAdmin();
});

async function loadProducts() {
  try {
    const res = await fetch(`${API_URL}/api/products`);
    const products = await res.json();

    const list = document.getElementById("productList");
    list.innerHTML = "";

    products.forEach(p => {
    const li = document.createElement("li");

  li.innerHTML = `
    <img src="http://localhost:3000/uploads/${p.image}" width="50" />

        <div>
          <strong>${p.name}</strong> - ${p.price} €
          <p>${p.description}</p>
        </div>
        <button onclick="openEditForm(${p.id}, '${p.name}', ${p.price}, '${p.description}')">Edit</button>
        <button onclick="deleteProduct(${p.id})" style="color: red;">Delete</button>
      `;

  list.appendChild(li);
});

  } catch (err) {
    console.error(err);
    alert("Error loading products");
  }
}

function openEditForm(id, name, price, description) {
  const editSection = document.getElementById("editSection");
  if (!editSection) {
    console.error("Edit section not found in HTML!");
    return;
  }
  
  editSection.style.display = "block";
  document.getElementById("editId").value = id;
  document.getElementById("editName").value = name;
  document.getElementById("editPrice").value = price;
  document.getElementById("editDescription").value = description;

  editSection.scrollIntoView({ behavior: 'smooth' });
}

function cancelEdit() {
  document.getElementById("editSection").style.display = "none";
}

async function saveEdit() {
  const id = document.getElementById("editId").value;
  const name = document.getElementById("editName").value;
  const price = document.getElementById("editPrice").value;
  const description = document.getElementById("editDescription").value;
  const fileInput = document.getElementById("editFile");
  const imageFile = fileInput.files[0];

  const formData = new FormData();
  formData.append("name", name);
  formData.append("price", price);
  formData.append("description", description);

  if (imageFile) {
    formData.append("image", imageFile);
  }

try {
    const res = await fetch(`${API_URL}/api/products/${id}`, {
      method: "PATCH",
      body: formData
    });

    if (res.ok) {
      
      document.getElementById("adminMsg").innerText = "Product updated successfully!";
      loadProducts();
    } else {
      
      const errorData = await res.json().catch(() => ({})); 
      console.error("Server response:", res.status, errorData);
      throw new Error(`Server error: ${res.status}`);
    }
  } catch (err) {
    console.error("Error saving edit:", err);
    document.getElementById("adminMsg").innerText = "Update failed: " + err.message;
  }
}

async function deleteProduct(id) {
  const confirmDelete = confirm("Are you sure you want to delete this product?");

  if (!confirmDelete) return;

  try {
    const res = await fetch(`${API_URL}/api/products/${id}`, {  
      method: "DELETE"
    });

    if (!res.ok) {
      throw new Error("Server error during deletion");
    }

    const data = await res.json();

    document.getElementById("adminMsg").innerText =
      data.message || "Product deleted successfully";

    loadProducts();

  } catch (err) {
    console.error(err);
    document.getElementById("msg").innerText = "Delete failed";
  }
}

async function addProduct() {
  const name = document.getElementById("name").value;
  const price = document.getElementById("price").value;
  const description = document.getElementById("description").value;
  const imageFile = document.getElementById("image").files[0];

  const formData = new FormData();
  formData.append("name", name);
  formData.append("price", price);
  formData.append("description", description);
  formData.append("image", imageFile);

  try {
    const res = await fetch(`${API_URL}/api/products`, {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    document.getElementById("msg").innerText =
      data.message || "Product uploaded successfully";

    loadProducts();

  } catch (err) {
    console.error(err);
    document.getElementById("msg").innerText = "Upload failed";
  }
}

async function loadOrders() {
  
  const res = await fetch(`${API_URL}/api/orders`);
  const orders = await res.json();

  console.log("orders:", orders);

  const list = document.getElementById("orders");
  list.innerHTML = "";

  orders.forEach(order => {
    const li = document.createElement("li");

     let itemsHtml = "";

    if (order.items) {
    order.items.forEach(item => {
    itemsHtml += `${item.name} x ${item.quantity}<br>`;
    });
   }
  

li.innerHTML = `
  <strong>Order #${order.id}</strong><br>
  ${itemsHtml}
  Total: ${order.total_price}<br>
  Status: ${order.status}<br>

  <button onclick="updateStatus(${order.id}, 'pending')">Pending</button>
  <button onclick="updateStatus(${order.id}, 'shipped')">Shipped</button>
  <button onclick="updateStatus(${order.id}, 'completed')">Completed</button>

  <hr>
`;

    list.appendChild(li);
    
  });
}



async function updateStatus(id, status) {
  try {
    const res = await fetch(`${API_URL}/api/orders/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status })
    });

    if (res.ok) {
      loadOrders(); 
    } else {
      console.error("Failed to update status on server");
    }
  } catch (err) {
    console.error("Error during status update:", err);
  }
}


async function loadAppointments() {
 try {
        const [appRes, hairRes, servRes] = await Promise.all([
            fetch(`${API_URL}/api/appointments`),
            fetch(`${API_URL}/api/appointments/hairdressers`),
            fetch(`${API_URL}/api/appointments/services`)
        ]);

        const appointments = await appRes.json();
        const hairdressers = await hairRes.json();
        const services = await servRes.json();

        const list = document.getElementById("appointments");
        if (!list) return;
        list.innerHTML = "";
  appointments.forEach(app => {
            const hairdresser = hairdressers.find(h => h.id === app.hairdresserId);
            const service = services.find(s => s.id === app.serviceId);

            const li = document.createElement("li");
            li.style.borderBottom = "1px solid #ccc";
            li.style.padding = "10px";
            li.style.listStyle = "none";

            const price = app.priceEUR || (service ? service.priceEUR : null);
            const priceTag = price ? ` | 💰 ${price} €` : "";

            li.innerHTML = `
                <strong>${app.name}</strong> (${app.email}) <br>
                📅 Date: ${app.date.split('T')[0]} | 
                ⏰ ${app.startTime.substring(0, 5)} - ${app.endTime.substring(0, 5)} ${priceTag} <br>
                💇 Hairdresser: <strong>${hairdresser ? hairdresser.name : "Unknown (" + app.hairdresserId + ")"}</strong> | 
                ✨ Service: <strong>${service ? service.name : "Unknown (" + app.serviceId + ")"}</strong>
                <br>
                <button onclick="deleteAppointment(${app.id})" style="color:red; margin-top:5px;">Delete</button>
            `;
            list.appendChild(li);
        });
    } catch (err) {
        console.error("Fail to load appointments:", err);
    }
}


async function deleteAppointment(id) {
    const confirmDelete = confirm("Are you sure you want to delete this appointment?"); 
    if (!confirmDelete) return;

    try {
        const res = await fetch(`${API_URL}/api/appointments/${id}`, {
            method: "DELETE"
        });
        if (res.ok) {
            document.getElementById("adminMsg").innerText = "Appointment deleted successfully!";
            loadAppointments();
        } else {
            throw new Error("Failed to delete appointment");
        }
    } catch (err) {
        console.error("Error deleting appointment:", err);
        document.getElementById("adminMsg").innerText = "Failed to delete appointment";
    }
}

async function saveSchedule() {
    const hairdresserId = document.getElementById("hairdresser").value;
    const weekday = document.getElementById("weekday").value;
    const startTime = document.getElementById("startTime").value;
    const endTime = document.getElementById("endTime").value;

    try {
        const res = await fetch(`${API_URL}/api/appointments/schedule`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hairdresserId, weekday, startTime, endTime })
        });
        const data = await res.json();
        document.getElementById("scheduleMsg").innerText = data.message;
        loadCurrentSchedule();
    } catch (err) { console.error(err); }
}

async function loadCurrentSchedule() {
    const hairdresserId = document.getElementById("hairdresser").value;
    if (!hairdresserId) return;

    try {
        const res = await fetch(`${API_URL}/api/appointments/schedule?hairdresserId=${hairdresserId}`);
        const schedule = await res.json();
        const listDiv = document.getElementById("list");
        if (!listDiv) return;
        listDiv.innerHTML = "";

        const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        schedule.sort((a, b) => a.weekday - b.weekday).forEach(s => {
            const p = document.createElement("p");
            p.innerHTML = `<strong>${dayNames[s.weekday]}:</strong> ${s.startTime.substring(0, 5)} - ${s.endTime.substring(0, 5)}`;
            listDiv.appendChild(p);
        });
    } catch (err) {
        console.error("Error loading schedule:", err);
    }
}

async function loadHairdressersForAdmin() {
    try {
        const res = await fetch(`${API_URL}/api/appointments/hairdressers`);
        const hairdressers = await res.json();
        const select = document.getElementById("hairdresser");
        if (!select) return;
        select.innerHTML = "";
        hairdressers.forEach(h => {
            const opt = document.createElement("option");
            opt.value = h.id;
            opt.textContent = h.name;
            select.appendChild(opt);
        });
        select.addEventListener("change", loadCurrentSchedule);
        loadCurrentSchedule();
    } catch (err) { console.error(err); }
}

window.deleteProduct = deleteProduct;

window.loadAppointments = loadAppointments;
window.deleteAppointment = deleteAppointment;
window.saveSchedule = saveSchedule;
window.loadOrders = loadOrders;
window.updateStatus = updateStatus;