const express = require('express');
const router = express.Router();
const multer = require('multer');
const Case = require('../models/Case');

// 1. फाइल स्टोरेज कॉन्फ़िगरेशन
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

// 2. 'upload' को यहाँ डिफाइन करना जरूरी है (इसे मिस न करें)
const upload = multer({ storage: storage });

// नया केस सबमिट करने का रास्ता (POST)
router.post('/add', upload.array('files'), async (req, res) => { 
    try {
        const newCase = new Case({
            patientName: req.body.patientName,
            caseType: req.body.caseType,
            assignedDesigner: req.body.assignedDesigner,
            status: 'Assigned',
            files: req.files.map(file => file.path)
        });

        await newCase.save(); 
        res.json({ message: "Case Created Successfully" });
    } catch (err) {
        console.error("Error saving case:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// डिजाइनर के लिए डिजाइन अपलोड करने का रास्ता (PUT) - इसे जोड़ें
router.put('/upload-design/:id', upload.array('files'), async (req, res) => {
    try {
        const updatedCase = await Case.findByIdAndUpdate(
            req.params.id,
            { 
                $set: { status: 'Ready for Review' },
                $push: { 
                    designVersions: {
                        files: req.files.map(f => f.path),
                        notes: req.body.notes,
                        timestamp: new Date()
                    }
                }
            },
            { new: true }
        );
        res.json(updatedCase);
    } catch (err) {
        console.error("Upload Error:", err);
        res.status(500).json(err);
    }
});

// डिजाइनर असाइन करने का रास्ता
router.put('/assign/:id', async (req, res) => {
    try {
        const updatedCase = await Case.findByIdAndUpdate(
            req.params.id, 
            { assignedDesigner: req.body.assignedDesigner }, 
            { new: true }
        );
        res.json(updatedCase);
    } catch (err) { res.status(500).send(err); }
});

// सभी केस प्राप्त करने का रास्ता (Frontend के लिए जरूरी)
router.get('/all', async (req, res) => {
    try {
        const cases = await Case.find();
        res.json(cases);
    } catch (err) { res.status(500).send(err); }
});
// टेस्टिंग के लिए डमी केस डालने का रास्ता
router.get('/seed-data', async (req, res) => {
    try {
        const dummyCases = [
            {
                patientName: "John Doe (UK Test)",
                caseType: "Zirconia Crown",
                assignedDesigner: "Abhay Kumar",
                status: "Assigned",
                files: ["uploads/sample_scan.stl"]
            },
            {
                patientName: "Sarah Connor (USA Test)",
                caseType: "Bridge 3-Unit",
                assignedDesigner: "Abhay Kumar",
                status: "Draft",
                files: ["uploads/sample_scan_2.stl"]
            },
            {
                patientName: "Mike Tyson (Germany Test)",
                caseType: "Implant Abutment",
                assignedDesigner: "Abhay Kumar",
                status: "Redesign",
                files: ["uploads/sample_scan_3.stl"]
            }
        ];

        await Case.insertMany(dummyCases);
        res.send("✅ 3 Dummy Cases Added to Database! Now refresh your dashboard.");
    } catch (err) {
        res.status(500).send("Error adding dummy data: " + err.message);
    }
});
module.exports = router;