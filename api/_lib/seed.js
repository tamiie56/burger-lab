// Initial menu, loaded into the database the first time it is empty.
export const seed = {
  "categories": [
    {
      "id": "burgers",
      "name": "Burgers"
    },
    {
      "id": "sides",
      "name": "Sides"
    },
    {
      "id": "drinks",
      "name": "Drinks"
    }
  ],
  "addons": [
    {
      "id": "cheese",
      "name": "Extra cheese",
      "price": 40
    },
    {
      "id": "patty",
      "name": "Extra patty",
      "price": 120
    },
    {
      "id": "volcano",
      "name": "Extra volcano sauce",
      "price": 30
    },
    {
      "id": "jalapeno",
      "name": "Jalapeños",
      "price": 30
    }
  ],
  "items": [
    {
      "id": "steak-inside",
      "name": "Steak Inside",
      "category": "burgers",
      "description": "Two grilled chicken breast fillets dunked in BBQ sauce, finished with our house volcano sauce and a flood of cheese sauce.",
      "price": 390,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1761515397046-44035db91504?auto=format&fit=crop&w=900&q=75",
      "badge": "People's Champ",
      "spicy": 2,
      "popular": true,
      "addons": true
    },
    {
      "id": "radiation-hybrid",
      "name": "Radiation Hybrid",
      "category": "burgers",
      "description": "Our maximum-everything build. Stacked high, loaded with sauce, not for the faint-hearted.",
      "price": 420,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=900&q=75",
      "badge": "Loaded",
      "spicy": 2,
      "popular": true,
      "addons": true
    },
    {
      "id": "big-bang",
      "name": "Big Bang",
      "category": "burgers",
      "description": "A seriously big burger with balanced, distinct flavours in every bite.",
      "price": 350,
      "priceVerified": true,
      "image": "https://images.unsplash.com/photo-1776260699502-cdf0f9613bf6?auto=format&fit=crop&w=900&q=75",
      "spicy": 1,
      "popular": true,
      "addons": true
    },
    {
      "id": "cheese-mania",
      "name": "Cheese Mania",
      "category": "burgers",
      "description": "For the cheese-obsessed. Melted, stretchy and generous.",
      "price": 340,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1607013251379-e6eecfffe234?auto=format&fit=crop&w=900&q=75",
      "badge": "Fan favourite",
      "spicy": 0,
      "popular": true,
      "addons": true
    },
    {
      "id": "legacy",
      "name": "Burger Lab Legacy",
      "category": "burgers",
      "description": "The house classic that started it all.",
      "price": 290,
      "priceVerified": true,
      "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=75",
      "spicy": 1,
      "addons": true
    },
    {
      "id": "mushroom-cloud",
      "name": "Mushroom Cloud",
      "category": "burgers",
      "description": "Juicy patty topped with a heap of savoury sautéed mushrooms.",
      "price": 250,
      "priceVerified": true,
      "image": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=900&q=75",
      "spicy": 0,
      "addons": true
    },
    {
      "id": "spicy-flame-on",
      "name": "Spicy Flame On",
      "category": "burgers",
      "description": "Our hottest burger. Most people can't finish it — order at your own risk.",
      "price": 330,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1776260486895-a35357e2505b?auto=format&fit=crop&w=900&q=75",
      "badge": "Very hot",
      "spicy": 5,
      "addons": true
    },
    {
      "id": "prototype-2",
      "name": "Prototype II",
      "category": "burgers",
      "description": "The upgraded version of an old regular.",
      "price": 300,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1603064752734-4c48eff53d05?auto=format&fit=crop&w=900&q=75",
      "spicy": 1,
      "addons": true
    },
    {
      "id": "old-school",
      "name": "Old School",
      "category": "burgers",
      "description": "No gimmicks — a straight-up classic burger.",
      "price": 260,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1610440042657-612c34d95e9f?auto=format&fit=crop&w=900&q=75",
      "spicy": 0,
      "addons": true
    },
    {
      "id": "lab-fries",
      "name": "Lab Fries",
      "category": "sides",
      "description": "Super thin-cut fries served with our hot creamy chilli sauce.",
      "price": 120,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=75",
      "badge": "Must try",
      "spicy": 1,
      "popular": true
    },
    {
      "id": "loaded-fries",
      "name": "Pan Loaded Fries",
      "category": "sides",
      "description": "Fries buried under sauce, cheese and toppings.",
      "price": 250,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1647705195905-671a25be159d?auto=format&fit=crop&w=900&q=75",
      "spicy": 1
    },
    {
      "id": "fried-mushroom",
      "name": "Deep Fried Mushroom",
      "category": "sides",
      "description": "Crispy golden mushrooms with dip.",
      "price": 180,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1562967916-eb82221dfb92?auto=format&fit=crop&w=900&q=75",
      "spicy": 0
    },
    {
      "id": "dory-fish",
      "name": "Fried Dory Fish",
      "category": "sides",
      "description": "Crispy fried dory fillet.",
      "price": 280,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1625940951329-4e8d09f87692?auto=format&fit=crop&w=900&q=75",
      "spicy": 0
    },
    {
      "id": "shake",
      "name": "Chocolate Shake",
      "category": "drinks",
      "description": "Thick, cold and creamy — the best cure for volcano sauce.",
      "price": 220,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=75",
      "spicy": 0
    },
    {
      "id": "lemonade",
      "name": "Fresh Lemonade",
      "category": "drinks",
      "description": "Fresh, zesty and ice cold.",
      "price": 120,
      "priceVerified": false,
      "image": "https://images.unsplash.com/photo-1676159434854-2f7f860a18cd?auto=format&fit=crop&w=900&q=75",
      "spicy": 0
    }
  ]
}
