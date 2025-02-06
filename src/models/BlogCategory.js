const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Define a model for the blogCategory table
const BlogCategory = sequelize.define('BlogCategory', {
    blogCategoryId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    categoryName: {
        type: DataTypes.STRING,
        allowNull: false
    }
},
    {
        tableName: 'blogCategory',
        timestamps: true
    }
);



module.exports = BlogCategory;