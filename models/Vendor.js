const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema({
    businessName: String,
    ownerName: String,
    phone: String,
    vendorEmail: String,
    city: String,
    vendorTypes: [String],
    services: [
        {
            name: String,
            price: Number
        }
    ]
});

module.exports = mongoose.model("Vendor", vendorSchema);




