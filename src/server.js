const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const productRoutes = require("./routes/product.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("uploads")); // Servir imágenes estáticas

// Rutas
app.use("/api/products", productRoutes);

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ message: "Backend de E-commerce de Frutas funcionando ✅" });
});

// Manejo de errores (básico)
app.use((error, req, res, next) => {
  console.error(error.stack);
  res
    .status(500)
    .json({ error: error.message || "Error interno del servidor" });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend corriendo en http://localhost:${PORT}`);
});
