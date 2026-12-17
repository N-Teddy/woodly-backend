const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'Payment',
    tableName: 'payment',
    columns: {
        paymentId: { type: 'integer', primary: true, generated: 'increment' },
        paymentDate: { type: 'date' },
        amount: { type: 'decimal', precision: 10, scale: 2 },
        paymentMethod: { type: 'varchar', length: 50 },
        status: { type: 'varchar', length: 45, default: 'pending' },
        orderId: { type: 'integer' },
        userId: { type: 'integer' },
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
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE'
        }
    }
});
