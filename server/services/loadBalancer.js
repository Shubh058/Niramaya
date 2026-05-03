function calculateDoctorScore(doc, urgency) {

    const freeSlots = doc.availableSlots.length || 0;
    const load = doc.currentLoad || 0;
    const exp = doc.experienceYears || 0;

    let score = 0;   // ✅ CHANGE const → let

    score += urgency * 3;
    score += freeSlots * 2;
    score += (1 / (load + 1)) * 2;
    score += exp;

    return score;
}

module.exports = { calculateDoctorScore };