let selectedDate = null;
let selectedTime = null;

document.addEventListener("DOMContentLoaded", () => {
  loadHairdressers();
  loadServices();

  document.getElementById("hairdresser")?.addEventListener("change", () => {
    selectedDate = null;
    selectedTime = null;
    renderWeek();
    document.getElementById("slots").innerHTML = "";
  });

  document.getElementById("service")?.addEventListener("change", () => {
    if (selectedDate) loadSlots();
  });

  document.getElementById("bookBtn")?.addEventListener("click", book);
});

function loadHairdressers() {
  fetch("http://localhost:3000/api/appointments/hairdressers")
    .then(res => res.json())
    .then(hairdressers => {
      const select = document.getElementById("hairdresser");
      if (!select) return;
      select.innerHTML = "";

      hairdressers.forEach(hairdresser => {
        const option = document.createElement("option");
        option.value = hairdresser.id;
        option.textContent = hairdresser.name;
        select.appendChild(option);
      });
      renderWeek();
    })
    .catch(err => {
      console.error("Error loading hairdressers:", err);
    });
}

function loadServices() {
  fetch("http://localhost:3000/api/appointments/services")
    .then(res => res.json())
    .then(services => {
      const select = document.getElementById("service");
      if (!select) return;
      select.innerHTML = "";
      services.forEach(service => {
        const option = document.createElement("option");
        option.value = service.id;
        option.textContent = service.name;
        select.appendChild(option);
      });
    })
    .catch(err => {
      console.error("Error loading services:", err);
    });
}

function getMonthDays() {
  const days = [];
  const date = new Date();
  const month = date.getMonth();
  const d = new Date(date.getFullYear(), month, 1);
  while (d.getMonth() === month) {
    days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

async function renderWeek() {
  const container = document.getElementById("week");
  const hairdresserId = document.getElementById("hairdresser")?.value;

  if (!container) return;
  if (!hairdresserId) {
    container.innerHTML = "<p>Please select a hairdresser to view the calendar.</p>";
    return;
  }

  container.innerHTML = "Loading...";

  try {
    const scheduleRes = await fetch(`http://localhost:3000/api/appointments/schedule?hairdresserId=${hairdresserId}`);
    if (!scheduleRes.ok) throw new Error("Failed to load schedule");
    const schedule = await scheduleRes.json();
    const workingDays = schedule.map(s => Number(s.weekday));

    container.innerHTML = "";
    const days = getMonthDays();
    const wrapper = document.createElement("div");
    wrapper.style.display = "grid";
    wrapper.style.gridTemplateColumns = "repeat(7, 1fr)";
    wrapper.style.gap = "8px";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    days.forEach(date => {
      const btn = document.createElement("button");
      const weekday = date.getDay();
      const currentDate = new Date(date);
      currentDate.setHours(0, 0, 0, 0);

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const dayNum = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${dayNum}`;

      const isPast = currentDate < today;
      const worksOnThisDay = workingDays.includes(weekday);

      btn.innerText = date.toLocaleDateString("en-US", {
        weekday: "short",
        day: "numeric"
      });

      btn.style.padding = "10px";
      btn.style.border = "1px solid #ccc";
      btn.style.borderRadius = "8px";
      btn.style.backgroundColor = "#fff";

      if (isPast || !worksOnThisDay) {
        btn.disabled = true;
        btn.style.opacity = "0.3";
        btn.style.cursor = "not-allowed";
      } else {
        btn.style.cursor = "pointer";
        btn.onclick = () => {
          selectedDate = dateStr;
          document.querySelectorAll("#week button").forEach(b => {
            if (!b.disabled) b.style.background = "#fff";
          });
          btn.style.background = "#cce5ff";
          loadSlots();
        };
      }
      wrapper.appendChild(btn);
    });
    container.appendChild(wrapper);
  } catch (err) {
    console.error(err);
    container.innerHTML = "<p style='color:red;'>An error occurred while loading the calendar.</p>";
  }
}

function renderSlots(slots) {
  const container = document.getElementById("slots");
  if (!container) return;
  container.innerHTML = "";

  if (slots.length === 0) {
    container.innerHTML = "<p>No available slots for this day.</p>";
    return;
  }

  slots.forEach(time => {
    const btn = document.createElement("button");
    btn.textContent = time;
    btn.style.margin = "5px";
    btn.style.padding = "8px";
    btn.style.cursor = "pointer";
    btn.onclick = () => {
      selectedTime = time;
      document.querySelectorAll("#slots button").forEach(b => b.style.background = "");
      btn.style.background = "#d4edda";
    };
    container.appendChild(btn);
  });
}

function loadSlots() {
  const hairdresserId = document.getElementById("hairdresser")?.value;
  const serviceId = document.getElementById("service")?.value;

  if (!selectedDate || !hairdresserId || !serviceId) return;

  fetch(`http://localhost:3000/api/appointments/slots?hairdresserId=${hairdresserId}&date=${selectedDate}&serviceId=${serviceId}`)
    .then(res => {
      if (!res.ok) throw new Error("Failed to load slots");
      return res.json();
    })
    .then(slots => {
      renderSlots(slots);
    })
    .catch(err => {
      console.error("Error loading slots:", err);
    });
}

function book() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const hairdresserId = Number(document.getElementById("hairdresser").value);
  const serviceId = Number(document.getElementById("service").value);

  if (!selectedDate || !selectedTime || !name || !email) {
    const msg = document.getElementById("msg");
    if (msg) msg.innerText = "Fill all fields and select date/time!";
    return;
  }

  fetch("http://localhost:3000/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, date: selectedDate, startTime: selectedTime, hairdresserId, serviceId })
  })
  .then(res => res.json())
  .then(data => {
    const msg = document.getElementById("msg");
    if (msg) msg.innerText = data.message;
    
    document.getElementById("name").value = "";
    document.getElementById("email").value = "";
    selectedTime = null;
    document.getElementById("slots").innerHTML = "";
    loadSlots();
  })
  .catch(err => {
    console.error("Error booking appointment:", err);
    const msg = document.getElementById("msg");
    if (msg) msg.innerText = "An error occurred during booking.";
  });
}

