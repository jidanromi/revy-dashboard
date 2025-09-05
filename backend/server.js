const express = require("express");
const http = require("http");
const socketIo = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Endpoint untuk menerima data dari perangkat IoT
app.use(express.json());
app.post("/iot-data", (req, res) => {
    const data = req.body; // Data dari perangkat IoT
    console.log("Data received from IoT:", data);

    // Broadcast data ke frontend
    io.emit("LINESTOP/DETAIL_DATA", [data]);

    res.status(200).send("Data received");
});

// Jalankan server
server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});