const { users, products } = require("../data/store");

// GET /api/users/me  — returns logged-in user's profile
const getProfile = (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  const { password, ...safeUser } = user; // never return password
  return res.status(200).json({ success: true, data: safeUser });
};

// GET /api/users  — returns all users (admin-style, password stripped)
const getAllUsers = (req, res) => {
  const safeUsers = users.map(({ password, ...u }) => u);
  return res.status(200).json({ success: true, data: safeUsers });
};

// GET /api/products
const getProducts = (req, res) => {
  return res.status(200).json({ success: true, data: products });
};

// GET /api/products/:id
const getProductById = (req, res) => {
  const product = products.find((p) => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ success: false, message: "Product not found" });
  return res.status(200).json({ success: true, data: product });
};

module.exports = { getProfile, getAllUsers, getProducts, getProductById };
