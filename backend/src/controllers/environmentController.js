
const weatherService = require("../services/weatherService");
const airQualityService = require("../services/airQualityService");

const getCurrentEnvironment = async (req, res, next) => {
    try {
        const weather = await weatherService.getCurrentWeather();
        const airQuality = await airQualityService.getAirQuality();

        res.status(200).json({
            success: true,
            location: {
                name: "Bujumbura",
                country: "Burundi",
                latitude: -3.3822,
                longitude: 29.3644
            },
            weather: weather.current,
            airQuality: airQuality.current,
            updatedAt: new Date().toISOString()
        });

    } catch (error) {
        next(error);
    }
};

const getWeatherForecast = async (req, res, next) => {
    try {
        const weather = await weatherService.getCurrentWeather();

        res.status(200).json({
            success: true,
            forecast: weather.daily,
            hourly: weather.hourly
        });

    } catch (error) {
        next(error);
    }
};

const getAirQuality = async (req, res, next) => {
    try {
        const data = await airQualityService.getAirQuality();

        res.status(200).json({
            success: true,
            airQuality: data.current,
            hourly: data.hourly
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCurrentEnvironment,
    getWeatherForecast,
    getAirQuality
};
