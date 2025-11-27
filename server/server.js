// server/server.js
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const path = require("path");


dotenv.config();

const app = express();

// Connect DB
connectDB();

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// Routes
app.get("/", (req, res) => {
  res.send("Creator Collaboration API is running 🚀");
});

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const collabRoutes = require("./routes/collabRoutes");
const messageRoutes = require("./routes/messageRoutes"); // ✅ new
const uploadRoutes = require("./routes/uploadRoutes");


app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/collabs", collabRoutes);
app.use("/api/messages", messageRoutes); // ✅ new
app.use("/api/upload", uploadRoutes); // ✅ new
// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
