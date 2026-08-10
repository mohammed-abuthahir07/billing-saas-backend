const { pool } = require("../config/database");

// ===============================
// Create Invoice
// ===============================
const createInvoice = async (
  userId,
  invoiceNumber,
  sellerName,
  sellerEmail,
  sellerGST,
  customerName,
  customerEmail,
  customerGST,
  customerAddress,
  subtotal,
  gstAmount,
  grandTotal
) => {
  const query = `
    INSERT INTO invoices (
      user_id,
      invoice_number,
      seller_name,
      seller_email,
      seller_gst,
      customer_name,
      customer_email,
      customer_gst,
      customer_address,
      subtotal,
      gst_amount,
      grand_total
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    userId,
    invoiceNumber,
    sellerName,
    sellerEmail,
    sellerGST,
    customerName,
    customerEmail,
    customerGST,
    customerAddress,
    subtotal,
    gstAmount,
    grandTotal,
  ]);

  return result.insertId;
};

// ===============================
// Add Invoice Item
// ===============================
const createInvoiceItem = async (
  invoiceId,
  productId,
  productName,
  category,
  description,
  quantity,
  weight,
  unit,
  sellingPrice,
  price,
  gst,
  total
) => {
  const query = `
    INSERT INTO invoice_items (
    invoice_id,
    product_id,
    product_name,
    category,
    description,
    quantity,
    weight,
    unit,
    selling_price,
    price,
    gst,
    total
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    invoiceId,
    productId,
    productName,
    category,
    description,
    quantity,
    weight,
    unit,
    sellingPrice,
    price,
    gst,
    total,
]);

  return result;
};

// ===============================
// Update Product Stock
// ===============================
const updateProductStock = async (
  productId,
  userId,
  quantity
) => {
  const query = `
    UPDATE products
    SET quantity = quantity - ?
    WHERE id = ?
    AND user_id = ?
  `;

  const [result] = await pool.execute(query, [
    quantity,
    productId,
    userId,
  ]);

  return result;
};

// ===============================
// Get Invoice By ID
// ===============================
const getInvoiceById = async (invoiceId, userId) => {
  const query = `
    SELECT *
    FROM invoices
    WHERE id = ?
    AND user_id = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, [
    invoiceId,
    userId,
  ]);

  return rows[0];
};

// ===============================
// Get Invoice Items
// ===============================
const getInvoiceItems = async (invoiceId) => {
  const query = `
   SELECT
    product_name,
    quantity,
    weight,
    unit,
    selling_price,
    price,
    gst,
    total
FROM invoice_items
WHERE invoice_id = ?
  `;

  const [rows] = await pool.execute(query, [
    invoiceId,
  ]);

  return rows;
};


// ===============================
// Get All Bills Of Current User
// ===============================
const getAllBills = async (userId) => {

  const query = `
    SELECT
      id,
      invoice_number,
      customer_name,
      customer_email,
      customer_gst,
      customer_address,
      subtotal,
      gst_amount,
      grand_total,
      created_at
    FROM invoices
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  const [bills] = await pool.execute(query, [userId]);

  for (const bill of bills) {

    const [items] = await pool.execute(
      `
      SELECT
    product_name,
    quantity,
    weight,
    unit,
    selling_price,
    price,
    gst,
    total
FROM invoice_items
WHERE invoice_id = ?
      `,
      [bill.id]
    );

    bill.items = items;
  }

  return bills;
};
// const getAllBills = async (userId) => {

//   const query = `
//     SELECT
//       id,
//       invoice_number,
//       customer_name,
//       customer_email,
//       customer_gst,
//       customer_address,
//       subtotal,
//       gst_amount,
//       grand_total,
//       created_at
//     FROM invoices
//     WHERE user_id = ?
//     ORDER BY created_at DESC
//   `;

//   const [rows] = await pool.execute(query, [userId]);

//   return rows;
// };

module.exports = {
  createInvoice,
  createInvoiceItem,
  updateProductStock,
  getInvoiceById,
  getInvoiceItems,
  getAllBills
};