const mongoose =require('mongoose')

const User = new mongoose.Schema({
    username:{
        type :String,
        required: true,
        unique : true,
        lowercase: true
    },
    email : {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password :{
        type:String,
        required: true,
    },
    role :{
        type :String,
        enum :['user','admin'],
        default:'user'
    },
    firstName:{
        type:String
    },
    lastName:{
        type:String
    },
    phoneNumber:{
        type:String
    },
    address:{
        type:String
    },
    passwordResetToken:{
        type:String,
        default:null
    },
    passwordResetTokenExpiry:{
        type:Date,
        default:null
    },
    otp:{
        type:String,
        default:null
    },
    otpExpiry:{
        type:Date,
        default:null
    },
})
const UsersData = mongoose.model('users', User);
module.exports = {UsersData}