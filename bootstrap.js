const mongoose =require('mongoose')
const {connectDB} = require('./config/connDB');
const app = require("./server");
const env =require('dotenv')
env.config()



connectDB()


mongoose.connection.once('connected' ,()=>{
    console.log("MongoDB connected..............");
    app.listen(process.env.PORT,()=>console.log('Server Runing...........'))
})
mongoose.connection.on('error', (err)=>{
    console.log(err);
})
