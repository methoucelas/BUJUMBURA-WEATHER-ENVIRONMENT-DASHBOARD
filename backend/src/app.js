
const express = require("express");
const cors = require("cors");

const config = require("./config/config");
const environmentRoutes = require("./routes/environmentRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

app.use(cors({
    origin: config.frontendUrl
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Bienvenue sur Bujumbura Weather & Environment API");
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Bujumbura Weather Backend fonctionne correctement !",
        timestamp: new Date().toISOString()
    });
});

app.use("/api/environment", environmentRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route introuvable"
    });
});

app.use(errorMiddleware);

module.exports = app;
