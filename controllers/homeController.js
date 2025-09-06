const { categoryData } = require('../models/Category');
const { noteData } = require('../models/Note');
const { isLoggedIn } = require('../utils/authUtils');

const getHomepage = async (req, res) => {
    try {
        const user = await isLoggedIn(req);

        const categories = user ? await categoryData.find({ ownerUsername: user.username }) : [];
        const notes = user ? await noteData.find({ ownerUsername: user.username }) : [];

        res.render('pages/homepage', {
            title: 'Homepage',
            currentUser: user || null,
            categories,
            notes,
            message: user ? null : "You are not logged in"
        });
    } catch (err) {
        console.error('Homepage Error:', err);
        res.status(500).send('Internal Server Error');
    }
};

module.exports = { getHomepage };
