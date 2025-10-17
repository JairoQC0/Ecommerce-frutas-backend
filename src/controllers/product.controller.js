const prisma = require("../config/db");
const path = require("path");

// Obtener todos los productos
const getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
    });
    // Ajustar imageUrl para que sea accesible desde el frontend
    const productsWithImageUrl = products.map((p) => ({
      ...p,
      imageUrl: p.imageUrl
        ? `${req.protocol}://${req.get("host")}/${p.imageUrl}`
        : null,
    }));
    res.json(productsWithImageUrl);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear un producto (solo admin, pero lo haremos simple por ahora)
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, categoryId } = req.body;
    let imageUrl = null;
    if (req.file) {
      imageUrl = req.file.path.replace(/\\/g, "/"); // Normalizar ruta en Windows
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        categoryId: categoryId ? parseInt(categoryId) : null,
        imageUrl,
      },
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener producto por ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: parseInt(id) },
      include: { category: true },
    });
    if (!product)
      return res.status(404).json({ error: "Producto no encontrado" });

    const productWithUrl = {
      ...product,
      imageUrl: product.imageUrl
        ? `${req.protocol}://${req.get("host")}/${product.imageUrl}`
        : null,
    };
    res.json(productWithUrl);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar producto
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, categoryId } = req.body;

    let imageUrl = undefined; // Solo actualizar si se sube nueva imagen
    if (req.file) {
      imageUrl = req.file.path.replace(/\\/g, "/");
    }

    const data = {
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      categoryId: categoryId ? parseInt(categoryId) : null,
      ...(imageUrl && { imageUrl }), // Solo si hay nueva imagen
    };

    const product = await prisma.product.update({
      where: { id: parseInt(id) },
      data,
    });

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar producto
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({
      where: { id: parseInt(id) },
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
};
