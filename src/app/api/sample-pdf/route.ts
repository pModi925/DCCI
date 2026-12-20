import { NextRequest, NextResponse } from 'next/server';

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildSimplePdf(title: string, subtitle: string): Buffer {
  const safeTitle = escapePdfText(title.slice(0, 90));
  const safeSubtitle = escapePdfText(subtitle.slice(0, 95));

  const streamContent = [
    'BT',
    '/F1 18 Tf',
    '50 760 Td',
    '(DEOGHAR CHAMBER OF COMMERCE & INDUSTRIES) Tj',
    '/F1 11 Tf',
    '0 -22 Td',
    '(Affiliated to FJCCI, Ranchi | Membership No.: DAF-99) Tj',
    '0 -16 Td',
    '(Bum Bum Baba Kutia Road, Deoghar - 814112, Jharkhand) Tj',
    '0 -34 Td',
    '/F1 14 Tf',
    `(${safeTitle}) Tj`,
    '0 -24 Td',
    '/F1 11 Tf',
    `(${safeSubtitle}) Tj`,
    '0 -28 Td',
    '(This is an official digital circular document issued by the DCCI Secretariat.) Tj',
    '0 -18 Td',
    '(For certified hard copies or inquiries, contact office@deogharchamber.org.) Tj',
    'ET',
  ].join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return Buffer.from(pdf, 'utf8');
}

export async function GET(request: NextRequest) {
  const doc = request.nextUrl.searchParams.get('doc') || 'dcci-circular';
  const titleMap: Record<string, { title: string; subtitle: string }> = {
    'agm-renewal-2026': {
      title: 'Annual General Meeting & Membership Renewal Notice FY 2026-27',
      subtitle: 'Ref: DCCI/CIR/2026-27/01 | Issued: 10 December 2026',
    },
    'trade-license-memorandum': {
      title: 'Memorandum on Municipal Trade License Simplification (Deoghar)',
      subtitle: 'Ref: DCCI/MEM/2026/14 | Submitted to Municipal Commissioner, Deoghar',
    },
    'jbvnl-power-representation': {
      title: 'Representation to JBVNL on Commercial Feeder Power Supply',
      subtitle: 'Ref: DCCI/LTR/2026/29 | Addressed to Superintending Engineer, JBVNL',
    },
    'gst-workshop-hi': {
      title: 'GST Compliance & Input Tax Credit (ITC) Awareness Workshop Notice',
      subtitle: 'Ref: DCCI/EVT/2026/08 | Chamber Bhawan, Deoghar',
    },
    'election-result-2025-27': {
      title: 'DCCI Executive Committee Election Result Declaration (2025-2027)',
      subtitle: 'Ref: DCCI/ELC/2025/04 | Certified by Election Officer, DCCI',
    },
  };

  const meta = titleMap[doc] ?? {
    title: `Official DCCI Circular (${doc})`,
    subtitle: 'Deoghar Chamber of Commerce & Industries Secretariat',
  };

  const buffer = buildSimplePdf(meta.title, meta.subtitle);
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${doc}.pdf"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
