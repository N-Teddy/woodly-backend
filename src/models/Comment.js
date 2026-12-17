const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'Comment',
    tableName: 'comment',
    columns: {
        commentId: { type: 'integer', primary: true, generated: 'increment' },
        content: { type: 'text' },
        blogPostId: { type: 'integer' },
        postAuthorId: { type: 'integer' },
        userId: { type: 'integer' },
        ...timestamps
    },
    relations: {
        BlogPost: {
            type: 'many-to-one',
            target: 'BlogPost',
            joinColumn: [
                { name: 'blogPostId', referencedColumnName: 'blogPostId' },
                { name: 'postAuthorId', referencedColumnName: 'userId' }
            ],
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE'
        },
        User: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: { name: 'userId' },
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE'
        }
    }
});
