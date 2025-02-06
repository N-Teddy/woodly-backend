const multer = require('multer');
const path = require('path');

// Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads'); // Specify the uploads folder
    },
    filename: (req, file, cb) => {

        const timestamp = Date.now(); // Use a timestamp for unique file naming
        const extension = path.extname(file.originalname); // Get the file extension (e.g., .jpg, .png)

        const uniqueName = `${timestamp}${extension}`; // Name file with the timestamp and extension
        cb(null, uniqueName); // Save file with a unique name
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit per file
});

module.exports = {
    uploadMultiple: upload.array('images', 10), // Accept up to 10 images
};
