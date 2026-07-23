const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

/* ================= DATABASE ================= */
mongoose.connect("mongodb://localhost:27017/eventDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

/* ================= MODELS ================= */
const User = require("./models/User");
const Vendor = require("./models/Vendor");
const Order = require("./models/Order");

/* ================= EVENT MODEL ================= */
const eventSchema = new mongoose.Schema({
    userId: String,
    eventType: String,
    date: String,
    time: String,
    city: String,
    budget: String,
    description: String
});

const Event = mongoose.model("events", eventSchema);

/* ================= ROUTES ================= */

// TEST
app.get("/", (req, res) => {
    res.send("Server is running");
});

/* ===== USER REGISTER ===== */
app.post("/register", async (req, res) => {
    try {
        const user = new User(req.body);
        await user.save();
        res.send("User Registered Successfully");
    } catch (error) {
        res.send(error);
    }
});

/* ===== LOGIN ===== */
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if(user){
        res.json({
            message: "Login Successful",
            user: user
        });
    } else {
        res.json({ message: "Invalid Credentials" });
    }
});

/* ===== CREATE EVENT ===== */
app.post("/create-event", async (req, res) => {
    try{
        const event = new Event(req.body);
        const savedEvent = await event.save();
        res.json(savedEvent);
    }catch(err){
        res.status(500).send("Server error");
    }
});

/* ===== GET USER EVENTS ===== */
app.get("/my-events/:userId", async (req, res) => {
    const events = await Event.find({ userId: req.params.userId });
    res.json(events);
});

/* ===== VENDOR REGISTER ===== */
app.post("/vendor/register", async (req, res) => {
    try {
        const vendor = new Vendor(req.body);
        await vendor.save();
        res.send("Vendor Registered Successfully");
    } catch (error) {
        res.send(error);
    }
});

/* ===== GET ALL VENDORS ===== */
app.get("/vendors", async (req, res) => {
    const vendors = await Vendor.find();
    res.json(vendors);
});

/* ===== CREATE ORDER (FINAL FIX) ===== */
app.post("/create-order", async (req, res) => {
    try{
        const { hostId, vendors, description, eventId } = req.body;

        const host = await User.findById(hostId);

        for(let v of vendors){

            // 🔥 EXTRA SAFE FIX
            let email = v.vendorEmail || v.email || "";

            console.log("Saving Order For:", email); // DEBUG

            let order = new Order({
                hostId: hostId,
                hostName: host.name,
                hostMobile: host.mobile,
                eventId: eventId,
                eventDescription: description || "Event",

                vendorId: v._id.toString(),
                vendorName: v.businessName,

                vendorEmail: email, // 🔥 FIX

                status: "pending"
            });

            await order.save();
        }

        res.send("Order Created");

    }catch(err){
        console.log(err);
        res.status(500).send("Server error");
    }
});

/* ===== GET VENDOR ORDERS ===== */
app.get("/vendor/orders/email/:email", async (req, res) => {
    const orders = await Order.find({
        vendorEmail: req.params.email
    });

    console.log("Searching for:", req.params.email);
    console.log("Found orders:", orders);

    res.json(orders);
});

/* ===== UPDATE ORDER STATUS ===== */
app.post("/order/update", async (req, res) => {
    const { orderId, status } = req.body;
    await Order.findByIdAndUpdate(orderId, { status });
    res.send("Updated");
});

/* ===== GET HOST ORDERS ===== */
app.get("/host/orders/:id", async (req, res) => {
    const orders = await Order.find({ hostId: req.params.id });
    res.json(orders);
});

/* ===== ADD RATING ===== */
app.post("/order/rating", async (req, res) => {
    const { orderId, rating } = req.body;
    await Order.findByIdAndUpdate(orderId, { rating });
    res.send("Rating Saved");
});

/* ===== PAYMENT ===== */
app.post("/order/payment", async (req, res) => {
    const { orderId } = req.body;

    await Order.findByIdAndUpdate(orderId, {
        paymentStatus: "paid"
    });

    res.send("Payment Successful");
});

/* ================= SERVER ================= */
app.listen(5000, () => {
    console.log("Server running on port 5000");
});