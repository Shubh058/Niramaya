const Doctor = require("../models/Doctor");
const {calculateDoctorScore} = require("./loadBalancer");

console.log("🔥 ALLOCATION SERVICE FILE HIT");
async function suggestBestDoctor(specialization,urgency)
{

console.log("🔥 FUNCTION CALLED");
const str =specialization.trim();
console.log("Searching for specialization:|"+specialization+"|");
   
const doctors=await Doctor.find({ specialization: str   });
if (doctors.length === 0) return null;

const scoredDoctors = doctors.map(doc => {
    return {
        doctor: doc,
        score: calculateDoctorScore(doc, urgency)
    };
});

// 🔥 sort descending
scoredDoctors.sort((a, b) => b.score - a.score);

console.log("Sorted Doctors:", scoredDoctors);

// ✅ BEST AVAILABLE DOCTOR
for (let item of scoredDoctors) {
    if (item.doctor.availableSlots.length > 0) {
        return item.doctor;
    }
}

// ❌ koi slot nahi mila
return null;

}
module.exports= {suggestBestDoctor};