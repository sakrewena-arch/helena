import { Metadata } from 'next';
import { Heart, Camera, Globe, Users } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About',
  description: 'Discover who Helena Mimi is and her vision of free content.',
};

export default function AboutPage() {
  return (
    <div className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-8 text-center">
            About <span className="text-gradient">Helena Mimi</span>
          </h1>

          <div className="glass rounded-3xl p-8 md:p-12 mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-rose-main/10 flex items-center justify-center">
                <Heart className="w-8 h-8 text-rose-main" />
              </div>
              <div>
                <h2 className="text-2xl font-serif font-bold text-white">My vision</h2>
                <p className="text-gray-400">100% free, 100% accessible</p>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed mb-4">
              My name is Helena Mimi, and I believe content should be
              accessible to everyone, without exception. That's why I chose not
              to be present on paid private platforms.
            </p>
            <p className="text-gray-300 leading-relaxed">
              All my content is and will remain 100% free. To support my
              work, all you need to do is create an account with one of my partners
              using promo code H3L3NA. It's my way of sharing while
              benefiting from mutual support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Camera, title: 'Exclusive content', desc: 'Professional quality photos and videos' },
              { icon: Globe, title: 'Accessible everywhere', desc: 'From any device, anywhere' },
              { icon: Users, title: 'Community', desc: 'A caring and growing community' },
            ].map((item, i) => (
              <div key={i} className="glass rounded-2xl p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-rose-main/10 flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-6 h-6 text-rose-main" />
                </div>
                <h3 className="text-white font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}