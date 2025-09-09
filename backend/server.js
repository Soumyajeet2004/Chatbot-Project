const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db.js');
const chatbotR = require('./routes/chatbotRoute.js');

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());
connectDB();

app.use('/api/chatbot',chatbotR);

const PORT = process.env.PORT || 5999;
app.listen(PORT , ()=>{
    console.log(`server is running on port ${PORT}`);
});
