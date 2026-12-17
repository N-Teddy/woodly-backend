const { In } = require('typeorm');
const db = require('../../config/database');
const { HttpError } = require('../middlewares/error.middleware');

// Find the rows for one name or a list of names, rejecting names that do not exist
const findAllByName = async (entity, column, names) => {
    const unique = [...new Set([].concat(names).map(name => String(name).toLowerCase()))];
    const rows = await db.getRepository(entity).find({ where: { [column]: In(unique) } });

    if (!unique.length || rows.length !== unique.length) {
        throw new HttpError(400, `Invalid ${column}(s).`);
    }

    return rows;
}

module.exports = { findAllByName };
