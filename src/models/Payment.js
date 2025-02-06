const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// import table references
const Order = require('../models/Order');

// define the payment model
const Payment = sequelize.define('Payment', {
    paymentId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    paymentDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        references: {
            model: Order,
            key: 'total'
        },
        allowNull: false
    },
    paymentMethod: {
        type: DataTypes.STRING(50),
        validate: {
            isIn: [['Mobile Money', 'Orange Money']]
        },
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'paid'),
        defaultValue: 'pending'
    },
    orderId: {
        type: DataTypes.INTEGER,
        references: {
            model: Order,
            key: 'orderId'
        }
    },
    userId: {
        type: DataTypes.INTEGER,
        references: {
            model: Order,
            key: 'userId'
        }
    }
},
    {
        tableName: 'payment',
        timestamps: true
    }
);

module.exports = Payment;