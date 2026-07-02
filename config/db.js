const mongoose = require("mongoose");

mongoose.connect(process.env.MONGODB_URI)
.then(() => {
console.log("MongoDB Connected Successfully");
})
.catch((error) => {
console.error("MongoDB Connection Failed");
console.error(error);
});