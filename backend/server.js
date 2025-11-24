require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 3000;
const MONGO_URI = 'mongodb://localhost:27017/pcBuilderDB';
const JWT_SECRET = 'aBc123XyZ!@#someRandomWordsGoHere456'; // More secure secret
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// --- DATABASE CONNECTION ---
mongoose.connect(MONGO_URI)
    .then(() => console.log('Successfully connected to MongoDB'))
    .catch(err => console.error('Database connection error:', err));

// --- MONGOOSE SCHEMAS ---
const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const componentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    socket: { type: String },
    power: { type: Number },
    ramType: { type: String }
});

// CORRECTED SCHEMA FOR SAVED BUILDS
const buildSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    components: [{
        _id: false, // Don't save sub-document _id
        name: String,
        price: Number,
        category: String
    }],
    totalPrice: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Build = mongoose.model('Build', buildSchema);
const Component = mongoose.model('Component', componentSchema);

// --- AUTHENTICATION MIDDLEWARE ---
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).send({ message: 'Access denied. No token provided.' });
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (ex) {
        res.status(400).send({ message: 'Invalid token.' });
    }
};

// --- API ROUTES ---

// User Registration
app.post('/api/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).send({ message: 'Email and password are required.' });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).send({ message: 'User already exists.' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ email, password: hashedPassword });
        await user.save();
        res.status(201).send({ message: 'User registered successfully!' });
    } catch (error) {
        res.status(500).send({ message: 'Internal server error' });
    }
});

// User Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(400).send({ message: 'Invalid credentials.' });
        }
        const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
        res.send({ token });
    } catch (error) {
        res.status(500).send({ message: 'Internal server error' });
    }
});

// Get all components
app.get('/api/components', async (req, res) => {
    try {
        const components = await Component.find({});
        const categorized = components.reduce((acc, component) => {
            const { category } = component;
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(component);
            return acc;
        }, {});
        res.json(categorized);
    } catch (error) {
        res.status(500).send({ message: 'Error fetching components' });
    }
});

// Compatibility Check
app.post('/api/check-compatibility', async (req, res) => {
    const { components } = req.body;
    if (!components || components.length === 0) {
        return res.json({ compatible: true, message: 'Build is empty.' });
    }
    const cpu = components.find(c => c.category === 'CPU');
    const motherboard = components.find(c => c.category === 'Motherboard');
    const gpu = components.find(c => c.category === 'GPU');
    const psu = components.find(c => c.category === 'Power Supply');
    const ram = components.find(c => c.category === 'RAM');

    if (cpu && motherboard && cpu.socket && motherboard.socket && cpu.socket !== motherboard.socket) {
        return res.json({ compatible: false, message: `Incompatible Sockets: CPU (${cpu.socket}) vs Motherboard (${motherboard.socket}).` });
    }
    if (psu && (cpu || gpu)) {
        const psuWattage = psu.power || 0;
        const cpuTdp = cpu?.power || 0;
        const gpuTdp = gpu?.power || 0;
        const requiredWattage = cpuTdp + gpuTdp + 100;
        if (psuWattage < requiredWattage) {
             return res.json({ compatible: false, message: `Power Alert: Your PSU is ${psuWattage}W. Recommended is ~${requiredWattage}W.` });
        }
    }
    if (ram && motherboard && ram.ramType && motherboard.ramType && ram.ramType !== motherboard.ramType) {
         return res.json({ compatible: false, message: `Incompatible RAM: Motherboard supports ${motherboard.ramType}, but RAM is ${ram.ramType}.` });
    }
    res.json({ compatible: true, message: 'All components are compatible.' });
});


// CORRECTED Save a new build route
app.post('/api/builds', authMiddleware, async (req, res) => {
    try {
        const { components, totalPrice } = req.body;

        // Sanitize the component data to match the schema before saving
        const sanitizedComponents = components.map(c => ({
            name: c.name,
            price: c.price,
            category: c.category
        }));

        const build = new Build({
            userId: req.user.userId,
            components: sanitizedComponents, // Use the sanitized list
            totalPrice
        });
        await build.save();
        res.status(201).send(build);
    } catch (error) {
        console.error("Error saving build:", error);
        res.status(500).send({ message: 'Error saving build' });
    }
});

