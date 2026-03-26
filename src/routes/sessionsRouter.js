import { Router } from 'express';
import userModel from '../models/userModel.js';
import { createHash, isValidPassword } from '../utils.js';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import { userService } from '../repositories/index.js';
import { sendResetPasswordEmail } from '../services/mailService.js';

const router = Router();

router.post('/register', async (req, res) => {
    const { first_name, last_name, email, age, password } = req.body;
    try {
        const exists = await userModel.findOne({ email });
        if (exists) return res.status(400).send({ status: "error", error: "User already exists" });

        const user = {
            first_name,
            last_name,
            email,
            age,
            password: createHash(password)
        };

        const result = await userModel.create(user);
        res.send({ status: "success", message: "User registered", payload: result._id });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await userModel.findOne({ email });
        if (!user) return res.status(401).send({ status: "error", error: "Invalid credentials" });

        if (!isValidPassword(user, password)) return res.status(401).send({ status: "error", error: "Invalid credentials" });

        const token = jwt.sign({ 
            id: user._id, 
            email: user.email, 
            role: user.role,
            first_name: user.first_name,
            last_name: user.last_name,
            age: user.age
        }, process.env.JWT_SECRET, { expiresIn: '24h' });

        res.cookie('coderCookieToken', token, {
            maxAge: 60 * 60 * 1000 * 24,
            httpOnly: true
        }).send({ status: "success", message: "Logged in" });

    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await userModel.findOne({ email });
        if (!user) return res.status(404).send({ status: "error", error: "User not found" });

        const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });

        await sendResetPasswordEmail(user.email, token);

        res.send({ status: "success", message: "Email de recuperación enviado" });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/reset-password', async (req, res) => {
    const { token, password } = req.body;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;

        const user = await userModel.findOne({ email });
        if (!user) return res.status(404).send({ status: "error", error: "User not found" });

        if (isValidPassword(user, password)) {
            return res.status(400).send({ 
                status: "error", 
                error: "No podés usar la misma contraseña que ya tenías. ¡Poné una nueva!" 
            });
        }

        user.password = createHash(password);
        await user.save();

        res.send({ status: "success", message: "Contraseña actualizada con éxito" });

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(400).send({ 
                status: "error", 
                error: "El link expiró. Por favor, pedí uno nuevo." 
            });
        }
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.get('/current', passport.authenticate('jwt', { session: false }), async (req, res) => {
    try {
        console.log("Usuario en Passport:", req.user); 

        const userId = req.user._id || req.user.id;
        
        if (!userId) {
            return res.status(400).send({ status: "error", error: "User ID not found in token" });
        }

        const userFiltered = await userService.getUserCurrent(userId);
        res.send({ status: "success", payload: userFiltered });
    } catch (error) {
        console.error("Error detallado:", error.message);
        res.status(500).send({ status: "error", error: error.message });
    }
});
export default router;