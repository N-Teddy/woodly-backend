const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');


// import table references
const User = require('../models/User');

// Define blogpost model
const BlogPost = sequelize.define('BlogPost', {
    blogPostId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        references: {
            model: User,
            key: 'userId'
        },
        allowNull: false
    }
},
    {
        tableName: 'blogPost',
        timestamps: true
    }
);

module.exports = BlogPost;