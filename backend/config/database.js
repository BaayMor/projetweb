const mongoose = require("mongoose");
require("dotenv").config({
  quiet: true,
});

const url = process.env.Db_url;

const options = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
};

const connectDB = async () => {
  try {
    await mongoose.connect(url);
    console.log("we are connected");
  } catch (error) {
    console.log("error connection", error.message);
  }
};

module.exports = connectDB;
