import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy of the Helena Mimi website.',
};

export default function PrivacyPage() {
  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-8 text-center">
            Privacy <span className="text-gradient">Policy</span>
          </h1>
          <div className="glass rounded-3xl p-8 md:p-12 space-y-6 text-gray-300 leading-relaxed">
            <h2 className="text-xl font-semibold text-white">1. Information we collect</h2>
            <p>We collect the information you provide directly, particularly when you fill out the registration validation form. This information includes your name, first name, email, phone, country, and details about your registration with our partners.</p>

            <h2 className="text-xl font-semibold text-white">2. How we use your information</h2>
            <p>The information collected is used solely to verify your registration with our partners and to grant you access to the content. We do not use your data for commercial purposes.</p>

            <h2 className="text-xl font-semibold text-white">3. Data protection</h2>
            <p>We implement appropriate security measures to protect your personal information against unauthorized access, modification, disclosure, or destruction.</p>

            <h2 className="text-xl font-semibold text-white">4. Cookies</h2>
            <p>Our website uses cookies only to remember your access to the content and improve your browsing experience. You can configure your browser to refuse cookies.</p>

            <h2 className="text-xl font-semibold text-white">5. Your rights</h2>
            <p>In accordance with applicable regulations, you have the right to access, rectify, and delete your personal data. To exercise these rights, contact us via the contact form.</p>

            <h2 className="text-xl font-semibold text-white">6. Contact</h2>
            <p>For any question regarding this privacy policy, you can contact us at: contact@helenamimi.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
