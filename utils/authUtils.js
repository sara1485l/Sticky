const { sessionData } = require('../models/session');
const { UsersData } = require('../models/User');

const isLoggedIn = async (req) => {
    const token = req.cookies?.token; 
    if (!token) return null;

    const session = await sessionData.findOne({ token });
    if (!session) return null;

    const user = await UsersData.findOne({ username: session.username });
    return user || null;
};

module.exports = { isLoggedIn };
