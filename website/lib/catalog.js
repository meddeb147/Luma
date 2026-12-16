// LUMA catalogue — exactly two launch products.
// ⚠️ Every value set to TBD is owner/laboratory information that has NOT been supplied yet.
//    The site shows a clear "to be confirmed" placeholder for it. Never replace a TBD with a guess:
//    fill it only with data from the manufacturer and the cosmetic safety assessor.
// Prices, stock and delivery are NOT here: they are set by the owner in /admin (lib/settings.js).

export const TBD = null;

export const PRODUCTS = [
  {
    id: 'underarm',
    slug: 'underarm-cream',
    accent: 'blush',
    name: { fr: 'LUMA Underarm Cream', ar: 'LUMA Underarm Cream' },
    kind: { fr: 'Crème déodorante pour les aisselles', ar: 'كريم مزيل للرائحة للإبطين' },
    useArea: { fr: 'Aisselles uniquement', ar: 'للإبطين فقط' },
    card: {
      fr: 'Un soin déodorant du quotidien pour la routine des aisselles. Consultez les ingrédients et le mode d’emploi.',
      ar: 'عناية يومية مزيلة للرائحة لروتين الإبطين. اطّلعي على المكوّنات وطريقة الاستعمال.',
    },
    description: {
      fr: 'Une crème déodorante pensée pour votre routine des aisselles, présentée dans un tube push-up en carton au toucher mat. Découvrez la formule, les ingrédients et le mode d’emploi avant utilisation.',
      ar: 'كريم مزيل للرائحة صُمّم لروتين العناية بالإبطين، في أنبوب كرتوني بآلية دفع وملمس مطفي. اكتشفي التركيبة والمكوّنات وطريقة الاستعمال قبل الاستخدام.',
    },
    images: [
      { src: '/products/underarm-packshot.webp', w: 1100, h: 1696, alt: { fr: 'Tube LUMA Underarm Cream en carton rose, ouvert, capuchon rose posé contre le tube, fleurs roses', ar: 'أنبوب LUMA Underarm Cream الكرتوني الوردي مفتوحًا، والغطاء الوردي بجانبه، مع زهور وردية' } },
      { src: '/products/underarm-open-cream.webp', w: 1000, h: 667, alt: { fr: 'Tube ouvert : la crème épaisse affleure en haut du tube', ar: 'الأنبوب مفتوح: الكريم الكثيف يظهر في أعلاه' } },
      { src: '/products/underarm-label-closeup.webp', w: 900, h: 1117, alt: { fr: 'Gros plan sur le tube en papier imprimé de fleurs roses', ar: 'لقطة قريبة للأنبوب الورقي المطبوع بزهور وردية' } },
      { src: '/images/lifestyle-arm-raised.webp', w: 900, h: 926, alt: { fr: 'Femme détendue, bras levé', ar: 'امرأة مسترخية ترفع ذراعها' } },
      { src: '/products/caps-pink.webp', w: 800, h: 862, alt: { fr: 'Le capuchon rose amovible', ar: 'الغطاء الوردي القابل للنزع' } },
    ],
    facts: {
      inci: TBD,
      net: TBD,           // e.g. "50 g" — from the manufacturer
      directions: TBD,    // approved by manufacturer / safety assessor
      warnings: TBD,      // formula-specific precautions
      pao: TBD,           // period after opening / expiry
      storage: TBD,
      manufacturer: TBD,  // manufacturer + responsible person
      origin: TBD,
    },
    // Generic precautions safe for any cosmetic; the assessor must still validate them.
    baseWarnings: {
      fr: ['Usage externe, sur les aisselles uniquement.', 'Ne pas appliquer sur une peau lésée, irritée ou fraîchement rasée si cela provoque un inconfort.', 'En cas d’irritation, cesser l’utilisation.', 'Tenir hors de portée des enfants.'],
      ar: ['للاستعمال الخارجي، على الإبطين فقط.', 'لا يُوضع على جلد مجروح أو متهيّج أو بعد الحلاقة مباشرة إذا سبّب ذلك انزعاجًا.', 'عند حدوث تهيّج، أوقفي الاستعمال.', 'يُحفظ بعيدًا عن متناول الأطفال.'],
    },
  },
  {
    id: 'intimate',
    slug: 'intimate-freshness-cream',
    accent: 'lavender',
    name: { fr: 'LUMA Intimate Freshness Cream', ar: 'LUMA Intimate Freshness Cream' },
    kind: { fr: 'Crème fraîcheur pour la zone intime externe', ar: 'كريم انتعاش للمنطقة الحميمة الخارجية' },
    useArea: { fr: 'Usage externe uniquement', ar: 'للاستعمال الخارجي فقط' },
    approvedAreas: TBD, // exact external skin areas approved by the safety assessor
    card: {
      fr: 'Un soin déodorant pour la peau externe de la zone intime, sur les zones approuvées. Lisez les zones d’application et les précautions avant usage.',
      ar: 'عناية مزيلة للرائحة لجلد المنطقة الحميمة الخارجي، على المناطق المعتمدة فقط. اقرئي مناطق الاستعمال والاحتياطات قبل الاستخدام.',
    },
    description: {
      fr: 'Une crème pensée pour une routine d’hygiène intime externe douce et discrète, dans un tube push-up en carton lavande. Vérifiez les zones d’application approuvées, la liste complète des ingrédients et les précautions avant utilisation.',
      ar: 'كريم صُمّم لروتين عناية حميمة خارجية لطيف وكتوم، في أنبوب كرتوني بلون الخزامى بآلية دفع. تحقّقي من مناطق الاستعمال المعتمدة وقائمة المكوّنات الكاملة والاحتياطات قبل الاستخدام.',
    },
    images: [
      { src: '/products/intimate-packshot.webp', w: 1100, h: 1515, alt: { fr: 'Tube LUMA Intimate Freshness Cream en carton lavande, ouvert, capuchon lavande, brins de lavande', ar: 'أنبوب LUMA Intimate Freshness Cream الكرتوني البنفسجي مفتوحًا، والغطاء البنفسجي، مع أغصان الخزامى' } },
      { src: '/products/intimate-open-cream.webp', w: 1000, h: 667, alt: { fr: 'Tube ouvert : la crème épaisse affleure en haut du tube', ar: 'الأنبوب مفتوح: الكريم الكثيف يظهر في أعلاه' } },
      { src: '/products/intimate-label-closeup.webp', w: 900, h: 1140, alt: { fr: 'Gros plan sur le tube en papier imprimé de fleurs lavande', ar: 'لقطة قريبة للأنبوب الورقي المطبوع بزهور الخزامى' } },
      { src: '/products/caps-lavender.webp', w: 800, h: 967, alt: { fr: 'Le capuchon lavande amovible', ar: 'الغطاء البنفسجي القابل للنزع' } },
      { src: '/images/botanical-lavender.webp', w: 700, h: 1005, alt: { fr: 'Brins de lavande', ar: 'أغصان الخزامى' } },
    ],
    facts: { inci: TBD, net: TBD, directions: TBD, warnings: TBD, pao: TBD, storage: TBD, manufacturer: TBD, origin: TBD },
    baseWarnings: {
      fr: [
        'Usage externe uniquement, sur les zones de peau approuvées.',
        'Ne pas appliquer à l’intérieur du vagin, sur l’entrée du vagin ni sur les muqueuses.',
        'Ne pas appliquer sur une peau lésée ou irritée. En cas d’irritation, cesser l’utilisation.',
        'Ce produit n’est pas un médicament et ne traite aucune affection.',
        'Une odeur inhabituelle ou persistante, surtout avec démangeaisons, douleur, irritation ou pertes inhabituelles, doit être signalée à un professionnel de santé.',
        'Tenir hors de portée des enfants.',
      ],
      ar: [
        'للاستعمال الخارجي فقط، على مناطق الجلد المعتمدة.',
        'لا يُوضع داخل المهبل ولا على فتحته ولا على الأغشية المخاطية.',
        'لا يُوضع على جلد مجروح أو متهيّج. عند حدوث تهيّج، أوقفي الاستعمال.',
        'هذا المنتج ليس دواءً ولا يعالج أيّ حالة صحية.',
        'الرائحة غير المعتادة أو المستمرّة، خاصة مع حكّة أو ألم أو تهيّج أو إفرازات غير معتادة، تستوجب استشارة مختصّ في الصحة.',
        'يُحفظ بعيدًا عن متناول الأطفال.',
      ],
    },
  },
];

