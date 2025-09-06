const mongoose = require('mongoose')
const note = new mongoose.Schema({
    title :{
        type :String,
        required :true
    },
    content:{
        type :String,
        required :true
    },
    ownerUsername:{
        type :String,
        required :true
    },
    categoryName:{
        type :String,
        required :true
    },
    createdAt:{
        type :Date,
        default: Date.now
    }

})
const noteData = mongoose.model('notes',note)
module.exports ={noteData}