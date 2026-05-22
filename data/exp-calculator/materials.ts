export type MaterialItem = {
  name_id: string;
  name_en: string;
  qty: number;
  source_id: string;
  source_en: string;
};

export type MqMaterial = {
  questId: string;
  items: MaterialItem[];
};

export const mqMaterials: MqMaterial[] = [
  {
    questId: "Gua Naga",
    items: [
      {
        name_id: "Daun Colon",
        name_en: "Colon Leaf",
        qty: 5,
        source_id: "Colon — Tanah pembangunan",
        source_en: "Colon — Land under development",
      },
      {
        name_id: "Sisik Naga",
        name_en: "Hard dragon skin",
        qty: 2,
        source_id: "Pedra — Padang garam reug",
        source_en: "Piedra — Reug salt plains wanderers camp",
      },
      {
        name_id: "Daging Domba",
        name_en: "Lamb meat",
        qty: 1,
        source_id: "Wooly — Padang garam reug",
        source_en: "Wooly — Reug salt plains wanderers camp",
      },
    ],
  },
  {
    questId: "Dupa Pemurnian",
    items: [
      {
        name_id: "Sayap Peri",
        name_en: "Fairy feather",
        qty: 3,
        source_id: "Roar — Kuil runtuh area 2/3",
        source_en: "Roar — Ruined temple area 2/3",
      },
      {
        name_id: "Paruh Tebal",
        name_en: "Thick beak",
        qty: 3,
        source_id: "Beak — Kuil runtuh area 1",
        source_en: "Beak — Ruined temple area 1",
      },
      {
        name_id: "Sulur",
        name_en: "Vine",
        qty: 3,
        source_id: "Pain Leaf — Tanah genting kaus",
        source_en: "Pain Leaf — Isthmus Of Kaus",
      },
    ],
  },
  {
    questId: "Ujian Kastil Setan Bulan",
    items: [
      {
        name_id: "koin Ksatria",
        name_en: "Swordsman Stone Coin",
        qty: 20,
        source_id: "Boneka pendekar — Kastil setan bulan",
        source_en: "Sword marionette - New moon place",
      },
    ],
  },
  {
    questId: "Musuh Terkuat...?",
    items: [
      {
        name_id: "Daging Tikus Pasir",
        name_en: "Sand mole meat",
        qty: 1,
        source_id: "Tikus pasir - Tanah tinggi centerio",
        source_en: "Sand mole - Centerio highlands",
      },
      {
        name_id: "Cakar Binatang Buas",
        name_en: "Beast claw",
        qty: 3,
        source_id: "Foxiger - Tanah tinggi centerio",
        source_en: "Foxiger - Centerio highlands",
      },
      {
        name_id: "Kulit Kodok Pasir",
        name_en: "Sand frog skin",
        qty: 5,
        source_id: "Sand frosch - Tanah tinggi centerio",
        source_en: "Sand frosch - Centerio highlands",
      },
    ],
  },
  {
    questId: "Takdir Benteng",
    items: [
      {
        name_id: "Taring Bergerigi",
        name_en: "Jagged Fang",
        qty: 10,
        source_id: "Gob roga - Gua Bawah Tanah Saham area 2",
        source_en: "Gob roga - Saham underground cave area 2",
      },
      {
        name_id: "Kristal Saham",
        name_en: "Saham Crysta",
        qty: 5,
        source_id: "Rotta nemico - Gua Bawah Tanah Saham area 1",
        source_en: "Rotta nemico - Saham underground cave area 1",
      },
      {
        name_id: "Permata Jiwa",
        name_en: "Spiritual Gemstone",
        qty: 1,
        source_id: "Caspy - Makam ratu kuno area 2/3",
        source_en: "Cassy -Ancient empress's tomb area 2/3",
      },
    ],
  },
  {
    questId: "Persembunyian Relik Para Dewa",
    items: [
      {
        name_id: "Anggur Rokoko",
        name_en: "Rokoko Grape",
        qty: 5,
        source_id: "Kijimu - Dataran rokoko",
        source_en: "Kijimu - Rokoko plains",
      },
    ],
  },
  {
    questId: "Operasi Markas Pos Depan",
    items: [
      {
        name_id: "Kayu Labilans",
        name_en: "Labilans Woods",
        qty: 10,
        source_id: "Toretta - Distrik labilans area 1/2",
        source_en: "Toretta - Labilans Sector area 1/2",
      },
    ],
  },
  {
    questId: "Hutan Berjalan",
    items: [
      {
        name_id: "Tanduk Patah",
        name_en: "Broken Horn",
        qty: 20,
        source_id: "Rhinoceros - Rawa panau pelarian area 1/2/3",
        source_en: "Rhinoceros - Fugitive Lake Swamp area 1/2/3",
      },
    ],
  },
  {
    questId: "Perbaikan Bahtera",
    items: [
      {
        name_id: "Bijih Berkembang",
        name_en: "Growing Ore",
        qty: 5,
        source_id: "Petraceras - Kabla jabali | Orictoceras - Kabla jabali",
        source_en: "Petraceras - Kabla jabali | Orictoceras - Kabla jabali",
      },
      {
        name_id: "Batu Jabali",
        name_en: "Jabali Stone",
        qty: 5,
        source_id: "Gemare - Kabla jabali",
        source_en: "Gemare - Kabla jabali",
      },
    ],
  },
  {
    questId: "Pertarungan Hebat dengan Lixi Mutan",
    items: [
      {
        name_id: "Kulit Tebal Berlendir",
        name_en: "Slimy Thick Skin",
        qty: 20,
        source_id: "Romyzon - Latum Wetlands",
        source_en: "Romyzon - Lahan Basah Latum",
      },
      {
        name_id: "Akar Melilit",
        name_en: "Tangled Roots",
        qty: 10,
        source_id:
          "Lileaf - Lahan Tandus Perdida | Wiltileaf - Reruntuhan Desa Eumano area 2",
        source_en:
          "Lileaf - Perdida Wasteland | Wiltileaf - Eumano Village Ruins area 2",
      },
      {
        name_id: "Kayu Menabra",
        name_en: "Menabra Wood",
        qty: 10,
        source_id: "Delphi - Dataran Menabra",
        source_en: "Delphi - Menabra Plains",
      },
    ],
  },
  {
    questId: "Si Pemuda dan Pohon Tua",
    items: [
      {
        name_id: "Pupuk Keruh",
        name_en: "Stagnant Fertilizer",
        qty: 10,
        source_id: "Solvay - Penggunungan Rode Zaag",
        source_en: "Solvay - Rode Zaag Range",
      },
    ],
  },
];
