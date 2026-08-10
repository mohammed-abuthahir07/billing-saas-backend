const {
  createInvoice,
  createInvoiceItem,
  updateProductStock,
  getInvoiceById,
  getInvoiceItems,
  getAllBills
} = require("../models/bill.model");

const {
  getProductById,
  getProductByName,
} = require("../models/product.model");

const { pool } = require("../config/database");

// ===============================
// Create Bill
// ===============================
const createBill = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const userId = req.user.id;

    const {
        sellerName,
        sellerEmail,
        sellerGST,
        customerName,
        customerEmail,
        customerGST,
        customerAddress,
        products,
        } = req.body;

// ===============================
// Validation
// ===============================

if (
  !sellerName ||
  !sellerEmail ||
  !sellerGST ||
  !customerName ||
  !customerEmail ||
  !customerAddress ||
  !Array.isArray(products) ||
  products.length === 0
) {
  await connection.rollback();

  return res.status(400).json({
    success: false,
    message: "Please fill all required fields.",
  });
}
for (const item of products) {
  if (!item.productName  || !item.quantity || !item.weight ||  !item.unit || !item.sellingPrice) {
    await connection.rollback();

    return res.status(400).json({
      success: false,
      message: "Each product must have productId and quantity.",
    });
  }

  if (item.quantity <= 0) {
    await connection.rollback();

    return res.status(400).json({
      success: false,
      message: "Quantity must be greater than zero.",
    });
  }
}
// ===============================
// Check Products & Stock
// ===============================

let subtotal = 0;
let gstAmount = 0;
let grandTotal = 0;

// Store processed products
const invoiceProducts = [];

for (const item of products) {

  // Get Product Of Current User
  const product = await getProductByName(
    item.productName,
    userId
    );

  // Product Not Found
  if (!product) {
    await connection.rollback();

    return res.status(404).json({
      success: false,
      message: `Product ${item.productName} not found.`,
    });
  }

  // Stock Check
  if (product.quantity < item.quantity) {
    await connection.rollback();

    return res.status(400).json({
      success: false,
      message: `${product.item_name} has only ${product.quantity} items in stock.`,
    });
  }

  // Line Total
  const lineTotal =
  Number(item.sellingPrice) * Number(item.quantity);

  // GST
  const lineGST = (lineTotal * product.gst) / 100;

  subtotal += lineTotal;

  gstAmount += lineGST;

  // Store Product For Invoice
  invoiceProducts.push({
  productId: product.id,
  productName: product.item_name,
  category: product.category,
  description: product.description,

  quantity: item.quantity,

  weight: item.weight,
  unit: item.unit,
  sellingPrice: item.sellingPrice,

  price: Number(item.sellingPrice),

  gst: product.gst,

  total: lineTotal + lineGST,
});
}

// Grand Total
grandTotal = subtotal + gstAmount;

// ===============================
// Generate Invoice Number
// ===============================
const invoiceNumber = `INV-${Date.now()}`;

// Save Invoice
const invoiceId = await createInvoice(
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
);

// Save Invoice Items & Update Stock
for (const item of invoiceProducts) {

  await createInvoiceItem(
  invoiceId,
  item.productId,
  item.productName,
  item.category,
  item.description,

  item.quantity,

  item.weight,
  item.unit,
  item.sellingPrice,

  item.price,

  item.gst,

  item.total
);

  await updateProductStock(
    item.productId,
    userId,
    item.quantity
  );
}

// Commit Transaction
await connection.commit();

// Get Saved Invoice
const invoice = await getInvoiceById(invoiceId, userId);

// Get Invoice Items
const items = await getInvoiceItems(invoiceId);

// Success Response
return res.status(201).json({
  success: true,
  message: "Invoice created successfully.",
  invoice,
  items,
});
} catch (error) {
  await connection.rollback();

  console.error("Create Bill Error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });

} 
finally {
  connection.release();
}
};

// ===============================
// Get All Bills
// ===============================
const fetchBills = async (req, res) => {

  try {

    const userId = req.user.id;

    const bills = await getAllBills(userId);

    return res.status(200).json({
      success: true,
      totalBills: bills.length,
      bills
    });

  } catch (error) {

    console.error("Fetch Bills Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error"
    });

  }

};

module.exports = {
  createBill,
   fetchBills
};