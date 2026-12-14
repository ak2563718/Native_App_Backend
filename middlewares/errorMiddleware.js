export const errorMiddleware=(err, req, res, next)=>{
    const message = err.message || "Interanl Server Error";
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        message,
        success: false,
    })
}