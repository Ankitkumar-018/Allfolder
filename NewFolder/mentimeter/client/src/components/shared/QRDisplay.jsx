import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, RefreshCw, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function QRDisplay({ question, onRegenerate }) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const downloadQR = () => {
    const link = document.createElement('a');
    link.href = question.qrCode;
    link.download = `question-${question._id}-qr.png`;
    link.click();
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(question.accessUrl);
    setCopied(true);
    toast.success('Link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const regenerate = async () => {
    setLoading(true);
    try {
      const { data } = await api.post(`/questions/${question._id}/regenerate-qr`);
      onRegenerate?.(data.qrCode);
      toast.success('QR code regenerated');
    } catch {
      toast.error('Failed to regenerate QR');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4"
    >
      {question.qrCode ? (
        <div className="p-3 bg-white rounded-2xl shadow-lg shadow-brand-900/30">
          <img src={question.qrCode} alt="QR Code" className="w-48 h-48" />
        </div>
      ) : (
        <div className="w-48 h-48 bg-gray-800 rounded-2xl flex items-center justify-center text-gray-600 text-sm">
          No QR Generated
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={downloadQR} className="btn-ghost text-sm flex items-center gap-1.5" disabled={!question.qrCode}>
          <Download size={14} /> Download
        </button>
        <button onClick={copyLink} className="btn-ghost text-sm flex items-center gap-1.5">
          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy Link'}
        </button>
        <button onClick={regenerate} disabled={loading} className="btn-ghost text-sm flex items-center gap-1.5">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>
    </motion.div>
  );
}
