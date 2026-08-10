const { pool } = require("../config/database");

// ===============================
// Add Product
// ===============================
const createProduct = async (
  userId,
  itemName,
  category,
  sku,
  description,
  gst,
  quantity,
) => {
  const query = `
    INSERT INTO products
    (
      user_id,
      item_name,
      category,
      sku,
      description,
      gst,
      quantity
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    userId,
    itemName,
    category,
    sku,
    description,
    gst,
    quantity,
  ]);

  return result;
};

// ===============================
// Get All Products
// ===============================
const getProductsByUser = async (userId) => {
  const query = `
    SELECT *
    FROM products
    WHERE user_id = ?
    ORDER BY id DESC
  `;

  const [rows] = await pool.execute(query, [userId]);

  return rows;
};

// ===============================
// Get Product By ID
// ===============================
const getProductById = async (productId, userId) => {
  const query = `
    SELECT *
    FROM products
    WHERE id = ?
    AND user_id = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [
    productId,
    userId,
  ]);

  return rows[0];
};

// ===============================
// Update Product
// ===============================
const updateProduct = async (
  productId,
  userId,
  itemName,
  category,
  sku,
  description,
  gst,
  quantity,
) => {
  const query = `
    UPDATE products
    SET
      item_name = ?,
      category = ?,
      sku = ?,
      description = ?,
      gst = ?,
      quantity = ?
    WHERE id = ?
    AND user_id = ?
  `;

  const [result] = await pool.execute(query, [
    itemName,
    category,
    sku,
    description,
    gst,
    quantity,
    productId,
    userId,
  ]);

  return result;
};

// ===============================
// Delete Product
// ===============================
const deleteProduct = async (productId, userId) => {
  const query = `
    DELETE FROM products
    WHERE id = ?
    AND user_id = ?
  `;

  const [result] = await pool.execute(query, [
    productId,
    userId,
  ]);

  return result;
};
const getProductByName = async (productName, userId) => {
  const query = `
    SELECT *
    FROM products
    WHERE item_name = ?
    AND user_id = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [
    productName,
    userId,
  ]);

  return rows[0];
};

module.exports = {
  createProduct,
  getProductsByUser,
  getProductByName,
  getProductById,
  updateProduct,
  deleteProduct,
};