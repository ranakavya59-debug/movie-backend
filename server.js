const express = require("express");
require("./db");
const User = require("./models/user");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Server is running");
});
app.post("/users", async (req, res) => {
  try {
    const user = new User({
      name: req.body.name,
      email: req.body.email,
    });

    await user.save();

    res.json({
      message: "User created successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});
app.listen(5000, () => {
    console.log("Server is running on port 5000");
});