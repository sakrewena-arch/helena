import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms of Use of the Helena Mimi website.',
};

export default function TermsPage() {
  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-8 text-center">
            Terms of <span className="text-gradient">Use</span>
          </h1>
          <div className="glass rounded-3xl p-8 md:p-12 space-y-6 text-gray-300 leading-relaxed">
            <h2 className="text-xl font-semibold text-white">1. Acceptance of terms</h2>
            <p>By accessing this website, you accept these terms of use. If you do not accept these terms, please do not use this website.</p>

            <h2 className="text-xl font-semibold text-white">2. Access to content</h2>
            <p>Access to the website content is conditional upon creating an account with our partners (1xBet or BetWinner) using promo code H3L3NA and upon the validation of your registration by Helena Mimi.</p>

            <h2 className="text-xl font-semibold text-white">3. Use of content</h2>
            <p>The content on this website is protected by copyright. Any reproduction, distribution, or commercial use without authorization is prohibited.</p>

            <h2 className="text-xl font-semibold text-white">4. User conduct</h2>
            <p>Users agree not to use the website for illegal or unauthorized purposes. Any abuse or fraudulent use will result in the immediate removal of access.</p>

            <h2 className="text-xl font-semibold text-white">5. Changes to the terms</h2>
            <p>We reserve the right to modify these terms at any time. Changes take effect as soon as they are published on the website.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
