/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Planet, QuizQuestion } from '../types';

export const PLANETS: Planet[] = [
  {
    id: "mercurius",
    name: "Merkurius",
    color: "#a1a1aa", // gray
    colorSec: "#52525b",
    size: 8,
    realSizeKm: 4879,
    distance: 55, // relative distance from Sun in canvas view
    orbitalSpeed: 0.04, // fastest orbit
    description: "Planet terkecil di Tata Surya kita dan yang paling dekat dengan Matahari. Karena tidak memiliki atmosfer tebal untuk menahan panas, planet ini mengalami perubahan suhu terekstrim di Tata Surya.",
    triviaList: [
      "Satu tahun di Merkurius hanya berlangsung selama 88 hari Bumi!",
      "Meskipun dekat dengan Matahari, ia bukanlah planet terpanas (suhu tertinggi dipegang oleh Venus).",
      "Merkurius tidak memiliki bulan atau sistem cincin satu pun.",
      "Suhu di permukaan dapat melonjak hingga 430°C di siang hari dan anjlok hingga -180°C di malam hari."
    ],
    mass: "3.285 × 10^23 kg (0.055 massa Bumi)",
    gravity: 3.7, // m/s^2
    tempRange: "-180°C hingga 430°C",
    dayLength: "59 hari Bumi",
    yearLength: "88 hari Bumi",
    satellites: ["Tidak ada"],
    atmosphere: ["Oksigen (O2)", "Natrium (Na)", "Hidrogen (H2)", "Helium (He)"]
  },
  {
    id: "venus",
    name: "Venus",
    color: "#f59e0b", // golden yellow
    colorSec: "#b45309",
    size: 14,
    realSizeKm: 12104,
    distance: 85,
    orbitalSpeed: 0.015,
    description: "Sering disebut sebagai kembaran Bumi karena ukuran dan massanya yang mirip, namun atmosfer karbon dioksidanya yang tebal menciptakan efek rumah kaca ekstrem, menjadikannya planet terpanas di Tata Surya.",
    triviaList: [
      "Venus berputar sangat lambat pada porosnya dan berlawanan arah dengan sebagian besar planet lain (retrogard).",
      "Satu hari di Venus lebih lama daripada satu tahunnya (rotasi = 243 hari Bumi, revolusi = 225 hari Bumi).",
      "Tekanan atmosfer di permukaan Venus 90 kali lebih kuat dibanding Bumi, setara berada 1 km di bawah laut Bumi.",
      "Hujan di Venus terdiri dari asam sulfat korosif, yang menguap sebelum mencapai tanah."
    ],
    mass: "4.867 × 10^24 kg (0.815 massa Bumi)",
    gravity: 8.87,
    tempRange: "462°C konstan",
    dayLength: "243 hari Bumi",
    yearLength: "225 hari Bumi",
    satellites: ["Tidak ada"],
    atmosphere: ["Karbon Dioksida (CO2)", "Nitrogen (N2)", "Asam Sulfat (H2SO4)"]
  },
  {
    id: "bumi",
    name: "Bumi",
    color: "#3b82f6", // beautiful vibrant blue
    colorSec: "#1d4ed8",
    size: 15,
    realSizeKm: 12742,
    distance: 120,
    orbitalSpeed: 0.01,
    description: "Rumah kita. Satu-satunya benda langit dalam Tata Surya yang diketahui memiliki kehidupan. Memiliki air dalam bentuk cair melimpah dan atmosfer kaya oksigen yang menyelimuti permukaannya.",
    triviaList: [
      "Sekitar 71% permukaan Bumi tertutup oleh lautan air asin.",
      "Atmosfer Bumi melindungi kita dari meteor dengan cara membakarnya sebelum menyentuh tanah.",
      "Bumi memiliki kemiringan sumbu sekitar 23,4 derajat, yang menciptakan siklus empat musim.",
      "Medan magnet Bumi yang kuat dihasilkan oleh pusaran besi cair di inti luar planet ini."
    ],
    mass: "5.972 × 10^24 kg",
    gravity: 9.81,
    tempRange: "-89°C hingga 58°C",
    dayLength: "24 jam",
    yearLength: "365.25 hari",
    satellites: ["Bulan (Luna)"],
    atmosphere: ["Nitrogen (78%)", "Oksigen (21%)", "Argon (0.93%)", "Karbon Dioksida (0.04%)"]
  },
  {
    id: "mars",
    name: "Mars",
    color: "#ef4444", // rusty red
    colorSec: "#991b1b",
    size: 11,
    realSizeKm: 6779,
    distance: 155,
    orbitalSpeed: 0.008,
    description: "Dikenal sebagai Planet Merah karena besi oksida (karat) di permukaannya. Dunia gurun yang dingin ini adalah target utama eksplorasi robotik manusia untuk mencari jejak kehidupan prasejarah.",
    triviaList: [
      "Mars memiliki gunung berapi terbesar di Tata Surya bernama Olympus Mons, tingginya tiga kali lipat Gunung Everest!",
      "Ngarai Valles Marineris di Mars membentang sepanjang AS, menjadikannya ngarai terdalam yang kita tahu.",
      "Memiliki dua bulan kecil tidak teratur bernama Phobos dan Deimos, diperkirakan adalah asteroid yang tertangkap gravitasi.",
      "Manusia telah mendaratkan banyak wahana penjelajah (rover) di Mars, termasuk Curiosity, Perseverance, dan Opportunity."
    ],
    mass: "6.39 × 10^23 kg (0.107 massa Bumi)",
    gravity: 3.71,
    tempRange: "-153°C hingga 20°C",
    dayLength: "24 jam 37 menit",
    yearLength: "687 hari Bumi",
    satellites: ["Phobos", "Deimos"],
    atmosphere: ["Karbon Dioksida (95.32%)", "Nitrogen (2.7%)", "Argon (1.6%)", "Oksigen (0.13%)"]
  },
  {
    id: "yupiter",
    name: "Yupiter",
    color: "#f97316", // giant orange beige
    colorSec: "#ea580c",
    size: 26,
    realSizeKm: 139820,
    distance: 210,
    orbitalSpeed: 0.005,
    description: "Planet terbesar di Tata Surya kita. Sebagai raksasa gas, Yupiter tidak memiliki permukaan padat sejati. Terkenal dengan Bintik Merah Raksasa, badai kolosal yang telah berkecamuk selama ratusan tahun.",
    triviaList: [
      "Yupiter begitu besar sehingga semua planet lain di Tata Surya bisa muat di dalam volumenya.",
      "Bintik Merah Raksasa di permukaannya adalah badai antisiklon raksasa yang lebih lebar dari planet Bumi kita.",
      "Yupiter berputar sangat cepat, menyelesaikan satu putaran sumbu hanya dalam waktu 10 jam saja!",
      "Memiliki medan magnet yang 14 kali lebih kuat dibanding Bumi, menangkap radiasi kosmik berbahaya."
    ],
    mass: "1.898 × 10^27 kg (317.8 kali Bumi)",
    gravity: 24.79,
    tempRange: "-110°C rata-rata",
    dayLength: "9 jam 56 menit",
    yearLength: "12 tahun Bumi",
    satellites: ["Ganymede (Bulan terbesar)", "Europa", "Io", "Callisto", "+91 satelit lainnya"],
    atmosphere: ["Hidrogen (89.8%)", "Helium (10.2%)", "Metana (0.3%)", "Amoniak"]
  },
  {
    id: "saturnus",
    name: "Saturnus",
    color: "#fbbf24", // yellow gold
    colorSec: "#d97706",
    size: 22,
    realSizeKm: 116460,
    distance: 265,
    orbitalSpeed: 0.003,
    description: "Terkenal dengan sistem cincin esnya yang luar biasa megah. Raksasa gas ini adalah planet paling tidak padat di Tata Surya; jika ada wadah air yang cukup besar, Saturnus akan terapung di atasnya!",
    triviaList: [
      "Cincin indahnya sebagian besar terdiri dari partikel-partikel es air kecil, debu berbatu, dan sisa kosmik.",
      "Cincinnya sangat lebar (hingga 282.000 km) namun sangat tipis, rata-rata hanya tebal sekitar 10 meter!",
      "Titan, bulan terbesar Saturnus, adalah satu-satunya satelit di Tata Surya dengan atmosfer tebal dan danau hidrokarbon cair.",
      "Saturnus memiliki badai berbentuk heksagon (segi enam) konstan di kutub utaranya."
    ],
    mass: "5.683 × 10^26 kg (95 kali Bumi)",
    gravity: 10.44,
    tempRange: "-140°C rata-rata",
    dayLength: "10 jam 33 menit",
    yearLength: "29.5 tahun Bumi",
    satellites: ["Titan", "Enceladus (Diduga memiliki samudra es bawah tanah)", "Mimas", "+140 satelit lainnya"],
    atmosphere: ["Hidrogen (96.3%)", "Helium (3.2%)", "Metana", "Etana"]
  },
  {
    id: "uranus",
    name: "Uranus",
    color: "#22d3ee", // cyan light-blue
    colorSec: "#0891b2",
    size: 18,
    realSizeKm: 50724,
    distance: 315,
    orbitalSpeed: 0.0015,
    description: "Planet raksasa es yang tampak berwarna biru-hijau pucat karena gas metana di atmosfernya. Uranus sangat unik karena menggelinding miring di orbitnya, seolah-olah berputar di sisinya.",
    triviaList: [
      "Uranus berotasi miring ekstrem 98 derajat, sehingga kutub utara dan selatannya menghadap langsung ke Matahari.",
      "Satu musim panas di kutub Uranus berlangsung selama 21 tahun penuh karena kemiringannya!",
      "Merupakan salah satu tempat terdingin di Tata Surya, dengan suhu atmosfer terendah mencapai -224°C.",
      "Uranus memiliki 13 cincin tipis vertikal yang sangat gelap dan redup."
    ],
    mass: "8.681 × 10^25 kg (14.5 kali Bumi)",
    gravity: 8.69,
    tempRange: "-195°C rata-rata",
    dayLength: "17 jam 14 menit",
    yearLength: "84 tahun Bumi",
    satellites: ["Titania", "Oberon", "Ariel", "Umbriel", "Miranda", "+22 lainnya"],
    atmosphere: ["Hidrogen (82.5%)", "Helium (15.2%)", "Metana (2.3%)"]
  },
  {
    id: "neptunus",
    name: "Neptunus",
    color: "#3b82f6", // dark deep sapphire blue
    colorSec: "#1d4ed8",
    size: 17,
    realSizeKm: 49244,
    distance: 360,
    orbitalSpeed: 0.0008,
    description: "Raksasa es terluar di Tata Surya kita yang diselimuti kabut biru pekat dan diterjang angin badai supersonik yang sangat kencang, melebihi kecepatan suara di Bumi.",
    triviaList: [
      "Neptunus berjarak sangat jauh sehingga membutuhkan waktu sekitar 165 tahun Bumi untuk menyelesaikan satu orbit tunggal.",
      "Angin kencangnya dapat berembus hingga kecepatan 2.100 km/jam, angin tercepat di Tata Surya!",
      "Satelit terbesarnya, Triton, mengitari Neptunus secara retrogard (mundur), menandakan ia adalah objek sabuk Kuiper yang tertangkap.",
      "Memiliki bintik-bintik badai gelap raksasa serupa dengan bintik merah Yupiter, yang muncul dan menghilang bergantian."
    ],
    mass: "1.024 × 10^26 kg (17 kali Bumi)",
    gravity: 11.15,
    tempRange: "-200°C rata-rata",
    dayLength: "16 jam 6 menit",
    yearLength: "165 tahun Bumi",
    satellites: ["Triton (Gletser nitrogen cair)", "Nereid", "Proteus", "+13 lainnya"],
    atmosphere: ["Hidrogen (80%)", "Helium (19%)", "Metana (1.5%)"]
  }
];

