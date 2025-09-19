import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendVerificationEmail(to: string, code: string) {
  await transporter.sendMail({
    from: `"Farm App" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Verify your Farm account",
    html: `<h2>Your verification code is <b>${code}</b></h2>`,
  });
}
