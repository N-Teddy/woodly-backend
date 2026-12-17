const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'BlogTag',
    tableName: 'blogTag',
    columns: {
        blogTagId: { type: 'integer', primary: true, generated: 'increment' },
        tagName: { type: 'citext' },
        ...timestamps
    }
});
