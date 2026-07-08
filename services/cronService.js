const cron = require("node-cron");
const { generateDailyReport } = require("./reportService");
const { sendAttendanceMail } = require("./mailService");

cron.schedule("0 22 * * *", async () => {    
    try {

        console.log("Generating Daily Reports...");

        const today = new Date().toLocaleDateString("en-CA");

        const presentPdf = await generateDailyReport(today, "present");
        const absentPdf = await generateDailyReport(today, "absent");
        const problematicPdf = await generateDailyReport(today, "problematic");

        await sendAttendanceMail([
            presentPdf,
            absentPdf,
            problematicPdf
        ]);

        console.log("✅ Daily reports emailed successfully.");

    } catch (err) {
        console.error("❌ Cron Error:", err);
    }
});