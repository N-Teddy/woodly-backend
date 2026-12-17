const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'OrderItem',
    tableName: 'orderItem',
    columns: {
        orderItemId: { type: 'integer', primary: true, generated: 'increment' },
        quantity: { type: 'integer', default: 1 },
        price: { type: 'decimal', precision: 10, scale: 2 },
        orderId: { type: 'integer' },
        userId: { type: 'integer' },
        productId: { type: 'integer' },
        ...timestamps
    },
    relations: {
        order: {
            type: 'many-to-one',
            target: 'Order',
            joinColumn: [
                { name: 'orderId', referencedColumnName: 'orderId' },
                { name: 'userId', referencedColumnName: 'userId' }
            ],
            inverseSide: 'OrderItems',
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
