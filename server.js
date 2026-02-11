const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);
const path = require('path');


app.use(express.static(__dirname));

let activePourers = 0;
let totalWineLevel = 0;

// active run
setInterval(() => {
    if (activePourers > 0 && totalWineLevel < 100) {
        // (Number of people) * (Speed factor)
        totalWineLevel += (activePourers * 0.10); // Originally .15

        // broadcast
        io.emit('update_game', {
            level: totalWineLevel,
            count: activePourers
        });
    }
}, 100);

// ROUTES
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/cup', (req, res) => {
    res.sendFile(path.join(__dirname, 'cup.html'));
});

// SOCKET COMMUNICATION
io.on('connection', (socket) => {
    console.log('A user connected');

    socket.on('start_pour', () => { // broadcast when starting the pour
        activePourers++;
        io.emit('update_game', { level: totalWineLevel, count: activePourers });
    });

    socket.on('stop_pour', () => {
        activePourers = Math.max(0, activePourers - 1);
        io.emit('update_game', { level: totalWineLevel, count: activePourers });
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected');
        // should track id but i aint doin allat
    });

    socket.on('reset_game', () => {
        totalWineLevel = 0;
        activePourers = 0; // Optional: Force stop active pours
        io.emit('update_game', { level: totalWineLevel, count: activePourers });
        console.log("Game Reset by Admin");
    });

});



// LISTEN
const PORT = process.env.PORT || 3000;
http.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is LIVE on port ${PORT}`);
    console.log(`Cup view: http://localhost:${PORT}/cup`);
    console.log(`Phone view: http://localhost:${PORT}`);
});