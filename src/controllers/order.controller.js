const { In } = require('typeorm');
const db = require('../../config/database');
const { CartItem, Order, OrderItem, Product } = require('../models');
const authService = require('../services/auth.service');
const { HttpError } = require('../middlewares/error.middleware');

// Turn the user's cart into an order. Everything happens in one transaction, so a
// failure leaves the cart, the stock and the orders as they were.
const getOrder = async (req, res) => {
    const { userId } = req.user;

    const orderId = await db.transaction(async (manager) => {
        await authService.lockUser(manager, userId);

        const cartItems = await manager.find(CartItem, { where: { userId } });
        if (cartItems.length === 0) {
            throw new HttpError(400, 'Your cart is empty');
        }

        // Locked in id order so that two checkouts cannot deadlock
        const products = await manager.find(Product, {
            where: { productId: In(cartItems.map(item => item.productId)) },
            order: { productId: 'ASC' },
            lock: { mode: 'for_no_key_update' }
        });

        const lines = cartItems.map(({ productId, quantity }) => {
            const product = products.find(candidate => candidate.productId === productId);
            if (!product || product.stock < quantity) {
                throw new HttpError(400, product
                    ? `Only ${product.stock} of ${product.productName} in stock.`
                    : 'A product in your cart is no longer available.');
            }
            return { productId, quantity, price: product.price };
        });

        const { orderId } = await manager.save(Order, {
            userId,
            total: lines.reduce((sum, line) => sum + line.quantity * line.price, 0).toFixed(2)
        });
        await manager.insert(OrderItem, lines.map(line => ({ ...line, orderId, userId })));

        for (const { productId, quantity } of lines) {
            await manager.decrement(Product, { productId }, 'stock', quantity);
        }
        await manager.delete(CartItem, { userId });

        return orderId;
    });

    res.status(201).json({ message: 'Order placed successfully', orderId });
}

const fetchOrder = async (req, res) => {
    res.status(200).json(await db.getRepository(Order).find({
        relations: { OrderItems: true },
        order: { orderId: 'ASC', OrderItems: { orderItemId: 'ASC' } }
    }));
}

const deleteOrder = async (req, res) => {
    const { affected } = await db.getRepository(Order).delete({ orderId: req.params.id });
    if (!affected) {
        throw new HttpError(404, 'Order not found');
    }

    res.status(200).json({ message: 'Order deleted successfully' });
}

module.exports = { getOrder, fetchOrder, deleteOrder };
