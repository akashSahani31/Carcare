import React, { useState } from 'react';
import { MessageCircle, PhoneCall, Send, Bot, HelpCircle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { submitSupportTicket, trackBookingByCode } from '../lib/dataService';

const FAQS = [
  {
    q: 'How does transparent pricing work?',
    a: 'You see base service charges, estimated spare parts, labour, and 18% GST before confirming. If our mechanic discovers any extra wear during inspection, we always ask your approval first.',
  },
  {
    q: 'Can I book a car service without knowing technical terms?',
    a: 'Yes! Step 3 gives simple everyday choices like "Car will not start" or "AC not cooling properly", plus plain-language explanations on every service card.',
  },
  {
    q: 'Can I change the website language anytime?',
    a: 'Yes, use the language bar at the very top or the dropdown in the navigation bar to switch between English, Kannada, Hindi, Tamil, Telugu, and Malayalam instantly.',
  },
  {
    q: 'How do I reschedule or cancel my appointment?',
    a: 'Open "My Bookings" in the top bar. Each upcoming appointment has clear "Reschedule" and "Cancel Booking" buttons.',
  },
];

export default function SupportPage({ services }) {
  const { language, t } = useLanguage();
  const { user, profile } = useAuth();

  // Contact form
  const [name, setName] = useState(profile?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ticketSent, setTicketSent] = useState(false);

  // Chatbot
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! I am the CarCare Assistant. Ask me about services, prices, how to book, or enter a Booking ID (like CC-2026-1001) to check status.',
    },
  ]);

  const handleSendTicket = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    await submitSupportTicket({
      customer_id: user?.id || null,
      name,
      email,
      phone,
      subject: subject || 'Customer Inquiry',
      message,
      preferred_language: language,
    });
    setTicketSent(true);
    setSubject('');
    setMessage('');
  };

  const handleChat = async (e) => {
    e.preventDefault();
    const input = chatInput.trim();
    if (!input) return;
    setChatInput('');
    const nextMsgs = [...messages, { sender: 'user', text: input }];
    setMessages(nextMsgs);

    const lower = input.toLowerCase();
    let reply = '';

    // Check if user pasted a booking ID
    const codeMatch = input.match(/CC-\d{4}-\d+/i);
    if (codeMatch) {
      const found = await trackBookingByCode(codeMatch[0]);
      if (found) {
        reply = `Booking ${found.booking_code}: Status is "${found.status}", current repair stage is "${found.repair_stage}" at ${found.service_centre_name || 'your centre'}.`;
      } else {
        reply = t('track_not_found');
      }
    } else if (lower.includes('price') || lower.includes('cost') || lower.includes('charge')) {
      const list = services
        .slice(0, 5)
        .map((s) => `${t(`svc_names.${s.slug}`, s.name)}: ₹${s.base_price}`)
        .join(' | ');
      reply = `Starting prices: ${list}. Plus 18% GST. Extra repairs always require your approval!`;
    } else if (lower.includes('book') || lower.includes('slot')) {
      reply =
        'To book: Click "Book a Service", pick your car, select services, describe the issue simply, choose GPS/address, pick an open slot, and confirm to get your Booking ID.';
    } else if (lower.includes('emergency') || lower.includes('tow') || lower.includes('breakdown')) {
      reply =
        'For urgent breakdowns, flat tyres, or towing, click "Emergency" in the top bar or call 1800-120-2273 (24/7).';
    } else {
      reply =
        'I can help with service prices, booking steps, emergency help, or checking a Booking ID (e.g., CC-2026-1001). You can also click the WhatsApp Support button below!';
    }

    setMessages((prev) => [...prev, { sender: 'bot', text: reply }]);
  };

  return (
    <div className="container section">
      <div className="section-header">
        <h1>{t('support_title')}</h1>
        <p>{t('support_subtitle')}</p>
      </div>

      <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
        {/* Chatbot */}
        <div className="chatbot-box">
          <div className="chatbot-header">
            <Bot size={22} color="#FB923C" />
            <span>{t('chat_title')}</span>
          </div>
          <div className="chatbot-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-bubble ${m.sender}`}>
                {m.text}
              </div>
            ))}
          </div>
          <form className="chatbot-input-row" onSubmit={handleChat}>
            <input
              type="text"
              className="form-input"
              placeholder={t('chat_ph')}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <Send size={17} /> {t('chat_send')}
            </button>
          </form>
        </div>

        {/* Contact & WhatsApp */}
        <div className="card">
          <h2>{t('support_form_title')}</h2>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            <a
              href="https://wa.me/918041234500?text=Hello%20CarCare%20Support%2C%20I%20need%20help%20with%20my%20car%20service."
              target="_blank"
              rel="noreferrer"
              className="btn"
              style={{ background: '#16A34A', color: '#fff' }}
            >
              <MessageCircle size={19} /> {t('support_whatsapp')}
            </a>
            <a href="tel:18001202273" className="btn btn-outline">
              <PhoneCall size={18} /> 1800-120-2273
            </a>
          </div>

          {ticketSent && (
            <div className="alert alert-success">
              <CheckCircle2 size={20} />
              <span>Your message has been received. Our support team will contact you shortly!</span>
            </div>
          )}

          <form onSubmit={handleSendTicket}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">{t('auth_name')} *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('auth_phone')}</label>
                <input
                  type="tel"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">{t('auth_email')} *</label>
              <input
                type="email"
                required
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input
                type="text"
                className="form-input"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea
                required
                className="form-textarea"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Send size={18} /> {t('support_send')}
            </button>
          </form>
        </div>
      </div>

      {/* FAQs */}
      <div>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <HelpCircle size={24} color="#F97316" /> {t('faq_title')}
        </h2>
        <div className="grid-2">
          {FAQS.map((f, i) => (
            <div key={i} className="card">
              <h3>{f.q}</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
