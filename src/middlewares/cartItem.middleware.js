const jwt = require('jsonwebtoken');

const verifyCartItemBody = async (req, res, next) => {
    try {
        // Extract the token from the Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ error: true, message: "Unauthorized access." });
        }

        const token = authHeader.split(" ")[1];

        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.body.userId = decoded.id; // Attach userId from token to req.body

        const { quantity, productId } = req.body;

        // Validate required fields
        if (!quantity || !productId) {
            return res.status(400).json({
                error: true,
                message: 'Quantity and productId are required.'
            });
        }

        next(); // Proceed to controller
    } catch (error) {
        console.error("Error verifying token:", error);
        return res.status(401).json({ error: true, message: "Invalid or expired token." });
    }
};

const verifyUserCart = async (req, res, next) => {
    try {
        // Extract the token from the Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ error: true, message: "Unauthorized access." });
        }

        const token = authHeader.split(" ")[1];

        // Verify the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.body.userId = decoded.userId; // Attach userId from token to req.body

        next()
    } catch (error) {
        console.log(error);
    }
}

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ message: "Invalid or expired token." });
        }

        req.user = decoded; // Attach decoded user data to the request
        console.log(decoded)
        next();
    });
}; 

module.exports = { verifyCartItemBody, authenticateToken, verifyUserCart }