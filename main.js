require('dotenv').config()
const express = require('express');
const db = require('./config/database')
const cors = require('cors')
const { uploadsDir } = require('./src/middlewares/multer.middleware')
const { notFound, errorHandler } = require('./src/middlewares/error.middleware')

// connect to database
async function connect() {
    try {
        await db.initialize();
        console.log("Database connection established successfully.");

        const app = express();
        app.use(cors({
            origin: 'http://localhost:3000',  // Allow only this origin (Next.js app)
            methods: ['GET', 'POST', 'DELETE', 'PUT'],         // Specify the methods allowed
            credentials: true,                // Allow cookies and credentials
        }));
        app.use(express.json());
        app.use(express.urlencoded({ extended: true }));
        app.use('/uploads', express.static(uploadsDir, {
            setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff')
        }));

        //routes
        app.use('/api/auth', require('./routes/auth.route'));
        app.use('/api/admin', require('./routes/admin.route'));
        app.use('/api/product', require('./routes/product.route'));
        app.use('/api/blog', require('./routes/blog.route'));
        app.use('/api/index', require('./routes/index.route'))
        app.use('/api/comment', require('./routes/comment.route'))
        app.use('/api/review', require('./routes/review.route'))
        app.use('/api/cart', require('./routes/cartItem.route'))
        app.use('/api/category', require('./routes/productCategory.route'))
        app.use('/api/checkout', require('./routes/order.route'))

        app.use(notFound);
        app.use(errorHandler);

        app.listen(process.env.PORT, () => {
            console.log(`Server is running on port ${process.env.PORT}`);
        });

    } catch (error) {
        console.error("Unable to start the server:", error);
        process.exitCode = 1;
    }
}

connect();
