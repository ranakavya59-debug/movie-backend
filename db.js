const mongoose = require("mongoose");

mongoose
  .connect(
    "mongodb+srv://KAVYA:kavya123@cluster0.dimbbbq.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0"
  )
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

module.exports = mongoose;