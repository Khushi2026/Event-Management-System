const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: String,
    dob: String,
    gender: String,
    mobile: String,
    email: String,
    address: String,
    city: String,
    idType: String,
    idNumber: String,
    password: String,
    role: String
});

module.exports = mongoose.model("User", userSchema);