const { slugify } = require('../middleware/slugMiddleware');

const sourceData = [
  // SACRED TEXTS AND CLASSICAL WORKS
  {
    title: "Bible",
    personSlugs: [],
    spiritualitySlugs: ["christianity"],
    type: "Sacred Text",
    image: "/images/book.png",
    description: "The collection of sacred writings central to Christianity, comprising the Old and New Testaments. Its books encompass law, history, poetry, prophecy, gospels, letters, and apocalyptic literature, written and compiled over many centuries."
  },
  {
    title: "Corpus Hermeticum",
    personSlugs: ["hermes-trismegistus"],
    spiritualitySlugs: ["occultism"],
    type: "Sacred Text",
    image: "",
    description: "A collection of Greek philosophical and religious treatises attributed to Hermes Trismegistus, largely composed during the early centuries of the Roman Empire. The texts explore divine intellect, the cosmos, spiritual rebirth, and the human relationship with ultimate reality."
  },
  {
    title: "Enneads",
    personSlugs: ["plotinus"],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Book",
    image: "",
    description: "A collection of philosophical treatises by Plotinus, arranged and edited by his student Porphyry. The work develops Neoplatonic metaphysics through discussions of the One, Intellect, Soul, contemplation, and the soul's return toward its ultimate source."
  },
  {
    title: "The Mystical Theology",
    personSlugs: ["pseudo-dionysius-the-areopagite"],
    spiritualitySlugs: ["christianity"],
    type: "Book",
    image: "",
    description: "A short but influential work of Christian mystical theology attributed to Pseudo-Dionysius. It describes the ascent toward God through the transcendence of affirmative concepts and the recognition that divine reality exceeds ordinary language and understanding."
  },
  {
    title: "The Divine Names",
    personSlugs: ["pseudo-dionysius-the-areopagite"],
    spiritualitySlugs: ["christianity"],
    type: "Book",
    image: "",
    description: "A theological treatise exploring the names and attributes applied to God, including goodness, being, life, and wisdom. It combines affirmative theological language with an emphasis on the ultimate transcendence of divine reality."
  },
  {
    title: "The Triads",
    personSlugs: ["gregory-palamas"],
    spiritualitySlugs: ["christianity"],
    type: "Book",
    image: "",
    description: "A major theological work by Gregory Palamas defending the contemplative practice of hesychasm. It articulates the distinction between the divine essence and energies and discusses the possibility of direct participation in divine life."
  },
  {
    title: "On Prayer",
    personSlugs: ["evagrius-ponticus"],
    spiritualitySlugs: ["christianity"],
    type: "Book",
    image: "",
    description: "An influential early Christian ascetic text traditionally associated with Evagrius Ponticus. It offers practical and theological reflections on prayer, attention, inner purification, and freedom from distracting thoughts."
  },

  // JUNGIAN PSYCHOLOGY AND THE UNCONSCIOUS
  {
    title: "The Red Book",
    personSlugs: ["carl-jung"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Carl Jung's illustrated record of imaginative encounters and inner experiences, developed primarily during the years following his break with Freud. The work explores symbolic figures, psychological transformation, myth, and the relationship between consciousness and the unconscious."
  },
  {
    title: "Psychological Types",
    personSlugs: ["carl-jung"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Jung's influential study of psychological attitudes and functions, introducing the distinction between introversion and extraversion and exploring different ways individuals perceive and evaluate experience."
  },
  {
    title: "The Archetypes and the Collective Unconscious",
    personSlugs: ["carl-jung"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "A collection of Jung's writings examining archetypes, the collective unconscious, the mother archetype, rebirth symbolism, and the psychological significance of mythological imagery."
  },
  {
    title: "Aion",
    personSlugs: ["carl-jung"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "A major work of analytical psychology examining the symbolism of the Self, the shadow, and the psychological interpretation of Christian and alchemical imagery."
  },
  {
    title: "Man and His Symbols",
    personSlugs: ["carl-jung"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "An accessible introduction to Jungian psychology and the interpretation of dreams and symbols, developed by Jung and several collaborators. The work explores how symbolic imagery reflects unconscious psychological processes."
  },
  {
    title: "The Interpretation of Dreams",
    personSlugs: ["sigmund-freud"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Freud's foundational work of psychoanalysis, presenting dreams as meaningful expressions of unconscious wishes and conflicts. It introduces influential concepts including dream-work, condensation, displacement, and manifest and latent dream content."
  },
  {
    title: "Civilization and Its Discontents",
    personSlugs: ["sigmund-freud"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "An exploration of the tensions between individual instinctual desires and the demands of civilization, including Freud's reflections on aggression, guilt, religion, and psychological suffering."
  },
  {
    title: "The Hero with a Thousand Faces",
    personSlugs: ["joseph-campbell"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Joseph Campbell's comparative study of mythological narratives, proposing a recurring pattern of departure, initiation, and return that he called the monomyth or hero's journey."
  },

  // RELIGIOUS EXPERIENCE AND MYSTICISM
  {
    title: "The Varieties of Religious Experience",
    personSlugs: ["william-james"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "William James's influential lectures examining religious conversion, mysticism, saintliness, and the psychological characteristics of religious experience. The work approaches religious life through individual experience rather than institutional doctrine."
  },
  {
    title: "The Perennial Philosophy",
    personSlugs: ["aldous-huxley"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Aldous Huxley's comparative exploration of spiritual teachings from multiple religious traditions, arguing that they share recurring insights concerning ultimate reality, the self, and spiritual transformation."
  },
  {
    title: "The Sacred and the Profane",
    personSlugs: ["mircea-eliade"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Mircea Eliade's study of the distinction between sacred and profane experience, examining religious understandings of space, time, nature, and human existence."
  },
  {
    title: "Shamanism: Archaic Techniques of Ecstasy",
    personSlugs: ["mircea-eliade"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "A comparative study of shamanic traditions, ritual specialists, ecstatic experiences, and spiritual journeys across different cultures."
  },
  {
    title: "Be Here Now",
    personSlugs: ["ram-dass"],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Book",
    image: "",
    description: "Ram Dass's influential work combining autobiography, spiritual teachings, illustrations, and practical guidance on meditation and awareness. It helped introduce Hindu devotional and contemplative ideas to Western audiences."
  },

  // ALAN WATTS AND EASTERN PHILOSOPHY
  {
    title: "The Wisdom of Insecurity",
    personSlugs: ["alan-watts"],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Book",
    image: "/images/book.png",
    description: "Alan Watts's exploration of anxiety, uncertainty, and the difficulty of living fully in the present. Drawing on Eastern philosophical perspectives, the book questions the attempt to achieve lasting psychological security through concepts and expectations."
  },
  {
    title: "The Book: On the Taboo Against Knowing Who You Are",
    personSlugs: ["alan-watts"],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Book",
    image: "/images/book.png",
    description: "An examination of personal identity and the relationship between the individual and the universe. Watts challenges the assumption that the self is a separate entity confronting an external world."
  },
  {
    title: "The Way of Zen",
    personSlugs: ["alan-watts"],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Book",
    image: "",
    description: "An introduction to the historical development and philosophical principles of Zen Buddhism, exploring its relationship with Indian Buddhism, Chinese thought, meditation, and direct experience."
  },
  {
    title: "The Joyous Cosmology",
    personSlugs: ["alan-watts"],
    spiritualitySlugs: ["psychedelics", "eastern-spirituality"],
    type: "Book",
    image: "",
    description: "Alan Watts's reflections on psychedelic experiences and their possible relationship to mystical insight, perception, and the understanding of consciousness."
  },

  // PSYCHEDELICS AND CONSCIOUSNESS
  {
    title: "The Doors of Perception",
    personSlugs: ["aldous-huxley"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "",
    description: "Aldous Huxley's account of his experience with mescaline, examining changes in perception, the filtering of consciousness, and possible connections between psychedelic states, art, and mysticism."
  },
  {
    title: "Heaven and Hell",
    personSlugs: ["aldous-huxley"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "",
    description: "A companion essay to The Doors of Perception exploring visionary experiences, symbolic imagery, light, color, and the relationship between altered perception and religious or artistic expression."
  },
  {
    title: "The Psychedelic Experience",
    personSlugs: ["timothy-leary", "ralph-metzner", "ram-dass"],
    spiritualitySlugs: ["psychedelics", "eastern-spirituality"],
    type: "Book",
    image: "/images/book.png",
    description: "A guide to psychedelic experiences written by Timothy Leary, Ralph Metzner, and Richard Alpert, drawing inspiration from interpretations of the Tibetan Book of the Dead. The work frames psychedelic states in terms of ego dissolution, transformation, and spiritual insight."
  },
  {
    title: "The Politics of Ecstasy",
    personSlugs: ["timothy-leary"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "/images/book.png",
    description: "A collection of Timothy Leary's essays and reflections on psychedelic consciousness, personal freedom, religion, social authority, and the cultural implications of altered states."
  },
  {
    title: "Food of the Gods",
    personSlugs: ["terence-mckenna"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "/images/book.png",
    description: "Terence McKenna's examination of psychoactive plants, human history, and the cultural significance of altered states. The book advances speculative theories about the role of psychedelic substances in human evolution and civilization."
  },
  {
    title: "True Hallucinations",
    personSlugs: ["terence-mckenna"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "/images/book.png",
    description: "Terence McKenna's account of a 1971 expedition to the Colombian Amazon, describing psychedelic experimentation, unusual experiences, and speculative interpretations of consciousness and reality."
  },
  {
    title: "The Archaic Revival",
    personSlugs: ["terence-mckenna"],
    spiritualitySlugs: ["psychedelics", "occultism"],
    type: "Book",
    image: "",
    description: "A collection of Terence McKenna's interviews and writings exploring psychedelics, shamanism, language, cultural transformation, and his vision of a renewed relationship with archaic modes of experience."
  },
  {
    title: "Programming and Metaprogramming in the Human Biocomputer",
    personSlugs: ["john-c-lilly"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "/images/book.png",
    description: "John C. Lilly's exploration of the mind through the metaphor of a programmable biological computer, drawing on research into sensory isolation, consciousness, and altered states."
  },
  {
    title: "The Center of the Cyclone",
    personSlugs: ["john-c-lilly"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "/images/book.png",
    description: "John C. Lilly's autobiographical account of his investigations into consciousness, sensory isolation, spiritual practice, and psychedelic experiences."
  },
  {
    title: "LSD Psychotherapy",
    personSlugs: ["stanislav-grof"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "",
    description: "Stanislav Grof's examination of LSD-assisted psychotherapy, including clinical observations, therapeutic approaches, and his proposed model of the psyche."
  },
  {
    title: "The Holotropic Mind",
    personSlugs: ["stanislav-grof"],
    spiritualitySlugs: ["psychedelics"],
    type: "Book",
    image: "",
    description: "A work by Stanislav Grof and Hal Zina Bennett presenting Grof's expanded model of consciousness, including biographical, perinatal, and transpersonal dimensions."
  },

  // HUMANISTIC PSYCHOLOGY
  {
    title: "Toward a Psychology of Being",
    personSlugs: ["abraham-maslow"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Abraham Maslow's exploration of psychological growth, self-actualization, creativity, and peak experiences, contributing to the development of humanistic psychology."
  },
  {
    title: "Religions, Values, and Peak-Experiences",
    personSlugs: ["abraham-maslow"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Maslow's examination of extraordinary experiences, human values, and the relationship between psychological development and religious or spiritual life."
  },

  // WESTERN OCCULTISM AND HERMETIC TRADITIONS
  {
    title: "The Book of the Law",
    personSlugs: ["aleister-crowley"],
    spiritualitySlugs: ["occultism"],
    type: "Sacred Text",
    image: "/images/book.png",
    description: "The foundational sacred text of Thelema, written by Aleister Crowley in 1904 and attributed by him to a communication from an entity named Aiwass. It introduces central Thelemic principles concerning True Will, freedom, and spiritual identity."
  },
  {
    title: "Magick Without Tears",
    personSlugs: ["aleister-crowley"],
    spiritualitySlugs: ["occultism"],
    type: "Book",
    image: "/images/book.png",
    description: "A collection of Aleister Crowley's letters explaining concepts and practices associated with ceremonial magic, Thelema, occult symbolism, and spiritual discipline."
  },
  {
    title: "Magick in Theory and Practice",
    personSlugs: ["aleister-crowley"],
    spiritualitySlugs: ["occultism"],
    type: "Book",
    image: "",
    description: "Crowley's systematic presentation of ceremonial magic, ritual techniques, symbolic correspondences, and the relationship between magical practice and True Will."
  },
  {
    title: "The Book of Thoth",
    personSlugs: ["aleister-crowley"],
    spiritualitySlugs: ["occultism"],
    type: "Book",
    image: "",
    description: "Crowley's interpretation of the Tarot, explaining the symbolism and esoteric correspondences of the Thoth Tarot deck developed in collaboration with artist Frieda Harris."
  },

  // PHILOSOPHY AND METAPHYSICS
  {
    title: "The World as Will and Representation",
    personSlugs: ["arthur-schopenhauer"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Schopenhauer's major philosophical work arguing that the world appears to consciousness as representation while an underlying striving will constitutes its deeper metaphysical reality."
  },
  {
    title: "Thus Spoke Zarathustra",
    personSlugs: ["friedrich-nietzsche"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Nietzsche's philosophical narrative exploring self-overcoming, the death of God, the Übermensch, eternal recurrence, and the creation of values."
  },
  {
    title: "Beyond Good and Evil",
    personSlugs: ["friedrich-nietzsche"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "Nietzsche's critique of traditional philosophical assumptions and moral systems, examining truth, power, psychology, and the origins of values."
  },
  {
    title: "On the Genealogy of Morality",
    personSlugs: ["friedrich-nietzsche"],
    spiritualitySlugs: [],
    type: "Book",
    image: "",
    description: "A philosophical investigation into the historical and psychological development of moral concepts, including guilt, resentment, punishment, and ascetic ideals."
  },

  // ADDITIONAL CLASSICAL AND MYSTICAL WRITINGS
  {
    title: "The Cloud of Unknowing",
    personSlugs: [],
    spiritualitySlugs: ["christianity"],
    type: "Book",
    image: "",
    description: "An anonymous fourteenth-century English work of Christian contemplative spirituality emphasizing loving attention to God beyond conceptual understanding."
  },
  {
    title: "The Upanishads",
    personSlugs: [],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Sacred Text",
    image: "",
    description: "A diverse collection of ancient Indian philosophical and religious texts exploring the self, ultimate reality, knowledge, liberation, and the relationship between Atman and Brahman."
  },
  {
    title: "Bhagavad Gita",
    personSlugs: [],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Sacred Text",
    image: "",
    description: "A Hindu sacred text presented as a dialogue between Krishna and Arjuna, exploring duty, action, devotion, knowledge, and liberation."
  },
  {
    title: "Tao Te Ching",
    personSlugs: [],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Sacred Text",
    image: "",
    description: "An ancient Chinese philosophical text traditionally attributed to Laozi, exploring the Dao, naturalness, noncoercive action, simplicity, and the relationship between language and ultimate reality."
  },
  {
    title: "The Tibetan Book of the Dead",
    personSlugs: [],
    spiritualitySlugs: ["eastern-spirituality"],
    type: "Sacred Text",
    image: "",
    description: "A Tibetan Buddhist ritual and instructional text associated with guidance through the intermediate states between death and rebirth. Its imagery and structure also influenced twentieth-century interpretations of psychedelic experience."
  }
];

sourceData.forEach(item => {
  item.slug = slugify(item.title);
});

module.exports = sourceData;
