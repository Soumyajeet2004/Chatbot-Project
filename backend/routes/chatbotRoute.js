const express = require('express');
const { Message } = require('../controllers/chatbot.js');

const router = express.Router();
router.post('/vaccination', async (req, res) => {
    const { age, vaccineName } = req.body;
    // forward this info to Flask for structured response
});

router.post('/message', Message);

module.exports = router;