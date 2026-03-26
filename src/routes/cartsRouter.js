import { Router } from 'express';
import cartModel from '../models/cartModel.js';
import productModel from '../models/productModel.js';
import ticketModel from '../models/ticketModel.js';
import passport from 'passport';
import { authorize } from '../middlewares/auth.js';

const router = Router();

router.post('/', async (req, res) => {
    try {
        const newCart = await cartModel.create({ products: [] });
        res.send({ status: "success", payload: newCart });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/:cid/product/:pid', passport.authenticate('jwt', { session: false }), authorize('user'), async (req, res) => {
    try {
        const cart = await cartModel.findById(req.params.cid);
        if (!cart) return res.status(404).send({ status: "error", error: "Cart not found" });

        const productIndex = cart.products.findIndex(p => p.product.toString() === req.params.pid);
        
        if (productIndex !== -1) {
            cart.products[productIndex].quantity += 1;
        } else {
            cart.products.push({ product: req.params.pid, quantity: 1 });
        }

        await cart.save();
        res.send({ status: "success", payload: cart });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/:cid/purchase', passport.authenticate('jwt', { session: false }), async (req, res) => {
    try {
        const cart = await cartModel.findById(req.params.cid).populate('products.product');
        if (!cart) return res.status(404).send({ status: "error", error: "Cart not found" });

        let totalAmount = 0;
        let outOfStock = [];

        for (const item of cart.products) {
            const productDB = await productModel.findById(item.product._id);
            
            if (productDB.stock >= item.quantity) {
                productDB.stock -= item.quantity;
                await productDB.save();
                totalAmount += (productDB.price * item.quantity);
            } else {
                outOfStock.push(item);
            }
        }

        if (totalAmount > 0) {
            const ticket = await ticketModel.create({
                code: `TICKET-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                amount: totalAmount,
                purchaser: req.user.email
            });

            cart.products = outOfStock;
            await cart.save();

            return res.send({ status: "success", ticket, failedProducts: outOfStock });
        } else {
            return res.status(400).send({ status: "error", error: "No products could be purchased (Out of stock)" });
        }

    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

export default router;