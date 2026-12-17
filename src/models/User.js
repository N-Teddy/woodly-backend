const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'User',
    tableName: 'user',
    columns: {
        userId: { type: 'integer', primary: true, generated: 'increment' },
        firstName: { type: 'varchar', length: 255 },
        lastName: { type: 'varchar', length: 255 },
        email: { type: 'citext', unique: true },
        phone: { type: 'varchar', length: 255, unique: true },
        password: { type: 'varchar', length: 255 },
        userType: { type: 'varchar', length: 45, default: 'user' },
        ...timestamps
    }
});
