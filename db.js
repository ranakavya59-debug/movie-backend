const mongoose = require("mongoose");

mongoose.connect("mongodb+srv://KAVYA:kavya_07@cluster0.dimbbbq.mongodb.net/?appName=Cluster0")
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));

module.exports = mongoose;