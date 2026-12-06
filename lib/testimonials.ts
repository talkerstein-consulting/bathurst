/**
 * The clients, ported verbatim from the 319 campaign build
 * (its lib/bathurst/data.ts). These are the seven clients from the
 * "What Our Partners Think" slider on talkerstein.com/our-process.
 *
 * THESE ARE REAL BUSINESSES AND REAL PEOPLE. The quotes were tightened for
 * the page at the client's instruction (2026-12-06), from each business's own
 * words; do not change them further without the client, and confirm the
 * edited wording with each business before launch.
 * The logos, posters and videos are the same files, under public/testimonials.
 */
export const TESTIMONIALS: { id: string; who: string; role: string; quote: string; logo: string; video: string; poster: string; tall?: boolean }[] = [
  {"id": "fringe", "who": "Tova, Toronto", "role": "Co-owner of FRINGE boutique", "quote": "They are incredibly supportive! I feel completely supported in every part of my marketing. They bring different talents and strengths, are responsive, and always eager to help. It's a pleasure working with them.", "logo": "/testimonials/fringe-logo.svg", "video": "/testimonials/fringe-video.mp4", "poster": "/testimonials/fringe-poster.jpg"},
  {"tall": true, "id": "mes", "who": "Gadi, Toronto", "role": "Founder of Maple Electric Supply", "quote": "They helped us grow our business by 200%. They're always thinking of new strategies and ways to develop the business, increase sales, and build our presence. There is no other team I'd recommend more.", "logo": "/testimonials/mes-logo.png", "video": "/testimonials/mes-video.mp4", "poster": "/testimonials/mes-poster.jpg"},
  {"id": "novarrisk", "who": "Mendel, Cayman Islands", "role": "Co-owner of Nova Risk Transfer", "quote": "We needed a team that could create, design, implement, and execute without breaking the bank. Talkerstein was exactly what we needed. They were extremely professional and affordable.", "logo": "/testimonials/novarrisk-logo.svg", "video": "/testimonials/novarrisk-video.mp4", "poster": "/testimonials/novarrisk-poster.jpg"},
  {"id": "gemini", "who": "Jaykee, Toronto", "role": "Owner, Gemini Printing", "quote": "They helped me build my website and obtain a government grant. Their attention to detail and response time were outstanding. Highly professional in both approach and execution. I'm happy to recommend Talkerstein!", "logo": "/testimonials/gemini-logo.png", "video": "/testimonials/gemini-video.mp4", "poster": "/testimonials/gemini-poster.jpg"},
  {"tall": true, "id": "jrcc", "who": "Rabbi Shmuel Neft", "role": "Director, JRCC @ Rockford", "quote": "I am a proud Talkerstein Consulting customer and friend. They provide top-level service, professional work, and understand their customers' needs. They are visionaries who want to build businesses. I recommend working with them!", "logo": "/testimonials/jrcc-logo.png", "video": "/testimonials/jrcc-video.mp4", "poster": "/testimonials/jrcc-poster.jpg"},
  {"tall": true, "id": "uzbek", "who": "Joseph, Toronto", "role": "Owner of Uzbek Delight", "quote": "Rishon and his team built us a beautiful website, brand, and food truck. They went above and beyond, building everything from the ground up. I highly recommend them for everything from branding to POS systems!", "logo": "/testimonials/uzbek-logo.webp", "video": "/testimonials/uzbek-video.mp4", "poster": "/testimonials/uzbek-poster.jpg"},
  {"id": "iconrocklear", "who": "Skaf, Quebec", "role": "Co-owner of Icon Rocklear", "quote": "C'est une équipe qui sait ce qu'elle fait. Tout s'est bien passé, ils ont toujours été courtois et disponibles. Quand nous avons besoin d'ajouter, de modifier ou de retirer quelque chose sur notre site, ils sont toujours présents.", "logo": "/testimonials/iconrocklear-logo.webp", "video": "/testimonials/iconrocklear-video.mp4", "poster": "/testimonials/iconrocklear-poster.jpg"}
];
