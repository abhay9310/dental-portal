const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['doctor', 'designer', 'admin'], default: 'doctor' },
    status: { type: String, enum: ['Pending', 'Active', 'Rejected'], default: 'Pending' },
    country: { type: String, default: 'USA' }
});

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);