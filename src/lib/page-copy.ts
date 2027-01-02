/** Two-sentence introductions for generated topic and character pages. */
const TOPIC_INTRO: Record<string, Record<string, [string, string]>> = {
  en: {
    music: [
      "These music playlists are reviewed for children and grouped so a song can start quickly.",
      "Each list stays inside Made for Kids videos that can play in the browser.",
    ],
    "cartoons-stories": [
      "Cartoon and story playlists give children a familiar episode without an open video feed.",
      "Every list on this page was checked by the LoolyTv team before it was added.",
    ],
    learning: [
      "Learning playlists cover letters, numbers, languages and everyday ideas for young children.",
      "Parents can open a list here, then keep watching on the television or a tablet.",
    ],
  },
  fr: {
    music: [
      "Ces playlists de musique sont vérifiées pour les enfants et prêtes à être lancées.",
      "Chaque liste reste dans des vidéos Made for Kids lisibles dans le navigateur.",
    ],
    "cartoons-stories": [
      "Les playlists de dessins animés et d’histoires offrent un épisode familier, sans fil ouvert.",
      "Chaque liste de cette page a été contrôlée par l’équipe LoolyTv avant d’être ajoutée.",
    ],
    learning: [
      "Les playlists pour apprendre couvrent les lettres, les chiffres et les idées du quotidien.",
      "Les parents peuvent ouvrir une liste ici, puis continuer sur la télévision ou une tablette.",
    ],
  },
  ar: {
    music: [
      "قوائم الموسيقى هذه مراجعة للأطفال وجاهزة للتشغيل بسرعة.",
      "تبقى كل قائمة ضمن فيديوهات Made for Kids التي تعمل في المتصفح.",
    ],
    "cartoons-stories": [
      "قوائم الرسوم والقصص تقدّم حلقة مألوفة من دون موجز فيديو مفتوح.",
      "راجع فريق LoolyTv كل قائمة في هذه الصفحة قبل إضافتها.",
    ],
    learning: [
      "قوائم التعلّم تغطي الحروف والأرقام وأفكار الحياة اليومية للصغار.",
      "يمكن للأهل فتح قائمة هنا ثم متابعة المشاهدة على التلفاز أو الجهاز اللوحي.",
    ],
  },
  es: {
    music: [
      "Estas listas de música están revisadas para niños y se pueden empezar enseguida.",
      "Cada lista se queda en vídeos Made for Kids que se pueden ver en el navegador.",
    ],
    "cartoons-stories": [
      "Las listas de dibujos y cuentos ofrecen un episodio conocido, sin un feed abierto.",
      "El equipo de LoolyTv revisó cada lista de esta página antes de añadirla.",
    ],
    learning: [
      "Las listas para aprender cubren letras, números e ideas cotidianas para los más pequeños.",
      "Los padres pueden abrir una lista aquí y seguir viéndola en la tele o en una tableta.",
    ],
  },
};

export function topicIntroduction(locale: string, slug: string, label: string): [string, string] {
  const known = TOPIC_INTRO[locale]?.[slug] ?? TOPIC_INTRO.en[slug];
  if (known) return known;
  if (locale === "fr") {
    return [
      `Les playlists « ${label} » rassemblent des vidéos pour enfants vérifiées par notre équipe.`,
      "Ouvrez une liste pour la regarder ici, sans compte et sans installation.",
    ];
  }
  if (locale === "ar") {
    return [
      `تجمع قوائم «${label}» فيديوهات للأطفال راجعها فريقنا.`,
      "افتحوا قائمة لمشاهدتها هنا، بلا حساب وبلا تثبيت.",
    ];
  }
  if (locale === "es") {
    return [
      `Las listas de «${label}» reúnen vídeos infantiles revisados por nuestro equipo.`,
      "Abrid una lista para verla aquí, sin cuenta y sin instalar nada.",
    ];
  }
  return [
    `${label} playlists gather reviewed videos for children.`,
    "Open a list to watch it here, with no account and nothing to install.",
  ];
}

export function characterIntroduction(locale: string, name: string): [string, string] {
  if (locale === "fr") {
    return [
      `Les playlists de ${name} sont regroupées pour retrouver ce personnage sans chercher ailleurs.`,
      "Chaque liste visible ici peut être ouverte et lue dans le navigateur.",
    ];
  }
  if (locale === "ar") {
    return [
      `قوائم ${name} مجموعة هنا حتى تجدوا هذه الشخصية من دون بحث في مكان آخر.`,
      "كل قائمة ظاهرة هنا يمكن فتحها وتشغيلها في المتصفح.",
    ];
  }
  if (locale === "es") {
    return [
      `Las listas de ${name} están reunidas para encontrar este personaje sin buscar en otro sitio.`,
      "Cada lista visible aquí se puede abrir y ver en el navegador.",
    ];
  }
  return [
    `${name} playlists are gathered here so this character is easy to find.`,
    "Every list on this page can be opened and played in the browser.",
  ];
}

export function passesIndexThreshold(playlistCount: number, label: string, slug: string, intro: [string, string]) {
  const sentences = intro.filter((sentence) => sentence.trim().length > 0);
  // "Music" is a real label; "music" would just be the slug.
  return playlistCount >= 12 && sentences.length >= 2 && label.trim() !== slug.trim();
}
