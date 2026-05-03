const mongoose = require("mongoose");
const userSchema = new mongoose.Schema
(
    {
        name:String,
        email:{type:String,unique:true},
        password:String,
        role:{
            type:String,
            enum:["admin","doctor","patient"],
            required:true
        },
        specialization:String,//for doctor
     },{timestamps:true});

     module.exports=mongoose.model("user",userSchema);
    
