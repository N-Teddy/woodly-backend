const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');


// Define a model for the BlogTag table
const BlogTag = sequelize.define('BlogTag', {
    blogTagId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    tagName: {
        type: DataTypes.STRING,
        allowNull: false
    }
},
    {
        tableName: 'blogTag',
        timestamps: true
    }
);

module.exports = BlogTag;