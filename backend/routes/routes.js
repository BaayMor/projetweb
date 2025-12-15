const express = require("express");
const {
  signup,
  login,
  protect,
  restrictTo,
} = require("../controllers/authController");
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
} = require("../controllers/userController");
const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productcontroller");
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

const router = express.Router();

// Auth
router.post("/auth/signup", signup);
router.post("/auth/login", login);

// Users (admin)
router
  .route("/users")
  .get(protect, restrictTo("admin"), getAllUsers)
  .post(protect, restrictTo("admin"), createUser);

router
  .route("/users/:id")
  .get(protect, restrictTo("admin"), getUserById)
  .patch(protect, restrictTo("admin"), updateUserById)
  .delete(protect, restrictTo("admin"), deleteUserById);

// Products
router
  .route("/products")
  .get(getProducts)
  .post(protect, restrictTo("admin"), createProduct);

router
  .route("/products/:id")
  .get(getProduct)
  .patch(protect, restrictTo("admin"), updateProduct)
  .delete(protect, restrictTo("admin"), deleteProduct);

// Orders
router.post("/orders", protect, createOrder); // user or admin (with userId) can create
router.get("/orders/me", protect, getMyOrders);
router.get("/orders", protect, restrictTo("admin"), getAllOrders);
router.patch(
  "/orders/:id/status",
  protect,
  restrictTo("admin"),
  updateOrderStatus
);

module.exports = router;

