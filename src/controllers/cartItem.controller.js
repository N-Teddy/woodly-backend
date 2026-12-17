const db = require('../../config/database')
const { CartItem, Product } = require('../models')
const authService = require('../services/auth.service')
const { HttpError } = require('../middlewares/error.middleware')

const withProduct = {
    relations: { Product: { Images: true } },
    order: { cartItemId: 'ASC', Product: { Images: { productImageId: 'ASC' } } }
}

const imageUrls = (product) => product.Images.map(({ imageUrl }) => ({ imageUrl }))

// `ProductName` and `Price` are capitalised in the API response
const cartItemSummary = ({ cartItemId, productId, quantity, userId, Product: product }) => ({
    cartItemId,
    productId,
    quantity,
    userId,
    Product: {
        productId,
        ProductName: product.productName,
        Price: product.price,
        Images: imageUrls(product)
    }
})

const checkStock = (product, quantity) => {
    if (quantity > product.stock) {
        throw new HttpError(400, `Only ${product.stock} of ${product.productName} in stock.`);
    }
}

// Adding a product that is already in the cart increases its quantity
const addCartItem = async (req, res) => {
    const { userId } = req.user
    const { productId, quantity } = req.body

    const { cartItemId } = await db.transaction(async (manager) => {
        await authService.lockUser(manager, userId)

        const product = await manager.findOne(Product, { where: { productId } })
        if (!product) {
            throw new HttpError(404, 'Product not found.')
        }

        const item = await manager.findOne(CartItem, { where: { userId, productId } })
            || { userId, productId, quantity: 0 }
        item.quantity += quantity
        checkStock(product, item.quantity)

        return manager.save(CartItem, item)
    })

    res.status(201).json({
        message: 'Cart item added successfully',
        data: await db.getRepository(CartItem).findOne({ where: { cartItemId } })
    })
}

const getCartItem = async (req, res) => {
    const cartItems = await db.getRepository(CartItem).find(withProduct)
    res.status(200).json(cartItems.map(cartItemSummary))
}

const getUserCartItems = async (req, res) => {
    const { userId } = req.user
    const cartItems = await db.getRepository(CartItem).find({ where: { userId }, ...withProduct });

    res.status(200).json(cartItems.map(({ cartItemId, productId, quantity, Product: product }) => ({
        cartItemId,
        productId,
        quantity,
        productName: product.productName,
        description: product.description,
        price: product.price,
        stock: product.stock,
        Images: imageUrls(product)
    })));
};

// Another user's cart item is reported as not found
const findOwnCartItem = async (req, options) => {
    const cartItem = await db.getRepository(CartItem).findOne({
        where: { cartItemId: req.params.id, userId: req.user.userId },
        ...options
    })
    if (!cartItem) {
        throw new HttpError(404, 'Cart item not found')
    }
    return cartItem
}

const deleteCartItem = async (req, res) => {
    const cart = await findOwnCartItem(req)
    await db.getRepository(CartItem).delete({ cartItemId: cart.cartItemId })

    res.status(200).json({ message: 'Cart item deleted successfully', data: cart })
}

const updateCartItem = async (req, res) => {
    const { quantity } = req.body
    const { cartItemId, Product: product } = await findOwnCartItem(req, { relations: { Product: true } })
    checkStock(product, quantity)

    // update(), not save(): save() would recreate an item that a checkout removed in the meantime
    await db.getRepository(CartItem).update({ cartItemId }, { quantity })

    res.status(200).json({ message: 'Cart updated successfully', cartItem: await findOwnCartItem(req) });
}

const sortCartItem = async (req, res) => {
    const userId = Number(req.params.id)
    if (userId !== req.user.userId && !await authService.isAdmin(req.user.userId)) {
        throw new HttpError(403, 'You can only view your own cart.')
    }

    const cartItems = await db.getRepository(CartItem).find({ where: { userId }, ...withProduct })
    res.status(200).json(cartItems.map(cartItemSummary))
}

module.exports = { addCartItem, deleteCartItem, updateCartItem, getCartItem, sortCartItem, getUserCartItems }
