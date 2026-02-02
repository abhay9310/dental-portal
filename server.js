const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const authRoute = require('./routes/auth');

dotenv.config();
const app = express();

// Middlewares
app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully!'))
    .catch((err) => console.log('❌ Database Connection Error:', err));

// Routes
app.use('/api/auth', authRoute);
app.use('/api/cases', require('./routes/cases'));
app.use('/api/chats', require('./routes/chats'));

app.get('/', (req, res) => {
    res.send('<h1>Balaji Dental Lab Server is LIVE! 🚀</h1>');
});

// इसे 5002 करें क्योंकि आपका फ्रंटएंड इसी पोर्ट पर रिक्वेस्ट भेज रहा है
const PORT = process.env.PORT || 5002; 
const http = require('http');
const { Server } = require('socket.io');

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

io.on('connection', (socket) => {
    console.log('User Connected:', socket.id);

    // एक खास केस (Case Room) में शामिल होना
    socket.on('join_case', (caseId) => {
        socket.join(caseId);
        console.log(`Joined Case Room: ${caseId}`);
    });

    // मैसेज भेजना और प्राप्त करना
    socket.on('send_message', (data) => {
        io.to(data.caseId).emit('receive_message', data);
    });
});

server.listen(5002, () => console.log('Server running on port 5002'));