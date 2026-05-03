const Appointment = require("../models/Appointment");
const Doctor = require ("../models/Doctor");
const {suggestBestDoctor}= require("./allocationService");

async function processWaitingQueue(specialization,io)
{
    console.log("🔁Processing waiting queue...");

    while(true){
    const patient = await Appointment.findOne({ status: "Waiting",specialization }).sort({createdAt:1});

    if(!patient)
        {
            console.log("No patient waiting ");
            return;
        }
    const doctor = await suggestBestDoctor(patient.specialization, patient.urgency);

    if(!doctor||doctor.availableSlots.length===0)
        {
            console.log("Still no slot available");
            return;

        }
    const slot =doctor.availableSlots[0];
    patient.doctorId=doctor._id;
    patient.timeSlot=slot;
    patient.status="Scheduled";
    await patient.save();

    doctor.currentLoad+=1;
    doctor.availableSlots.shift();
    await doctor.save();
    if(io){
        io.emit("appointmentBooked",
            {
                appointment:patient
            });
        io.emit("queueUpdated",
            {
                patientName:patient.patientName,
                status:"Scheduled"
            })
    }

    
    console.log("✅assigned waiting patient",patient.patientName);
}
}
module.exports = {processWaitingQueue};