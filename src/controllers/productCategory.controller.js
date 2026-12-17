const db = require('../../config/database')
const Category = require('../models/Category')
const { HttpError } = require('../middlewares/error.middleware')

const findCategory = async (categoryId) => {
    const category = await db.getRepository(Category).findOne({ where: { categoryId } });
    if (!category) {
        throw new HttpError(404, 'Category not found.');
    }
    return category;
}

const addProductCategory = async (req, res) => {
    const { categoryName } = req.body;

    if (!categoryName || !req.file) {
        throw new HttpError(400, 'categoryName and categoryImage are required.');
    }

    const category = await db.getRepository(Category).save({ categoryName, categoryImage: req.file.filename });
    res.status(201).json(category);
}

const getAllCategories = async (req, res) => {
    res.status(200).json(await db.getRepository(Category).find({ order: { categoryId: 'ASC' } }));
};

const getCategoryById = async (req, res) => {
    res.status(200).json(await findCategory(req.params.id));
};

const updateCategory = async (req, res) => {
    const category = await findCategory(req.params.id);

    category.categoryName = req.body.categoryName || category.categoryName;
    category.categoryImage = req.file?.filename || category.categoryImage;
    await db.getRepository(Category).save(category);

    res.status(200).json({ message: 'Category updated successfully!', data: category });
};

const deleteCategory = async (req, res) => {
    const { categoryId } = await findCategory(req.params.id);
    await db.getRepository(Category).delete({ categoryId });
    res.status(200).json({ message: 'Category deleted successfully!' });
};

module.exports = { addProductCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory }
