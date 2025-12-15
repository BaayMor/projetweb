const Order = require("../models/orderModel");
const Product = require("../models/productModel");

const calculateTotal = async (items = []) => {
  const productIds = items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  return items.reduce((sum, item) => {
    const product = productMap.get(String(item.product));
    const price = item.price ?? product?.price ?? 0;
    return sum + price * (item.quantity || 1);
  }, 0);
};

exports.createOrder = async (req, res) => {
  try {
    const { items, notes, deliveryAddress, userId } = req.body;
    const user = userId || req.user._id;

    if (!items || !items.length) {
      return res
        .status(400)
        .json({ status: "fail", message: "Aucun article dans la commande" });
    }

    const total = await calculateTotal(items);
    const order = await Order.create({ user, items, notes, deliveryAddress, total });

    res.status(201).json({ status: "success", data: { order } });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.product")
      .sort({ createdAt: -1 });
    res.status(200).json({ status: "success", data: { orders } });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

exports.getAllOrders = async (_req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product")
      .sort({ createdAt: -1 });
    res.status(200).json({ status: "success", data: { orders } });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!order) {
      return res
        .status(404)
        .json({ status: "fail", message: "Commande introuvable" });
    }
    res.status(200).json({ status: "success", data: { order } });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

