const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// import table references
const BlogPost = require('../models/BlogPost');
const User = require('../models/User');

// Define the Comment model
const Comment = sequelize.define('Comment', {
    commentId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    blogPostId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: BlogPost,
            key: 'blogPostId'
        }
    },
    postAuthorId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: BlogPost,
            key: 'userId'
        }
    },
    userId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: User,
            key: 'userId'
        }
    }
},
    {
        tableName: 'comment',
        timestamps: true
    }
);

module.exports = Comment;