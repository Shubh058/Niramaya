const mongoose = require("mongoose");
const appointmentSchema= new mongoose.Schema(
    {
        patientName:String,
        doctorId:
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Doctor"
        },
        timeSlot:String,
        urgency:
        {
            type:Number,
            default:1
        },
        status:
        {
            type:String,
            default:"Scheduled"
        },
        priorityScore:Number,
        
        createdAt:{
            type:Date,
            default:Date.now
        },
        specialization:{
            type:String,
            default:"Cardiology"
        }
    });
    module.exports= mongoose.model("Appointment",appointmentSchema);