const express = require("express");
const router = express.Router();
const Doctor = require("../models/Doctor");

const { addSlots, getSlots } = require("../controllers/doctorController");



router.post("/addDoctor", async (req, res) => {
   
   
    try {
        const doctor = new Doctor(req.body);
        await doctor.save();
        res.json(doctor);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get("/getDoctors", async (req, res) => {
    const doctors = await Doctor.find();
    res.json(doctors);
});

router.get("/test", (req, res) => {
  console.log("TEST ROUTE HIT"); 
  res.send("Doctor route working");
});

router.put("/addSlots/:id", addSlots);
router.get("/:id/slots", getSlots);

router.get("/doctor-dashboard",auth,allowRoles("docter",async(req,res)=>{}));
module.exports = router;