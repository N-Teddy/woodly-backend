const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// importing table references
const User = require('../models/User');
const Product = require('../models/Product');

const Review = sequelize.define('Review', {
    reviewId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    rating: {
        type: DataTypes.INTEGER,
        validate: {
            min: 1,
            max: 5
        }
    },
    comment: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: User,
            key: 'userId'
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
        tableName: 'review',
        timestamps: true
    }
);

module.exports = Review;