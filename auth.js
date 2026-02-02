const router = require('express').Router();
const User = require('../models/User'); // यूजर का मॉडल
const bcrypt = require('bcryptjs'); // पासवर्ड लॉक करने वाला टूल

// REGISTER API (नया यूजर बनाने के लिए)
router.post('/register', async (req, res) => {
    try {
        // 1. यूजर का डेटा लेना
        const { name, email, password, role, experience } = req.body;

        // 2. चेक करना कि सब कुछ भरा है या नहीं
        if (!name || !email || !password) {
            return res.status(400).json({ message: "कृपया सभी फील्ड भरें!" });
        }

        // 3. चेक करना कि ईमेल पहले से तो नहीं है
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "यह ईमेल पहले से रजिस्टर्ड है!" });
        }

        // 4. पासवर्ड को सुरक्षित (Hash) करना
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 5. नया यूजर तैयार करना
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'doctor',
            experience: experience || '',
            isApproved: false // शुरुआत में पेंडिंग रहेगा
        });

        // 6. सेव करना
        const user = await newUser.save();
        res.status(200).json({ message: "रजिस्ट्रेशन सफल! Admin अप्रूवल का इंतज़ार करें。", user });

    } catch (err) {
        console.log("❌ Error Details:", err); // यह टर्मिनल में एरर दिखाएगा
        res.status(500).json({ message: err.message, error: err }); // यह स्क्रीन पर एरर दिखाएगा
    }
});
// 2. GET ALL USERS (Admin के लिए लिस्ट भेजना)
router.get('/users', async (req, res) => {
    try {
        const users = await User.find(); // Database से सब कुछ ढूंढो
        res.json(users); // Admin को भेज दो
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
// 3. APPROVE USER (Status बदलना)
router.put('/approve/:id', async (req, res) => {
    try {
        // ID से यूजर को ढूंढो और Status "Active" कर दो
        await User.findByIdAndUpdate(req.params.id, { status: "Active" }); 
        res.json({ message: "User Approved Successfully!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;