// Get user's saved builds
app.get('/api/builds', authMiddleware, async (req, res) => {
    try {
        const builds = await Build.find({ userId: req.user.userId }).sort({ createdAt: -1 });
        res.send(builds);
    } catch (error) {
        console.error("Error fetching builds:", error);
        res.status(500).send({ message: 'Error fetching builds' });
    }
});

// Delete a saved build
app.delete('/api/builds/:id', authMiddleware, async (req, res) => {
    try {
        const buildId = req.params.id;
        const build = await Build.findOneAndDelete({ _id: buildId, userId: req.user.userId });
        if (!build) {
            return res.status(404).send({ message: 'Build not found.' });
        }
        res.send({ message: 'Build deleted successfully.' });
    } catch (error) {
        console.error('Error deleting build:', error);
        res.status(500).send({ message: 'Error deleting build' });
    }
});


// Gemini AI Search
app.post('/api/gemini-search', async (req, res) => {
    console.log('Received a request to /api/gemini-search');
    if (!GEMINI_API_KEY) {
        return res.status(500).send({ message: 'Gemini API key not configured on the server.' });
    }

    try {
        const { prompt } = req.body;

        const specPrompt = `
A user wants to build a PC. Their request is: "${prompt}".
Based on this, describe the ideal specifications for each component.
Respond **ONLY** with a valid JSON object — no text, no code block formatting, no explanations.
The JSON must have these keys: "CPU", "Motherboard", "GPU", "RAM", "Storage", "Power Supply".
Example:
{
  "CPU": "Intel i5 or Ryzen 5 (6-core)",
  "Motherboard": "B550 or Z690 chipset board with DDR5 support",
  "GPU": "8GB VRAM GPU for 1440p gaming",
  "RAM": "16GB DDR5 RAM",
  "Storage": "1TB NVMe SSD",
  "Power Supply": "650W reliable PSU"
}`;

        const geminiResponse = await axios.post(
            `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                contents: [
                    {
                        role: "user",
                        parts: [{ text: specPrompt }]
                    }
                ]
            }
        );

        let responseText = geminiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

        // 🔧 Clean Gemini output (remove code blocks, markdown, or stray characters)
        responseText = responseText
            .replace(/```json/g, '')
            .replace(/```/g, '')
            .trim();

        let idealSpecs = {};
        try {
            idealSpecs = JSON.parse(responseText);
        } catch (err) {
            console.warn("⚠️ Gemini returned malformed JSON. Raw response:", responseText);
            idealSpecs = {};
        }

        const allDbComponents = await Component.find({});
        const findBestMatch = (category, spec) => {
            const componentsInCategory = allDbComponents.filter(c => c.category === category);
            const searchTerms = (spec || '').toLowerCase().match(/\b(\w+)\b/g) || [];
            let bestMatch = null;
            let highestScore = 0;

            componentsInCategory.forEach(component => {
                let score = 0;
                const componentName = component.name.toLowerCase();
                searchTerms.forEach(term => {
                    if (componentName.includes(term)) score++;
                });
                if (score > highestScore) {
                    highestScore = score;
                    bestMatch = component;
                }
            });

            return bestMatch || componentsInCategory.sort((a, b) => a.price - b.price)[0];
        };

        const suggestedBuild = [
            findBestMatch('CPU', idealSpecs.CPU),
            findBestMatch('Motherboard', idealSpecs.Motherboard),
            findBestMatch('GPU', idealSpecs.GPU),
            findBestMatch('RAM', idealSpecs.RAM),
            findBestMatch('Storage', idealSpecs.Storage),
            findBestMatch('Power Supply', idealSpecs['Power Supply'])
        ].filter(Boolean);

        const cabinets = allDbComponents.filter(c => c.category === 'Cabinet');
        if (cabinets.length > 0) {
            suggestedBuild.push(cabinets.sort((a, b) => a.price - b.price)[0]);
        }

        res.json(suggestedBuild);

    } catch (error) {
        console.error('--- ERROR COMMUNICATING WITH GEMINI API ---');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error('Request Error: No response received from Gemini API.');
        } else {
            console.error('General Error:', error.message);
        }
        console.error('-------------------------------------------');
        res.status(500).send({ message: 'Failed to get a suggestion from the AI.' });
    }
});


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

