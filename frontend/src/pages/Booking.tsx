import { useState, useEffect } from "react";
import "../index.css";

const API_URL = "http://localhost:3000";

interface Hairdresser {
  id: number;
  name: string;
}

interface Service {
  id: number;
  name: string;
  priceEUR: number;
}

export default function Booking() {
  const [hairdressers, setHairdressers] = useState<Hairdresser[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);

  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [selectedHairdresserId, setSelectedHairdresserId] = useState<string>("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");

  useEffect(() => {
    fetch(`${API_URL}/api/appointments/hairdressers`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setHairdressers(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching hairdressers:", err));

    fetch(`${API_URL}/api/appointments/services`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setServices(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error fetching services:", err));
  }, []);

  useEffect(() => {
    if (selectedHairdresserId && selectedDate && selectedServiceId) {
      fetch(
        `${API_URL}/api/appointments/slots?hairdresserId=${selectedHairdresserId}&date=${selectedDate}&serviceId=${selectedServiceId}`
      )
        .then((res) => {
          if (!res.ok) throw new Error("Failed to load slots");
          return res.json();
        })
        .then((data) => {
          setAvailableTimes(Array.isArray(data) ? data : []);
          setSelectedTime("");
        })
        .catch((err) => {
          console.error("Error fetching available times:", err);
          setAvailableTimes([]);
        });
    } else {
      setAvailableTimes([]);
    }
  }, [selectedHairdresserId, selectedDate, selectedServiceId]);

  const handleBookingSubmit = (e: React.BaseSyntheticEvent) => {
    e.preventDefault();

    if (!name || !email || !selectedHairdresserId || !selectedServiceId || !selectedDate || !selectedTime) {
      alert("Fill all fields and select date/time!");
      return;
    }

    const bookingData = {
      name,
      email,
      date: selectedDate,
      startTime: selectedTime,
      hairdresserId: Number(selectedHairdresserId),
      serviceId: Number(selectedServiceId),
    };

    fetch(`${API_URL}/api/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookingData),
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message || "Appointment booked!");
        setName("");
        setEmail("");
        setSelectedHairdresserId("");
        setSelectedServiceId("");
        setSelectedDate("");
        setSelectedTime("");
      })
      .catch((err) => console.error("Error during booking:", err));
  };

  return (
    <div className="webshop-container">
      <div className="webshop-header">
        <h2>Book Appointment</h2>
      </div>

      <form onSubmit={handleBookingSubmit} className="booking-form">
        <input
          className="booking-input"
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="booking-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <select
          className="booking-select"
          value={selectedHairdresserId}
          onChange={(e) => setSelectedHairdresserId(e.target.value)}
        >
          <option value="">Select Hairdresser</option>
          {hairdressers.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>

        <select
          className="booking-select"
          value={selectedServiceId}
          onChange={(e) => setSelectedServiceId(e.target.value)}
        >
          <option value="">Select Service</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.priceEUR ? `${s.priceEUR} €` : "Price via DB"})
            </option>
          ))}
        </select>

        <input
          className="booking-input"
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />

        <select
          className="booking-select"
          value={selectedTime}
          onChange={(e) => setSelectedTime(e.target.value)}
          disabled={!selectedHairdresserId || !selectedDate || !selectedServiceId}
        >
          <option value="">
            {!selectedHairdresserId || !selectedDate || !selectedServiceId
              ? "Please select hairdresser, service and date first"
              : "Select Time"}
          </option>
          {availableTimes.map((time) => (
            <option key={time} value={time}>
              {time}
            </option>
          ))}
        </select>

        <button type="submit" className="add-to-cart-btn">
          Book Now
        </button>
      </form>
    </div>
  );
}