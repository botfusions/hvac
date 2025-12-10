
import express from 'express';
import cors from 'cors';
import twilio from 'twilio';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const port = 3006;

app.use(cors());
app.use(express.json());

// Twilio Config from User
// Twilio Config from User
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const apiKey = process.env.TWILIO_API_KEY;
const apiSecret = process.env.TWILIO_API_SECRET;
const fromNumber = process.env.TWILIO_FROM_NUMBER;

const client = twilio(apiKey, apiSecret, { accountSid: accountSid });

// Send WhatsApp
app.post('/api/send-whatsapp', async (req, res) => {
    const { to, message } = req.body;

    try {
        const response = await client.messages.create({
            body: message,
            from: `whatsapp:${fromNumber}`,
            to: `whatsapp:${to.startsWith('+') ? to : '+' + to}`
        });
        console.log('WhatsApp Sent:', response.sid);
        res.json({ success: true, sid: response.sid });
    } catch (error) {
        console.error('WhatsApp Error:', error);
        res.status(error.status || 500).json({ success: false, error: error.message });
    }
});

// Send SMS (Backup)
app.post('/api/send-sms', async (req, res) => {
    const { to, message } = req.body;

    try {
        const response = await client.messages.create({
            body: message,
            from: fromNumber, // No 'whatsapp:' prefix for SMS
            to: to.startsWith('+') ? to : '+' + to
        });
        console.log('SMS Sent:', response.sid);
        res.json({ success: true, sid: response.sid });
    } catch (error) {
        console.error('SMS Error:', error);
        res.status(error.status || 500).json({ success: false, error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
