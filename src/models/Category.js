const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'Category',
    tableName: 'category',
    columns: {
        categoryId: { type: 'integer', primary: true, generated: 'increment' },
        categoryName: { type: 'citext' },
        categoryImage: { type: 'varchar', length: 255 },
        ...timestamps
    }
});
