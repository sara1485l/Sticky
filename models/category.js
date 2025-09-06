const mongoose = require ('mongoose')
const category = new mongoose.Schema({
    name:{
        type :String,
        unique :true,
        required :true
    },
    ownerUsername:{
        type :String,
        required :true
    },
    createdAt:{
        type :Date,
        default: Date.now
    }
})
const categoryData = mongoose.model('categories',category)
module.exports ={categoryData}