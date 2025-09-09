const axios = require("axios");
const User = require("../models/user.js");
const Bot = require("../models/bot.js");

// --- Message Controller ---
const Message = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text?.trim()) {
            return res.status(400).json({ message: "Text is required" });
        }

        let botResponse;
        let responseType = "general"; // default type
        let quickReplies = [];        // NEW: to hold quick replies

        // Always call Flask API
        try {
            const response = await axios.post(
                `${process.env.FLASK_API_URL}/answer`,
                { question: text }
            );

            botResponse = response.data.answer || "Sorry, I couldn’t understand that.";
            responseType = response.data.type || "general";
             quickReplies = response.data.quick_replies || []; // 🔹 get quick replies
        } catch (flaskError) {
            console.error("Flask API Error:", flaskError.message);
            botResponse = "⚠️ The AI service is unavailable right now.";
            responseType = "error";
        }

        // Save user + bot messages with type
        const user = await User.create({
            sender: "user",
            text,
            type: "user" // you could skip type here if you want
        });

        const bot = await Bot.create({
            sender: "bot",
            text: botResponse,
            type: responseType
        });  

        // Send back response to frontend
        res.status(200).json({
            userMessage: user.text,
            botMessage: bot.text,
            type: responseType,
            quickReplies // 🔹 include quick replies in response
        });

    } catch (error) {
        console.error("Message Controller Error:", error.message);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { Message };
