import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, Store } from 'lucide-react';
import {
  CardamomPod,
  CurryLeafSprig,
  DriedRedChilli,
  StarAnise,
} from '../components/FloatingIngredients';
import { AppRoute } from '../components/Navbar';

interface ContactPageProps {
  onNavigate: (route: AppRoute, hash?: string) => void;
}

const INQUIRY_TOPICS = [
  'Pre-Order & Pickup Slot Help',
  'Large Family / Group Pre-Order',
  'Dietary & Allergen Question',
  'Feedback on Recent Pickup',
];

export function ContactPage({ onNavigate }: ContactPageProps) {
  const prefersReduced = useReducedMotion();

  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!phoneOrEmail.trim()) {
      setErrorMsg('Please enter your phone number or email address so we can reply.');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('Please write a brief message for our kitchen team.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="relative overflow-hidden max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="pointer-events-none hidden lg:block absolute top-10 -left-10 w-24 opacity-85 drop-shadow-[0_12px_16px_rgba(28,25,23,0.16)]" aria-hidden="true">
        <CurryLeafSprig />
      </div>
      <div className="pointer-events-none hidden lg:block absolute top-24 -right-6 w-20 opacity-85 drop-shadow-[0_10px_14px_rgba(28,25,23,0.16)]" aria-hidden="true">
        <DriedRedChilli className="rotate-12" />
      </div>
      <div className="pointer-events-none hidden lg:block absolute bottom-20 -right-4 w-16 opacity-80" aria-hidden="true">
        <StarAnise />
      </div>
      <div className="pointer-events-none hidden lg:block absolute bottom-28 -left-6 w-14 opacity-80" aria-hidden="true">
        <CardamomPod />
      </div>

      {/* Header */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-2xl mb-12"
      >
        <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-2">
          Pickup Counter & Kitchen Support · Mylapore, Chennai
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.06] text-[#1C1917] text-balance">
          Contact Our Kitchen Counter
        </h1>
        <p className="mt-3 text-base text-[#57534E] leading-relaxed">
          Have a question about an upcoming pickup slot, allergen details, or planning a larger family tiffin pre-order? Reach out directly to our counter team.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT COLUMN */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-6 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                Restaurant & Pickup Desk
              </h2>
              <p className="mt-1 text-xs text-[#57534E]">
                Express Counter Pickup Only · No Delivery
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D95D1E] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#1C1917]">Pickup Address</div>
                  <div className="text-[#57534E] mt-0.5 leading-relaxed">
                    42 Cathedral Garden Road, Mylapore, Chennai, Tamil Nadu 600004
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#D95D1E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#1C1917]">Counter Phone</div>
                  <div className="text-[#57534E] mt-0.5 tabular-nums">+91 44 2811 4920</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#D95D1E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#1C1917]">Email</div>
                  <div className="text-[#57534E] mt-0.5">counter@kaverikitchen.in</div>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#1C1917]/10">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E4D33] mb-3">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fresh Preparation Windows</span>
              </div>
              <dl className="space-y-2 text-sm tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-[#57534E]">Breakfast</dt>
                  <dd className="font-medium text-[#1C1917]">7:00 AM – 10:30 AM</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#57534E]">Lunch</dt>
                  <dd className="font-medium text-[#1C1917]">12:00 PM – 3:00 PM</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#57534E]">Dinner</dt>
                  <dd className="font-medium text-[#1C1917]">7:00 PM – 10:00 PM</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="bg-[#F2ECE1] rounded-xl border border-[#1C1917]/10 p-5 flex items-start gap-3.5">
            <Store className="w-5 h-5 text-[#1E4D33] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#1C1917]">
                Already placed a pre-order?
              </h3>
              <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                Check real-time preparation progress or look up your pickup slot using your Order ID.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/order')}
                className="mt-2.5 text-xs font-semibold text-[#D95D1E] hover:underline cursor-pointer"
              >
                Go to Order Status →
              </button>
            </div>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Inquiry Form */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 bg-[#FBF9F5] rounded-xl border border-[#1C1917]/10 p-6 sm:p-8"
        >
          {submitted ? (
            <div className="py-10 text-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-full bg-[#1E4D33] text-white flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
                Message Received
              </h2>
              <p className="mt-2.5 text-sm text-[#57534E] leading-relaxed">
                Thank you, <strong className="text-[#1C1917]">{name}</strong>. Our counter coordinator has received your inquiry regarding{' '}
                <strong className="text-[#1C1917]">{topic}</strong> and will reach back at{' '}
                <span className="text-[#1C1917] font-medium">{phoneOrEmail}</span> shortly.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="px-4 py-2.5 text-xs font-semibold text-[#1C1917] bg-[#F2ECE1] hover:bg-[#E7DFD1] rounded-lg transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/pre-order')}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors cursor-pointer"
                >
                  Back to Pre-Order
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                  Send a Note to Our Team
                </h2>
                <p className="mt-1 text-sm text-[#57534E]">
                  We respond quickly during Breakfast, Lunch, and Dinner preparation hours.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Meenakshi Sundaram"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1C1917]/15 rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#D95D1E]"
                  />
                </div>

                <div>
                  <label htmlFor="contact-reply" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                    Phone Number or Email
                  </label>
                  <input
                    id="contact-reply"
                    type="text"
                    value={phoneOrEmail}
                    onChange={(e) => setPhoneOrEmail(e.target.value)}
                    placeholder="+91 98400 12345 or email"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1C1917]/15 rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#D95D1E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-2">
                  Topic
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {INQUIRY_TOPICS.map((t) => {
                    const active = topic === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopic(t)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1E4D33] text-white border-[#1E4D33]'
                            : 'bg-white text-[#1C1917] border-[#1C1917]/12 hover:border-[#D95D1E]/50'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your pickup timing, group size, or dietary preferences..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1C1917]/15 rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#D95D1E]"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                  {errorMsg}
                </p>
              )}

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-xs text-[#57534E]">
                  Counter team replies within 15 minutes during service hours.
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
