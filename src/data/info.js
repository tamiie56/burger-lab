// Business settings. Values marked TODO are placeholders — confirm with Burger Lab.

export const info = {
  name: 'Burger Lab',
  tagline: 'Messy burgers since day one.',
  phone: '+880 1704-040370',
  phoneHref: 'tel:+8801704040370',
  whatsapp: '8801704040370', // TODO: confirm this number is on WhatsApp
  address: 'Ka 1/1, Jagannathpur, Bashundhara Road, Dhaka 1229',
  area: 'Bashundhara, Dhaka',
  landmark: 'Next to Jamuna Future Park',
  facebook: 'https://www.facebook.com/Burgerlabbd/',
  mapEmbed:
    'https://www.google.com/maps?q=Burger+Lab+Jagannathpur+Bashundhara+Road+Dhaka&output=embed',
  mapLink:
    'https://www.google.com/maps/search/?api=1&query=Burger+Lab+Bashundhara+Road+Dhaka',
  // TODO: replace with real opening hours (24h format). 0 = Sunday.
  hours: [
    { day: 0, open: '12:00', close: '23:00' },
    { day: 1, open: '12:00', close: '23:00' },
    { day: 2, open: '12:00', close: '23:00' },
    { day: 3, open: '12:00', close: '23:00' },
    { day: 4, open: '12:00', close: '23:00' },
    { day: 5, open: '12:00', close: '23:00' },
    { day: 6, open: '12:00', close: '23:00' },
  ],
  deliveryFee: 60, // TODO
  // Photos (Unsplash placeholders) — replace with real Burger Lab photos, e.g. '/images/hero.jpg'
  heroImage:
    'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=1000&q=80',
  signatureImage:
    'https://images.unsplash.com/photo-1777634659945-fae3d53ea1dd?auto=format&fit=crop&w=1000&q=80',
  aboutImage:
    'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=1000&q=80',
}

export const press = [
  {
    quote: 'The real crown in the jewel of Burger Lab is the Steak Inside.',
    source: 'The Daily Star',
  },
  {
    quote: 'The hot creamy chilli sauce that accompanies the fries is a true masterpiece.',
    source: 'The Daily Star',
  },
  {
    quote: 'If you can grab a seat at Burger Lab, thank your luck and get a burger.',
    source: 'The Daily Star',
  },
]
