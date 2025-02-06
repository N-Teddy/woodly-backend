require('dotenv').config()
const express = require('express');
const bodyParser = require('body-parser');
const db = require('./src/models')
const cors = require('cors')
const path = require('path');

// connect to database
async function connect() {
    try {
        await db.sequelize.authenticate();
        console.log("Database connection established successfully.");

        const app = express();
        app.use(express.json());
        app.use(express.urlencoded({ extended: true }));
        app.use(cors())
        app.use(bodyParser.json());
        app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

        app.use(cors({
            origin: 'http://localhost:3000',  // Allow only this origin (Next.js app)
            methods: ['GET', 'POST', 'DELETE', 'PUT'],         // Specify the methods allowed
            credentials: true,                // Allow cookies and credentials
        }));

        //routes
        const authRoute = require('./routes/auth.route')
        const adminRoute = require('./routes/admin.route')
        const productRoute = require('./routes/product.route')
        const blogRoute = require('./routes/blog.route')
        const indexRoute = require('./routes/index.route')
        const commentRoute = require('./routes/comment.route')
        const reviewRoute = require('./routes/review.route')
        const cartRoute = require('./routes/cartItem.route')
        const productCategory = require('./routes/productCategory.route')
        const order = require('./routes/order.route')

        app.use('/api/auth', authRoute);
        app.use('/api/admin', adminRoute); 
        app.use('/api/product', productRoute);
        app.use('/api/blog', blogRoute);
        app.use('/api/index', indexRoute)
        app.use('/api/comment', commentRoute)
        app.use('/api/review', reviewRoute)
        app.use('/api/cart', cartRoute)
        app.use('/api/category', productCategory)
        app.use('/api/checkout', order)
        

        app.listen(process.env.PORT, () => {
            console.log(`Server is running on port ${process.env.PORT}`);
        });

    } catch (error) {
        console.error("Unable to connect to the database:", error); 
    }
}

connect();
