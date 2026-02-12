/* ═══════════════════════════════════════════════════════
   PDF Brief Generator — Client-side project PDF export
   ═══════════════════════════════════════════════════════ */

import { jsPDF } from 'jspdf';

export function generateProjectPDF(project) {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    let y = 20;

    // ── Header ──
    doc.setFillColor(10, 17, 40); // --bg-primary
    doc.rect(0, 0, pageW, 38, 'F');

    doc.setTextColor(248, 249, 250); // --text-primary
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('TECHNICAL BRIEF', 20, y);

    y += 10;
    doc.setFontSize(20);
    doc.text(project.title, 20, y);

    y += 8;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(136, 146, 166); // --text-muted
    doc.text(project.category, 20, y);

    // Status badge
    const statusColors = {
        production: [0, 200, 83],
        research: [124, 77, 255],
        academic: [255, 149, 0],
    };
    const statusColor = statusColors[project.status] || [136, 146, 166];
    doc.setFillColor(...statusColor);
    const statusText = project.status.charAt(0).toUpperCase() + project.status.slice(1);
    const statusW = doc.getTextWidth(statusText) + 8;
    doc.roundedRect(pageW - 20 - statusW, y - 5, statusW, 7, 1, 1, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.text(statusText, pageW - 20 - statusW + 4, y);

    // ── Body ──
    y = 50;

    // Tagline
    doc.setTextColor(30, 37, 54);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.text(project.tagline, 20, y);

    // Description
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(55, 65, 81);
    const descLines = doc.splitTextToSize(project.description, pageW - 40);
    doc.text(descLines, 20, y);
    y += descLines.length * 5 + 10;

    // ── Tech Stack ──
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(10, 17, 40);
    doc.text('TECHNOLOGY STACK', 20, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(55, 65, 81);

    let techX = 20;
    project.tech.forEach((t) => {
        const tw = doc.getTextWidth(t) + 8;
        if (techX + tw > pageW - 20) {
            techX = 20;
            y += 9;
        }
        // Tag background
        doc.setFillColor(0, 102, 255, 0.08);
        doc.roundedRect(techX, y - 4, tw, 7, 1, 1, 'F');
        doc.setDrawColor(0, 102, 255);
        doc.setLineWidth(0.2);
        doc.roundedRect(techX, y - 4, tw, 7, 1, 1, 'S');

        doc.setTextColor(0, 102, 255);
        doc.text(t, techX + 4, y);
        techX += tw + 4;
    });

    // ── Links ──
    y += 20;
    doc.setTextColor(10, 17, 40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('LINKS', 20, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 102, 255);
    if (project.github && project.github !== '#') {
        doc.textWithLink('GitHub Repository', 20, y, { url: project.github });
        y += 6;
    }
    if (project.link && project.link !== '#') {
        doc.textWithLink('Live Demo', 20, y, { url: project.link });
        y += 6;
    }

    // ── Footer ──
    const footerY = doc.internal.pageSize.getHeight() - 15;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(20, footerY - 5, pageW - 20, footerY - 5);

    doc.setFontSize(7);
    doc.setTextColor(136, 146, 166);
    doc.setFont('helvetica', 'normal');
    const date = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
    doc.text(`Portfolio of Nitin Grandhi — Generated ${date}`, 20, footerY);
    doc.text('nitingrandhi.dev', pageW - 20, footerY, { align: 'right' });

    // Save
    const filename = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-brief.pdf`;
    doc.save(filename);
}
