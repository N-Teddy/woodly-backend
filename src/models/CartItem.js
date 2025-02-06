const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// importing table references
const User = require('./User');
const Product = require('./Product');

const CartItem = sequelize.define('CartItem', {
    cartItemId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    quantity: {
        type: DataTypes.INTEGER,
        validate: {
            min: 1,
            max: 100,
        },
        defaultValue: 1
    },
    userId: {
        type: DataTypes.INTEGER,
        references: {
            model: User,
            key: 'userId',
        },
        allowNull: false,
    },
    productId: {
        type: DataTypes.INTEGER,
        references: {
            model: Product,
            key: 'productId',
        },
        allowNull: false,
    }
},
    {
        tableName: 'cartItem',
        timestamps: true
    }
);

module.exports = CartItem;