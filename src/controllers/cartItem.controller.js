const db = require('../../config/database')
const { CartItem } = require('../models')

const withProduct = {
    relations: { Product: { Images: true } },
    order: { cartItemId: 'ASC', Product: { Images: { productImageId: 'ASC' } } }
}

const imageUrls = (product) => product.Images.map(({ imageUrl }) => ({ imageUrl }))

// `ProductName` and `Price` are capitalised in the API response
const productSummary = (product) => ({
    productId: product.productId,
    ProductName: product.productName,
    Price: product.price,
    Images: imageUrls(product)
})

const addCartItem = async (req, res) => {

    try {
        const cart = req.body
        const carts = db.getRepository(CartItem)
        const { identifiers: [{ cartItemId }] } = await carts.insert(cart)

        const fullCart = await carts.findOne({
            where: { cartItemId }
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
        const cartItems = await db.getRepository(CartItem).find(withProduct)
        res.status(200).json(cartItems.map(item => ({
            cartItemId: item.cartItemId,
            productId: item.productId,
            quantity: item.quantity,
            userId: item.userId,
            Product: productSummary(item.Product)
        })))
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

        // Get cart items belonging to this user, with their product and images
        const cartItems = await db.getRepository(CartItem).find({ where: { userId }, ...withProduct });

        const enrichedCartItems = cartItems.map(({ cartItemId, productId, quantity, Product: product }) => ({
            cartItemId,
            productId,
            quantity,
            productName: product.productName,
            description: product.description,
            price: product.price,
            stock: product.stock,
            Images: imageUrls(product)
        }));

        res.status(200).json(enrichedCartItems);
    } catch (error) {
        console.error("Error fetching user cart items:", error);
        res.status(500).json({ error: true, message: "Internal Server Error" });
    }
};

const deleteCartItem = async (req, res) => {

    const { id } = req.params

    try {
        const carts = db.getRepository(CartItem)
        const cart = await carts.findOne({
            where: { cartItemId: id }
        })

        if (!cart) {
            return res.status(404).json({
                message: 'Cart item not found'
            })
        }

        await carts.delete({ cartItemId: cart.cartItemId })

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
        const carts = db.getRepository(CartItem);
        const cartItem = await carts.findOne({ where: { cartItemId, userId } });

        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        // Update the cart item quantity
        cartItem.quantity = quantity;
        await carts.save(cartItem);

        return res.status(200).json({ message: "Cart updated successfully", cartItem });

    } catch (error) {
        console.error("Error updating cart:", error);
        res.status(500).json({ message: "Internal server error" });
    }


}

const sortCartItem = async (req, res) => {

    const { id } = req.params

    try {
        const cart = await db.getRepository(CartItem).find({ where: { userId: id }, ...withProduct })

        return res.status(200).json(cart.map(item => ({
            cartItemId: item.cartItemId,
            productId: item.productId,
            quantity: item.quantity,
            Product: productSummary(item.Product)
        })))

    } catch (error) {
        console.log(error);

    }

}

module.exports = { addCartItem, deleteCartItem, updateCartItem, getCartItem, sortCartItem, getUserCartItems }