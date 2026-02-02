const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');

// मैसेज भेजने के लिए
router.post('/send', async (req, res) => {
    const { caseId, sender, message } = req.body;
    const newMessage = new Chat({ caseId, sender, message });
    await newMessage.save();
    res.status(200).json(newMessage);
});

// पुराने मैसेज देखने के लिए
router.get('/:caseId', async (req, res) => {
    const messages = await Chat.find({ caseId: req.params.caseId });
    res.json(messages);
});

module.exports = router;