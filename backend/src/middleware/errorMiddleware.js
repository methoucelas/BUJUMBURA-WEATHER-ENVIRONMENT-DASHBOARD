
const errorMiddleware = (err, req, res, next) => {
    console.error("Erreur :", err.message);

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: err.message || "Une erreur interne est survenue."
    });
};

module.exports = errorMiddleware;
