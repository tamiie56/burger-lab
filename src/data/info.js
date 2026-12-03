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
  // Hero slideshow — itemId links the slide to a menu item
  hero: [
    { src: u('photo-1777634659945-fae3d53ea1dd', 2000), itemId: 'steak-inside', name: 'Steak Inside', note: "The People's Champ" },
    { src: u('photo-1607013251379-e6eecfffe234', 2000), itemId: 'cheese-mania', name: 'Cheese Mania', note: 'Melted. Stretchy. Generous.' },
    { src: u('photo-1553979459-d2229ba7433b', 2000), itemId: 'big-bang', name: 'Big Bang', note: 'Seriously big.' },
    { src: u('photo-1541592106381-b31e9677c0e5', 2000), itemId: 'lab-fries', name: 'Lab Fries', note: 'With hot creamy chilli sauce' },
  ],
  intro: [u('photo-1551782450-a2132b4ba21d', 1000), u('photo-1630431341636-999a7e047f3b', 800)],
  signature: u('photo-1637710847214-f91d99669e18', 2000),
  gallery: [
    { src: u('photo-1530554764233-e79e16c91d08', 1000), alt: 'Deconstructed burger' },
    { src: u('photo-1763689389824-dd2cea2e5772', 1000), alt: 'Burger, fries and drinks on a tray' },
    { src: u('photo-1551782450-17144efb9c50', 1000), alt: 'Burger with fries and ketchup' },
    { src: u('photo-1615297928064-24977384d0da', 1000), alt: 'Burger on a wooden table' },
    { src: u('photo-1647705195905-671a25be159d', 1000), alt: 'Fries with dips' },
    { src: u('photo-1757834787931-ddd70f3379a5', 1000), alt: 'Juicy cheeseburger' },
  ],
  pages: {
    menu: u('photo-1763689389824-dd2cea2e5772', 2000),
    about: u('photo-1551782450-a2132b4ba21d', 2000),
    contact: u('photo-1550547660-d9450f859349', 2000),
    checkout: u('photo-1568901346375-23c9450c58cd', 2000),
  },
  about: [u('photo-1767065703793-7012f5fced19', 1200), u('photo-1655895176036-bf1a11326e5c', 900)],
  footer: u('photo-1572802419224-296b0aeee0d9', 2000),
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
