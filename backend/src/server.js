const app = require("./app");
const config = require("./config/config");

app.listen(config.port, () => {
    console.log("---------------------------------------");
    console.log(" BUJUMBURA WEATHER BACKEND");
    console.log("---------------------------------------");
    console.log(`Serveur démarré sur le port ${config.port}`);
    console.log(`URL : http://localhost:${config.port}`);
    console.log(`Environnement : ${process.env.NODE_ENV || "development"}`);
    console.log("---------------------------------------");
});