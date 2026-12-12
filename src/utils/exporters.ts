import { jsPDF } from 'jspdf';
import Papa from 'papaparse';

export function downloadCsvFile(
  filename: string,
  rows: Array<Record<string, string | number | boolean>>
): void {
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface PdfSection {
  heading: string;
  lines: string[];
}

export function downloadPdfReport(options: {
  filename: string;
  title: string;
  subtitle: string;
  generatedBy: string;
  sections: PdfSection[];
}): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  };

  // Header Banner
  doc.setFillColor(12, 16, 13);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(163, 255, 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('NEXUS — CYBER INTELLIGENCE COMMAND CENTER', margin, 36);

  doc.setTextColor(244, 247, 244);
  doc.setFontSize(12);
  doc.text(options.title, margin, 56);

  doc.setTextColor(137, 148, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `${options.subtitle} | Analyst: ${options.generatedBy} | ${new Date().toISOString()}`,
    margin,
    73
  );

  y = 114;

  // Disclaimer
  doc.setTextColor(90, 95, 92);
  doc.setFontSize(8.5);
  doc.text(
    'NOTICE: Report generated from NEXUS local client-side SOC simulation datasets.',
    margin,
    y
  );
  y += 20;

  options.sections.forEach((section) => {
    ensureSpace(44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(20, 26, 22);
    doc.text(section.heading, margin, y);
    y += 6;
    doc.setDrawColor(163, 255, 18);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(45, 52, 48);

    section.lines.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, pageWidth - margin * 2) as string[];
      wrapped.forEach((wLine) => {
        ensureSpace(15);
        doc.text(wLine, margin, y);
        y += 14;
      });
    });

    y += 10;
  });

  doc.save(options.filename);
}
