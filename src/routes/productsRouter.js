import { Router } from 'express';
import productModel from '../models/productModel.js';
import passport from 'passport';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const products = await productModel.find();
        res.send({ status: "success", payload: products });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/', passport.authenticate('jwt', { session: false }), authorize('admin'), async (req, res) => {
    const { title, description, price, stock, category } = req.body;
    try {
        const newProduct = await productModel.create({ title, description, price, stock, category });
        res.send({ status: "success", payload: newProduct });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

export default router;