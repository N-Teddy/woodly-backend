const { randomUUID } = require('crypto');
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const { HttpError } = require('./error.middleware');

const uploadsDir = path.join(__dirname, '../../uploads');

// The extension comes from this list, never from the client, so an upload cannot be served as HTML
const extensions = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/avif': '.avif'
};

const upload = multer({
    storage: multer.diskStorage({
        destination: uploadsDir,
        filename: (req, file, cb) => cb(null, randomUUID() + extensions[file.mimetype])
    }),
    fileFilter: (req, file, cb) => extensions[file.mimetype]
        ? cb(null, true)
        : cb(new HttpError(400, 'Only JPEG, PNG, GIF, WebP and AVIF images are allowed.')),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit per file
});

// Delete the uploaded files when the request ends up rejected
const discardOnFailure = (req, res, next) => {
    res.on('finish', () => {
        if (res.statusCode < 400) return;
        for (const file of [].concat(req.files || [], req.file || [])) {
            fs.unlink(file.path, (error) => error && console.error(error));
        }
    });
    next();
};

module.exports = {
    uploadsDir,
    uploadImages: [upload.array('images', 10), discardOnFailure], // Accept up to 10 images
    uploadCategoryImage: [upload.single('categoryImage'), discardOnFailure],
};
