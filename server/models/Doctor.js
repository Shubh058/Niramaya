const mongoose = require("mongoose");

const doctorSchema= new mongoose.Schema(
    {
        name:String,
        specialization:String,
        department:String,
        maxPatientsPerHour:Number,
        currentLoad:{type:Number,default:0},
        availableSlots:{type:[String],default:[]},
        experienceYears:Number,
        rating:{type:Number,default:0}
        userId:{type:mongoose.Schema.Types.objectId,
            ref:"User"
        }
    })
    module.exports=mongoose.model("Doctor",doctorSchema);
    