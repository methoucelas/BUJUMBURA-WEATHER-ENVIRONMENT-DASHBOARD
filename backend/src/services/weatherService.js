
const axios = require("axios");
const config = require("../config/config");
const { getCache, setCache } = require("../utils/cache");

const getCurrentWeather = async () => {
    const cacheKey = "current_weather";

    const cachedData = getCache(cacheKey);

    if (cachedData) {
        return cachedData;
    }

    const response = await axios.get(
        "https://api.open-meteo.com/v1/forecast",
        {
            params: {
                latitude: config.latitude,
                longitude: config.longitude,
                current: [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "precipitation",
                    "rain",
                    "wind_speed_10m",
                    "wind_direction_10m",
                    "weather_code"
                ].join(","),
                hourly: [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "precipitation_probability",
                    "wind_speed_10m"
                ].join(","),
                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "precipitation_probability_max",
                    "sunrise",
                    "sunset"
                ].join(","),
                timezone: config.timezone,
                forecast_days: 7
            },
            timeout: 15000
        }
    );

    const data = response.data;

    setCache(cacheKey, data, 60000);

    return data;
};

module.exports = {
    getCurrentWeather
};
