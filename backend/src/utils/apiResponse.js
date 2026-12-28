const apiResponse = (res, statusCode, payload) => res.status(statusCode).json(payload);

module.exports = apiResponse;
