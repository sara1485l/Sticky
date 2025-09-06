const mongoose = require('mongoose')
const session = new mongoose.Schema({
    username:{
        type :String,
        required: true,
    },
    token:{
        type :String,
        required:true
    },
    role :{
        type :String,
        enum :['user','admin'],
        default:'user'
    },
        createdAt:{
        type :Date,
        default: Date.now,
        expires : 60 *60
    }
})
const sessionData = mongoose.model('sessions',session)
module.exports={sessionData}