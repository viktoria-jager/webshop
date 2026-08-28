import express from "express";
import { getProducts, createProduct } from "../controllers/productController";
import multer from "multer"; 
import { db } from "../db/db";

const router = express.Router();

router.get("/", getProducts);

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

router.post("/", upload.single("image"), createProduct);

router.patch("/:id", upload.single("image"), async (req, res) => {
  const { id } = req.params;
  const { name, price, description, category } = req.body;
  const newImage = req.file?.filename;

  try {
    if (newImage) {
      await db.query(
        "UPDATE products SET name=?, price=?, description=?, category=?, image=? WHERE id=?",
        [name, price, description, category || "care", newImage, id]
      );
    } else {
      await db.query(
        "UPDATE products SET name=?, price=?, description=?, category=? WHERE id=?",
        [name, price, description, category || "care", id]
      );
    }

    res.json({ message: "Product updated successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await db.query("DELETE FROM products WHERE id=?", [id]);
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Deletion failed" });
  }
});

export default router;