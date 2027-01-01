import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Settings2,
} from 'lucide-react';
import { submitContactMessage, type SubmissionResult } from '../services/storeBackend';
import type { BrandConfig } from '../types';
import { buildWhatsAppUrl, isValidEmail, isValidPakistanPhone } from '../utils/format';

interface ContactViewProps {
  brand: BrandConfig;
  onOpenAdmin: () => void;
}

interface ContactErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

export function ContactView({ brand, onOpenAdmin }: ContactViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.';
    if (phone.trim() && !isValidPakistanPhone(phone)) {
      next.phone = 'Enter a valid Pakistani phone number.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please enter at least 10 characters.';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const res = await submitContactMessage({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      message: message.trim(),
    });
    setSubmitting(false);
    setResult(res);

    if (res.submitted) {
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    }
  };

  const formattedInquiry = [
    `Assalam-o-Alaikum ${brand.name},`,
    `Name: ${name || '(Your Name)'}`,
    `Email: ${email || '(Your Email)'}`,
    ...(phone ? [`Phone: ${phone}`] : []),
    '',
    message || "I would like to inquire about your men's collection.",
  ].join('\n');

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8 lg:py-24">
      <div className="max-w-2xl border-b border-[#DDD3C2] pb-8">
        <p className="text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
          Get in Touch
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#0D0E10] sm:text-5xl">
          Contact Us
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#5A6068]">
          Reach out for sizing assistance, unstitched fabric lengths, bulk orders, or store availability from our head office in {brand.headOffice}.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="border border-[#DDD3C2] bg-[#FFFFFF] p-7">
            <h2 className="font-display text-2xl font-bold text-[#0D0E10]">
              Head Office &amp; Support
            </h2>

            <ul className="mt-6 space-y-5 text-sm text-[#1F242A]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
                <div>
                  <p className="font-semibold text-[#0D0E10]">Head Office Address</p>
                  <p className="mt-0.5 text-[#5A6068]">{brand.headOffice}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
                <div>
                  <p className="font-semibold text-[#0D0E10]">Business Hours</p>
                  <p className="mt-0.5 text-[#5A6068]">{brand.businessHours}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
                <div>
                  <p className="font-semibold text-[#0D0E10]">Email</p>
                  <p className="mt-0.5 text-[#5A6068]">{brand.contactEmail}</p>
                  {brand.isEmailPlaceholder && (
                    <p className="mt-0.5 text-[11px] text-[#856327]">Editable placeholder email</p>
                  )}
                </div>
              </li>
            </ul>

            <div className="mt-8 border-t border-[#ECE5D8] pt-6">
              <a
                href={buildWhatsAppUrl(brand.whatsappNumber, formattedInquiry)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#0F1B2D] px-5 text-xs font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#856327]"
              >
                <MessageCircle className="h-4 w-4 text-[#B89352]" />
                <span>Chat on WhatsApp</span>
              </a>
              <p className="mt-2.5 text-center text-xs text-[#5A6068]">{brand.whatsappDisplay}</p>

              <button
                type="button"
                onClick={onOpenAdmin}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-[#DDD3C2] py-2.5 text-xs font-medium text-[#4F555C] transition-colors hover:border-[#0F1B2D] hover:text-[#0D0E10]"
              >
                <Settings2 className="h-3.5 w-3.5" />
                <span>Edit WhatsApp &amp; Contact in Admin</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="border border-[#DDD3C2] bg-[#FFFFFF] p-6 sm:p-8"
          >
            <h2 className="font-display text-2xl font-bold text-[#0D0E10]">Send a Message</h2>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#0D0E10]">
                  Customer Name <span className="text-[#856327]">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.name && <p className="mt-1 text-xs text-[#856327]">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-[#0D0E10]">
                  Email Address <span className="text-[#856327]">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-[#856327]">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-xs font-medium text-[#0D0E10]">
                  Phone Number
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-[#856327]">{errors.phone}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#0D0E10]">
                  Message <span className="text-[#856327]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we assist you?"
                  className="mt-1.5 w-full border border-[#DDD3C2] bg-[#FAF8F4] p-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.message && <p className="mt-1 text-xs text-[#856327]">{errors.message}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 min-h-[46px] w-full bg-[#0F1B2D] px-8 text-xs font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#856327] disabled:opacity-60 sm:w-auto"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>

            {result && (
              <div
                className={`mt-6 flex items-start gap-2.5 border p-4 text-xs leading-relaxed ${
                  result.submitted
                    ? 'border-[#B89352] bg-[#F4EFE4] text-[#0D0E10]'
                    : 'border-[#DDD3C2] bg-[#FAF8F4] text-[#4F555C]'
                }`}
              >
                {result.submitted ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
                )}
                <p>{result.message}</p>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
