import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { subscribeNewsletter, type SubmissionResult } from '../services/storeBackend';
import { isValidEmail } from '../utils/format';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitting(true);
    const res = await subscribeNewsletter(email.trim());
    setSubmitting(false);
    setResult(res);
    if (res.submitted) setEmail('');
  };

  return (
    <section className="border-t border-[#DDD3C2] bg-[#F4EFE4]">
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
            Private Dispatches
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-[#0D0E10] sm:text-4xl">
            Stay Updated on Seasonal Releases &amp; Eid Editions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4F473A]">
            Subscribe for early access to new kurta releases, unstitched cotton volumes, and exclusive offers from Fashion &amp; Fashion.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="min-h-[46px] flex-1 border border-[#D4C7AF] bg-[#FFFFFF] px-4 text-sm text-[#0D0E10] placeholder:text-[#5A6068]/70 focus:border-[#856327] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] shrink-0 whitespace-nowrap bg-[#0F1B2D] px-7 text-xs font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#856327] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Subscribe'}
            </button>
          </form>

          {error && <p className="mt-2.5 text-xs text-[#856327]">{error}</p>}

          {result && (
            <div className="mx-auto mt-5 flex max-w-md items-start gap-2.5 border border-[#D4C7AF] bg-[#FFFFFF] p-3.5 text-left text-xs leading-relaxed text-[#4F473A]">
              {result.submitted ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
              )}
              <p>{result.message}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
