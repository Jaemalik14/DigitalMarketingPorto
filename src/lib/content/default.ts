import type { Content } from "./schema";

// Seed content, copied from the Notion brief "Portfolio Eja" (edited 2026-12-02).
// The live site reads Firestore (site/content); this is the fallback when
// Firestore is empty or not configured, and what "Reset" loads in /admin.
export const defaultContent: Content = {
  meta: {
    title: "Syahreza Malik Rizky (Eja) — Digital Marketing",
    description:
      "Portfolio of Syahreza Malik Rizky (Eja): digital marketing for automotive brands — Meta Ads, social media, content and marketplace sales.",
  },
  hero: {
    name: "Syahreza Malik Rizky",
    nickname: "Eja",
    role: "Digital Marketing",
    available: true,
    availableLabel: "Available for work",
    edition: "Edition Nº 01 / 2026",
    photoUrl: "/images/hero-city.jpg",
    photoAlt:
      "Black-and-white photo of a city skyline above a canal with passing boats",
    photoCredit: "Photo by Eja",
    metricValue: "1 Year",
    metricLabel: "in Automotive Digital Marketing",
  },
  statement: ["Ads,", "Content,", "Social,", "Sales."],
  about: {
    paragraphs: [
      "Call me **Eja**. I work in digital marketing with hands-on experience selling car spare parts online.",
      "My days cover product listings, customer service, content that people actually stop for, running Instagram, TikTok and Facebook accounts, and building Meta Ads campaigns that drive sales.",
      "Besides digital marketing, I also work as a freelance photographer.",
    ],
    mantra: "Brand, ads and social media, measured by what sells.",
  },
  skills: [
    "Content & Branding",
    "Growth Marketing",
    "Social Media & Strategy",
    "Analytics",
    "Marketing Strategy",
    "Brand Management",
    "Creative Campaign",
  ],
  tools: ["Meta Ads", "TikTok Ads", "CapCut", "Canva"],
  education: [
    {
      school: "Universitas Budi Luhur",
      detail: "Jakarta",
      period: "2017 – 2021",
    },
  ],
  experience: {
    intro:
      "Automotive brands first, then the marketplace, then the camera. Each role taught me one more piece of how a product gets seen and sold.",
    items: [
      {
        id: "revamp-auto-garage",
        role: "Digital Marketing",
        company: "Revamp Auto Garage",
        category: "Automotive",
        period: "",
        imageUrl: "",
        world: "automotive",
        summary:
          "Revamp Auto Garage needed its ads and its feed to pull in the same direction. I ran their Meta campaigns on Facebook and Instagram, read the numbers every week, and planned the content that kept the brand recognisable between campaigns.",
        statement: ["Every click,", "counted."],
        deliverables:
          "Meta Ads campaigns, performance reports, content strategy, content calendar",
        points: [
          "Managed and optimized Meta Ads campaigns (Facebook & Instagram) to increase reach, leads and sales",
          "Monitored and analyzed ad performance (CTR, CPC, ROAS) to drive data-informed decisions",
          "Developed content strategy and content calendars that support branding and campaign objectives",
        ],
        results: [],
        gallery: [],
      },
      {
        id: "klase-auto-lab",
        role: "Digital Marketing",
        company: "Klase Auto Lab",
        category: "Automotive",
        period: "",
        imageUrl: "",
        world: "automotive",
        summary:
          "Klase Auto Lab sells car spare parts online. I looked after the whole path from listing to sale: the marketplace stores, the Instagram and Facebook accounts, and the Meta Ads that sent people to them.",
        statement: ["Parts listed.", "Parts sold."],
        deliverables:
          "Marketplace listings, social media content, Meta Ads campaigns, sales handling",
        points: [
          "Managed spare parts sales on online marketplaces",
          "Handled social media content and engagement on Instagram and Facebook",
          "Handled sales of car spare parts",
          "Created and optimized Meta Ads campaigns",
        ],
        results: [],
        gallery: [],
      },
      {
        id: "ezybuy-store",
        role: "Marketplace Specialist",
        company: "Ezybuy Store",
        category: "E-commerce",
        period: "",
        imageUrl: "",
        world: "commerce",
        summary:
          "At Ezybuy Store I built and ran an online shop from the ground up: setting it up, keeping daily operations moving, running its ad campaigns and answering every customer who asked a question.",
        statement: ["One shop.", "Every job."],
        deliverables:
          "Online store setup, daily operations, ad campaigns, customer support",
        points: [
          "Created and operated an online shop",
          "Handled the entire daily operations",
          "Developed ad campaigns",
          "Handled customer inquiries and support",
        ],
        results: [],
        gallery: [],
      },
      {
        id: "photography",
        role: "Photographer",
        company: "Photography",
        category: "Portrait · Personal branding · Food",
        period: "",
        imageUrl: "/images/photography/portrait-19.jpg",
        world: "photo",
        summary:
          "A selection from my own shoots: personal branding for a doctor and a mompreneur, food for Onni House, and studio portraits and fashion looks. I plan the concept, set the light and backdrop, and direct the pose on the day.",
        statement: ["Set the light.", "Find the frame."],
        deliverables:
          "Personal branding portraits, food photography, studio and fashion portraits",
        points: [
          "Personal branding shoots for a doctor (dr. Venty) and a mompreneur, at the clinic and at home",
          "Food photography for Onni House",
          "Studio portraits and fashion looks on white, dark and colour backdrops",
          "Lighting, backdrop setup, and pose and style direction for every session",
        ],
        results: [],
        gallery: [
          {
            url: "/images/photography/dr-venty-01.jpg",
            alt: "Doctor in pink scrubs with a stethoscope, pointing up, against a light backdrop",
          },
          {
            url: "/images/photography/dr-venty-02.jpg",
            alt: "Doctor seated at her desk in a bright consultation room",
          },
          {
            url: "/images/photography/dr-venty-03.jpg",
            alt: "Doctor in a navy blazer with arms crossed on a white backdrop",
          },
          {
            url: "/images/photography/dr-venty-04.jpg",
            alt: "Close portrait of the doctor in a navy blazer, smiling",
          },
          {
            url: "/images/photography/dr-venty-05.jpg",
            alt: "Doctor in a white coat holding a clipboard in a colourful children's clinic",
          },
          {
            url: "/images/photography/dr-venty-06.jpg",
            alt: "Doctor in a white coat with arms crossed in a children's clinic",
          },
          {
            url: "/images/photography/mompreneur-01.jpg",
            alt: "Mother and daughter at a wooden table, the mother leaning in to help",
          },
          {
            url: "/images/photography/mompreneur-02.jpg",
            alt: "Mother and daughter smiling at a kitchen counter beside a plant",
          },
          {
            url: "/images/photography/mompreneur-03.jpg",
            alt: "Mother and daughter laughing together at the counter",
          },
          {
            url: "/images/photography/mompreneur-04.jpg",
            alt: "Woman in a white blazer leaning on a stone counter",
          },
          {
            url: "/images/photography/mompreneur-05.jpg",
            alt: "Woman in a white blazer at the counter beside a laptop",
          },
          {
            url: "/images/photography/onni-house-01.jpg",
            alt: "Tea set and fried snacks on a dark wooden table",
          },
          {
            url: "/images/photography/onni-house-02.jpg",
            alt: "Tea being poured over a spread of snacks, with plants behind",
          },
          {
            url: "/images/photography/portrait-01.jpg",
            alt: "Woman in a black crop top against a dark backdrop",
          },
          {
            url: "/images/photography/portrait-02.jpg",
            alt: "Woman in a lilac two-piece set on a white backdrop",
          },
          {
            url: "/images/photography/portrait-03.jpg",
            alt: "Woman in the lilac set, turning to the side",
          },
          {
            url: "/images/photography/portrait-04.jpg",
            alt: "Woman in a beige blazer and shorts on white",
          },
          {
            url: "/images/photography/portrait-05.jpg",
            alt: "Woman in a sage-green cardigan on white",
          },
          {
            url: "/images/photography/portrait-06.jpg",
            alt: "Full-length fashion look: layered red and cream outfit",
          },
          {
            url: "/images/photography/portrait-07.jpg",
            alt: "Fashion look: cream top with patterned sash and wide trousers",
          },
          {
            url: "/images/photography/portrait-08.jpg",
            alt: "Fashion look: pink layered outfit with a long skirt",
          },
          {
            url: "/images/photography/portrait-09.jpg",
            alt: "Fashion look: red asymmetric dress with a sash",
          },
          {
            url: "/images/photography/portrait-10.jpg",
            alt: "Fashion look: blue patterned skirt with a cream top",
          },
          {
            url: "/images/photography/portrait-11.jpg",
            alt: "Fashion look: patchwork trousers and cream jacket",
          },
          {
            url: "/images/photography/portrait-12.jpg",
            alt: "Fashion look: navy and cream jacket with checked trousers",
          },
          {
            url: "/images/photography/portrait-13.jpg",
            alt: "Fashion look: navy top with a long checked panel",
          },
          {
            url: "/images/photography/portrait-14.jpg",
            alt: "Fashion look: patterned dress with a red scarf",
          },
          {
            url: "/images/photography/portrait-15.jpg",
            alt: "Woman in a black crop top and jeans, side profile on dark",
          },
          {
            url: "/images/photography/portrait-16.jpg",
            alt: "Woman in a black crop top, hands in pockets, on dark",
          },
          {
            url: "/images/photography/portrait-17.jpg",
            alt: "Woman in a black crop top, hands raised to her hair, on dark",
          },
          {
            url: "/images/photography/portrait-18.jpg",
            alt: "Woman in a hijab and pink hoodie against a bright yellow backdrop",
          },
          {
            url: "/images/photography/portrait-19.jpg",
            alt: "Woman in a hijab and pink cardigan, hands to her face, on yellow",
          },
          {
            url: "/images/photography/portrait-20.jpg",
            alt: "Woman in a hijab and pink cardigan, smiling, on yellow",
          },
          {
            url: "/images/photography/portrait-21.jpg",
            alt: "Woman in a hijab and plaid shirt on yellow",
          },
        ],
      },
      {
        id: "socioworks",
        role: "Freelance Photographer",
        company: "Socioworks",
        category: "Photography",
        period: "",
        imageUrl: "",
        world: "photo",
        summary:
          "Commercial photography for Socioworks, starting before the camera comes out: I planned the creative concept of each shoot, then made the pictures.",
        statement: ["Concept first.", "Then the shutter."],
        deliverables: "Shoot concepts, commercial photography",
        points: [
          "Created commercial photography",
          "Planned creative concepts for photoshoots",
        ],
        results: [],
        gallery: [],
      },
      {
        id: "zeta-bags",
        role: "Freelance Photographer",
        company: "Zeta Bags",
        category: "Photography",
        period: "",
        imageUrl: "",
        world: "photo",
        summary:
          "Product photography for Zeta Bags: clean product shots for the catalogue and close detail shots that show the materials and the stitching.",
        statement: ["Every stitch", "in focus."],
        deliverables: "Product photos, detail photos",
        points: ["Produced product photos", "Produced product detail photos"],
        results: [],
        gallery: [],
      },
      {
        id: "home-photoworks",
        role: "Freelance Photographer",
        company: "Home Photoworks",
        category: "Photography",
        period: "",
        imageUrl: "",
        world: "photo",
        summary:
          "Portrait sessions for maternity, pre-wedding, couple, group and graduation clients. I prepared the lighting and backdrop for every shoot and directed poses and styling on the day.",
        statement: ["Light set.", "Pose directed."],
        deliverables:
          "Portrait sessions, lighting and backdrop setup, pose and style direction",
        points: [
          "Delivered portrait photography for maternity, pre-wedding, couple, group and graduation clients",
          "Managed the technical preparation of each shoot, from lighting to backdrop setup",
          "Gave pose and style direction to clients",
        ],
        results: [],
        gallery: [],
      },
    ],
  },
  contact: {
    headline: "Got a product to sell?",
    subheadline:
      "Ads, content and social media for brands that want to be seen and bought.",
    email: "",
    whatsapp: "",
    links: [],
    footer: "Digital marketing for automotive and retail brands.",
  },
};
