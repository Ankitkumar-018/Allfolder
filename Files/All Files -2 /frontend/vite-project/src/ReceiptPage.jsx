import React from 'react';
import { useParams } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import { saveAs } from 'file-saver';

// Use the correct worker URL
pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.10.377/pdf.worker.min.js';

function ReceiptPage() {
  const { id } = useParams();
  const pdfUrl = `http://localhost:3001/bill/${id}/pdf`;

  const downloadPDF = async () => {
    const response = await fetch(pdfUrl);
    const blob = await response.blob();
    saveAs(blob, `receipt-${id}.pdf`);
  };

  return (
    <div>
      <h2>Receipt #{id}</h2>

      {/* Download Button */}
      <button onClick={downloadPDF} style={{ marginBottom: '20px' }}>
        Download as PDF
      </button>

      {/* PDF Preview */}
      <div style={{ marginTop: '20px' }}>
        <Document file={pdfUrl}>
          <Page pageNumber={1} />
        </Document>
      </div>
    </div>
  );
}

export default ReceiptPage;
