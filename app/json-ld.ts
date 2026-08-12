export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Helena Mimi',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://helenamimi.com',
    description:
      "Helena Mimi's exclusive content. 100% free.",
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `{search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function personJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Helena Mimi',
    description: 'Influencer sharing content for free.',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://helenamimi.com',
  };
}