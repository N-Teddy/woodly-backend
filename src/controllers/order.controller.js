const db = require('../../config/database');
const { CartItem, Order, OrderItem } = require('../models');

const getOrder = async (req, res) => {
    const { userId } = req.body;

    try {
        // Fetch cart items for the user
        const cartItems = await db.getRepository(CartItem).find({ where: { userId }, relations: { Product: true } });

        if (cartItems.length === 0) {
            return res.status(400).json({ message: 'Your cart is empty' });
        }

        // Calculate total order price
        const total = cartItems.reduce((sum, item) => sum + (item.quantity * item.Product.price), 0);

        // Create a new order
        const newOrder = await db.getRepository(Order).save({
            userId,
            total,
            orderDate: new Date()
        });

        // Add cart items to OrderItems table
        const orderItemsData = cartItems.map(item => ({
            orderId: newOrder.orderId,
            userId: userId,
            productId: item.productId,
            quantity: item.quantity,
            price: item.Product.price
        }));

        await db.getRepository(OrderItem).insert(orderItemsData);

        // Clear user's cart after order is placed
        await db.getRepository(CartItem).delete({ userId });

        res.status(201).json({ message: 'Order placed successfully', orderId: newOrder.orderId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to process order' });
    }

}

const fetchOrder = async (req, res) => {
    try {
        const order = await db.getRepository(Order).find({
            relations: { OrderItems: true },
            order: { orderId: 'ASC', OrderItems: { orderItemId: 'ASC' } }
        });

        res.status(200).json(order);
    } catch (error) {
        console.log(error);

    }
}

const deleteOrder = async (req, res) => {
    const { id } = req.params;

    try {
        const orders = db.getRepository(Order);
        const order = await orders.findOne({ where: { orderId: id } })

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        await orders.delete({ orderId: order.orderId });

        res.status(200).json({ message: 'Order deleted successfully' });

    } catch (error) {
        console.log(error);
    }
}

module.exports = {
    getOrder, fetchOrder, deleteOrder
};