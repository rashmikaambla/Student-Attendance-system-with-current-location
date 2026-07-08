/**
 * services/reportService.js
 * -----------------------------------------------------------------------
 * Generates Attendance PDF Reports
 * -----------------------------------------------------------------------
 */

const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const {
  getAttendanceDetailsForDate,
  getPresentStudents,
  getAbsentStudents,
  getProblematicStudents
} = require('./adminService');

const REPORTS_DIR = path.join(__dirname, '..', 'reports');

/**
 * Create reports folder if it does not exist.
 */
function ensureReportsDir() {

  if (!fs.existsSync(REPORTS_DIR)) {

    fs.mkdirSync(REPORTS_DIR, {
      recursive: true
    });

  }

}

/**
 * Generate Attendance Report
 */
async function generateDailyReport(
  dateString,
  type = "registered"
) {

  ensureReportsDir();

  let rows;

  switch (type) {

    case "present":

      rows = await getPresentStudents(dateString);
      break;

    case "absent":

      rows = await getAbsentStudents(dateString);
      break;

    case "problematic":

      rows = await getProblematicStudents(dateString);
      break;

    default:

      rows = await getAttendanceDetailsForDate(dateString);
      break;

  }

  const filePath = path.join(
    REPORTS_DIR,
    `${type}-report-${dateString}.pdf`
  );

  return new Promise((resolve, reject) => {

    const doc = new PDFDocument({
      size: "A4",
      margin: 40
    });

    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // --------------------------------------------------
    // Header
    // --------------------------------------------------

    doc
      .font("Helvetica-Bold")
      .fontSize(18)
      .text(
        "Anand Agricultural University",
        {
          align: "center"
        }
      );

    doc
      .font("Helvetica")
      .fontSize(14)
      .text(
        `${type.toUpperCase()} Attendance Report`,
        {
          align: "center"
        }
      );

    doc
      .fontSize(11)
      .text(
        `Date : ${dateString}`,
        {
          align: "center"
        }
      );

    doc.moveDown(1.5);

    // --------------------------------------------------
    // Table Configuration
    // --------------------------------------------------
    const startX = doc.page.margins.left;

    let currentY = doc.y;

    const columnWidths = [
      110,
      90,
      95,
      70,
      90,
      70
    ];

    const headers = [
      "Student Name",
      "Reg. Number",
      "Mobile No.",
      "Time",
      "Status",
      "Fingerprint"
    ];

    const rowHeight = 22;

    /**
     * Draw One Table Row
     */
    function drawRow(values, isHeader = false) {

      let x = startX;

      doc
        .font(
          isHeader
            ? "Helvetica-Bold"
            : "Helvetica"
        )
        .fontSize(9);

      values.forEach((value, index) => {

        doc.text(
          String(value),
          x,
          currentY,
          {
            width: columnWidths[index],
            align: "left",
            ellipsis: true
          }
        );

        x += columnWidths[index];

      });

      currentY += rowHeight;

    }

    /**
     * Draw Header Row
     */
    function drawHeader() {

      const tableWidth =
        columnWidths.reduce(
          (a, b) => a + b,
          0
        );

      doc.save();

      doc
        .rect(
          startX,
          currentY - 4,
          tableWidth,
          rowHeight
        )
        .fill("#DDDDDD");

      doc.restore();

      doc.fillColor("#000000");

      drawRow(headers, true);

      doc
        .moveTo(startX, currentY)
        .lineTo(
          startX + tableWidth,
          currentY
        )
        .strokeColor("#999999")
        .stroke();

    }

    drawHeader();

    // --------------------------------------------------
    // Table Rows
    // --------------------------------------------------

    rows.forEach((row) => {

      if (
        currentY >
        doc.page.height -
          doc.page.margins.bottom -
          rowHeight
      ) {

        doc.addPage();

        currentY =
          doc.page.margins.top;

        drawHeader();

      }

      const device =
        row.fingerprintMatchPercentage != null
          ? `${row.fingerprintMatchPercentage}%`
          : "-";

      drawRow([

        row.name,

        row.registrationNumber,

        row.mobileNumber || "-",

        row.attendanceTime || "-",

        row.attendanceStatus,

        device

      ]);

    });

    // --------------------------------------------------
    // Footer
    // --------------------------------------------------
    doc.moveDown(2);

    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#666666")
      .text(
        `Generated on ${new Date().toLocaleString()}`,
        startX,
        doc.y
      );

    doc.end();

    stream.on(
      "finish",
      () => resolve(filePath)
    );

    stream.on(
      "error",
      reject
    );

  });

}

module.exports = {

  generateDailyReport

};