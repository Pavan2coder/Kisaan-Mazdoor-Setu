const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/authMiddleware");
const { getProfile, getAllUsers, getProducts, getProductById } = require("../controllers/userController");

// All routes below require a valid JWT
router.get("/users/me",       authenticate, getProfile);
router.get("/users",          authenticate, getAllUsers);
router.get("/products",       authenticate, getProducts);
router.get("/products/:id",   authenticate, getProductById);

module.exports = router;
