const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// import table references
const User = require('../models/User');

// defining order model
const Order = sequelize.define('Order', {
    orderId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    orderDate: {
        type: DataTypes.DATEONLY,
        defaultValue: DataTypes.NOW,
        allowNull: false
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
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
        tableName: 'order',
        timestamps: true
    }
);

module.exports = Order;