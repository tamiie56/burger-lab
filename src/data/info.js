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
}

// ---------------------------------------------------------------------------
// Photos. These are Unsplash placeholders — replace with real Burger Lab photos
// by putting files in /public/images and using paths like '/images/hero-1.jpg'.
// ---------------------------------------------------------------------------
const u = (id, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const photos = {
  // Home hero: the photo that grows to fill the screen as you scroll
  hero: u('photo-1568901346375-23c9450c58cd', 2200),
  // Horizontal gallery on the home page
  strip: [
    { src: u('photo-1553979459-d2229ba7433b', 1200), caption: 'Big Bang', shape: 'tall' },
    { src: u('photo-1541592106381-b31e9677c0e5', 1200), caption: 'Lab Fries with creamy chilli sauce', shape: 'wide' },
    { src: u('photo-1607013251379-e6eecfffe234', 1200), caption: 'Cheese Mania', shape: 'square' },
    { src: u('photo-1530554764233-e79e16c91d08', 1200), caption: 'Everything that goes inside', shape: 'tall' },
    { src: u('photo-1763689389824-dd2cea2e5772', 1200), caption: 'Burger, fries and a cold drink', shape: 'wide' },
    { src: u('photo-1572490122747-3968b75cc699', 1000), caption: 'Shakes for the volcano sauce', shape: 'square' },
  ],
  // Page-header backgrounds. Photo, .gif or .mp4/.webm all work: drop your file in /public/images
  // and use a path like '/images/menu-bg.mp4'.
  heroes: {
    default: u('photo-1568901346375-23c9450c58cd', 2000),
    menu: u('photo-1568901346375-23c9450c58cd', 2000),
    about: u('photo-1530554764233-e79e16c91d08', 2000),
    contact: u('photo-1607013251379-e6eecfffe234', 2000),
  },
  about: [u('photo-1767065703793-7012f5fced19', 1400), u('photo-1655895176036-bf1a11326e5c', 1000)],
  contact: u('photo-1550547660-d9450f859349', 1400),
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
