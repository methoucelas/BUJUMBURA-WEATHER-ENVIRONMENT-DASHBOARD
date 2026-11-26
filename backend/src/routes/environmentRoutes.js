
const express = require("express");
const router = express.Router();

const environmentController = require("../controllers/environmentController");

router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "API environnementale opérationnelle"
    });
});

router.get("/current", environmentController.getCurrentEnvironment);

router.get("/forecast", environmentController.getWeatherForecast);

router.get("/air-quality", environmentController.getAirQuality);

module.exports = router;
