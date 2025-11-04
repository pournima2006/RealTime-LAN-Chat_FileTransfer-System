const chatBox = document.getElementById('chat-box');
const messageInput = document.getElementById('message');
const usernameInput = document.getElementById('username');
const fileInput = document.getElementById('fileInput');

const latencyEl = document.getElementById('latency');
const sentEl = document.getElementById('sent');
const receivedEl = document.getElementById('received');

let packetsSent = 0;
let packetsReceived = 0;

const ws = new WebSocket(`ws://${window.location.hostname}:3000`);

ws.onopen = () => console.log('Connected to server');

ws.onmessage = (event) => {
    packetsReceived++;
    receivedEl.textContent = packetsReceived;

    const data = event.data;

    if (data === 'PONG') return;

    // Handle file
    if (data.startsWith('FILE:ENC:')) {
        const [fileName, encryptedFile] = data.slice(9).split('::');
        const decryptedData = CryptoJS.AES.decrypt(encryptedFile, 'secretkey').toString(CryptoJS.enc.Utf8);

        const link = document.createElement('a');
        link.href = decryptedData;
        link.download = fileName;
        link.textContent = `Download File: ${fileName}`;

        chatBox.appendChild(link);
        chatBox.appendChild(document.createElement('br'));
    }
    // Handle encrypted chat
    else if (data.startsWith('ENC:')) {
        const decrypted = CryptoJS.AES.decrypt(data.slice(4), 'secretkey').toString(CryptoJS.enc.Utf8);
        const p = document.createElement('p');
        p.textContent = decrypted;
        chatBox.appendChild(p);
    }
    else {
        const p = document.createElement('p');
        p.textContent = data;
        chatBox.appendChild(p);
    }

    chatBox.scrollTop = chatBox.scrollHeight;
};

function sendMessage() {
    const username = usernameInput.value || 'Anonymous';
    const message = `${username}: ${messageInput.value}`;
    if (messageInput.value) {
        const encrypted = 'ENC:' + CryptoJS.AES.encrypt(message, 'secretkey').toString();
        ws.send(encrypted);
        packetsSent++;
        sentEl.textContent = packetsSent;

        const p = document.createElement('p');
        p.textContent = `You: ${messageInput.value}`;
        chatBox.appendChild(p);
        messageInput.value = '';
    }
}

function sendFile() {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        const fileData = reader.result;
        const encryptedFile = CryptoJS.AES.encrypt(fileData, 'secretkey').toString();
        ws.send(`FILE:ENC:${file.name}::${encryptedFile}`);

        packetsSent++;
        sentEl.textContent = packetsSent;

        const p = document.createElement('p');
        p.textContent = `You sent file: ${file.name}`;
        chatBox.appendChild(p);
    };
    reader.readAsDataURL(file);
}

// Ping server for latency every 5 seconds
setInterval(() => {
    const start = Date.now();
    ws.send('PING');
    const pongHandler = (event) => {
        if (event.data === 'PONG') {
            const latency = Date.now() - start;
            latencyEl.textContent = latency;
            ws.removeEventListener('message', pongHandler);
        }
    };
    ws.addEventListener('message', pongHandler);
}, 5000);


// const chatBox = document.getElementById('chat-box');
// const messageInput = document.getElementById('message');
// const usernameInput = document.getElementById('username');
// const fileInput = document.getElementById('fileInput');

// const latencyEl = document.getElementById('latency');
// const sentEl = document.getElementById('sent');
// const receivedEl = document.getElementById('received');

// let packetsSent = 0;
// let packetsReceived = 0;

// // Connect to WebSocket server
// const ws = new WebSocket(`ws://${window.location.hostname}:3000`);

// ws.onopen = () => {
//     console.log('Connected to server');
// };

// // Handle incoming messages
// ws.onmessage = (event) => {
//     packetsReceived++;
//     receivedEl.textContent = packetsReceived;

//     const data = event.data;

//     // Ping response
//     if (data === 'PONG') return;

//     // Handle files
    
//     // Handle files
// // Handle files with original file name
// if (data.startsWith('FILE:ENC:')) {
//     // Split file name and encrypted content
//     const [fileName, encryptedFile] = data.slice(9).split('::');

//     const decryptedData = CryptoJS.AES.decrypt(encryptedFile, 'secretkey').toString(CryptoJS.enc.Utf8);

//     // Create download link
//     const link = document.createElement('a');
//     link.href = decryptedData; // Base64 data URL
//     link.download = fileName;  // Use original file name
//     link.textContent = `Download Received File: ${fileName}`;

//     chatBox.appendChild(link);
//     chatBox.appendChild(document.createElement('br'));
// }

//     // Handle encrypted chat
//     else if (data.startsWith('ENC:')) {
//         const decrypted = CryptoJS.AES.decrypt(data.slice(4), 'secretkey').toString(CryptoJS.enc.Utf8);
//         const p = document.createElement('p');
//         p.textContent = decrypted;
//         chatBox.appendChild(p);
//     }
//     else {
//         const p = document.createElement('p');
//         p.textContent = data;
//         chatBox.appendChild(p);
//     }

//     chatBox.scrollTop = chatBox.scrollHeight;
// };

// // Send chat message
// function sendMessage() {
//     const username = usernameInput.value || 'Anonymous';
//     const message = `${username}: ${messageInput.value}`;
//     if(messageInput.value) {
//         const encrypted = 'ENC:' + CryptoJS.AES.encrypt(message, 'secretkey').toString();
//         ws.send(encrypted);
//         packetsSent++;
//         sentEl.textContent = packetsSent;

//         const p = document.createElement('p');
//         p.textContent = `You: ${messageInput.value}`;
//         chatBox.appendChild(p);
//         messageInput.value = '';
//     }
// }

// // Send file
// function sendFile() {
//     const file = fileInput.files[0];
//     if (!file) return;

//     const reader = new FileReader();
//     reader.onload = () => {
//         const fileData = reader.result; // Base64 of file
//         const encryptedFile = CryptoJS.AES.encrypt(fileData, 'secretkey').toString();

//         // Include original file name in the message
//         ws.send(`FILE:ENC:${file.name}::${encryptedFile}`);

//         packetsSent++;
//         sentEl.textContent = packetsSent;

//         const p = document.createElement('p');
//         p.textContent = `You sent file: ${file.name}`;
//         chatBox.appendChild(p);
//     };
//     reader.readAsDataURL(file);
// }

// // Ping server for latency
// setInterval(() => {
//     const start = Date.now();
//     ws.send('PING');
//     const pongHandler = (event) => {
//         if (event.data === 'PONG') {
//             const latency = Date.now() - start;
//             latencyEl.textContent = latency;
//             ws.removeEventListener('message', pongHandler);
//         }
//     };
//     ws.addEventListener('message', pongHandler);
// }, 5000);
