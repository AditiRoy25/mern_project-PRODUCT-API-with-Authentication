require('dotenv').config();
const mongoose = require('mongoose');



const DbConnect=async()=>{
    try{
        await mongoose.connect(process.env.MONGODB_URL || "mongodb+srv://aditiroyinfo2016_db_user:LjV4VJJr1NBRZVGr@cluster0.lgpjrhe.mongodb.net/task_crudApplication")
        console.log("Database connected")
    }catch(err){
        console.log(err)
    }
}

module.exports=DbConnect