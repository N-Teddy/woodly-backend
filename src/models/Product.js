const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'Product',
    tableName: 'product',
    columns: {
        productId: { type: 'integer', primary: true, generated: 'increment' },
        productName: { type: 'citext' },
        description: { type: 'text' },
        price: { type: 'decimal', precision: 10, scale: 2 },
        stock: { type: 'integer', default: 0 },
        ...timestamps
    },
    relations: {
        Images: {
            type: 'one-to-many',
            target: 'ProductImage',
            inverseSide: 'Product',
            cascade: ['insert']
        },
        Categories: {
            type: 'many-to-many',
            target: 'Category',
            joinTable: {
                name: 'productCategory',
                joinColumn: { name: 'productId' },
                inverseJoinColumn: { name: 'categoryId' }
            }
        }
    }
});
