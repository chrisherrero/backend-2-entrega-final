import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

console.log("Revisando credenciales de Mail:", process.env.MAILING_USER);

const transporter = nodemailer.createTransport({
    service: 'gmail',
    port: 587,
    auth: {
        user: process.env.MAILING_USER,
        pass: process.env.MAILING_PASSWORD
    }
});

export const sendResetPasswordEmail = async (email, token) => {
    const resetLink = `http://localhost:8080/api/sessions/reset-password?token=${token}`;

    const mailOptions = {
        from: `Ecommerce Coder <${process.env.MAILING_USER}>`,
        to: email,
        subject: 'Restablecer contraseña',
        html: `<h1>Link de recuperación</h1><a href="${resetLink}">Click acá</a>`
    };

    return await transporter.sendMail(mailOptions);
};