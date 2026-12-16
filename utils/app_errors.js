// Application error type. It carries the HTTP status and the status text that the
// global error handler in index.js writes into the JSON response.
class AppError extends Error {
    constructor(message, statusCode, statusText) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.statusText = statusText;
    }
}

// Factory kept so call sites read the same as before:
// next(app_errors.createError('Course not found', 404, http_status_text.FAILED))
const createError = (message, statusCode, statusText) => new AppError(message, statusCode, statusText);

module.exports = {
    AppError,
    createError
};
