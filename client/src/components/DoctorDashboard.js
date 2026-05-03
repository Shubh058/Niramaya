

import { useEffect, useState } from "react";
import socket from "../services/socket";

function DoctorDashboard() {

    const [appointments, setAppointments] = useState([]);
    const [queue, setQueue] = useState([]);

    useEffect(() => {

        // 🔥 new appointment
        socket.on("appointmentBooked", (data) => {
            console.log("📥 New Appointment:", data);

            if (data.appointment) {
                setAppointments(prev => [...prev, 
                    {
                        ...data.appointment,
                        _id:String(data.appointment._id)

                    }
                ]);
            }else{console.log("❌wrong format",data)};
        });

        // 🔥 cancel
        socket.on("appointmentCancelled", (data) => {
            console.log("❌ Cancelled:", data);

            setAppointments(prev =>
                prev.filter(a => a.timeSlot !== data.slot)
            );
        });

        //old patient replacement
        socket.on("appointmentReplaced",(data)=>{
            
            setAppointments(prev =>
                {
                    const UpdateList = prev.filter(app=>String(app._id)!== String(data.appointmentId));
                    return UpdateList;
                });
        });

        // 🔥 queue update
        socket.on("queueUpdated", (data) => {
            console.log("⏳ Queue Update:", data);
            if(data.appointment){
                setQueue(prev => [...prev, data.appointment]);
            }
        });

        return () => {
            socket.off("appointmentBooked");
            socket.off("appointmentCancelled");
            socket.off("queueUpdated");
        };

    }, []);

    return (
        <div style={{ padding: "20px" }}>
            <h1>🏥 Doctor Dashboard</h1>

            <h2>📅 Appointments</h2>
            {appointments.length === 0 && <p>No appointments yet</p>}

            {appointments.map((a, i) => (
                <div key={i} style={{ border: "1px solid black", margin: "5px", padding: "10px" }}>
                    👤 {a.patientName} <br />
                    🕒 {a.timeSlot}
                </div>
            ))}

            <h2>⏳ Waiting Queue</h2>
            {queue.length === 0 && <p>No waiting patients</p>}

            {queue.map((q, i) => (
                <div key={i} style={{ border: "1px solid orange", margin: "5px", padding: "10px" }}>
                    ⏳ {q.patientName}
                </div>
            ))}
        </div>
    );
}

export default DoctorDashboard;