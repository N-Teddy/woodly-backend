const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Importing table references
const Category = require('../models/Category')
const Product = require('../models/Product')

// Defining the ProductCategory model
const ProductCategory = sequelize.define('ProductCategory', {
    categoryId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: Category,
            key: 'categoryId'
        },
        allowNull: false
    },
    productId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: Product,
            key: 'productId'
        },
        allowNull: false
    }
},
    {
        tableName: 'productCategory',
        timestamps: true
    }
);

module.exports = ProductCategory;