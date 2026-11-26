
const axios = require("axios");
const config = require("../config/config");
const { getCache, setCache } = require("../utils/cache");

const getAirQuality = async () => {
    const cacheKey = "air_quality";

    const cachedData = getCache(cacheKey);

    if (cachedData) {
        return cachedData;
    }

    const response = await axios.get(
        "https://air-quality-api.open-meteo.com/v1/air-quality",
        {
            params: {
                latitude: config.latitude,
                longitude: config.longitude,
                current: [
                    "pm10",
                    "pm2_5",
                    "carbon_dioxide",
                    "us_aqi",
                    "european_aqi"
                ].join(","),
                hourly: [
                    "pm10",
                    "pm2_5",
                    "carbon_dioxide",
                    "us_aqi",
                    "european_aqi"
                ].join(","),
                timezone: config.timezone,
                forecast_days: 3
            },
            timeout: 15000
        }
    );

    const data = response.data;

    setCache(cacheKey, data, 300000);

    return data;
};

module.exports = {
    getAirQuality
};
