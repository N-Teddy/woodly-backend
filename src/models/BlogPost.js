const { EntitySchema } = require('typeorm');
const timestamps = require('./timestamps');

module.exports = new EntitySchema({
    name: 'BlogPost',
    tableName: 'blogPost',
    columns: {
        blogPostId: { type: 'integer', primary: true, generated: 'increment' },
        title: { type: 'citext' },
        content: { type: 'text' },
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
        Tags: {
            type: 'many-to-many',
            target: 'BlogTag',
            joinTable: {
                name: 'postTag',
                joinColumn: { name: 'blogPostId' },
                inverseJoinColumn: { name: 'blogTagId' }
            }
        },
        Categories: {
            type: 'many-to-many',
            target: 'BlogCategory',
            joinTable: {
                name: 'blogXCategory',
                joinColumn: { name: 'blogPostId' },
                inverseJoinColumn: { name: 'blogCategoryId' }
            }
        }
    }
});
