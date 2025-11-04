const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const CryptoJS = require('crypto-js');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

// AES secret key (must be same as frontend)
const SECRET_KEY = 'secretkey';

function decrypt(text) {
    try {
        return CryptoJS.AES.decrypt(text, SECRET_KEY).toString(CryptoJS.enc.Utf8);
    } catch (e) {
        console.log('Decryption error:', e);
        return text;
    }
}

wss.on('connection', (ws) => {
    console.log('New client connected');

    ws.on('message', (message) => {
        const msgStr = message.toString();

        if (msgStr === 'PING') {
            ws.send('PONG');
            return;
        }

        // Broadcast message as-is (encrypted)
        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(msgStr);
            }
        });
    });

    ws.on('close', () => console.log('Client disconnected'));
});

const PORT = 3000;
server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));


// const express = require('express');
// const http = require('http');
// const WebSocket = require('ws');
// const path = require('path');
// const CryptoJS = require('crypto-js'); // <-- use same as frontend

// const app = express();
// const server = http.createServer(app);
// const wss = new WebSocket.Server({ server });

// app.use(express.static(path.join(__dirname, 'public')));

// // AES secret key (same as frontend)
// const SECRET_KEY = 'secretkey';

// function encrypt(text) {
//     return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
// }

// function decrypt(text) {
//     try {
//         return CryptoJS.AES.decrypt(text, SECRET_KEY).toString(CryptoJS.enc.Utf8);
//     } catch (e) {
//         console.log('Decryption error:', e);
//         return text;
//     }
// }

// wss.on('connection', (ws) => {
//     console.log('New client connected');

//     ws.on('message', (message) => {
//         const msgStr = message.toString();

//         if (msgStr === 'PING') {
//             ws.send('PONG');
//             return;
//         }

//         let data = msgStr;

//         if (msgStr.startsWith('ENC:')) {
//             data = decrypt(msgStr.slice(4));
//         }

//         // Broadcast encrypted message to all clients
//         wss.clients.forEach((client) => {
//             if (client.readyState === WebSocket.OPEN) {
//                 client.send(msgStr); // send encrypted as is
//             }
//         });
//     });

//     ws.on('close', () => {
//         console.log('Client disconnected');
//     });
// });

// const PORT = 3000;
// server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
