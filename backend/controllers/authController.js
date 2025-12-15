const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const getSecret = () => process.env.JWT_SECRET || process.env.jwtScretKey;

const signToken = (payload) => {
  const secret = getSecret();
  if (!secret) {
    throw new Error("JWT secret manquant (configurer JWT_SECRET dans .env)");
  }
  return jwt.sign(payload, secret, { expiresIn: "60d" });
};

exports.signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.create({ name, email, password, role });

    const token = signToken({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    res.status(201).json({ status: "success", token });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ status: "fail", message: "Email et mot de passe requis" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res
        .status(400)
        .json({ status: "fail", message: "Utilisateur introuvable" });
    }

    const isValid = await user.verifyPassword(password, user.password);
    if (!isValid) {
      return res
        .status(400)
        .json({ status: "fail", message: "Mot de passe incorrect" });
    }

    const token = signToken({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({ status: "success", token });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ status: "fail", message: "Authentification requise" });
    }

    const token = header.split(" ")[1];
    const secret = getSecret();
    if (!secret) {
      return res
        .status(500)
        .json({ status: "error", message: "JWT secret manquant" });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res
        .status(401)
        .json({ status: "fail", message: "Utilisateur non trouvé" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.log("Auth protect error:", error.message);
    res.status(401).json({ status: "fail", message: "Token invalide" });
  }
};

exports.restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res
      .status(403)
      .json({ status: "fail", message: "Action non autorisée" });
  }
  next();
};
