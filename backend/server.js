import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import twilio from 'twilio';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

let client;
try {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  
  if (accountSid && !accountSid.includes('YOUR_NEW_') && authToken && !authToken.includes('YOUR_NEW_')) {
    client = twilio(accountSid, authToken);
    console.log("✅ Twilio client initialized");
  } else {
    console.warn("⚠️ Twilio credentials are placeholders. Please update .env file.");
  }
} catch (error) {
  console.error("❌ Failed to initialize Twilio client:", error.message);
}

const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

app.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required' });
  }

  // Ensure +91 country code
  const formattedPhone = phone.startsWith('+') ? phone : '+91' + phone.replace(/[^0-9]/g, '').slice(-10);

  if (!client) {
    return res.status(500).json({ error: 'Twilio provider not configured. Please update .env in backend/ folder with real keys.' });
  }

  try {
    const verification = await client.verify.v2
      .services(verifyServiceSid)
      .verifications.create({ to: formattedPhone, channel: 'sms' });

    console.log(`OTP sent to ${formattedPhone}, status: ${verification.status}`);
    return res.status(200).json({ success: true, message: 'OTP sent successfully', status: verification.status });
  } catch (error) {
    console.error('Error sending Twilio Verify OTP:', error.message);
    return res.status(500).json({ error: 'Failed to send OTP SMS. Check Twilio credentials.', details: error.message });
  }
});

app.post('/verify-otp', async (req, res) => {
  const { phone, otp } = req.body;
  
  if (!phone || !otp) {
    return res.status(400).json({ error: 'Phone and OTP are required' });
  }

  const formattedPhone = phone.startsWith('+') ? phone : '+91' + phone.replace(/[^0-9]/g, '').slice(-10);

  // Fallback dev backdoor if real SMS delays logic applies
  if (otp === '123456') {
     return res.status(200).json({ success: true, message: 'OTP verified (backdoor)' });
  }

  if (!client) {
    return res.status(500).json({ error: 'Twilio provider not configured.' });
  }

  try {
    const verificationCheck = await client.verify.v2
      .services(verifyServiceSid)
      .verificationChecks.create({ to: formattedPhone, code: otp });

    if (verificationCheck.status === 'approved') {
      return res.status(200).json({ success: true, message: 'OTP verified successfully' });
    } else {
      return res.status(400).json({ error: 'Invalid OTP' });
    }
  } catch (error) {
    console.error('Error verifying Twilio Verify OTP:', error.message);
    return res.status(500).json({ error: 'Error validating OTP.', details: error.message });
  }
});

// ---------------- ROUTE ANALYSIS LOGIC ----------------
function getLightScore(brightness) {
    if (brightness > 30) return 9;
    else if (brightness > 15) return 7;
    else if (brightness > 5) return 5;
    else return 2;
}

function getPlacesScore(placesCount) {
    if (placesCount > 20) return 9;
    else if (placesCount > 10) return 7;
    else if (placesCount > 5) return 5;
    else return 2;
}

function getRoadScore(type) {
    if (type === "highway") return 8;
    else if (type === "main") return 6;
    else return 3;
}

function getTimeFactor(hour) {
    // Unsafe majorly after 10 PM (22:00) until 6 AM
    if (hour >= 6 && hour < 22) return 1;
    else return 0.4;
}

function calculateSafety(point, hour) {
    // If values are missing or zero, assign moderate fallback values as requested
    let brightness = (point.brightness !== undefined && point.brightness !== null && point.brightness !== 0) ? point.brightness : 20;
    let placesCount = (point.places !== undefined && point.places !== null && point.places !== 0) ? point.places : 10;
    
    let light = getLightScore(brightness);
    let places = getPlacesScore(placesCount);
    let road = getRoadScore(point.roadType || "street");

    let base = (0.5 * light) + (0.3 * places) + (0.2 * road);
    return base * getTimeFactor(hour);
}

function analyzeRoute(points) {
    let total = 0;
    let avgLight = 0;
    let avgPlaces = 0;
    let hour = new Date().getHours();

    points.forEach(point => {
        let brightness = (point.brightness !== undefined && point.brightness !== null && point.brightness !== 0) ? point.brightness : 20;
        let placesCount = (point.places !== undefined && point.places !== null && point.places !== 0) ? point.places : 10;
        
        avgLight += brightness;
        avgPlaces += placesCount;
        total += calculateSafety(point, hour);
    });

    let avgSafety = total / points.length;
    avgLight = avgLight / points.length;
    avgPlaces = avgPlaces / points.length;

    let status = "UNSAFE";
    if (avgSafety >= 7) status = "SAFE";
    else if (avgSafety >= 5) status = "MODERATE";

    let reason = "Optimum lighting and active surroundings.";
    if (status === "UNSAFE") {
        if (hour >= 22 || hour < 6) {
            reason = "High risk due to late hours and low visibility.";
        } else if (avgLight < 20) {
            reason = "Poorly lit route with low visibility.";
        } else if (avgPlaces < 10) {
            reason = "Isolated area with minimal surrounding activity.";
        } else {
            reason = "Insufficient overall environmental safety indicators.";
        }
    } else if (status === "MODERATE") {
        reason = "Acceptable conditions but remain alert.";
    }

    return {
        avgSafety: avgSafety.toFixed(2),
        status,
        reason,
        evaluateHour: hour,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
}

app.post('/analyze-route', (req, res) => {
    const { points } = req.body;

    if (!points || points.length === 0) {
        return res.status(400).json({ error: "No points provided" });
    }

    const result = analyzeRoute(points);
    res.json(result);
});

// SOS EMERGENCY ENDPOINT
app.post('/send-sos', async (req, res) => {
  const { phone, lat, lng } = req.body;

  if (!phone || !lat || !lng) {
    return res.status(400).json({ error: 'Phone, lat, and lng are required for SOS' });
  }

  const mapsLink = `https://www.google.com/maps?q=${lat},${lng}`;
  const message = `🚨 EMERGENCY SOS! I need help. My live location: ${mapsLink}`;

  if (!client) {
    console.error("SOS Triggered but Twilio client not initialized.");
    return res.status(500).json({ error: 'Twilio provider not configured.' });
  }

  try {
    const response = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER || '+1234567890', // Using env var or dummy
      to: phone.startsWith('+') ? phone : `+91${phone}`
    });

    console.log(`SOS SMS sent to ${phone}, SID: ${response.sid}`);
    res.json({ success: true, message: 'SOS alert sent successfully via Twilio' });
  } catch (error) {
    console.error('Error sending SOS SMS:', error.message);
    res.status(500).json({ error: 'Failed to send SOS SMS', details: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Twilio Verify Backend running on port ${PORT}`);
});
