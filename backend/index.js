const config = require('./config');

const mongoose = require('mongoose');

mongoose.connect(config.mongodbUri);

const User = require("./models/user.model")

const express = require('express');
const cors = require('cors');
const app = express();

const jwt = require('jsonwebtoken');
const { authenticateToken } = require("./utilities");

app.use(express.json());

app.use(
    cors({
        origin: config.clientUrl,
    })
);

app.get('/', (req, res) => {
    res.json({ data: "Hello World" });
});

// Create Account

app.post('/create-account', async (req, res) => {

    const { fullName, email, password } = req.body || {};
    
    if (!fullName) {
        return res
        .status(400)
        .json ({ error: true, message: "Full name is required" });
    }
    if (!email) {
        return res
        .status(400)
        .json ({ error: true, message: "Email is required" });
    }
    if (!password) {
        return res
        .status(400)
        .json ({ error: true, message: "Password is required" });
    }

    const isUser = await User.findOne({ email: email });

    if (isUser) {
        return res.json({
            error: true,
            message: "User already exists"
        });
    }
    const user = new User({
        fullName,
        email,
        password
    });

    await user.save();

    const accessToken = jwt.sign({ user }, config.accessTokenSecret, {
        expiresIn: '36000m'
    });

    return res.json({
        error: false,
        user,
        accessToken,
        message: "Account created successfully"
    });

});

app.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
});


module.exports = app;