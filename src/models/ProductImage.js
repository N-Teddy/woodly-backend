const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'ProductImage',
    tableName: 'productImage',
    columns: {
        productImageId: { type: 'integer', primary: true, generated: 'increment' },
        imageUrl: { type: 'varchar', length: 255 },
        productId: { type: 'integer' },
        ...timestamps
    },
    relations: {
        Product: {
            type: 'many-to-one',
            target: 'Product',
            joinColumn: { name: 'productId' },
            inverseSide: 'Images',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE'
        }
    }
});
