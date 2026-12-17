// The join tables productCategory, postTag and blogXCategory are mapped by the
// many-to-many relations on Product and BlogPost.
module.exports = {
    Address: require('./Address'),
    BlogCategory: require('./BlogCategory'),
    BlogPost: require('./BlogPost'),
    BlogTag: require('./BlogTag'),
    CartItem: require('./CartItem'),
    Category: require('./Category'),
    Comment: require('./Comment'),
    Order: require('./Order'),
    OrderItem: require('./OrderItems'),
    Payment: require('./Payment'),
    Product: require('./Product'),
    ProductImage: require('./ProductImage'),
    Review: require('./Review'),
    User: require('./User')
};
