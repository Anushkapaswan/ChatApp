import express from "express"
import "dotenv/config";
import cors from "cors";
import http from "http";
import { connectDB } from "./lib/db.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoutes.js";
import {Server} from 'socket.io';


// create express app and http server
const app=express();
const server=http.createServer(app);

// initialize socket.io server
export const io=new Server(server,{
    cors:{origin:"http://localhost:5173"}
})

// store online users
export const userSocketMap={};

io.on("connection", (socket)=>{
    const userId=socket.handshake.query.userId;
    console.log("User Connected",userId);
    if(userId) userSocketMap[userId]=socket.id;

    // emit online users to 
    io.emit("getOnlineUsers",Object.keys(userSocketMap));

    socket.on("disconnect",()=>{
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap))
    });
});

// middleware setup
app.use(express.json({limit:"4mb"}));
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}));

// rout setup
app.use("/api/status", (req, res)=>res.send("Server is live"));
app.use("/api/auth",userRouter);
app.use("/api/messages",messageRouter)


console.log("connecting to DB...");
await connectDB();
console.log("DB connected");

const PORT= process.env.PORT || 5000;
server.listen(PORT,()=>console.log("Server is running on port : " + PORT)); 