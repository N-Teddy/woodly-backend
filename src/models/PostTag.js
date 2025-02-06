const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// import table references
const BlogTag = require('../models/BlogTag');
const BlogPost = require('../models/BlogPost');

// define postTag model

const PostTag = sequelize.define('PostTag', {
    blogTagId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: BlogTag,
            key: 'blogTagId',
        }
    },
    blogPostId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: BlogPost,
            key: 'blogPostId',
        }
    },
},
    {
        tableName: 'postTag',
        timestamps: true
    }
);

module.exports = PostTag;