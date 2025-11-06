const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve UI

const PORT = 3000;
const INSTANCE_NAME = process.env.INSTANCE_NAME || "Instance";
const TARGET_INSTANCE = process.env.TARGET_INSTANCE; // e.g., http://instance2:3000

// Store chat history
let messageLog = "";

// Endpoint to get chat logs
app.get('/logs', (req, res) => {
  res.send(messageLog);
});

// Endpoint to receive messages
app.post('/message', async (req, res) => {
  const { from, message, forwarded } = req.body;
  const entry = `${from} says: ${message}\n`;
  console.log(entry.trim());
  messageLog += entry;

  res.sendStatus(200);

  // Only forward messages that are not already forwarded
  if (TARGET_INSTANCE && !forwarded) {
    try {
      await axios.post(`${TARGET_INSTANCE}/message`, {
        from,
        message,
        forwarded: true // mark as forwarded to stop loops
      });
    } catch (err) {
      console.log("Error forwarding message to target:", err.message);
    }
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`${INSTANCE_NAME} listening on port ${PORT}`);
});
