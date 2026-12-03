import { Mail, Send, X } from 'lucide-react';
import { useState } from 'react';
import { resumeAPI } from '../services/api';

export default function EmailResumeModal({ resume, isOpen, onClose, onSuccess, onError }) {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [subject, setSubject] = useState(
    resume?.personalInfo?.fullName
      ? `Resume: ${resume.personalInfo.fullName}${resume.personalInfo.jobTitle ? ` — ${resume.personalInfo.jobTitle}` : ''}`
      : 'Resume Submission'
  );
  const [customMessage, setCustomMessage] = useState(
    'Hello,\n\nPlease find my resume details below for your review.\n\nBest regards,'
  );
  const [sending, setSending] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!recipientEmail.trim()) {
      onError('Please enter a recipient email address.');
      return;
    }

    setSending(true);
    try {
      const { data } = await resumeAPI.email(resume.id, {
        recipientEmail: recipientEmail.trim(),
        subject: subject.trim(),
        customMessage: customMessage.trim(),
      });
      onSuccess(data.message || 'Resume sent successfully.');
      onClose();
    } catch (err) {
      onError(err?.response?.data?.message || 'Could not send resume email.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      className="print:hidden fixed inset-0 z-50 bg-[#1F2430]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-title"
    >
      <div className="bg-white border border-[#B1BACB]/60 rounded-xl shadow-xl max-w-lg w-full p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-[#FFE9EC] pb-4">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-[#3B4559]" aria-hidden="true" />
            <div>
              <h2 id="email-modal-title" className="font-display text-base font-bold text-[#1F2430]">
                Email Resume
              </h2>
              <p className="text-xs text-[#566074] mt-0.5">
                Send formatted summary and full details of "{resume?.title}"
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-[#6E778B] hover:text-[#1F2430] p-1 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="recipient-email" className="block text-xs font-semibold text-[#3B4559]">
              Recipient Email
            </label>
            <input
              id="recipient-email"
              type="email"
              required
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="hiring.manager@company.com"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] placeholder:text-[#8892A4] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email-subject" className="block text-xs font-semibold text-[#3B4559]">
              Subject
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="custom-message" className="block text-xs font-semibold text-[#3B4559]">
              Cover Note (Optional)
            </label>
            <textarea
              id="custom-message"
              rows={4}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#B1BACB]/70 rounded-lg text-[#1F2430] focus:outline-none focus:border-[#3B4559] focus:ring-2 focus:ring-[#B1BACB]/40 resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#1F2430] bg-[#FFE9EC] hover:bg-[#FAD6DC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#3B4559] hover:bg-[#2C3445] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sending ? 'Sending...' : 'Send Resume'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
