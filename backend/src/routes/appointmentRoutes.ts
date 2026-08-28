import express from "express";
import {createAppointment,deleteAppointment,getAppointments, addHairdresser, getAvailability, getHairdressers, getSchedule, getServices, setSchedule, updateAppointment, } from "../controllers/appointmentController";

const router = express.Router();

router.post("/", createAppointment);
router.get("/", getAppointments);

router.get("/availability", getAvailability);
router.get("/slots", getAvailability);

router.post("/schedule", setSchedule);
router.get("/schedule", getSchedule);

router.delete("/:id", deleteAppointment);
router.put("/:id", updateAppointment);

router.get("/hairdressers", getHairdressers);
router.get("/services", getServices);
router.post("/hairdressers", addHairdresser);


export default router;