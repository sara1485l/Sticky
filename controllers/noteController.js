const { noteData } = require('../models/Note');
const { categoryData } = require('../models/Category');
const { isLoggedIn } = require('../utils/authUtils');


const notesPage = async (req, res) => {
    try {
        const user = await isLoggedIn(req);

        const notes = user ? await noteData.find({ ownerUsername: user.username }) : [];
        const categories = user ? await categoryData.find({ ownerUsername: user.username }) : [];

        const message = req.query.message || null;
        const messageType = req.query.type || null; // 'success' أو 'error'

        res.render('pages/notes', {
            title: 'My Notes',
            currentUser: user || null,
            notes,
            categories,
            message,
            messageType
        });
    } catch (err) {
        console.error('Notes Page Error:', err);
        res.status(500).send('Internal Server Error');
    }
};


const getNoteById = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.status(200).json({ message: "Not authenticated" });

        const { id } = req.params;
        const note = await noteData.findOne({ _id: id, ownerUsername: user.username });
        if (!note) return res.status(404).json({ message: "Note not found" });

        res.json(note);
    } catch (err) {
        console.error('Get Note Error:', err);
        res.status(500).json({ message: "Server error" });
    }
};

const createNote = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.status(200).json({ message: "Not authenticated" });

        const { title, content, categoryName } = req.body;
        if (!title || !content) return res.status(400).json({ message: "Title and content required" });

        if (categoryName) {
            const cat = await categoryData.findOne({ name: categoryName, ownerUsername: user.username });
            if (!cat) return res.status(400).json({ message: "Unknown category for this user" });
        }

        const newNote = await new noteData({
            title,
            content,
            ownerUsername: user.username,
            categoryName: categoryName || ''
        }).save();

        res.json(newNote);
    } catch (err) {
        console.error('Create Note Error:', err);
        res.status(500).json({ message: "Server error" });
    }
};

const updateNotePut = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.redirect('/auth/login');

        const { id } = req.params;
        const { title, content, categoryName } = req.body;

        const note = await noteData.findOne({ _id: id, ownerUsername: user.username });
        if (!note) return res.redirect('/notes?message=Note+not+found');

        note.title = title;
        note.content = content;
        note.categoryName = categoryName || '';
        await note.save();

        res.redirect('/notes?message=Note+updated+successfully');
    } catch (err) {
        console.error(err);
        res.redirect('/notes?message=Server+error');
    }
};

const updateNotePatch = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.status(200).json({ message: "Not authenticated" });

        const { id } = req.params;
        const { title, content, categoryName } = req.body;

        const note = await noteData.findOne({ _id: id, ownerUsername: user.username });
        if (!note) return res.status(404).json({ message: "Note not found" });

        if (categoryName) {
            const cat = await categoryData.findOne({ name: categoryName, ownerUsername: user.username });
            if (!cat) return res.status(400).json({ message: "Unknown category for this user" });
            note.categoryName = categoryName;
        }

        if (title) note.title = title;
        if (content) note.content = content;

        await note.save();
        res.json(note);
    } catch (err) {
        console.error('Update Note PATCH Error:', err);
        res.status(500).json({ message: "Server error" });
    }
};

const deleteNote = async (req, res) => {
    try {
        const user = await isLoggedIn(req);
        if (!user) return res.status(200).json({ message: "Not authenticated" });

        const { id } = req.params;
        const note = await noteData.findOne({ _id: id, ownerUsername: user.username });
        if (!note) return res.status(404).json({ message: "Note not found" });

        await note.deleteOne();
        res.json({ ok: true });
    } catch (err) {
        console.error('Delete Note Error:', err);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    notesPage,
    getNoteById,
    createNote,
    updateNotePut,
    updateNotePatch,
    deleteNote
};
