require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

require("./models/db");

const authRoutes  = require("./routes/auth");
const carRoutes   = require("./routes/cars");
const voteRoutes  = require("./routes/votes");
const auth        = require("./middlewares/auth");

// Routes
app.use("/", authRoutes);
app.use("/cars", carRoutes);
app.use("/cars", voteRoutes);

// Profil protégé
app.get("/profil", auth, (req, res) => {
    res.json({ user: req.user });
});

app.listen(PORT, () => {
    console.log(`✅  Serveur GTA Cars lancé sur http://localhost:${PORT}`);
});