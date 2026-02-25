export interface QuotationPDFData {
  quoteId: number;
  truckNumber: string;
  model: string;
  insuranceType: string;
  premium: number;
  remarks: string;
  approvalDate: string;
}

export function generateQuotationPDF(data: QuotationPDFData): void {
  const { quoteId, truckNumber, model, insuranceType, premium, remarks, approvalDate } = data;

  // Build HTML content for the PDF
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Insurance Quotation - ${quoteId}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; color: #1a2744; background: #fff; }
    .header { background: #1a2744; color: white; padding: 24px 32px; }
    .header h1 { font-size: 22px; font-weight: bold; }
    .header p { font-size: 13px; color: #c9a227; margin-top: 4px; }
    .badge { display: inline-block; background: #c9a227; color: #1a2744; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-top: 8px; }
    .content { padding: 32px; }
    .section-title { font-size: 14px; font-weight: bold; color: #1a2744; text-transform: uppercase; letter-spacing: 1px; border-bottom: 2px solid #c9a227; padding-bottom: 6px; margin-bottom: 16px; margin-top: 24px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .field { margin-bottom: 12px; }
    .field-label { font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; }
    .field-value { font-size: 14px; color: #1a2744; font-weight: 500; margin-top: 2px; }
    .premium-box { background: #f0f9f0; border: 2px solid #22c55e; border-radius: 8px; padding: 16px; text-align: center; margin: 16px 0; }
    .premium-label { font-size: 12px; color: #6b7280; text-transform: uppercase; }
    .premium-value { font-size: 28px; font-weight: bold; color: #16a34a; margin-top: 4px; }
    .remarks-box { background: #f8f9fa; border-left: 4px solid #c9a227; padding: 12px 16px; border-radius: 0 4px 4px 0; }
    .footer { background: #f8f9fa; padding: 16px 32px; border-top: 1px solid #e5e7eb; text-align: center; }
    .footer p { font-size: 11px; color: #9ca3af; }
    .footer strong { color: #1a2744; }
    .status-approved { color: #16a34a; font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Oversear Consultech Private Limited</h1>
    <p>Truck Insurance Management Portal</p>
    <div class="badge">INSURANCE QUOTATION</div>
  </div>
  
  <div class="content">
    <div class="section-title">Quotation Details</div>
    <div class="grid">
      <div class="field">
        <div class="field-label">Quotation Number</div>
        <div class="field-value">QT-${String(quoteId).padStart(6, '0')}</div>
      </div>
      <div class="field">
        <div class="field-label">Status</div>
        <div class="field-value status-approved">✓ Approved</div>
      </div>
      <div class="field">
        <div class="field-label">Approval Date</div>
        <div class="field-value">${approvalDate}</div>
      </div>
      <div class="field">
        <div class="field-label">Insurance Type</div>
        <div class="field-value">${insuranceType}</div>
      </div>
    </div>

    <div class="section-title">Vehicle Information</div>
    <div class="grid">
      <div class="field">
        <div class="field-label">Truck Number</div>
        <div class="field-value">${truckNumber}</div>
      </div>
      <div class="field">
        <div class="field-label">Model</div>
        <div class="field-value">${model}</div>
      </div>
    </div>

    <div class="section-title">Premium Details</div>
    <div class="premium-box">
      <div class="premium-label">Approved Premium Amount</div>
      <div class="premium-value">₹${premium.toLocaleString('en-IN')}</div>
    </div>

    ${remarks ? `
    <div class="section-title">Remarks</div>
    <div class="remarks-box">
      <p style="font-size: 13px; color: #374151;">${remarks}</p>
    </div>
    ` : ''}

    <div class="section-title">Terms & Conditions</div>
    <p style="font-size: 12px; color: #6b7280; line-height: 1.6;">
      This quotation is valid for 30 days from the date of approval. The premium amount is subject to change based on final vehicle inspection and documentation verification. Please contact Oversear Consultech Private Limited for further assistance.
    </p>
  </div>

  <div class="footer">
    <p><strong>Oversear Consultech Private Limited</strong></p>
    <p>This is a computer-generated document. For queries, please contact our support team.</p>
    <p>Generated on: ${new Date().toLocaleString('en-IN')}</p>
  </div>
</body>
</html>
  `;

  // Open in new window and trigger print/save as PDF
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  }
}
