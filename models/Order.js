const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    hostId: String,
    hostName: String,
    hostMobile: String,

    eventDescription: String,
    eventId: String,

    vendorId: String,
    vendorName: String,
    vendorEmail: String, // 🔥 IMPORTANT ADD

    status: {
        type: String,
        default: "pending"
    },

    rating: {
        type: Number,
        default: 0
    },

    paymentStatus: {
        type: String,
        default: "pending"
    }
});

module.exports = mongoose.model("Order", orderSchema);