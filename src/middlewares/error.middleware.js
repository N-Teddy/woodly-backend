const { MulterError } = require('multer');

class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

// Express 4 ignores rejected promises: without this a failing handler hangs the request or kills the process
const asyncHandler = (handler) => async (req, res, next) => {
    try {
        await handler(req, res, next);
    } catch (error) {
        next(error);
    }
};

const notFound = (req, res, next) => next(new HttpError(404, 'Not found.'));

// Turn PostgreSQL's constraint and input errors into client errors
const fromDatabase = ({ code = '', detail = '' }) => {
    if (code === '23505') {
        const columns = detail.match(/^Key \((.+?)\)=/)?.[1].replaceAll('"', '');
        return new HttpError(409, `${columns || 'Record'} already exists.`);
    }
    if (code === '23503') {
        return detail.includes('still referenced')
            ? new HttpError(409, 'This record is still in use.')
            : new HttpError(400, 'A referenced record does not exist.');
    }
    // 22xxx: value has the wrong type, length or range; 23502: missing value; 23514: failed CHECK
    if (code.startsWith('22') || code === '23502' || code === '23514') {
        return new HttpError(400, 'Invalid or missing value.');
    }
};

const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const known = error instanceof MulterError ? new HttpError(400, error.message)
        : error.driverError ? fromDatabase(error.driverError)
            : error.status < 500 ? error
                : undefined;

    if (!known) {
        console.error(error);
    }

    res.status(known?.status || 500).json({ error: true, message: known?.message || 'Internal server error.' });
};

module.exports = { HttpError, asyncHandler, notFound, errorHandler };
