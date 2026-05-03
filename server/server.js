const express = require("express");
const app = express();
const cors = require("cors");


const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const connectDB  =require("./config/db");



const http = require("http");
const {Server} = require ("socket.io");



app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
//establishing database connection

connectDB();



//soctket setup 
const server = http.createServer(app);

const io= new Server(server,
    {
        cors:{orign:"*"}
    });
io.on("connection",(socket)=>
    {
        console.log("⚡client connected",socket.id);
        socket.on("disconnect",()=>
            {
                console.log("❌client disconnected");
            });
    });

//making io available everywhere
app.set("io",io);






//setting doctor routes

app.use("/api/doctors",doctorRoutes);
console.log("Doctor routes loaded:", doctorRoutes);
//setting appointment routes
app.use("/api/appointments",appointmentRoutes);

//home page route 



//running application
server.listen(3000,()=>{console.log("Server is running on port 3000");});