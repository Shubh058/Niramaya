const Doctor = require("../models/Doctor");

exports.addSlots = async (req, res) => {

    try {
        const { slots } = req.body;
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) {
            return res.status(404).json({ message: "Doctor not fould" });
        }
        doctor.availableSlots.push(...slots);
        await doctor.save();
        res.json(
            {
                message: "Slots added successfully",
                availableSlots: doctor.availableSlots
            });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.getSlots = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) {
            return res.status(404).json({ message: "Doctor not found " });
        }
        res.json({
            doctorId: doctor._id,
            slots: doctor.availableSlots
        });

    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
