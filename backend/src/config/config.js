
require("dotenv").config();

const config = {
    port: process.env.PORT || 5000,

    latitude: Number(process.env.LATITUDE) || -3.3822,

    longitude: Number(process.env.LONGITUDE) || 29.3644,

    timezone: process.env.TIMEZONE || "Africa/Bujumbura",

    frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173"
};

module.exports = config;
