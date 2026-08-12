import { z } from 'zod';

export const validationFormSchema = z.object({
  first_name: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  last_name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  country: z.string().min(2, 'Veuillez sélectionner un pays'),
  platform: z.enum(['1xbet', 'betwinner'], {
    required_error: 'Veuillez sélectionner une plateforme',
  }),
  player_id: z.string().length(4, 'Les 4 derniers chiffres de votre ID joueur'),
  registration_date: z.string().min(1, 'Date requise'),
  comment: z.string().optional(),
});

export type ValidationFormValues = z.infer<typeof validationFormSchema>;

export const galleryImageSchema = z.object({
  title: z.string().min(2, 'Le titre doit contenir au moins 2 caractères'),
  description: z.string().min(5, 'La description doit contenir au moins 5 caractères'),
  category_id: z.string().uuid('Catégorie invalide'),
  date: z.string().min(1, 'Date requise'),
  visible: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export type GalleryImageValues = z.infer<typeof galleryImageSchema>;

export const categorySchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
});

export type CategoryValues = z.infer<typeof categorySchema>;

export const partnerLinkSchema = z.object({
  platform: z.string().min(2),
  url: z.string().url('URL invalide'),
  promo_code: z.string().min(2, 'Code promo requis'),
});

export type PartnerLinkValues = z.infer<typeof partnerLinkSchema>;

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Mot de passe trop court'),
});

export type LoginValues = z.infer<typeof loginSchema>;