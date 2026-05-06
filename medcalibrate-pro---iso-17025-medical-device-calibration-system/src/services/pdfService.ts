import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { CalibrationRecord, MedicalDevice, Customer } from '../types';
import { formatDate } from '../lib/utils';

export async function generateCertificate(
  record: CalibrationRecord,
  device: MedicalDevice,
  customer: Customer,
  certNumber: string
) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4
  const { width, height } = page.getSize();
  
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Header
  page.drawText('SERTIFIKAT KALIBRASI', {
    x: 180,
    y: height - 50,
    size: 20,
    font: boldFont,
    color: rgb(0, 0, 0.4),
  });

  page.drawText(`Nomor Sertifikat: ${certNumber}`, {
    x: 50,
    y: height - 80,
    size: 10,
    font,
  });

  // Customer Info
  page.drawText('IDENTITAS PELANGGAN', { x: 50, y: height - 120, size: 12, font: boldFont });
  page.drawText(`Nama: ${customer.name}`, { x: 50, y: height - 140, size: 10, font });
  page.drawText(`Alamat: ${customer.address}`, { x: 50, y: height - 155, size: 10, font });

  // Device Info
  page.drawText('IDENTITAS ALAT', { x: 300, y: height - 120, size: 12, font: boldFont });
  page.drawText(`Nama Alat: ${device.name}`, { x: 300, y: height - 140, size: 10, font });
  page.drawText(`Merk/Tipe: ${device.manufacturer} / ${device.model}`, { x: 300, y: height - 155, size: 10, font });
  page.drawText(`No. Seri: ${device.serialNumber}`, { x: 300, y: height - 170, size: 10, font });

  // Results table placeholder
  page.drawText('HASIL KALIBRASI', { x: 50, y: height - 220, size: 12, font: boldFont });
  let yPos = height - 240;
  page.drawText('Setting | Mean | Error | Correction', { x: 50, y: yPos, size: 10, font: boldFont });
  
  record.measurements.forEach((p) => {
    yPos -= 20;
    page.drawText(`${p.setting} | ${p.mean?.toFixed(2)} | ${p.error?.toFixed(2)} | ${p.correction?.toFixed(2)}`, {
      x: 50,
      y: yPos,
      size: 10,
      font,
    });
  });

  // Footer / Signatures
  page.drawText(`Tanggal Kalibrasi: ${formatDate(record.createdAt)}`, { x: 50, y: 100, size: 10, font });
  page.drawText('Diterbitkan oleh MedCalibrate Pro', { x: 50, y: 80, size: 8, font });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}
