const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'BlogCategory',
    tableName: 'blogCategory',
    columns: {
        blogCategoryId: { type: 'integer', primary: true, generated: 'increment' },
        categoryName: { type: 'citext' },
        ...timestamps
    }
});
