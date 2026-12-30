import type { NewsArticle } from "../types";

/**
 * Example articles built from facts in the company profile (docs/BSL.pdf) and
 * the client's product sheet (docs/product details BSL.txt). Those about the
 * flagship products ("prio 1") are `featured`, so they open the news page.
 * Shown only until Artikel Flow is connected (lib/artikel-flow.ts).
 */
export const NEWS: readonly NewsArticle[] = [
  {
    slug: "sorting-every-harvest-twice",
    date: "2026-12-10",
    cover: "/img/home/potato-sorting.jpg",
    focus: "85% 10%",
    category: { en: "Quality", id: "Mutu" },
    title: { en: "Why we sort every harvest twice", id: "Mengapa setiap panen kami sortir dua kali" },
    excerpt: {
      en: "A first selection in the field and a final check at packing keep each carton true to the grade the buyer ordered.",
      id: "Seleksi awal di lahan dan pemeriksaan akhir saat pengemasan menjaga setiap karton sesuai grade yang dipesan buyer.",
    },
    body: {
      en: [
        "Every harvest we buy is sorted by hand twice. The first selection happens in the field, where skilled workers set aside produce that does not meet export quality.",
        "The second check happens at the packing table. Each piece is graded again by size and condition, then packed to the standard agreed with the buyer.",
      ],
      id: [
        "Setiap hasil panen yang kami beli disortir manual dua kali. Seleksi pertama dilakukan di lahan, tempat tenaga kerja terampil memisahkan produk yang belum memenuhi mutu ekspor.",
        "Pemeriksaan kedua dilakukan di meja pengemasan. Setiap produk dikelompokkan lagi berdasarkan ukuran dan kondisinya, lalu dikemas sesuai standar yang disepakati dengan buyer.",
      ],
    },
    example: true,
  },
  {
    slug: "from-central-java-to-singapore",
    date: "2026-11-18",
    cover: "/img/home/cold-storage.jpg",
    category: { en: "Shipping", id: "Pengiriman" },
    title: { en: "From Central Java to Singapore", id: "Dari Jawa Tengah ke Singapura" },
    excerpt: {
      en: "How a shipment travels from our packing house to buyers in Singapore, our first export market.",
      id: "Perjalanan satu pengiriman dari gudang pengemasan kami sampai ke buyer di Singapura, pasar ekspor pertama kami.",
    },
    body: {
      en: [
        "Singapore is the first international market for our tropical fruits, vegetables and tubers.",
        "After sorting and packing, each order leaves our packing house in Central Java for the port and on to the buyer. We are working to open more markets.",
      ],
      id: [
        "Singapura adalah pasar internasional pertama untuk buah tropis, sayuran, dan umbi kami.",
        "Setelah disortir dan dikemas, setiap pesanan berangkat dari gudang pengemasan kami di Jawa Tengah menuju pelabuhan, lalu ke buyer. Kami terus berupaya membuka pasar baru.",
      ],
    },
    example: true,
  },
  {
    slug: "working-with-central-java-farmers",
    date: "2026-10-22",
    cover: "/img/home/avocado-basket.jpg",
    category: { en: "Farmers", id: "Petani" },
    title: { en: "Working with horticulture farmers in Central Java", id: "Bekerja bersama petani hortikultura Jawa Tengah" },
    excerpt: {
      en: "Our fruits, vegetables and tubers come directly from local horticulture farmers in Central Java.",
      id: "Buah, sayuran, dan umbi kami berasal langsung dari petani hortikultura lokal di Jawa Tengah.",
    },
    body: {
      en: [
        "We source directly from horticulture farmers in Central Java, so every product can be traced back to the region where it grew.",
        "Working closely with local farmers also helps their produce compete in the global market, one of the goals we set for the years ahead.",
      ],
      id: [
        "Kami membeli langsung dari petani hortikultura di Jawa Tengah, sehingga setiap produk bisa ditelusuri sampai ke daerah tempat ia tumbuh.",
        "Kerja sama yang dekat dengan petani lokal juga membantu produk mereka bersaing di pasar global, salah satu tujuan kami ke depan.",
      ],
    },
    example: true,
  },
  {
    slug: "why-8-to-10-degrees-matters",
    date: "2026-10-15",
    cover: "/img/home/loading.jpg",
    category: { en: "Shipping", id: "Pengiriman" },
    title: { en: "Why 8 to 10 °C matters", id: "Mengapa suhu 8 sampai 10 °C penting" },
    excerpt: {
      en: "Most of our fruits and tubers are stored at 8 to 10 °C, where they keep for about seven days.",
      id: "Sebagian besar buah dan umbi kami disimpan pada suhu 8–10 °C, dan bertahan sekitar tujuh hari.",
    },
    body: {
      en: [
        "Fresh produce keeps changing after harvest, and warmth speeds that up. Most of our fruits and tubers are stored at 8 to 10 °C, where they keep for about seven days.",
        "Some vegetables need it colder: cabbage is stored at 5 to 7 °C and watercress at 2 to 4 °C. The right temperature for each product is on its page in our product list.",
      ],
      id: [
        "Hasil panen segar terus berubah setelah dipetik, dan suhu hangat mempercepatnya. Sebagian besar buah dan umbi kami disimpan pada suhu 8–10 °C, dan bertahan sekitar tujuh hari.",
        "Beberapa sayuran perlu suhu lebih dingin: kubis disimpan pada 5–7 °C dan selada air pada 2–4 °C. Suhu yang tepat untuk setiap produk tercantum di halaman produknya.",
      ],
    },
    example: true,
  },
  {
    slug: "ten-packs-to-a-box",
    date: "2026-10-01",
    cover: "/img/products/honey-sweet-potato.jpg",
    category: { en: "Packing", id: "Kemasan" },
    title: { en: "Ten packs to a box", id: "Sepuluh pak dalam satu boks" },
    excerpt: {
      en: "Our sweet potatoes travel in small packs, ten to a box, ready to be put on the shelf.",
      id: "Ubi kami dikirim dalam pak kecil, sepuluh pak per boks, siap dipajang di rak toko.",
    },
    body: {
      en: [
        "Our sweet potatoes are packed in small bags of three to seven pieces, depending on their size. Ten bags fill one box of 9 to 10 kg.",
        "Potatoes are packed the same way, ten packs to a box. Fruit such as salak and avocado goes loose into boxes of 10 kg.",
      ],
      id: [
        "Ubi kami dikemas dalam kantong kecil berisi tiga sampai tujuh umbi, tergantung ukurannya. Sepuluh kantong mengisi satu boks berbobot 9–10 kg.",
        "Kentang dikemas dengan cara yang sama, sepuluh pak per boks. Buah seperti salak dan alpukat dikemas curah dalam boks 10 kg.",
      ],
    },
    example: true,
  },
  {
    slug: "watermelon-without-the-seeds",
    date: "2026-09-24",
    cover: "/img/about/watermelon-wall.jpg",
    category: { en: "Products", id: "Produk" },
    featured: 1,
    title: { en: "Watermelon without the seeds", id: "Semangka manis tanpa biji" },
    excerpt: {
      en: "Crisp, sweet and full of water. The seedless variety we export weighs 3.8 to 5.5 kg a fruit.",
      id: "Renyah, manis, dan kaya air. Varietas tanpa biji yang kami ekspor berbobot 3,8–5,5 kg per buah.",
    },
    body: {
      en: [
        "The watermelon we export is a seedless variety with sweet, refreshing flesh and a crisp texture.",
        "Each fruit weighs between 3.8 and 5.5 kg. They are stored at 8 to 10 °C and shipped by sea.",
      ],
      id: [
        "Semangka yang kami ekspor adalah varietas tanpa biji dengan daging manis, segar, dan bertekstur renyah.",
        "Setiap buah berbobot 3,8 sampai 5,5 kg. Semangka disimpan pada suhu 8–10 °C dan dikirim lewat laut.",
      ],
    },
    example: true,
  },
  {
    slug: "rock-melon-all-year-round",
    date: "2026-09-17",
    cover: "/img/harvest/rock-melon.jpg",
    category: { en: "Products", id: "Produk" },
    featured: 2,
    title: { en: "Rock melon, all year round", id: "Rock melon, ada sepanjang tahun" },
    excerpt: {
      en: "Fragrant orange flesh under a netted skin, and a harvest that does not wait for a season.",
      id: "Daging oranye yang harum di balik kulit berjaring, dengan panen yang tidak menunggu musim.",
    },
    body: {
      en: [
        "Rock melon is sweet and refreshing, with fragrant flesh and a distinctive netted skin. It is available all year round.",
        "We pack it in boxes of 15 kg, six to nine fruits to a box, and store it at 8 to 10 °C.",
      ],
      id: [
        "Rock melon manis dan segar, dengan daging harum dan kulit berjaring yang khas. Buah ini tersedia sepanjang tahun.",
        "Kami mengemasnya dalam boks 15 kg berisi enam sampai sembilan buah, dan menyimpannya pada suhu 8–10 °C.",
      ],
    },
    example: true,
  },
  {
    slug: "salak-the-snake-fruit",
    date: "2026-09-10",
    cover: "/img/harvest/salak.jpg",
    category: { en: "Products", id: "Produk" },
    featured: 3,
    title: { en: "Salak, the fruit in snakeskin", id: "Salak, si buah bersisik" },
    excerpt: {
      en: "Peel off the scales and you find crunchy flesh, sweet with a slight tartness.",
      id: "Di balik kulit bersisiknya ada daging renyah yang manis dengan sedikit rasa asam.",
    },
    body: {
      en: [
        "Salak is also called snake fruit, after its scaly brown skin. Inside, the flesh is crunchy, sweet and slightly tart.",
        "A kilogram holds nine to fourteen fruits. We pack salak in boxes of 10 kg, and it is available all year round.",
      ],
      id: [
        "Salak juga dikenal sebagai snake fruit karena kulit cokelatnya yang bersisik. Dagingnya renyah, manis, dan sedikit asam.",
        "Satu kilogram berisi sembilan sampai empat belas buah. Kami mengemas salak dalam boks 10 kg, dan buah ini tersedia sepanjang tahun.",
      ],
    },
    example: true,
  },
  {
    slug: "purple-all-the-way-through",
    date: "2026-09-03",
    cover: "/img/harvest/purple-sweet-potato.jpg",
    category: { en: "Products", id: "Produk" },
    featured: 4,
    title: { en: "Purple all the way through", id: "Ungu sampai ke dalam" },
    excerpt: {
      en: "Cut one open and the colour goes right to the middle. The taste is mild and lightly sweet.",
      id: "Belah satu ubi dan warnanya sampai ke tengah. Rasanya lembut dengan manis yang ringan.",
    },
    body: {
      en: [
        "Our purple sweet potato has vibrant purple flesh, a mildly sweet flavour and a naturally starchy texture.",
        "Three to seven tubers make a kilogram. They are packed in small packs, ten to a box of 9 to 10 kg.",
      ],
      id: [
        "Ubi ungu kami berdaging ungu pekat, dengan rasa manis ringan dan tekstur bertepung alami.",
        "Satu kilogram berisi tiga sampai tujuh umbi. Ubi dikemas dalam pak kecil, sepuluh pak per boks 9–10 kg.",
      ],
    },
    example: true,
  },
  {
    slug: "granola-a-potato-for-most-dishes",
    date: "2026-08-27",
    cover: "/img/products/granola-potato.jpg",
    category: { en: "Products", id: "Produk" },
    featured: 5,
    title: { en: "Granola, a potato for most dishes", id: "Granola, kentang untuk beragam masakan" },
    excerpt: {
      en: "Yellow flesh and a mild flavour make this medium potato easy to cook with.",
      id: "Daging kekuningan dan rasa ringan membuat kentang sedang ini mudah diolah.",
    },
    body: {
      en: [
        "Granola is a popular potato variety with yellowish flesh, a mild flavour and a texture that suits most dishes.",
        "Six to twelve potatoes make a kilogram. We pack them in boxes of 9 to 10 kg.",
      ],
      id: [
        "Granola adalah varietas kentang populer dengan daging kekuningan, rasa ringan, dan tekstur yang cocok untuk beragam masakan.",
        "Satu kilogram berisi enam sampai dua belas umbi. Kami mengemasnya dalam boks 9–10 kg.",
      ],
    },
    example: true,
  },
];
