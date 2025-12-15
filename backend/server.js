const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const connectDB = require("./config/database");
const apiRoutes = require("./routes/routes");

dotenv.config({ path: "./.env" });

const port = process.env.Port || 8000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api", apiRoutes);

// Catch malformed JSON to avoid crashing the server
app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ status: "fail", message: "Corps JSON invalide" });
  }
  // fallback
  if (res.headersSent) {
    return next(err);
  }
  return res.status(500).json({ status: "error", message: "Erreur serveur" });
});

(async () => {
  try {
    await connectDB();
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${port}`);
      console.log(`Swagger docs available at http://localhost:${port}/api/docs`);
    });
  } catch (error) {
    console.log("Server startup error", error.message);
  }
})();
