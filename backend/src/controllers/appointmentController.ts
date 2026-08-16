import { Request, Response } from "express";
import { db } from "../db/db";

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);

  return h * 60 + m;
}

function minutesToTime(minutes: number): string {

  const h = Math.floor(minutes / 60);
  const m = minutes % 60;

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export const createAppointment = async (req: Request, res: Response) => {
  try {

    const {
      name,
      email,
      date,
      startTime,
      hairdresserId,
      serviceId
    } = req.body;

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const selectedDate = new Date(date);

    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return res.status(400).json({
        message: "Past dates are not allowed"
      });
    }
    
    const day = new Date(date).getDay();

    if (day === 0 || day === 6) {
      return res.status(400).json({
        message: "Weekend booking not allowed"
      });
    }

    const [serviceRows]: any = await db.query(
      "SELECT * FROM services WHERE id = ?",
      [serviceId]
    );

    if (!serviceRows.length) {
      return res.status(404).json({
        message: "Service not found"
      });
    }

    
    const duration = serviceRows[0].durationMinutes;

    const startMinutes = timeToMinutes(startTime);

    const endMinutes = startMinutes + duration;

    const endTime = minutesToTime(endMinutes);

    const [existing]: any = await db.query(
      `SELECT * FROM appointments
       WHERE hairdresserId = ? AND date = ?`,
      [hairdresserId, date]
    );

    for (const appt of existing) {

      const existingStart =
        timeToMinutes(appt.startTime);

      const existingEnd =
        timeToMinutes(appt.endTime);

      const overlap =
        startMinutes < existingEnd &&
        endMinutes > existingStart;

      if (overlap) {
        return res.status(400).json({
          message: "Time slot not available"
        });
      }
    }

    await db.query(
      `INSERT INTO appointments
      (name, email, date, startTime, endTime, hairdresserId, serviceId)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        email,
        date,
        startTime,
        endTime,
        hairdresserId,
        serviceId
      ]
    );

    res.json({
      message: "Appointment booked!"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Error booking appointment"
    });
  }
};

export const getAppointments = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM appointments ORDER BY date, startTime"
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Error fetching appointments",
    });
  }
};

export const getAvailability = async (req: Request, res: Response) => {
  try {
    const { hairdresserId, date, serviceId } = req.query;

    if (!hairdresserId || !date || !serviceId) {
      return res.status(400).json({ message: "Missing params" });
    }

    const hid = Number(hairdresserId);
    const sid = Number(serviceId);
    const dateStr = String(date);
    const dateObj = new Date(dateStr);
    const weekday = dateObj.getDay();

    const [scheduleRows]: any = await db.query(
      "SELECT startTime, endTime FROM schedules WHERE hairdresserId = ? AND weekday = ?",
      [hid, weekday]
    );

    if (!scheduleRows.length) {
      return res.json([]);
    }

    const open = timeToMinutes(scheduleRows[0].startTime);
    const close = timeToMinutes(scheduleRows[0].endTime);

    const [serviceRows]: any = await db.query(
      "SELECT durationMinutes FROM services WHERE id = ?",
      [sid]
    );

    if (!serviceRows.length) return res.json([]);

    const duration = serviceRows[0].durationMinutes;

    const [appointments]: any = await db.query(
      `SELECT startTime, endTime FROM appointments WHERE hairdresserId = ? AND date = ?`,
      [hid, dateStr]
    );

    const slots: string[] = [];
    const now = new Date();
    const isToday = dateStr === now.toISOString().split("T")[0];

    for (let current = open; current < close; current += 30) {
      if (isToday) {
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        if (current <= currentMinutes) continue;
      }

      const end = current + duration;

      if (end > close) continue;

      const conflict = appointments.some((appt: any) => {
        const startAppt = timeToMinutes(appt.startTime);
        const endAppt = timeToMinutes(appt.endTime);
        return current < endAppt && end > startAppt;
      });

      if (!conflict) {
        slots.push(minutesToTime(current));
      }
    }

    return res.json(slots);

  } catch (err) {
    console.error("Availability error:", err);
    return res.status(500).json({ message: "Error getting availability" });
  }
};

export const deleteAppointment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await db.query(
      "DELETE FROM appointments WHERE id = ?",
      [id]
    );

    res.json({ message: "Appointment deleted" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting appointment" });
  }
};

export const updateAppointment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      date,
      startTime,
      hairdresserId,
      serviceId
    } = req.body;

    const [serviceRows]: any = await db.query(
      "SELECT * FROM services WHERE id = ?",
      [serviceId]
    );

  if (!serviceRows?.length) {
  return res.status(404).json({ message: "Service not found" });
 }
  const today = new Date();

today.setHours(0, 0, 0, 0);

const selectedDate = new Date(date);

selectedDate.setHours(0, 0, 0, 0);

   if (selectedDate < today) {
     return res.status(400).json({
       message: "Past dates are not allowed"
     });
   }
   
   const day = selectedDate.getDay();
   
   if (day === 0 || day === 6) {
     return res.status(400).json({
       message: "Weekend booking not allowed"
     });
   }
   
    const duration = serviceRows[0].durationMinutes;

    const startMinutes = timeToMinutes(startTime);

    const endMinutes = startMinutes + duration;

    const [existing]: any = await db.query(
      `SELECT * FROM appointments 
       WHERE hairdresserId = ? AND date = ? AND id != ?`,
      [hairdresserId, date, id]
    );

    for (let appt of existing) {
      const existingStart =
  timeToMinutes(appt.startTime);

const existingEnd =
    timeToMinutes(appt.endTime);

      if (startMinutes < existingEnd && endMinutes > existingStart) {
        return res.status(400).json({
          message: "Time slot not available"
        });
      }
    }

    const endTime = minutesToTime(endMinutes);

    await db.query(
      `UPDATE appointments 
       SET date = ?, startTime = ?, endTime = ?, hairdresserId = ?, serviceId = ?
       WHERE id = ?`,
      [date, startTime, endTime, hairdresserId, serviceId, id]
    );

    res.json({ message: "Appointment updated" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating appointment" });
  }
};

export const getHairdressers = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name FROM hairdressers"
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching hairdressers" });
  }
};

export const getServices = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, durationMinutes, priceEUR FROM services"
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching services" });
  }
};

export const setSchedule = async (req: Request, res: Response) => {
  try {
    const { hairdresserId, weekday, startTime, endTime } = req.body;

    await db.query(
      `DELETE FROM schedules 
       WHERE hairdresserId = ? AND weekday = ?`,
      [hairdresserId, weekday]
    );

    await db.query(
      `INSERT INTO schedules 
      (hairdresserId, weekday, startTime, endTime)
      VALUES (?, ?, ?, ?)`,
      [hairdresserId, weekday, startTime, endTime]
    );

    res.json({ message: "Schedule saved" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error saving schedule" });
  }
};

export const getSchedule = async (req: Request, res: Response) => {
  try {
    const { hairdresserId } = req.query;

    const [rows] = await db.query(
      `SELECT * FROM schedules WHERE hairdresserId = ?`,
      [hairdresserId]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching schedule" });
  }
};
export const addHairdresser = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ message: "Name is required" });
    }

    const [result]: any = await db.query(
      "INSERT INTO hairdressers (name) VALUES (?)",
      [name]
    );

    res.status(201).json({
      message: "Hairdresser added successfully",
      id: result.insertId,
      name
    });
  } catch (err) {
    console.error("Error adding hairdresser:", err);
    res.status(500).json({ message: "Error adding hairdresser" });
  }
};

