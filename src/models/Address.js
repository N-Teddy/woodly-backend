const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// importing table references
const User = require('../models/User');

const Address = sequelize.define('Address', {
    addressId: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        unique: true
    },
    country: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    city: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    street: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    userId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: User,
            key: 'UserId',
            onDelete: 'CASCADE'
        }
    }
},
    {
        tableName: 'address',
        timestamps: true
    }
);


module.exports = Address;