const PDFDocument = require('pdfkit');
const { generateQRCode } = require('./qrGenerator');

const generateQRCodesPDF = async (tables, restaurantName) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50
      });

      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Naslov
      doc.fontSize(24).text(restaurantName, { align: 'center' });
      doc.fontSize(14).text('QR Kodovi za Stolove', { align: 'center' });
      doc.moveDown(2);

      // Dimenzije za 2 QR koda po redu
      const qrSize = 200;
      const spacing = 50;
      const startX = 50;
      const colWidth = (doc.page.width - 100) / 2;

      let currentY = doc.y;
      let col = 0;

      for (const table of tables) {
        // Proveri da li treba nova strana
        if (currentY + qrSize + 50 > doc.page.height - 50) {
          doc.addPage();
          currentY = 50;
          col = 0;
        }

        const x = startX + col * colWidth;

        // Generiši QR kod
        const qrBuffer = await generateQRCode(table.token, { width: qrSize });

        // Dodaj QR kod
        doc.image(qrBuffer, x + (colWidth - qrSize) / 2, currentY, {
          width: qrSize,
          height: qrSize
        });

        // Dodaj broj stola ispod
        doc.fontSize(16).text(
          `Sto ${table.tableNumber}`,
          x,
          currentY + qrSize + 10,
          { width: colWidth, align: 'center' }
        );

        col++;
        if (col >= 2) {
          col = 0;
          currentY += qrSize + 60;
        }
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = {
  generateQRCodesPDF
};