export const GENERAL_QUIZ: QuizQuestion[] = [
  {
    id: 1,
    question: "Manakah planet terbesar di Tata Surya kita?",
    options: ["Saturnus", "Yupiter", "Bumi", "Neptunus"],
    answerIndex: 1,
    explanation: "Yupiter adalah planet terbesar di Tata Surya. Ukurannya begitu besar sehingga semua planet lain bisa muat di dalamnya secara bersamaan."
  },
  {
    id: 2,
    question: "Mengapa planet Mars terlihat kemerahan?",
    options: [
      "Karena sangat panas dan terbakar",
      "Karena banyak tumbuhan berwarna merah",
      "Karena kandungan zat besi oksida (karat) di permukaannya",
      "Karena disinari oleh satelitnya"
    ],
    answerIndex: 2,
    explanation: "Mars tertutup oleh debu besi oksida, zat yang sama yang menyebabkan karat besi. Itulah sebabnya Mars dikenal sebagai Planet Merah."
  },
  {
    id: 3,
    question: "Planet manakah yang rotasinya miring ekstrem sehingga terlihat menggelinding?",
    options: ["Uranus", "Venus", "Merkurius", "Mars"],
    answerIndex: 0,
    explanation: "Uranus memiliki kemiringan sumbu ekstrem 98 derajat, berspekulasi akibat tabrakan masif di masa purbanya, menyebabkannya berotasi menyamping."
  },
  {
    id: 4,
    question: "Meskipun bukan yang terdekat dengan Matahari, planet manakah yang terpanas di Tata Surya kita?",
    options: ["Merkurius", "Venus", "Yupiter", "Mars"],
    answerIndex: 1,
    explanation: "Venus adalah yang terpanas karena memiliki atmosfer super tebal yang penuh karbon dioksida, yang memerangkap panas Matahari dalam efek rumah kaca ekstrem (mencapai 462°C!)."
  },
  {
    id: 5,
    question: "Cincin megah Saturnus sebagian besar terbentuk dari material apa?",
    options: ["Gas helium cair", "Batu obsidian dan lava", "Serpihan es air, debu, dan batuan kosmik", "Emas murni cair"],
    answerIndex: 2,
    explanation: "Cincin Saturnus yang menakjubkan tersusun dari bongkahan-bongkahan es air (dari mikroskopis hingga seukuran rumah) dicampur dengan sedikit debu kosmik."
  },
  {
    id: 6,
    question: "Bulan terbesar di Tata Surya kita bernama Ganymede. Ia mengitari planet mana?",
    options: ["Saturnus", "Uranus", "Yupiter", "Bumi"],
    answerIndex: 2,
    explanation: "Ganymede adalah bulan terbesar di Tata Surya, bahkan lebih besar daripada planet Merkurius, dan mengorbit planet raksasa Yupiter."
  },
  {
    id: 7,
    question: "Berapa lama waktu yang dibutuhkan cahaya Matahari untuk sampai ke permukaan Bumi?",
    options: ["Sekitar 8 menit", "Sekitar 1 jam", "Hampir instan (0.1 detik)", "1 hari penuh"],
    answerIndex: 0,
    explanation: "Cahaya bergerak secepat 300.000 km/detik. Karena jarak Bumi-Matahari berkisar 150 juta km, cahaya memerlukan sekitar 8 menit dan 20 detik untuk tiba."
  },
  {
    id: 8,
    question: "Objek astronomi apa yang berada di pusat Tata Surya kita?",
    options: ["Bumi", "Lubang Hitam (Black Hole)", "Matahari", "Bintang Alpha Centauri"],
    answerIndex: 2,
    explanation: "Matahari adalah bintang induk yang berada di pusat Tata Surya kita. Gravitasi raksasanya menjaga jalur orbit seluruh planet."
  }
];
