// server.js
const app = require("./app");
const homeController = require('./controllers/homeController');
const {
    registerPage,
    registerUser,
    loginPage,
    loginStartEJS,
    loginVerifyEJS,
    logoutEJS,
    forgotPasswordPage,
    forgotPasswordEJS,
    resetPasswordEJS
} = require('./controllers/authController');

const { categoriesPage, createCategoryEJS, deleteCategoryEJS } = require('./controllers/categoryController');
const {
    notesPage,
    getNoteById,
    createNote,
    updateNotePut,
    updateNotePatch,
    deleteNote
} = require('./controllers/noteController');
const profileController = require('./controllers/profileController');

// ===== Homepage =====
app.get('/', homeController.getHomepage);

// ===== Auth Routes =====
app.get('/auth/register', registerPage);
app.post('/auth/register', registerUser);

app.get('/auth/login', loginPage);
app.post('/auth/login/start', loginStartEJS);
app.post('/auth/login/verify', loginVerifyEJS);

app.post('/auth/logout', logoutEJS);

app.get('/auth/forgot-password', forgotPasswordPage);
app.post('/auth/forgot-password', forgotPasswordEJS);

app.get('/auth/reset-password', resetPasswordEJS);
app.post('/auth/reset-password', resetPasswordEJS);

// ===== Category Routes =====
app.get('/categories', categoriesPage);
app.post('/categories/create', createCategoryEJS);
app.post('/categories/delete/:id', deleteCategoryEJS);

// ===== Notes Routes =====
// EJS Pages
app.get('/notes', notesPage);

// API Endpoints
app.get('/notes/:id', getNoteById);           // GET specific note
app.post('/notes', createNote);               // Create note
app.put('/notes/:id', updateNotePut);        // Replace note (PUT)
app.patch('/notes/:id', updateNotePatch);    // Partial update (PATCH)
app.delete('/notes/:id', deleteNote);        // Delete note

// ===== Profile Routes =====
app.get('/profile', profileController.getProfile);
app.post('/profile/change-password', profileController.changePassword);
app.post('/profile/change-name', profileController.changeName);
app.post('/profile/toggle-otp', profileController.toggleOtp);

module.exports = app;
