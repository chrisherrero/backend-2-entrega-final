import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import initializePassport from './config/passport.config.js';
import dotenv from 'dotenv';

import userRouter from './routes/userRouter.js';
import sessionsRouter from './routes/sessionsRouter.js';
import productsRouter from './routes/productsRouter.js';
import cartsRouter from './routes/cartsRouter.js';


dotenv.config();
const app = express();

mongoose.connect(process.env.MONGO_URL);

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser()); 
initializePassport();
app.use(passport.initialize());

app.use('/api/users', userRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter); 

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});