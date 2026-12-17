const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'Address',
    tableName: 'address',
    columns: {
        addressId: { type: 'integer', primary: true, generated: 'increment' },
        country: { type: 'varchar', length: 255 },
        city: { type: 'varchar', length: 255 },
        street: { type: 'varchar', length: 255 },
        userId: { type: 'integer' },
        ...timestamps
    },
    relations: {
        User: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: { name: 'userId' },
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE'
        }
    }
});
