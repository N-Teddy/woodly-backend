const { CartItem, Product, ProductImage } = require('../models')
const { Op } = require('sequelize');

const addCartItem = async (req, res) => {

    try {
        const cart = req.body
        const add = await new CartItem(cart).save()

        const fullCart = await CartItem.findOne({
            where: { cartItemId: add.cartItemId }
        })

        res.status(201).json({
            message: 'Cart item added successfully',
            data: fullCart
        })
    } catch (error) {
        console.log(error);

    }

}

const getCartItem = async (req, res) => {

    try {
        const cartItems = await CartItem.findAll({
            include: [
                {
                    model: Product,
                    as: 'Product',
                    attributes: ['productId', 'ProductName', 'Price'],
                    include: [
                        {
                            model: ProductImage,
                            as: 'Images',
                            attributes: ['imageUrl'],
                            required: false
                        }
                    ]
                }
            ],
            attributes: ['cartItemId', 'productId', 'quantity', 'userId']
        })
        res.status(200).json(cartItems)
    } catch (error) {
        console.log(error)
    }

}

const getUserCartItems = async (req, res) => {
    try {
        const { userId } = req.body; // Extracted from middleware

        if (!userId) {
            return res.status(400).json({ error: true, message: "User ID is required." });
        }

        // Get cart items belonging to this user
        const cartItems = await CartItem.findAll({
            where: { userId },
            attributes: [ 'cartItemId', 'productId', 'quantity', 'userId']
        });

        if (!cartItems.length) {
            return res.status(200).json([]); // Return empty array if cart is empty
        }

        // Extract productIds from cart items
        const productIds = cartItems.map(item => item.productId);

        // Fetch products that match these IDs, including images from ProductImage
        const products = await Product.findAll({
            where: { productId: { [Op.in]: productIds } },
            include: [
                {
                    model: ProductImage,
                    as: 'Images',
                    attributes: ['imageUrl'], // Only get imageUrl
                    required: false // If no image exists, still return the product
                }
            ]
        });

        // Map products to their cart quantity and image
        const enrichedCartItems = cartItems.map(cartItem => {
            const product = products.find(prod => prod.productId === cartItem.productId);
            return {
                cartItemId: cartItem.cartItemId,
                productId: cartItem.productId,
                quantity: cartItem.quantity,
                productName: product.productName,
                description: product.description,
                price: product.price,
                stock: product.stock,
                Images: product.Images
            };
        });

        res.status(200).json(enrichedCartItems);
    } catch (error) {
        console.error("Error fetching user cart items:", error);
        res.status(500).json({ error: true, message: "Internal Server Error" });
    }
};

const deleteCartItem = async (req, res) => {

    const { id } = req.params

    try {
        const cart = await CartItem.findOne({
            where: { cartItemId: id }
        })

        if (!cart) {
            return res.status(404).json({
                message: 'Cart item not found'
            })
        }

        await cart.destroy()

        return res.status(200).json({
            message: 'Cart item deleted successfully',
            data: cart
        })
    } catch (error) {
        console.log(error);

    }

}

// Update Cart Item


const updateCartItem = async (req, res) => {
    try {
        const  cartItemId  = req.params.id; // Cart item ID
        const { quantity } = req.body;
        const { userId } = req.user

        if (!quantity || !userId || !cartItemId) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Find the cart item by ID
        const cartItem = await CartItem.findOne({ where: { cartItemId, userId } });

        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        // Update the cart item quantity
        cartItem.quantity = quantity;
        await cartItem.save();

        return res.status(200).json({ message: "Cart updated successfully", cartItem });

    } catch (error) {
        console.error("Error updating cart:", error);
        res.status(500).json({ message: "Internal server error" });
    }


}

const sortCartItem = async (req, res) => {

    const { id } = req.params

    try {
        const cart = await CartItem.findAll({
            where: { userId: id },
            include: [
                {
                    model: Product,
                    as: 'Product',
                    attributes: ['productId', 'ProductName', 'Price'],
                    include: [
                        {
                            model: ProductImage,
                            as: 'Images',
                            attributes: ['imageUrl'],
                            required: false
                        }
                    ]
                }
            ],
            attributes: ['cartItemId', 'productId', 'quantity']
        })

        return res.status(200).json(cart)

    } catch (error) {
        console.log(error);

    }

}

module.exports = { addCartItem, deleteCartItem, updateCartItem, getCartItem, sortCartItem, getUserCartItems }