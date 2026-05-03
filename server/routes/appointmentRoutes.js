const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const { suggestBestDoctor } = require("../services/allocationService");
const Doctor = require("../models/Doctor");


const { processWaitingQueue } = require("../services/queueService");

router.post("/create", async (req, res) => {
    try {
        const appointment = new Appointment(req.body);
        await appointment.save();
        const io = req.app.get("io");
        io.emit("appointmentBooked",
            {
                appointment
            });
        res.json(appointment);
    }
    catch (error) {
        res.status(500).json({ message: "Error creating appointment" });
    }
})

router.post("/smartbook",auth,allowRoles("patient"), async (req, res) => {

    const io = req.app.get("io");

    try {
        const { patientName, specialization, urgency } = req.body;

        const doctor = await suggestBestDoctor(specialization, urgency);

        // if (!doctor) {
        //     return res.status(404).json({ message: "No doctor available" });
        // }

        const slot = doctor ? doctor.availableSlots[0]:null;

        // 🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨 EMERGENCY
        if (urgency >= 4 && (!slot || doctor.availableSlots.length === 0)) {

            console.log("🚨 Emergency triggered");
            const all = await Appointment.find();
            console.log(all);
            const lowPriority = await Appointment.findOne({
                status: "Scheduled",
                specialization,
                urgency:{$lt:4} //phle se emergency cases ho sasare to no replace
            }).sort({ urgency: 1 });

            if (!lowPriority) {
                return res.status(400).json({
                    message: "No appointment available to replace"
                });
            }

            console.log("⚠️ Replacing:", lowPriority.patientName);

            const freedSlot = lowPriority.timeSlot;
            const oldDoctorId = lowPriority.doctorId;

            // ✅ OLD PATIENT → WAITING
            lowPriority.status = "Waiting";
            lowPriority.doctorId = null;
            lowPriority.timeSlot = null;
            await lowPriority.save();

           //to removing old patient from frontend
            io.emit("appointmentReplaced",
                {
                    appointmentId:lowPriority._id
                });

            io.emit("queueUpdated", {
                appointment: lowPriority
            });

            // ✅ NEW EMERGENCY PATIENT
            const emergencyAppointment = new Appointment({
                patientName: patientName,
                doctorId: oldDoctorId,
                timeSlot: freedSlot,
                urgency: urgency,
                specialization: specialization
            });

            await emergencyAppointment.save();

            io.emit("appointmentBooked", {
                appointment: emergencyAppointment
            });
            await processWaitingQueue(specialization, io);

            return res.json({
                message: "Emergency appointment scheduled",
                appointment: emergencyAppointment
            });
        }

        // ⏳ ⏳⏳⏳⏳⏳⏳⏳⏳⏳⏳⏳⏳⏳⏳⏳⏳WAITING
        if (!slot) {

            const waitingAppointment = new Appointment({
                patientName: patientName,
                urgency: urgency,
                specialization: specialization,
                status: "Waiting"
            });

            await waitingAppointment.save();
            await processWaitingQueue(specialization, io);
            io.emit("queueUpdated", {

                appointment: waitingAppointment
            });
            
            return res.json({
                message: "Added to waiting list",
                waitingAppointment: waitingAppointment
            });
            
        }

        // ✅✅✅✅✅✅✅✅✅✅✅✅✅✅✅✅ NORMAL
        const appointment = new Appointment({
            patientName: patientName,
            doctorId: doctor._id,
            timeSlot: slot,
            urgency: urgency,
            specialization: specialization
        });

        await appointment.save();

        io.emit("appointmentBooked", {
            appointment: appointment
        });

        doctor.currentLoad += 1;
        doctor.availableSlots.shift();
        await doctor.save();

        await processWaitingQueue(doctor.specialization, io);

        return res.json({
            appointment: appointment,
            doctor: doctor
        });

    } catch (error) {
        console.log("❌ ERROR:", error);
        return res.status(500).json({ error: error.message });
    }
});


router.post("/cancel/:id", async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndDelete(req.params.id);
        if (!appointment) {
            return res.status(404).json({ error: "Appointment not found" });
        }

        const doctor = await Doctor.findById(appointment.doctorId);
        if (!doctor) {
            return res.status(404).json({ error: "Doctor not found" });
        }

        doctor.availableSlots.push(appointment.timeSlot);
        doctor.currentLoad = Math.max(0, doctor.currentLoad - 1);
        await doctor.save();

        const io = req.app.get("io");

        io.emit("appointmentCancelled", {
            doctorId: doctor._id,
            slot: appointment.timeSlot
        });

        await processWaitingQueue(doctor.specialization, req.app.get("io"));
        res.json({ message: "Appointment cancelled" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }

});
router.delete("/clearAppointments",async(req,res)=>
    {
        try
        {await Appointment.deleteMany({});
        res.json({message:"All appointments cleared"});

        }catch(err)
        {
            res.status(500).json({error:err.message});
        }
    });

module.exports = router;