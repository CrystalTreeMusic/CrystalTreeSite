/* ============================================================================
   CRYSTAL TREE: EVERYTHING YOU CAN EDIT IS IN THIS FILE
   Change the text between the quote marks, save, and the site updates.
   Keep the quote marks and the commas. If a line does not apply, leave it as "".
   ========================================================================== */
window.SITE = {

  /* ---- Artist ------------------------------------------------------------ */
  artist: "Crystal Tree",
  tagline: "Deep bass, UK garage, drum and bass and downtempo from Norfolk, Virginia.", // used by Google and link previews, not shown on the page
  location: "Norfolk, Virginia",
  genres: ["140", "Bass music", "UK garage", "Drum and bass", "Downtempo"],

  /* ---- Booking ----------------------------------------------------------- */
  bookingEmail: "CrystalTreeMusic@gmail.com",                                 // shown as a clickable link on the Contact page. Leave "" to hide it.
  epk: { file: "press/crystal-tree-epk.pdf", label: "Download the press kit (PDF)" },   // file: "" hides the link

  /* ---- Your profiles ------------------------------------------------------ */
  profiles: [
    { name: "SoundCloud",  url: "https://soundcloud.com/crystal_tree" },
    { name: "Spotify",     url: "https://open.spotify.com/artist/4rCOA2didp7TDgLgXF1Lcj" },
    { name: "Apple Music", url: "https://music.apple.com/us/artist/crystal-tree/1746270370" },
    { name: "Bandcamp",    url: "https://crystaltree.bandcamp.com" },
    { name: "YouTube",     url: "https://www.youtube.com/@CrystalTreeMusic" },
    { name: "Instagram",   url: "https://www.instagram.com/crystaltreemusic" },
  ],

  /* ---- Music --------------------------------------------------------------
     Newest first. To add a release: copy one whole { ... }, block, paste it at
     the top of the list, and change the details. Put the cover (square, 1200px
     or larger) in images/covers. Any link can be "" if you don't have it.      */
  featured: "Frequencies",                          // the record that is out of its sleeve when the page opens
  releases: [
    {
      title: "Rose",
      type: "Remix",
      date: "November 2026",
      length: "3:23",
      cover: "images/covers/rose.webp",
      note: "Vocals from \u201cCan I Call You Rose\u201d by Isabel.",
      soundcloud: "https://soundcloud.com/crystal_tree/rose",
      spotify: "", apple: "", bandcamp: "", youtube: "",
    },
    {
      title: "Frequencies",
      type: "Single",
      date: "October 21, 2026",
      length: "4:00",
      explicit: true,
      cover: "images/covers/frequencies.webp",
      note: "",
      soundcloud: "https://soundcloud.com/crystal_tree/frequencies",
      spotify: "https://open.spotify.com/album/0Mhz1vYjqAvaTGeD4GnbMa",
      apple: "https://music.apple.com/us/album/frequencies-single/6820997685",
      bandcamp: "https://crystaltree.bandcamp.com/track/frequencies",
      youtube: "",
    },
    {
      title: "Has This Ever Happened",
      type: "Single",
      date: "September 10, 2026",
      length: "3:28",
      cover: "images/covers/has-this-ever-happened.webp",
      note: "",
      soundcloud: "https://soundcloud.com/crystal_tree/has-this-ever-happened",
      spotify: "https://open.spotify.com/album/7brq71zxr5hXYe2q0hbLxx",
      apple: "https://music.apple.com/us/album/has-this-ever-happened-single/6811118851",
      bandcamp: "https://crystaltree.bandcamp.com/track/has-this-ever-happened",
      youtube: "https://www.youtube.com/watch?v=GhfffBDLrfc",
    },
    {
      title: "YOU",
      type: "Single",
      date: "March 3, 2026",
      length: "4:53",
      cover: "images/covers/you.webp",
      note: "",
      soundcloud: "https://soundcloud.com/crystal_tree/you",
      spotify: "https://open.spotify.com/album/1TV0LxJzCJ3wVpQGcyo8Hd",
      apple: "https://music.apple.com/us/album/you-single/1882297938",
      bandcamp: "", youtube: "",
    },
    {
      title: "Trapanese",
      type: "Single",
      date: "July 18, 2025",
      length: "3:27",
      cover: "images/covers/trapanese.webp",
      note: "",
      soundcloud: "https://soundcloud.com/crystal_tree/trapaneese",
      spotify: "https://open.spotify.com/album/2Wu8sP63qOIPdbUoD2j0q7",
      apple: "https://music.apple.com/us/album/trapanese-single/1823518871",
      bandcamp: "", youtube: "",
    },
    {
      title: "Yellow Yachts",
      type: "Single",
      date: "October 25, 2024",
      length: "3:13",
      cover: "images/covers/yellow-yachts.webp",
      note: "",
      soundcloud: "https://soundcloud.com/crystal_tree/yellow-yachts",
      spotify: "https://open.spotify.com/album/6te7oeUZhygYTFlgtx4qFW",
      apple: "https://music.apple.com/us/album/yellow-yachts-single/1776351235",
      bandcamp: "", youtube: "",
    },
    {
      title: "The Satisfaction Of Life",
      type: "Single",
      date: "August 9, 2024",
      length: "2:44",
      cover: "images/covers/the-satisfaction-of-life.webp",
      note: "",
      soundcloud: "https://soundcloud.com/crystal_tree/the-satisfaction-of-life-1",
      spotify: "",
      apple: "https://music.apple.com/us/album/the-satisfaction-of-life-single/1759520499",
      bandcamp: "", youtube: "",
    },
    {
      title: "Let Me Wonder",
      type: "Single",
      date: "May 10, 2024",
      length: "3:01",
      cover: "images/covers/let-me-wonder.webp",
      note: "",
      soundcloud: "https://soundcloud.com/crystal_tree/let-me-wonder-1",
      spotify: "",
      apple: "https://music.apple.com/us/album/let-me-wonder-single/1746270690",
      bandcamp: "", youtube: "",
    },
    {
      title: "What Could I Say",
      type: "Single",
      date: "2024",
      length: "2:30",
      cover: "images/covers/what-could-i-say.webp",
      note: "",
      soundcloud: "https://soundcloud.com/crystal_tree/what-could-i-say",
      spotify: "",
      apple: "https://music.apple.com/us/album/what-could-i-say/1776448515",
      bandcamp: "",
      youtube: "https://www.youtube.com/watch?v=VzU7Fp8IOUI",
    },
  ],

  /* Remixes and mixes: title and SoundCloud link only. Remove any you don't want shown. */
  extras: [
    { title: "On & On Flip",                      soundcloud: "https://soundcloud.com/crystal_tree/on-on-flip" },
    { title: "Palm Trees (Crystal Tree Remix)",   soundcloud: "https://soundcloud.com/crystal_tree/palm-trees-crystal-tree-remix" },
    { title: "Pure Bliss Relaxation Mix",         soundcloud: "https://soundcloud.com/crystal_tree/bath-miix" },
    { title: "this is chill",                     soundcloud: "https://soundcloud.com/crystal_tree/chillin-tf-out" },
    { title: "Vibin\u2019 with Margo",            soundcloud: "https://soundcloud.com/crystal_tree/vibin-with-margo" },
  ],

  /* ---- Merch --------------------------------------------------------------
     open: false shows the Coming soon page. When products are ready, set
     open: true and fill in the list. The guide has a full worked example.
     Each product's "link" is its page in your Printful Quick Store, where people
     choose a size and pay. Printful prints it, ships it and pays you.          */
  merch: {
    open: false,
    soonTitle: "Coming soon",
    soonText: "Shirts, hoodies, hats, stickers, art prints and limited editions.",
    shop: "",                                         // your Quick Store address, for a "See the whole shop" link
    currency: "$",
    products: [
      /*
      {
        name: "Product name",
        kind: "T-shirt",
        price: 0,
        limited: "",                                 // for example "Edition of 100", or ""
        note: "Fabric, print and fit in one line.",
        images: ["images/merch/front.jpg", "images/merch/back.jpg"],
        link: "https://PASTE-THE-PRODUCT-LINK",
        soldOut: false,
      },
      */
    ],
  },

  /* ---- Contact ------------------------------------------------------------
     inquiryDelivery: "netlify" sends inquiries through Netlify, which emails
     them to you. "resend" uses your own Resend account instead (see README).
     event: true makes the date, place and budget fields appear.                */
  inquiryDelivery: "netlify",
  inquiries: [
    { label: "DJ performance",                 event: true },
    { label: "Festival booking",               event: true },
    { label: "Live visuals / VJ performance",  event: true },
    { label: "Audiovisual performance",        event: true },
    { label: "Music collaboration",            event: false },
    { label: "General inquiry",                event: false },
  ],
};
