const mongoose = require('mongoose');

const botSchema = new mongoose.Schema({
    sender: {
        type: String,
        default: "bot"
    },
    text: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ["general", "symptom", "vaccination", "error"],
        default: "general"
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

const Bot = mongoose.model('Bot', botSchema);
module.exports = Bot;
