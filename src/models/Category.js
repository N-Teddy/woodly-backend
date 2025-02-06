const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Category = sequelize.define('Category', {
    categoryId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    categoryName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    categoryImage: {
        type: DataTypes.STRING,
        allowNull: false
    }
},
    {
        tableName: 'category',
        timestamps: true
    }
);

module.exports = Category;