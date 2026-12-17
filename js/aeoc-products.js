/* =========================================================
   AE-OC TRUCK SUB BOX STORE SETTINGS
   Prices, Stripe links and dropdown choices for shop.html.
   ========================================================= */
window.AE_STORE = {
  shipping: 175,  // flat shipping, every sub box

  /* Stripe Payment Links (Stripe Dashboard → Payment Links → New).
     Make one link per level with the shipping included:
       level1: "Level 1 Truck Sub Box" $950 + Shipping $175        = $1,125.00
       level2: "Level 2 Truck Sub Box" $1,184.99 + Shipping $175   = $1,359.99
     In each link turn on "Collect customers' addresses" (shipping) and
     "Collect phone number", and set "After payment" → redirect to
     https://automotiveentertainmentoc.com/order-complete.html
     Until a link is pasted below, checkout sends the order to the
     Google Sheet and tells the customer you'll call to take payment. */
  stripe: {
    level1: "",
    level2: ""
  },

  products: [
    {
      id: "level-1",
      name: "Level 1",
      title: "Truck Sub Box — Level 1",
      price: 950,
      features: ["Carpet top", "Vinyl front & sides"],
      images: ["images/gallery/p1.png", "images/resource/feature-1.jpg"],
      /* Box styles: each style limits woofer size and how many */
      styles: [
        {
          id: "forward",
          name: "Forward-Firing",
          desc: "Woofers face forward",
          woofers: { '8"': ["2", "3", "4"] },
          images: ["images/gallery/p1.png", "images/resource/feature-1.jpg"]
        },
        {
          id: "down",
          name: "Down-Firing",
          desc: "Woofers fire down",
          woofers: { '10"': ["1", "2", "3", "4"], '12"': ["1", "2", "3"] },
          images: ["images/products/level1-down-1.jpg", "images/products/level1-down-2.jpg", "images/products/level1-down-3.jpg",
                   "images/products/level1-down-4.jpg", "images/products/level1-down-5.jpg", "images/products/level1-down-6.jpg"]
        }
      ]
    },
    {
      id: "level-2",
      name: "Level 2",
      title: "Truck Sub Box — Level 2",
      price: 1184.99,
      features: ["Carpet top", "Vinyl front & sides", "LED lighting", "Custom logo"],
      images: ["images/gallery/p2-1.png", "images/gallery/p-2.png", "images/gallery/p2-6.png", "images/gallery/p2-3.png", "images/gallery/p2-5.png", "images/resource/feature-2.jpg"],
      /* Same box styles as Level 1. "byMake" photos show once the customer picks that make;
         until a make has its own photos, the style's default "images" show. */
      styles: [
        {
          id: "forward",
          name: "Forward-Firing",
          desc: "Woofers face forward",
          woofers: { '8"': ["2", "3", "4"] },
          images: ["images/products/level2/ford-forward-1.jpg", "images/products/level2/ford-forward-2.jpg", "images/products/level2/ford-forward-3.jpg", "images/products/level2/ford-forward-4.jpg", "images/products/level2/ford-forward-5.jpg", "images/products/level2/ford-forward-6.jpg"],
          byMake: {
            "Ford": ["images/products/level2/ford-forward-1.jpg", "images/products/level2/ford-forward-2.jpg", "images/products/level2/ford-forward-3.jpg", "images/products/level2/ford-forward-4.jpg", "images/products/level2/ford-forward-5.jpg", "images/products/level2/ford-forward-6.jpg"],
            "GMC": ["images/products/level2/gmc-forward-1.jpg", "images/products/level2/gmc-forward-2.jpg", "images/products/level2/gmc-forward-3.jpg", "images/products/level2/gmc-forward-4.jpg"]
          }
        },
        {
          id: "down",
          name: "Down-Firing",
          desc: "Woofers fire down",
          woofers: { '10"': ["1", "2", "3", "4"], '12"': ["1", "2", "3"] },
          images: ["images/products/level2/ford-down-1.jpg", "images/products/level2/ford-down-2.jpg", "images/products/level2/ford-down-3.jpg", "images/products/level2/ford-down-4.jpg", "images/products/level2/ford-down-5.jpg", "images/products/level2/ford-down-6.jpg", "images/products/level2/ford-down-7.jpg", "images/products/level2/ford-down-8.jpg", "images/products/level2/ford-down-9.jpg"],
          byMake: {
            "Ford": ["images/products/level2/ford-down-1.jpg", "images/products/level2/ford-down-2.jpg", "images/products/level2/ford-down-3.jpg", "images/products/level2/ford-down-4.jpg", "images/products/level2/ford-down-5.jpg", "images/products/level2/ford-down-6.jpg", "images/products/level2/ford-down-7.jpg", "images/products/level2/ford-down-8.jpg", "images/products/level2/ford-down-9.jpg"],
            "GMC": ["images/products/level2/gmc-down-1.jpg", "images/products/level2/gmc-down-2.jpg", "images/products/level2/gmc-down-3.jpg", "images/products/level2/gmc-down-4.jpg", "images/products/level2/gmc-down-5.jpg", "images/products/level2/gmc-down-6.jpg", "images/products/level2/gmc-down-7.jpg", "images/products/level2/gmc-down-8.jpg", "images/products/level2/gmc-down-9.jpg"],
            "Chevrolet": ["images/products/level2/chevy-down-1.jpg", "images/products/level2/chevy-down-2.jpg", "images/products/level2/chevy-down-3.jpg", "images/products/level2/chevy-down-4.jpg", "images/products/level2/chevy-down-5.jpg", "images/products/level2/chevy-down-6.jpg"]
          }
        }
      ]
    },
    /* Special orders: no online payment — we collect their info and call them */
    {
      id: "level-2plus",
      name: "Level 2+",
      title: "Truck Sub Box — Level 2+",
      special: true,
      features: ["Custom mesh grills", "LED lighting", "Custom logo"],
      images: ["images/gallery/p3-4.png", "images/gallery/p3-3.png", "images/gallery/p3-2.png", "images/gallery/p3-1.png", "images/resource/lvl2plus-1.png"]
    },
    {
      id: "level-3",
      name: "Level 3",
      title: "Truck Sub Box — Level 3",
      special: true,
      features: ["Acrylic see-through woofer windows", "LED lighting", "Custom logo"],
      images: ["images/gallery/p4-4.png", "images/gallery/p4-3.png", "images/gallery/p4-2.png", "images/resource/lvl3-1.png", "images/gallery/p4-1.png"]
    }
  ],

  /* Level 1 & Level 2 (buy online) are only for these trucks,
     model years 2008–2027, any cab listed in "cabs". Older trucks -> "contact us".
     Other models of these makes -> special order. Avalanche is not offered at all. */
  buyOnline: {
    minYear: 2008,
    maxYear: 2027,
    trucks: {
      "Chevrolet": ["Silverado 1500", "Silverado 2500HD", "Silverado 3500HD"],
      "Dodge": ["Ram 1500", "Ram 2500", "Ram 3500"],
      "Ford": ["F-150", "F-150 Raptor", "F-250 Super Duty", "F-350 Super Duty"],
      "GMC": ["Sierra 1500", "Sierra 2500HD", "Sierra 3500HD"],
      "Toyota": ["Tacoma"]
    }
  },
  cabs: ["Crew Cab", "Regular Cab", "Single Cab"],
  noBuild: ["Avalanche"],   // models we never build for (blocked everywhere)
  wooferCounts: ["1", "2", "3", "4"],
  wooferSizes: ['8"', '10"', '12"']
};
