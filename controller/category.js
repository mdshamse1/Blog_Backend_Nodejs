const {Category, User, Post} = require("../models")

const addCategory = async (req, res, next) => {
    try {
        const { title, desc } = req.body;
        const { _id } = req.user;

        const isCategoryExist = await Category.findOne({ title });
        if (isCategoryExist) {
            res.statusCode = 400;
            throw new Error("Category already exists");
        }

        const user = await User.findById(_id);
        if (!user) {
            res.statusCode = 404;
            throw new Error("User not found");
        }

        const newCategory = new Category({ title, desc, updatedBy: _id });
        await newCategory.save();

        res.status(200).json({ code: 200, status: true, message: "Category added successfully" });
    } catch (error) {
        next(error);
    }
}

const getAllCategories = async (req, res, next) => {
    try {
        const categories = await Category.find().populate('updatedBy', 'name email');
        
        res.status(200).json({
            code: 200,
            status: true,
            message: "Categories retrieved successfully",
            data: { categories }
        });
    } catch (error) {
        next(error);
    }
}

const getCategoryById = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const category = await Category.findById(id).populate('updatedBy', 'name email');
        if (!category) {
            res.code = 404;
            throw new Error("Category not found");
        }

        res.status(200).json({
            code: 200,
            status: true,
            message: "Category retrieved successfully",
            data: { category }
        });
    } catch (error) {
        next(error);
    }
}

const updateCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { _id } = req.user;
        const { title, desc } = req.body;

        const category = await Category.findById(id);
        if (!category) {
            res.code = 404;
            throw new Error("Category not found");
        }

        const isCategoryExist = await Category.findOne({ title });
        if (
            isCategoryExist &&
            isCategoryExist.title === title &&
            String(isCategoryExist._id) !== String(category._id)
        ) {
            res.code = 400;
            throw new Error("Title already exist");
        }

        category.title = title ? title : category.title;
        category.desc = desc;
        category.updatedBy = _id;
        await category.save();

        res.status(200).json({
            code: 200,
            status: true,
            message: "Category updated successfully",
            data: { category },
        });
    } catch (error) {
        next(error);
    }
};

const deleteCategory = async (req, res, next) => {
    try {
        const { id } = req.params;

        const category = await Category.findById(id);
        if (!category) {
            res.code = 404;
            throw new Error("Category not found");
        }

        // Check if category is being used by any posts
        const postsUsingCategory = await Post.countDocuments({ category: id });
        if (postsUsingCategory > 0) {
            res.code = 400;
            throw new Error("Cannot delete category. It is being used by posts.");
        }

        await Category.findByIdAndDelete(id);

        res.status(200).json({
            code: 200,
            status: true,
            message: "Category deleted successfully"
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { addCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory };
