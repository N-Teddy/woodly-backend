const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// import table references 
const Order = require('../models/Order');
const Product = require('../models/Product');

// define orderitems model
const OrderItems = sequelize.define('OrderItems', {
    orderItemId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        validate: {
            min: 0,
        },
    },
    orderId: {
        type: DataTypes.INTEGER,
        references: {
            model: Order,
            key: 'orderId',
        },
        allowNull: false,
    },
    userId: {
        type: DataTypes.INTEGER,
        references: {
            model: Order,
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
        tableName: 'orderItem',
        timestamps: true
    }
);

module.exports = OrderItems;