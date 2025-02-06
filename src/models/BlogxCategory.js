const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// importing table references
const BlogPost = require('./BlogPost')
const BlogCategory = require('./BlogCategory')

// defining blogxCategory table
const BlogxCategory = sequelize.define('BlogxCategory', {
    blogPostId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: BlogPost,
            key: 'blogPostId'
        }
    },
    blogCategoryId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
            model: BlogCategory,
            key: 'blogCategoryId'
        }
    }
},
    {
        tableName: 'blogXCategory',
        timestamps: true
    }
);

module.exports = BlogxCategory