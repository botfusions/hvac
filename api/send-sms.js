import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const apiKey = process.env.TWILIO_API_KEY;
const apiSecret = process.env.TWILIO_API_SECRET;
const fromNumber = process.env.TWILIO_FROM_NUMBER;

const client = twilio(apiKey, apiSecret, { accountSid: accountSid });

export default async function handler(req, res) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { to, message } = req.body;

    if (!to || !message) {
        return res.status(400).json({ error: 'Missing to or message' });
    }

    try {
        const response = await client.messages.create({
            body: message,
            from: fromNumber, // No 'whatsapp:' prefix for SMS
            to: to.startsWith('+') ? to : '+' + to
        });
        console.log('SMS Sent:', response.sid);
        return res.status(200).json({ success: true, sid: response.sid });
    } catch (error) {
        console.error('SMS Error:', error);
        return res.status(500).json({ success: false, error: error.message });
    }
}
