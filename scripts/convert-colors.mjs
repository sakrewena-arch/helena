import { readFileSync, writeFileSync } from 'fs';

const files = [
  'components/AccessChecker.tsx',
  'components/gallery/GalleryPreview.tsx',
  'components/gallery/ImagePopup.tsx',
  'components/forms/SuccessPopup.tsx',
  'components/layout/Header.tsx',
  'components/layout/Footer.tsx',
  'app/suivi/page.tsx',
  'app/gallery/page.tsx',
  'app/about/page.tsx',
  'app/faq/page.tsx',
  'app/contact/page.tsx',
  'app/access/[token]/AccessGranted.tsx',
];

const replacements = [
  [/btn-gold/g, 'btn-rose'],
  [/gold-border-hover/g, 'rose-border-hover'],
  [/gold-border/g, 'rose-border'],
  [/glow-gold/g, 'glow-rose'],
  [/bg-gold\//g, 'bg-rose-main/'],
  [/text-gold\//g, 'text-rose-main/'],
  [/from-gold\//g, 'from-rose-main/'],
  [/to-gold\//g, 'to-rose-main/'],
  [/text-gold(?![a-z-])/g, 'text-rose-main'],
  [/border-gold\//g, 'border-rose-main/'],
  [/hover:bg-gold\//g, 'hover:bg-rose-main/'],
  [/hover:text-gold/g, 'hover:text-rose-main'],
];

for (const f of files) {
  try {
    let c = readFileSync(f, 'utf8');
    let original = c;
    for (const [search, replace] of replacements) {
      c = c.replace(search, replace);
    }
    if (c !== original) {
      writeFileSync(f, c);
      console.log('Updated: ' + f);
    }
  } catch (e) {
    console.log('Skipped: ' + f + ' (' + e.message + ')');
  }
}
console.log('Done');