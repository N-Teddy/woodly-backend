const { Product, CartItem, Order, OrderItem } = require('../models');
const { deleteOneProduct } = require('./product.controller');

const getOrder = async (req, res) => {
    const { userId } = req.body;

    try {
        // Fetch cart items for the user
        const cartItems = await CartItem.findAll({ where: { userId }, include: Product });

        if (cartItems.length === 0) {
            return res.status(400).json({ message: 'Your cart is empty' });
        }

        // Calculate total order price
        const total = cartItems.reduce((sum, item) => sum + (item.quantity * item.Product.price), 0);

        // Create a new order
        const newOrder = await Order.create({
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

        await OrderItem.bulkCreate(orderItemsData);

        // Clear user's cart after order is placed
        await CartItem.destroy({ where: { userId } });

        res.status(201).json({ message: 'Order placed successfully', orderId: newOrder.orderId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to process order' });
    }

}

const fetchOrder = async (req, res) => {
    try {
        const order = await Order.findAll({
            include: [
                {
                    model: OrderItem,
                    as: 'OrderItems',
                }
            ],
            distinct: true,
            logging: console.log
        });

        res.status(200).json(order);
    } catch (error) {
        console.log(error);

    }
}

const deleteOrder = async (req, res) => {
    const { id } = req.params;

    try {
        const order = await Order.findOne({
            where: { orderId: id },
            include: [
                {
                    model: OrderItem,
                    as: 'OrderItems',
                }
            ],
            logging: console.log
        })

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        await order.destroy();

        res.status(200).json({ message: 'Order deleted successfully' });

    } catch (error) {
        console.log(error);
    }
}

module.exports = {
    getOrder, fetchOrder, deleteOrder
};