export const productBySlug = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const productById = (id) => PRODUCTS.find((p) => p.id === id);

export const GOVERNORATES = [
  ['tunis', 'Tunis', 'تونس'], ['ariana', 'Ariana', 'أريانة'], ['benarous', 'Ben Arous', 'بن عروس'], ['manouba', 'Manouba', 'منوبة'],
  ['nabeul', 'Nabeul', 'نابل'], ['zaghouan', 'Zaghouan', 'زغوان'], ['bizerte', 'Bizerte', 'بنزرت'], ['beja', 'Béja', 'باجة'],
  ['jendouba', 'Jendouba', 'جندوبة'], ['kef', 'Le Kef', 'الكاف'], ['siliana', 'Siliana', 'سليانة'], ['sousse', 'Sousse', 'سوسة'],
  ['monastir', 'Monastir', 'المنستير'], ['mahdia', 'Mahdia', 'المهدية'], ['sfax', 'Sfax', 'صفاقس'], ['kairouan', 'Kairouan', 'القيروان'],
  ['kasserine', 'Kasserine', 'القصرين'], ['sidibouzid', 'Sidi Bouzid', 'سيدي بوزيد'], ['gabes', 'Gabès', 'قابس'], ['medenine', 'Médenine', 'مدنين'],
  ['tataouine', 'Tataouine', 'تطاوين'], ['gafsa', 'Gafsa', 'قفصة'], ['tozeur', 'Tozeur', 'توزر'], ['kebili', 'Kébili', 'قبلي'],
].map(([id, fr, ar]) => ({ id, fr, ar }));
export const GOV_IDS = GOVERNORATES.map((g) => g.id);

export const STATUSES = [
  { id: 'new', label: 'Nouvelle', color: '#2563EB' },
  { id: 'confirmed', label: 'Confirmée', color: '#7C3AED' },
  { id: 'shipped', label: 'Expédiée', color: '#D97706' },
  { id: 'delivered', label: 'Livrée', color: '#16A34A' },
  { id: 'returned', label: 'Retournée', color: '#DC2626' },
  { id: 'cancelled', label: 'Annulée', color: '#6B7280' },
];
export const STATUS_IDS = STATUSES.map((s) => s.id);
