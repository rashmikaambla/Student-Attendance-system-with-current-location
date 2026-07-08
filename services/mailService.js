const nodemailer = require("nodemailer");
const path = require("path");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD
    }
});

async function sendAttendanceMail(pdfFiles) {

    const attachments = pdfFiles.map(file => ({
        filename: path.basename(file),
        path: file
    }));

    try {

        const today = new Date().toLocaleString("en-IN");

        await transporter.sendMail({
            from: process.env.EMAIL,
            to: process.env.RECTOR_EMAIL,
            subject: `Daily Attendance Report - ${today}`,
            text: "Please find attached today's attendance reports.",
            attachments
        });

        console.log("✅ Attendance report email sent successfully.");

    } catch (err) {

        console.error("❌ Failed to send email:", err);

    }

}

module.exports = { sendAttendanceMail };