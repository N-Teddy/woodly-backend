const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'Order',
    tableName: 'order',
    columns: {
        orderId: { type: 'integer', primary: true, generated: 'increment' },
        orderDate: { type: 'date', default: () => 'CURRENT_DATE' },
        total: { type: 'decimal', precision: 10, scale: 2 },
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
        },
        OrderItems: {
            type: 'one-to-many',
            target: 'OrderItem',
            inverseSide: 'order'
        }
    }
});
