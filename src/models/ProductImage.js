const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// importing table references
const Product = require('./Product');

const ProductImage = sequelize.define('ProductImage', {
    productImageId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    imageUrl: {
        type: DataTypes.STRING,
        allowNull: false
    },
    productId: {
        type: DataTypes.INTEGER,
        references: {
            model: Product,
            key: 'productId'
        },
        onDelete: 'CASCADE'
    }
},
    {
        tableName: 'productImage',
        timestamp: true
    }
);

module.exports = ProductImage;