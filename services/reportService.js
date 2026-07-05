/**
 * services/reportService.js
 * -----------------------------------------------------------------------
 * Generates the daily attendance PDF report using pdfkit and writes it
 * to the /reports directory. This runs inside the Node app at request
 * time (not a build step), so pdfkit — a pure-JS PDF generation library
 * with no external binary dependency — is the right tool here.
 * -----------------------------------------------------------------------
 */

const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { getAttendanceDetailsForDate } = require('./adminService');

const REPORTS_DIR = path.join(__dirname, '..', 'reports');

function ensureReportsDir() {
  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }
}

/**
 * Generates a daily attendance report PDF for the given date
 * (YYYY-MM-DD) and returns the absolute file path once written.
 */
async function generateDailyReport(dateString) {
  ensureReportsDir();

  const rows = await getAttendanceDetailsForDate(dateString);
  const filePath = path.join(REPORTS_DIR, `attendance-report-${dateString}.pdf`);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // ---- Header ----
    doc
      .fontSize(18)
      .font('Helvetica-Bold')
      .text('Anand Agricultural University', { align: 'center' });
    doc
      .fontSize(14)
      .font('Helvetica')
      .text('Daily Attendance Report', { align: 'center' });
    doc.fontSize(11).text(`Date: ${dateString}`, { align: 'center' });
    doc.moveDown(1.5);

    // ---- Table setup ----
    const startX = doc.page.margins.left;
    let currentY = doc.y;
    const colWidths = [110, 90, 70, 90, 75, 75]; // must sum to <= usable width
    const headers = ['Student Name', 'Reg. Number', 'Time', 'Status', 'Campus', 'Device'];
    const rowHeight = 22;

    function drawRow(values, opts = {}) {
      const { isHeader = false } = opts;
      let x = startX;
      doc.font(isHeader ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);

      values.forEach((value, i) => {
        doc.text(String(value), x, currentY, {
          width: colWidths[i],
          align: 'left',
          ellipsis: true,
        });
        x += colWidths[i];
      });

      currentY += rowHeight;
    }

    function drawHeaderRow() {
      const tableWidth = colWidths.reduce((a, b) => a + b, 0);
      doc.save();
      doc.rect(startX, currentY - 4, tableWidth, rowHeight).fill('#dddddd');
      doc.restore();
      doc.fillColor('#000000');
      drawRow(headers, { isHeader: true });
      doc
        .moveTo(startX, currentY)
        .lineTo(startX + tableWidth, currentY)
        .strokeColor('#999999')
        .stroke();
    }

    drawHeaderRow();

    rows.forEach((row) => {
      // Page break if we're near the bottom margin.
      if (currentY > doc.page.height - doc.page.margins.bottom - rowHeight) {
        doc.addPage();
        currentY = doc.page.margins.top;
        drawHeaderRow();
      }

      const campusText =
        row.attendanceStatus === 'PRESENT' ? (row.insideCampus ? 'Inside' : 'Outside') : '-';
      const deviceText =
        row.fingerprintMatchPercentage !== null ? `${row.fingerprintMatchPercentage}%` : '-';

      drawRow([
        row.name,
        row.registrationNumber,
        row.attendanceTime,
        row.attendanceStatus,
        campusText,
        deviceText,
      ]);
    });

    // ---- Footer ----
    doc.moveDown(2);
    doc
      .fontSize(8)
      .fillColor('#666666')
      .text(`Generated on ${new Date().toLocaleString()}`, startX, doc.y, { align: 'left' });

    doc.end();

    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
}

module.exports = {
  generateDailyReport,
};
