import { useState, useEffect, useRef } from "react";
import "../index.css";

const API_URL = "http://localhost:3000";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category?: string;
  image?: string;
}

interface OrderItem {
  name: string;
  quantity: number;
}

interface Order {
  id: number;
  total_price: number;
  status: string;
  items?: OrderItem[];
}

interface Hairdresser {
  id: number;
  name: string;
}

interface Service {
  id: number;
  name: string;
  priceEUR: number;
}

interface Appointment {
  id: number;
  name: string;
  email: string;
  date: string;
  startTime: string;
  endTime: string;
  hairdresserId: number;
  serviceId: number;
  priceEUR?: number;
}

interface Schedule {
  id: number;
  hairdresserId: number;
  weekday: number;
  startTime: string;
  endTime: string;
}

export default function Admin() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [hairdressers, setHairdressers] = useState<Hairdresser[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isAppointmentsOpen, setIsAppointmentsOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(true);

  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCategory, setProductCategory] = useState("care");
  const [productDesc, setProductDesc] = useState("");
  const [productFile, setProductFile] = useState<File | null>(null);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  const [selectedHairdresserId, setSelectedHairdresserId] = useState("");
  const [selectedWeekday, setSelectedWeekday] = useState("1");
  const [scheduleStart, setScheduleStart] = useState("");
  const [scheduleEnd, setScheduleEnd] = useState("");

  const [newHairdresserName, setNewHairdresserName] = useState("");
  const [adminMsg, setAdminMsg] = useState("");

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    fetchHairdressers();
    fetchAppointmentsWithDetails();
  }, []);

  useEffect(() => {
    if (adminMsg) {
      const timer = setTimeout(() => {
        setAdminMsg("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [adminMsg]);

  useEffect(() => {
    if (selectedHairdresserId) {
      fetchCurrentSchedule(Number(selectedHairdresserId));
    } else {
      setSchedules([]);
    }
  }, [selectedHairdresserId]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products`);
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setProducts([]);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders`);
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setOrders([]);
    }
  };

  const fetchHairdressers = async () => {
    try {
      const res = await fetch(`${API_URL}/api/appointments/hairdressers`);
      if (!res.ok) throw new Error("Failed to fetch hairdressers");
      const data = await res.json();
      setHairdressers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setHairdressers([]);
    }
  };

  const fetchAppointmentsWithDetails = async () => {
    try {
      const [appRes, hairRes, servRes] = await Promise.all([
        fetch(`${API_URL}/api/appointments`),
        fetch(`${API_URL}/api/appointments/hairdressers`),
        fetch(`${API_URL}/api/appointments/services`),
      ]);

      const apps = appRes.ok ? await appRes.json() : [];
      const hairs = hairRes.ok ? await hairRes.json() : [];
      const servs = servRes.ok ? await servRes.json() : [];

      setAppointments(Array.isArray(apps) ? apps : []);
      setHairdressers(Array.isArray(hairs) ? hairs : []);
      setServices(Array.isArray(servs) ? servs : []);
    } catch (err) {
      console.error(err);
      setAppointments([]);
    }
  };

  const handleAddHairdresser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHairdresserName.trim()) return;

    try {
      const res = await fetch(`${API_URL}/api/appointments/hairdressers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newHairdresserName }),
      });

      if (!res.ok) throw new Error("Failed to add hairdresser");

      const data = await res.json();
      setAdminMsg(data.message || "Hairdresser added successfully!");
      setNewHairdresserName("");

      await fetchHairdressers();
      await fetchAppointmentsWithDetails();
    } catch (err) {
      console.error(err);
      setAdminMsg("Failed to add hairdresser");
    }
  };

  const fetchCurrentSchedule = async (hairdresserId: number) => {
    try {
      const res = await fetch(`${API_URL}/api/appointments/schedule?hairdresserId=${hairdresserId}`);
      if (!res.ok) throw new Error("Failed to fetch schedule");
      const data = await res.json();

      if (Array.isArray(data)) {
        const sorted = data.sort((a: Schedule, b: Schedule) => a.weekday - b.weekday);
        setSchedules(sorted);
      } else {
        setSchedules([]);
      }
    } catch (err) {
      console.error(err);
      setSchedules([]);
    }
  };

  const handleCancelProductEdit = () => {
    setEditingProductId(null);
    setProductName("");
    setProductPrice("");
    setProductCategory("care");
    setProductDesc("");
    setProductFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSaveProduct = async (e: React.BaseSyntheticEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", productName);
    formData.append("price", productPrice);
    formData.append("category", productCategory);
    formData.append("description", productDesc);
    if (productFile) formData.append("image", productFile);

    const url = editingProductId
      ? `${API_URL}/api/products/${editingProductId}`
      : `${API_URL}/api/products`;

    const method = editingProductId ? "PATCH" : "POST";

    try {
      const res = await fetch(url, { method: method, body: formData });

      if (!res.ok) throw new Error("Save failed");

      const data = await res.json();

      setAdminMsg(data.message || "Product saved successfully!");
      await fetchProducts();

      if (formRef.current) {
        formRef.current.reset();
      }

      handleCancelProductEdit();
    } catch (err) {
      console.error(err);
      setAdminMsg("Upload/Update failed");
    }
  };

  const handleOpenProductEdit = (product: Product) => {
    setEditingProductId(product.id);
    setProductName(product.name);
    setProductPrice(product.price.toString());
    setProductCategory(product.category || "care");
    setProductDesc(product.description);
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`${API_URL}/api/products/${id}`, { method: "DELETE" });

      if (!res.ok) throw new Error("Server error");

      const data = await res.json();

      setAdminMsg(data.message || "Product deleted");
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      setAdminMsg("Delete failed");
    }
  };

  const handleUpdateOrderStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_URL}/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Status update failed");

      setAdminMsg(`Order status updated to: ${status}`);
      await fetchOrders();
    } catch (err) {
      console.error(err);
      setAdminMsg("Failed to update order status");
    }
  };

  const handleDeleteAppointment = async (id: number) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      const res = await fetch(`${API_URL}/api/appointments/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setAdminMsg("Appointment deleted");
      setAppointments((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error(err);
      setAdminMsg("Failed to delete appointment");
    }
  };

  const handleSaveSchedule = async (e: React.BaseSyntheticEvent) => {
    e.preventDefault();

    const formattedStart = scheduleStart.length === 5 ? `${scheduleStart}:00` : scheduleStart;
    const formattedEnd = scheduleEnd.length === 5 ? `${scheduleEnd}:00` : scheduleEnd;

    try {
      const res = await fetch(`${API_URL}/api/appointments/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hairdresserId: Number(selectedHairdresserId),
          weekday: Number(selectedWeekday),
          startTime: formattedStart,
          endTime: formattedEnd,
        }),
      });

      if (!res.ok) throw new Error("Failed to save schedule");

      const data = await res.json();
      setAdminMsg(data.message || "Schedule saved!");

      await fetchCurrentSchedule(Number(selectedHairdresserId));

      setScheduleStart("");
      setScheduleEnd("");
    } catch (err) {
      console.error(err);
      setAdminMsg("Failed to save schedule");
    }
  };

  return (
    <div className="webshop-container">
      <div className="webshop-header">
        <h2>Admin Dashboard</h2>

        {adminMsg && (
          <div
            style={{
              position: "fixed",
              top: "20px",
              right: "20px",
              backgroundColor:
                adminMsg.toLowerCase().includes("failed") || adminMsg.toLowerCase().includes("fail")
                  ? "#8b2635"
                  : "rgb(87, 66, 78)",
              color: "#f1eff4",
              padding: "15px 25px",
              borderRadius: "8px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
              zIndex: 99999,
              fontWeight: "bold",
            }}
          >
            🔔 {adminMsg}
          </div>
        )}
      </div>

      <div className="admin-content-layout">
        {/* TERMÉKEK KEZELÉSE */}
        <section className="admin-section">
          <form ref={formRef} onSubmit={handleSaveProduct} className="admin-form-box">
            <h3>{editingProductId ? `Edit Product (ID: ${editingProductId})` : "Add New Product"}</h3>
            <div className="admin-form-fields">
              <input
                className="booking-input"
                placeholder="Product Name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                required
              />
              <input
                className="booking-input"
                type="number"
                placeholder="Price (€)"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
                required
              />
              <select
                className="booking-select"
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                required
              >
                <option value="care">Hair Care</option>
                <option value="tools">Tools</option>
              </select>
              <input
                className="booking-input"
                placeholder="Description"
                value={productDesc}
                onChange={(e) => setProductDesc(e.target.value)}
                required
              />
              <input
                ref={fileInputRef}
                className="booking-input"
                type="file"
                onChange={(e) => setProductFile(e.target.files ? e.target.files[0] : null)}
              />

              <div className="admin-form-buttons">
                <button type="submit" className="add-to-cart-btn">
                  {editingProductId ? "Save Changes" : "Add Product"}
                </button>
                {editingProductId && (
                  <button type="button" className="cart-btn-delete" onClick={handleCancelProductEdit}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>

          <h2>Products List</h2>
          <div className="product-grid">
            {Array.isArray(products) &&
              products.map((product) => (
                <div key={product.id} className="product-card">
                  <div className="product-image-wrapper">
                    <img
                      src={product.image ? `${API_URL}/uploads/${product.image}` : "https://placehold.co/300x250?text=No+Image"}
                      alt={product.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://placehold.co/300x250?text=No+Image";
                      }}
                    />
                  </div>
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p>Category: <strong>{product.category === 'tools' ? 'Tools' : 'Hair Care'}</strong></p>
                    <p>{product.description}</p>
                  </div>
                  <div className="product-footer admin-product-controls">
                    <span className="product-price">{product.price} €</span>
                    <div>
                      <button className="editbtn" onClick={() => handleOpenProductEdit(product)}>
                        Edit
                      </button>
                      <button className="deletebtn" onClick={() => handleDeleteProduct(product.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* ÚJ FODRÁSZ HOZZÁADÁSA */}
        <section className="admin-section">
          <h2>Add New Hairdresser</h2>
          <form onSubmit={handleAddHairdresser} className="admin-form-box" style={{ marginTop: "15px" }}>
            <div className="admin-form-fields">
              <input
                className="booking-input"
                placeholder="Hairdresser Name"
                value={newHairdresserName}
                onChange={(e) => setNewHairdresserName(e.target.value)}
                required
              />
              <button type="submit" className="add-to-cart-btn">
                Add Hairdresser
              </button>
            </div>
          </form>
        </section>

        {/* BEOSZTÁS KEZELÉSE */}
        <section className="admin-section">
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
            onClick={() => setIsScheduleOpen(!isScheduleOpen)}
          >
            <h2>Hairdresser Schedule</h2>
            <button className="editbtn">{isScheduleOpen ? "▲ Hide" : "▼ Show"}</button>
          </div>

          {isScheduleOpen && (
            <div className="admin-schedule-container" style={{ marginTop: "15px" }}>
              <form onSubmit={handleSaveSchedule} className="admin-schedule-form">
                <h3>Set Working Hours</h3>
                <div className="admin-form-fields">
                  <label>Select Hairdresser:</label>
                  <select
                    className="booking-select"
                    value={selectedHairdresserId}
                    onChange={(e) => setSelectedHairdresserId(e.target.value)}
                    required
                  >
                    <option value="">-- Select Hairdresser --</option>
                    {hairdressers.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>

                  <label>Weekday:</label>
                  <select
                    className="booking-select"
                    value={selectedWeekday}
                    onChange={(e) => setSelectedWeekday(e.target.value)}
                  >
                    <option value="1">Monday</option>
                    <option value="2">Tuesday</option>
                    <option value="3">Wednesday</option>
                    <option value="4">Thursday</option>
                    <option value="5">Friday</option>
                    <option value="6">Saturday</option>
                    <option value="0">Sunday</option>
                  </select>

                  <label>Start Time:</label>
                  <input
                    className="booking-input"
                    type="time"
                    value={scheduleStart}
                    onChange={(e) => setScheduleStart(e.target.value)}
                    required
                  />

                  <label>End Time:</label>
                  <input
                    className="booking-input"
                    type="time"
                    value={scheduleEnd}
                    onChange={(e) => setScheduleEnd(e.target.value)}
                    required
                  />

                  <button type="submit" className="add-to-cart-btn">
                    Save Schedule
                  </button>
                </div>
              </form>

              <div className="admin-current-schedule-box" style={{ marginTop: "20px" }}>
                <h3>Current Schedule</h3>
                {!selectedHairdresserId ? (
                  <p>Please select a hairdresser to see their schedule.</p>
                ) : schedules.length === 0 ? (
                  <p>No working hours set for this hairdresser.</p>
                ) : (
                  schedules.map((s) => (
                    <p key={s.id} className="admin-schedule-row">
                      <strong>{dayNames[s.weekday]}:</strong> {s.startTime.substring(0, 5)} - {s.endTime.substring(0, 5)}
                    </p>
                  ))
                )}
              </div>
            </div>
          )}
        </section>

        {/* RENDELÉSEK KEZELÉSE */}
        <section className="admin-section">
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
            onClick={() => setIsOrdersOpen(!isOrdersOpen)}
          >
            <h2>Orders Management ({orders.length})</h2>
            <button className="editbtn">{isOrdersOpen ? "▲ Hide" : "▼ Show"}</button>
          </div>

          {isOrdersOpen && (
            <div className="admin-orders-list" style={{ marginTop: "15px" }}>
              {Array.isArray(orders) &&
                orders.map((order) => (
                  <div key={order.id} className="admin-order-item">
                    <strong>Order #{order.id}</strong>
                    <div className="admin-order-subitems">
                      {order.items &&
                        order.items.map((item, idx) => (
                          <div key={idx}>
                            {item.name} x {item.quantity}
                          </div>
                        ))}
                    </div>
                    <p>
                      Total: {order.total_price} € | Status:{" "}
                      <span className={`status-text ${order.status}`}>{order.status}</span>
                    </p>
                    <div className="admin-order-actions">
                      <button className="editbtn status-pending-btn" onClick={() => handleUpdateOrderStatus(order.id, "pending")}>
                        Pending
                      </button>
                      <button className="editbtn status-shipped-btn" onClick={() => handleUpdateOrderStatus(order.id, "shipped")}>
                        Shipped
                      </button>
                      <button className="editbtn status-completed-btn" onClick={() => handleUpdateOrderStatus(order.id, "completed")}>
                        Completed
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>

        {/* FOGLALÁSOK KEZELÉSE */}
        <section className="admin-section">
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
            onClick={() => setIsAppointmentsOpen(!isAppointmentsOpen)}
          >
            <h2>Appointments ({appointments.length})</h2>
            <button className="editbtn">{isAppointmentsOpen ? "▲ Hide" : "▼ Show"}</button>
          </div>

          {isAppointmentsOpen && (
            <ul className="admin-appointments-list" style={{ marginTop: "15px" }}>
              {Array.isArray(appointments) &&
                appointments.map((app) => {
                  const hairdresser = hairdressers.find((h) => h.id === app.hairdresserId);
                  const service = services.find((s) => s.id === app.serviceId);
                  const price = app.priceEUR || (service ? service.priceEUR : null);

                  return (
                    <li key={app.id} className="admin-appointment-row">
                      <strong>{app.name}</strong> ({app.email}) <br />
                      📅 Date: {app.date.split("T")[0]} | ⏰ {app.startTime.substring(0, 5)} - {app.endTime.substring(0, 5)}{" "}
                      {price ? `| 💰 ${price} €` : ""} <br />
                      💇 Hairdresser: <strong>{hairdresser ? hairdresser.name : `Unknown (${app.hairdresserId})`}</strong> | ✨ Service:{" "}
                      <strong>{service ? service.name : `Unknown (${app.serviceId})`}</strong> <br />
                      <button className="deletebtn" onClick={() => handleDeleteAppointment(app.id)}>
                        Delete
                      </button>
                    </li>
                  );
                })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}