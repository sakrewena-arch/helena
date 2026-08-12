import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently asked questions about Helena Mimi and content access.',
};

const faqs = [
  {
    q: 'How can I access the content for free?',
    a: 'Simply create an account on 1xBet or BetWinner with promo code H3L3NA, send us a screenshot of your registration via the form, and Helena Mimi will verify your registration within 48 hours.',
  },
  {
    q: 'Is the content really free?',
    a: 'Yes, 100%! I am not present on any paid private platform. All my content is free. The only "cost" is creating an account with my partners, which also gives you access to their exclusive benefits.',
  },
  {
    q: 'What should I do after creating my partner account?',
    a: 'Take a screenshot of your registration, then fill out the form on this page with your information and the screenshot. Helena Mimi will verify and activate your access.',
  },
  {
    q: 'How long does verification take?',
    a: 'Verification usually takes less than 48 hours. You will be contacted by email as soon as your access is activated.',
  },
  {
    q: 'Can I use the same account for multiple accesses?',
    a: 'Each registration gives you a single access. If you want to share, each person must create their own partner account.',
  },
  {
    q: 'What should I do if I have a technical issue?',
    a: 'Use the contact form or send an email to contact@helenamimi.com. We will get back to you as soon as possible.',
  },
];

export default function FAQPage() {
  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-center">
            <span className="text-gradient">FAQ</span>
          </h1>
          <p className="text-gray-400 text-center mb-12">
            Frequently asked questions
          </p>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details
                key={index}
                className="glass rounded-2xl overflow-hidden group"
              >
                <summary className="px-6 py-4 cursor-pointer text-white font-medium hover:text-rose-main transition-colors list-none flex items-center justify-between">
                  {faq.q}
                  <span className="text-rose-main group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <div className="px-6 pb-4">
                  <p className="text-gray-400 leading-relaxed">{faq.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}