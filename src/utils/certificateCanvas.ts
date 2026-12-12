export interface CertificateData {
  participantName: string;
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  gradeLabel: string;
  issueDate: string;
  verificationId: string;
}

export function renderCertificateToCanvas(
  canvas: HTMLCanvasElement,
  data: CertificateData
): void {
  const width = 1600;
  const height = 1130;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep slate editorial background
  ctx.fillStyle = '#0B1120';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural corner grid highlight
  const grad = ctx.createRadialGradient(width / 2, 220, 40, width / 2, 300, 820);
  grad.addColorStop(0, 'rgba(14, 165, 233, 0.14)');
  grad.addColorStop(1, 'rgba(11, 17, 32, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer ceremonial border
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  // Inner refined frame
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(68, 68, width - 136, height - 136);

  // Corner accents
  const corners = [
    [48, 48, 1, 1],
    [width - 48, 48, -1, 1],
    [48, height - 48, 1, -1],
    [width - 48, height - 48, -1, -1],
  ];
  ctx.strokeStyle = '#0EA5E9';
  ctx.lineWidth = 6;
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 42);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 42, cy);
    ctx.stroke();
  }

  // Emblem shield icon at top center
  ctx.save();
  ctx.translate(width / 2, 162);
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(42, -32);
  ctx.lineTo(42, 4);
  ctx.bezierCurveTo(42, 32, 20, 50, 0, 58);
  ctx.bezierCurveTo(-20, 50, -42, 32, -42, 4);
  ctx.lineTo(-42, -32);
  ctx.closePath();
  ctx.fillStyle = '#131C31';
  ctx.fill();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Checkmark inside shield
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.lineTo(-3, 17);
  ctx.lineTo(20, -10);
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  // Header brand
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38BDF8';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CYBER SHIELD  ·  DETECT. EDUCATE. PROTECT.', width / 2, 265);

  // Main certificate title
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 58px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Digital Cyber Awareness Certificate', width / 2, 345);

  // Subtitle
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 26px "Public Sans", sans-serif';
  ctx.fillText('This certifies that', width / 2, 420);

  // Participant name
  const displayName = data.participantName.trim() || 'Cyber Shield Participant';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 66px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(displayName.slice(0, 36), width / 2, 510);

  // Subtle horizontal rule under name
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 280, 540);
  ctx.lineTo(width / 2 + 280, 540);
  ctx.stroke();

  // Achievement prose
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '400 26px "Public Sans", sans-serif';
  ctx.fillText(
    'has completed the 6-Domain Cybersecurity Awareness Assessment covering Phishing Defense,',
    width / 2,
    605
  );
  ctx.fillText(
    'Digital Arrest Scams, Android App Permissions, UPI Safety, 2FA, and Social Engineering.',
    width / 2,
    645
  );

  // Score highlight band
  ctx.fillStyle = '#131C31';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 360, 695, 720, 110, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38BDF8';
  ctx.font = '700 40px "JetBrains Mono", monospace';
  ctx.fillText(
    `Score: ${data.correctCount} / ${data.totalQuestions} (${data.percentage}%)`,
    width / 2,
    746
  );

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 22px "Public Sans", sans-serif';
  ctx.fillText(`Standing: ${data.gradeLabel}`, width / 2, 784);

  // Metadata row: Date + Verification ID
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 20px "Public Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ISSUE DATE', 150, 888);
  ctx.fillStyle = '#F1F5F9';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(data.issueDate, 150, 922);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 20px "Public Sans", sans-serif';
  ctx.fillText('VERIFICATION ID', width - 150, 888);
  ctx.fillStyle = '#38BDF8';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(data.verificationId, width - 150, 922);

  // Divider above credits
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(140, 968);
  ctx.lineTo(width - 140, 968);
  ctx.stroke();

  // Footer credits
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 21px "Public Sans", sans-serif';
  ctx.fillText(
    'Cyber Shield — Detect. Educate. Protect. | Community Project by Simon Burne, Vinay L U, Rohan R, and Sarvesh Chinchali',
    width / 2,
    1018
  );
  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px "Public Sans", sans-serif';
  ctx.fillText(
    'Emergency Indian Cyber Crime Helpline: Dial 1930  |  cybercrime.gov.in',
    width / 2,
    1052
  );
}

export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string): void {
  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = filename;
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    }, 'image/png');
    return;
  }

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
