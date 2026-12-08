require('dotenv').config();
const express = require("express")
const UserRouter = express.Router();
const userModel = require('../models/user_model')
const jwt = require('jsonwebtoken');

const bcrypt = require('bcryptjs');


UserRouter.post('/create_user', async (req, res) => {
    try {
        const { name, email, shopName, phone, passWord } = req.body;

        const fields = { name, email, shopName, phone, passWord };

        for (const [key, value] of Object.entries(fields)) {
            if (typeof value !== 'string' || !value.trim()) {
                return res.status(400).json({
                    status: false,
                    message: `${key} is required`
                });
            }
        }

        let exist = await userModel.findOne({ email: email });
        if (exist) {
            return res.status(409).json({ status: false, message: 'Email already registered' });
        }

        let passHash = await bcrypt.hash(passWord, 10);

        const newUser = await userModel.create({
            name: name,
            email: email,
            phone: phone,
            shop_name: shopName,
            refresh_token: "new",
            password_hash: passHash,
        });

        const accessToken = jwt.sign({
            id: newUser._id,
            email: newUser.email,
            phone: newUser.phone,
            shop_name: newUser.shop_name,
        }, process.env.ACCESS_TOKEN, { expiresIn: '15m' })
        const refreshToken = jwt.sign({
            id: newUser._id,
            email: newUser.email,
            phone: newUser.phone,
            shop_name: newUser.shop_name,
        }, process.env.REFRESH_TOKEN, { expiresIn: '30d' })

        newUser.refresh_token = refreshToken;
        await newUser.save();

        res.status(201).json({
            status: true,
            message: 'User created',
            data: newUser,
            accessToken: accessToken,
            refreshToken: refreshToken
        });

        res.status(201).json({ status: true, message: 'User created' });
    } catch (e) {
        res.status(500).json({ status: false, message: e.message });
    }
});


UserRouter.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
            return res.status(400).json({ status: false, message: 'email and password are required' });
        }

        const user = await userModel.findOne({ email: email.trim() });
        if (!user) {
            return res.status(401).json({ status: false, message: 'Invalid email or password' });
        }

        const ok = await bcrypt.compare(password, user.password_hash);
        if (!ok) {
            return res.status(401).json({ status: false, message: 'Invalid email or password' });
        }

        const accessToken = jwt.sign(
            { id: user.id, email: user.email, phone: user.phone, shop_name: user.shop_name },
            process.env.ACCESS_TOKEN,
            { expiresIn: '15m' }
        );
        const refreshToken = jwt.sign(
            { id: user.id },
            process.env.REFRESH_TOKEN,
            { expiresIn: '30d' }
        );

        // pazhaya refresh token replace aagum
        user.refresh_token = refreshToken;
        await user.save();

        res.status(200).json({ status: true, message: 'Login success', accessToken, refreshToken });
    } catch (e) {
        res.status(500).json({ status: false, message: e.message });
    }
});


module.exports = UserRouter;




