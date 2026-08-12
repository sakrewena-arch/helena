export type Lang = 'fr' | 'en';

export const translations: Record<string, { fr: string; en: string }> = {
  // Header
  'site.name': { fr: 'Helena Mimi', en: 'Helena Mimi' },
  'header.pending': { fr: 'En cours', en: 'Pending' },
  'header.connected': { fr: 'Connecté', en: 'Connected' },
  'header.login': { fr: 'Se connecter', en: 'Log in' },
  'header.register': { fr: "S'inscrire", en: 'Sign up' },

  // Welcome Popup
  'welcome.18': { fr: '18+', en: '18+' },
  'welcome.exclusive': { fr: 'Contenu exclusif', en: 'Exclusive content' },
  'welcome.title1': { fr: "Les contenus d'", en: "Helena Mimi's content" },
  'welcome.title2': { fr: 'sont 100% GRATUITS', en: 'is 100% FREE' },
  'welcome.text1': { fr: 'Je ne suis présente sur aucune plateforme privée.', en: "I'm not on any private platform." },
  'welcome.text2': { fr: 'Je partage gratuitement mes contenus.', en: 'I share my content for free.' },
  'welcome.text3': { fr: "Pour soutenir mon travail, créez un compte chez l'un de mes partenaires avec mon code promo.", en: "To support my work, create an account with one of my partners using my promo code." },
  'welcome.btn': { fr: "S'inscrire pour accéder à tout mes contenus exclusifs →", en: 'Sign up to access all my exclusive content →' },
  'welcome.confirm': { fr: 'En cliquant, vous confirmez avoir plus de 18 ans', en: 'By clicking, you confirm you are over 18' },

  // Login Popup
  'login.title': { fr: 'Se connecter', en: 'Log in' },
  'login.subtitle': { fr: 'Entrez les 4 derniers chiffres de votre ID Joueur', en: 'Enter the last 4 digits of your Player ID' },
  'login.ok': { fr: 'OK', en: 'OK' },
  'login.approved': { fr: 'Accès débloqué !', en: 'Access unlocked!' },
  'login.approved.text': { fr: 'Vous avez maintenant accès à tous les contenus.', en: 'You now have access to all content.' },
  'login.pending': { fr: 'Demande en cours', en: 'Request pending' },
  'login.pending.text': { fr: "Votre demande n'a pas encore été validée. Veuillez patienter.", en: 'Your request has not been validated yet. Please wait.' },
  'login.notfound': { fr: 'Aucune demande trouvée', en: 'No request found' },
  'login.notfound.text': { fr: "Vous n'avez pas encore fait de demande avec cet ID Joueur.", en: "You haven't made a request with this Player ID yet." },
  'login.notfound.btn': { fr: 'Faire une demande maintenant', en: 'Make a request now' },

  // Partner Choice
  'partner.title': { fr: 'Comment débloquer gratuitement tous les contenus ?', en: 'How to unlock all content for free?' },
  'partner.step1': { fr: 'Créez un compte sur 1xBet ou BetWinner avec le code promo H3L3NA', en: 'Create an account on 1xBet or BetWinner with promo code H3L3NA' },
  'partner.step2': { fr: "Faites une capture d'écran de votre inscription", en: 'Take a screenshot of your registration' },
  'partner.step3': { fr: 'Envoyez cette preuve via le formulaire', en: 'Send this proof via the form' },
  'partner.step4': { fr: 'Helena Mimi vérifie votre inscription', en: 'Helena Mimi verifies your registration' },
  'partner.step5': { fr: 'Votre accès est activé gratuitement !', en: 'Your access is activated for free!' },
  'partner.btn.submit': { fr: "J'ai déjà créé mon compte - Envoyer ma preuve", en: "I already created my account - Send my proof" },
  'partner.btn.register': { fr: "S'inscrire maintenant", en: 'Register now' },
  'partner.bonus.title': { fr: 'Avec le code promo H3L3NA', en: 'With promo code H3L3NA' },

  // Form
  'form.title': { fr: "Envoyer ma preuve d'inscription", en: 'Send my registration proof' },
  'form.firstname': { fr: 'Prénom', en: 'First name' },
  'form.lastname': { fr: 'Nom', en: 'Last name' },
  'form.country': { fr: 'Pays', en: 'Country' },
  'form.platform': { fr: 'Plateforme', en: 'Platform' },
  'form.playerid': { fr: 'ID Joueur (4 derniers chiffres)', en: 'Player ID (last 4 digits)' },
  'form.date': { fr: "Date d'inscription", en: 'Registration date' },
  'form.screenshot': { fr: "Captures d'écran", en: 'Screenshots' },
  'form.comment': { fr: 'Commentaire (optionnel)', en: 'Comment (optional)' },
  'form.submit': { fr: 'Envoyer ma preuve', en: 'Send my proof' },
  'form.sending': { fr: 'Envoi...', en: 'Sending...' },
  'form.select': { fr: 'Sélectionnez', en: 'Select' },

  // Success
  'success.thanks': { fr: 'Merci ❤️', en: 'Thank you ❤️' },
  'success.sent': { fr: 'Votre demande a bien été envoyée.', en: 'Your request has been sent.' },
  'success.text': { fr: 'Helena Mimi vérifiera personnellement votre inscription.\nLa validation prend moins de 48 heures.', en: 'Helena Mimi will personally verify your registration.\nValidation takes less than 48 hours.' },
  'success.btn': { fr: 'Compris', en: 'Got it' },

  // Access Popup
  'access.locked': { fr: 'Contenu verrouillé', en: 'Locked content' },
  'access.text': { fr: "Pour accéder gratuitement à tous les contenus, créez un compte chez l'un des partenaires avec le code promo", en: 'To access all content for free, create an account with one of the partners using promo code' },
  'access.btn1': { fr: 'Créer un compte sur 1xBet', en: 'Create account on 1xBet' },
  'access.btn2': { fr: 'Créer un compte sur BetWinner', en: 'Create account on BetWinner' },
  'access.already': { fr: "J'ai déjà créé mon compte", en: 'I already have an account' },

  // Gallery
  'gallery.empty': { fr: 'Aucune image pour le moment', en: 'No images yet' },
  'gallery.empty.sub': { fr: 'Les images apparaîtront ici quand Helena Mimi les publiera.', en: 'Images will appear here when Helena Mimi publishes them.' },
  'gallery.click': { fr: 'Cliquez pour débloquer', en: 'Click to unlock' },
  'gallery.18': { fr: 'Contenu réservé à un public adulte - Tous les contenus sont 100% gratuits', en: 'Adult content - All content is 100% free' },

  // Language
  'lang.fr': { fr: 'Français', en: 'French' },
  'lang.en': { fr: 'Anglais', en: 'English' },
  'lang.choose': { fr: 'Choisissez votre langue', en: 'Choose your language' },
};

export function t(key: string, lang: Lang): string {
  return translations[key]?.[lang] || key;
}