const mongoose = require('mongoose');

const CaseSchema = new mongoose.Schema({
    patientName: { type: String, required: true },
    status: { type: String, default: 'Pending' },
    priority: { type: String, enum: ['NORMAL', 'URGENT'], default: 'NORMAL' },
    assignedDesigner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    files: [String],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);