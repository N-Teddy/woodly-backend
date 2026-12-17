const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'CartItem',
    tableName: 'cartItem',
    columns: {
        cartItemId: { type: 'integer', primary: true, generated: 'increment' },
        quantity: { type: 'integer', default: 1 },
        userId: { type: 'integer' },
        productId: { type: 'integer' },
        ...timestamps
    },
    relations: {
        User: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: { name: 'userId' },
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE'
        },
        Product: {
            type: 'many-to-one',
            target: 'Product',
            joinColumn: { name: 'productId' },
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE'
        }
    }
});
