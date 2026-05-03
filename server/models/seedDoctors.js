const mongoose = require("mongoose");
const Doctor = require("./Doctor");

mongoose.connect("mongodb://127.0.0.1:27017/Niramaya");

async function seed() {
  await Doctor.deleteMany(); // clear old data

  const doctors = await Doctor.insertMany([
    {
      name: "Dr A",
      specialization: "Cardiology",
      currentLoad: 1,
      availableSlots: ["10:00", "10:30"],
      experienceYears: 5
    },
    {
      name: "Dr B",
      specialization: "Cardiology",
      currentLoad: 0,
      availableSlots: ["11:00", "11:30"],
      experienceYears: 10
    }
  ]);

  console.log("Doctors seeded");


    doctors.forEach((doc, index) => {
      console.log(`Doctor ${index + 1}`);
      console.log(`ID: ${doc._id}`);
      console.log(`Name: ${doc.name}`);
      console.log(`specialization: ${doc.specialization}`);
      console.log(`Slots: ${doc.availableSlots.join(", ")}`);
      console.log("---------------------------");
    });
  process.exit();
}

seed();