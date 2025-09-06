const { categoryData } = require('../models/Category');
const { noteData } = require('../models/Note');
const { sessionData } = require('../models/session');
const { UsersData } = require('../models/User');

const checkLoggedIn = async (req) => {
    const token = req.cookies?.token || '';
    if (!token) return null;

    const session = await sessionData.findOne({ token });
    if (!session) return null;

    const user = await UsersData.findOne({ username: session.username });
    return user || null;
};

const categoriesPage = async (req, res, message = null, messageType = null) => {
    try {
        const user = await checkLoggedIn(req);
        const categories = user ? await categoryData.find({ ownerUsername: user.username }) : [];

        res.render('pages/categories', {
            title: 'Categories',
            currentUser: user || null,
            categories,
            message,
            messageType 
        });
    } catch (err) {
        console.error('Categories Page Error:', err);
        res.status(500).send('Internal Server Error');
    }
};
const createCategoryEJS = async (req, res) => {
    try {
        const user = await checkLoggedIn(req);
        if (!user) return categoriesPage(req, res);

        const { name } = req.body;
        if (!name) return categoriesPage(req, res);

        const existing = await categoryData.findOne({ name, ownerUsername: user.username });
        if (existing) return categoriesPage(req, res);

        await new categoryData({ name, ownerUsername: user.username }).save();
        return categoriesPage(req, res);
    } catch (err) {
        console.error('Create Category Error:', err);
        res.status(500).send('Internal Server Error');
    }
};

const deleteCategoryEJS = async (req, res) => {
    try {
        const user = await checkLoggedIn(req);
        if (!user) return categoriesPage(req, res, "You must login first", 'error');

        const category = await categoryData.findById(req.params.id);
        if (!category) return categoriesPage(req, res, "Category not found", 'error');

        const notesUsingCategory = await noteData.find({ categoryName: category.name, ownerUsername: user.username });
        if (notesUsingCategory.length > 0) {
            return categoriesPage(req, res, "Cannot delete, category in use", 'error');
        }

        await category.deleteOne();
        return categoriesPage(req, res, "Category deleted successfully", 'success');
    } catch (err) {
        console.error('Delete Category Error:', err);
        res.status(500).send('Internal Server Error');
    }
};
module.exports = {
    categoriesPage,
    createCategoryEJS,
    deleteCategoryEJS
};
