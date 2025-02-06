const Category = require('../models/Category')



const addProductCategory = async (req, res) => {
    try {
        const { categoryName } = req.body; // Extract `categoryName` from the request body
        const categoryImage = req.file ? req.file.filename : null; // Get the uploaded file's name

        // Check for missing required fields
        if (!categoryName || !categoryImage) {
            return res.status(400).json({ error: 'categoryName and categoryImage are required.' });
        }

        // Create the category in the database
        const addCategory = await Category.create({ categoryName, categoryImage });
        res.status(201).json(addCategory);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }

}

const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll();
        res.status(200).json( categories );
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Database error.' });
    }
};

const getCategoryById = async (req, res) => {
    const { id } = req.params;

    try {
        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found.' });
        }
        res.status(200).json(category);
    } catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ error: 'Database error.' });
    }
};

const updateCategory = async (req, res) => {
    const { id } = req.params;
    const { categoryName } = req.body;
    const categoryImage = req.file ? `${req.file.filename}` : null;

    try {
        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found.' });
        }

        console.log(req.body);
        

        category.categoryName = categoryName || category.categoryName;
        category.categoryImage = categoryImage || category.categoryimage;
        await category.save();

        res.status(200).json({
            message: 'Category updated successfully!',
            data: category,
        });
    } catch (error) {
        console.error('Error updating category:', error);
        res.status(500).json({ error: 'Database error.' });
    }
};

const deleteCategory = async (req, res) => {
    const { id } = req.params;

    try {
        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found.' });
        }

        await category.destroy();
        res.status(200).json({ message: 'Category deleted successfully!' });
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ error: 'Database error.' });
    }
};

module.exports = {addProductCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory}