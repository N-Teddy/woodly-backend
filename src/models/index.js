const sequelize = require('../../config/database');
const { Sequelize } = require('../../config/database');

// Importing required models
const Address = require('./Address');
const BlogCategory = require('./BlogCategory');
const BlogPost = require('./BlogPost');
const BlogTag = require('./BlogTag');
const CartItem = require('./CartItem');
const Category = require('./Category');
const Comment = require('./Comment');
const Order = require('./Order');
const OrderItem = require('./OrderItems');
const Payment = require('./Payment');
const Product = require('./Product');
const ProductImage = require('./ProductImage');
const ProductCategory = require('./ProductCategory');
const Review = require('./Review');
const User = require('./User');

// Setting up Sequelize connection
const db = {
    sequelize, Address, BlogCategory, BlogPost, BlogTag,
    CartItem, Category, Comment, Order, OrderItem,
    Payment, Product, ProductImage, Review, User
};

// defining relations

// USER

User.hasMany(Address, { foreignKey: 'userId', onDelete: 'CASCADE' });
Address.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });

User.hasMany(CartItem, { foreignKey: 'userId', onDelete: 'CASCADE', as: 'Product'});
CartItem.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE', as: 'User' })

User.hasMany(Review, { foreignKey: 'reviewId', onDelete: 'CASCADE' })
Review.belongsTo(User, { foreignKey: 'reviewId', onDelete: 'CASCADE' })

User.hasMany(Order, { foreignKey: 'userId', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });

User.hasMany(Comment, { foreignKey: 'userId', onDelete: 'CASCADE' });
Comment.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });

User.hasMany(BlogPost, { foreignKey: 'userId', onDelete: 'CASCADE' });
BlogPost.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });

// PRODUCT

Product.hasMany(CartItem, { foreignKey: 'productId', onDelete: 'CASCADE' });
CartItem.belongsTo(Product, { foreignKey: 'productId', onDelete: 'CASCADE' });

Product.hasMany(ProductImage, { foreignKey: 'productId', as: 'Images', onDelete: 'CASCADE' });
ProductImage.belongsTo(Product, { foreignKey: 'productId', as: 'Product', onDelete: 'CASCADE' });

Product.hasMany(Review, { foreignKey: 'productId', onDelete: 'CASCADE' });
Review.belongsTo(Product, { foreignKey: 'productId', onDelete: 'CASCADE' })

Product.belongsToMany(Category, { through: 'ProductCategory', foreignKey: 'productId',  as: 'Categories', onDelete: 'CASCADE' });
Category.belongsToMany(Product, { through: 'ProductCategory', foreignKey: 'categoryId',  as: 'Products', onDelete: 'CASCADE' });


Product.hasMany(OrderItem, { foreignKey: 'productId', onDelete: 'CASCADE' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', onDelete: 'CASCADE' });

// ORDER

Order.hasOne(Payment, { foreignKey: 'paymentId', as: 'payment', onDelete: 'CASCADE' })
Payment.belongsTo(Order, { foreignKey: 'paymentId', as: 'order', onDelete: 'CASCADE' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'OrderItems', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order', onDelete: 'CASCADE' });

// BLOG

BlogPost.belongsToMany(BlogCategory, { through: 'BlogxCategory', foreignKey: 'blogPostId', onDelete: 'CASCADE', as: 'Categories' });
BlogCategory.belongsToMany(BlogPost, { through: 'BlogxCategory', foreignKey: 'blogCategoryId', onDelete: 'CASCADE', as: 'Posts'  });

BlogPost.hasMany(Comment, { foreignKey: 'blogPostId', onDelete: 'CASCADE' });
Comment.belongsTo(BlogPost, { foreignKey: 'blogPostId', onDelete: 'CASCADE' });

BlogPost.hasMany(Comment, { foreignKey: 'postAuthorId', onDelete: 'CASCADE' });
Comment.belongsTo(BlogPost, { foreignKey: 'postAuthorId', onDelete: 'CASCADE' });

BlogPost.belongsToMany(BlogTag, { through: 'PostTag', foreignKey: 'blogPostId', onDelete: 'CASCADE', as: 'Tags'});
BlogTag.belongsToMany(BlogPost, { through: 'PostTag', foreignKey: 'blogTagId', onDelete: 'CASCADE', as: 'Post' });

module.exports = db;