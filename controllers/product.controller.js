const {
  createProduct,
  getProductsByUser,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../models/product.model");

// ===============================
// Add Product
// ===============================
const addProduct = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      itemName,
      category,
      sku,
      description,
      gst,
      quantity,

    } = req.body;

    if (
      !itemName ||
      !category ||
      quantity === undefined 
    ) {
      return res.status(400).json({
        success: false,
        message: "Required fields are missing.",
      });
    }

    await createProduct(
      userId,
      itemName,
      category,
      sku || null,
      description || null,
      gst || 0,
      quantity,
    );

    res.status(201).json({
      success: true,
      message: "Product added successfully.",
    });

  } catch (error) {
    console.error("Add Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ===============================
// Get All Products
// ===============================
const getAllProducts = async (req, res) => {
  try {
    const userId = req.user.id;

    const products = await getProductsByUser(userId);

    res.status(200).json({
      success: true,
      total: products.length,
      products,
    });

  } catch (error) {
    console.error("Get Products Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ===============================
// Get Product By ID
// ===============================
const getSingleProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const productId = req.params.id;

    const product = await getProductById(productId, userId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });

  } catch (error) {
    console.error("Get Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ===============================
// Update Product
// ===============================
  const editProduct = async (req, res) => {
    try {
      const userId = req.user.id;
      const productId = req.params.id;

      const {
        itemName,
        category,
        sku,
        description,
        gst,
        quantity,
      } = req.body;

      const product = await getProductById(productId, userId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found.",
        });
      }

     const updatedData = {
      itemName: req.body.itemName ?? product.item_name,
      category: req.body.category ?? product.category,
      sku: req.body.sku ?? product.sku,
      description: req.body.description ?? product.description,
      gst: req.body.gst ?? product.gst,
      quantity:
        req.body.quantity != null
          ? product.quantity + Number(req.body.quantity)
          : product.quantity,
    };

      // await updateProduct(
      //   productId,
      //   userId,
      //   itemName,
      //   category,
      //   sku,
      //   description,
      //   gst,
      //   quantity,
      //   price
      // );
      await updateProduct(
        productId,
        userId,
        updatedData.itemName,
        updatedData.category,
        updatedData.sku,
        updatedData.description,
        updatedData.gst,
        updatedData.quantity,
      );

      res.status(200).json({
        success: true,
        message: "Product updated successfully.",
      });

    } catch (error) {
      console.error("Update Product Error:", error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  };

// ===============================
// Delete Product
// ===============================
const removeProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const productId = req.params.id;

    const product = await getProductById(productId, userId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    await deleteProduct(productId, userId);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  addProduct,
  getAllProducts,
  getSingleProduct,
  editProduct,
  removeProduct,
};