import express from "express";
import { createOrder, getOrders } from "../controllers/orderControllers";
import { db } from "../db/db";

const router = express.Router();

router.post("/", createOrder);
router.get("/", getOrders);

router.patch("/:id", async (req, res) => {
  const { id } = req.params;     // A frontendből küldött rendelés ID (pl. 12)
  const { status } = req.body;   // A gomb felirata alapján küldött új státusz

  try {
    // Frissítjük az adatbázisban a megadott ID-jú rendelést
    await db.query("UPDATE orders SET status = ? WHERE id = ?", [status, id]);

    res.json({ message: "Order status updated successfully!" });
  } catch (err) {
    console.error("Hiba a rendelés frissítésekor:", err);
    res.status(500).json({ message: "Server error during status update" });
  }
});

export default router;