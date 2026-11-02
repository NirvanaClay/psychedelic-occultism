const { slugify } = require('../middleware/slugMiddleware');

const personData = [
  {
    name: "Carl Jung",
    image: "/images/jung.jpg",
    bio: "Carl Gustav Jung (1875–1961) was a Swiss psychiatrist and the founder of analytical psychology. Initially a close collaborator of Sigmund Freud, Jung developed an independent approach to psychology centered on the relationship between consciousness and the unconscious. His influential ideas include the collective unconscious, archetypes, psychological types, the shadow, synchronicity, and individuation. Jung also investigated dreams, mythology, religion, alchemy, and mystical experience, arguing that symbolic material could illuminate the development and transformation of the psyche."
  },
  {
    name: "Terence McKenna",
    image: "/images/mckenna.jpg",
    bio: "Terence McKenna (1946–2000) was an American ethnobotanist, author, and lecturer known for his explorations of psychedelic experiences, shamanism, consciousness, and human culture. His work frequently examined the relationship between psychoactive plants, language, imagination, and the development of civilization. McKenna's books include Food of the Gods, True Hallucinations, and The Archaic Revival. His speculative ideas, including the stoned ape hypothesis and novelty theory, became influential in psychedelic culture despite lacking broad scientific acceptance."
  },
  {
    name: "Timothy Leary",
    image: "/images/leary.webp",
    bio: "Timothy Leary (1920–1996) was an American psychologist and prominent advocate of psychedelic exploration. During the early 1960s, he conducted research involving psilocybin and other psychedelic substances at Harvard University before becoming a leading public figure in the counterculture. Leary helped popularize the phrase 'Turn on, tune in, drop out' and coauthored The Psychedelic Experience with Ralph Metzner and Richard Alpert. His advocacy and controversial public activities contributed to debates over psychedelic research, individual freedom, and consciousness."
  },
  {
    name: "Alan Watts",
    image: "/images/watts.webp",
    bio: "Alan Watts (1915–1973) was a British-born writer, speaker, and interpreter of Asian philosophy for Western audiences. Drawing particularly on Zen Buddhism, Daoism, and Hindu traditions, Watts explored the nature of selfhood, consciousness, reality, and the limitations of ordinary conceptual thinking. His works include The Wisdom of Insecurity, The Way of Zen, and The Book: On the Taboo Against Knowing Who You Are. His accessible lectures helped introduce nondual and contemplative ideas to a broad audience."
  },
  {
    name: "Aleister Crowley",
    image: "/images/crowley.jpg",
    bio: "Aleister Crowley (1875–1947) was an English occultist, ceremonial magician, writer, and founder of the religious and philosophical system known as Thelema. Central to Thelema is the principle expressed in The Book of the Law: 'Do what thou wilt shall be the whole of the Law.' Crowley was associated with the Hermetic Order of the Golden Dawn and later developed his own ritual and esoteric teachings. His work influenced modern ceremonial magic, Western esotericism, and various countercultural movements."
  },
  {
    name: "John C. Lilly",
    image: "/images/lilly1.jpg",
    bio: "John C. Lilly (1915–2001) was an American physician, neuroscientist, and researcher known for his investigations of consciousness, sensory isolation, and dolphin communication. He developed early isolation tanks to study the effects of reduced sensory input and later explored altered states through personal experimentation. His books include Programming and Metaprogramming in the Human Biocomputer and The Center of the Cyclone. Lilly combined scientific inquiry with increasingly speculative interpretations of consciousness and reality."
  },
  {
    name: "Sigmund Freud",
    image: "/images/freud.jpg",
    bio: "Sigmund Freud (1856–1939) was an Austrian neurologist and the founder of psychoanalysis. His theories emphasized unconscious mental processes, repression, dreams, childhood experience, and psychological conflict. Freud's major works include The Interpretation of Dreams, The Psychopathology of Everyday Life, and Civilization and Its Discontents. Although many of his specific theories remain disputed, his influence on psychology, psychotherapy, literature, and cultural interpretations of the unconscious has been extensive."
  },
  {
    name: "William James",
    image: "/images/james.jpg",
    bio: "William James (1842–1910) was an American philosopher and psychologist associated with pragmatism and the development of modern psychology. His writings investigated consciousness, attention, belief, religious experience, and the practical consequences of ideas. In The Varieties of Religious Experience, James examined mystical states and religious conversion from a psychological and philosophical perspective. He also described the noetic quality and ineffability of mystical experiences, concepts that remain influential in the study of consciousness."
  },
  {
    name: "Aldous Huxley",
    image: "/images/huxley.jpg",
    bio: "Aldous Huxley (1894–1963) was an English novelist, essayist, and intellectual whose work explored philosophy, spirituality, social criticism, and altered states of consciousness. Best known for the novel Brave New World, he also wrote The Doors of Perception, an account of his experience with mescaline, and The Perennial Philosophy, an examination of recurring themes across religious traditions. Huxley's writings played an important role in twentieth-century discussions of mysticism and psychedelics."
  },
  {
    name: "Joseph Campbell",
    image: "/images/campbell.webp",
    bio: "Joseph Campbell (1904–1987) was an American scholar of comparative mythology and religion. He studied recurring narrative structures and symbolic themes across world mythologies, especially the pattern he called the monomyth or hero's journey. His influential works include The Hero with a Thousand Faces and the four-volume series The Masks of God. Campbell's interpretations of myth influenced literature, psychology, popular culture, and contemporary discussions of personal transformation."
  },
  {
    name: "Mircea Eliade",
    image: "/images/eliade.jpg",
    bio: "Mircea Eliade (1907–1986) was a Romanian historian of religions and writer whose scholarship examined myth, ritual, sacred space, religious symbolism, and shamanism. His major works include The Sacred and the Profane, Patterns in Comparative Religion, and Shamanism: Archaic Techniques of Ecstasy. Eliade emphasized the distinction between sacred and profane experience and explored recurring patterns in religious life. His comparative methods and interpretations have also attracted substantial scholarly criticism."
  },
  {
    name: "Ralph Metzner",
    image: "/images/metzner.jpg",
    bio: "Ralph Metzner (1936–2019) was a German-born American psychologist, author, and researcher associated with early psychedelic studies. Alongside Timothy Leary and Richard Alpert, he participated in psychedelic research at Harvard University and coauthored The Psychedelic Experience. Metzner later explored consciousness, meditation, mythology, ecology, and spiritual transformation. His work frequently sought connections between psychedelic experiences and traditional contemplative practices."
  },
  {
    name: "Ram Dass",
    image: "/images/dass.jpg",
    bio: "Ram Dass (1931–2019), born Richard Alpert, was an American psychologist, spiritual teacher, and author. After participating in psychedelic research with Timothy Leary at Harvard, he traveled to India and became a student of Neem Karoli Baba. His book Be Here Now helped introduce Hindu devotional teachings, meditation, and present-moment awareness to Western countercultural audiences. His later work emphasized compassion, service, spiritual practice, and the transformation of personal identity."
  },
  {
    name: "Stanislav Grof",
    image: "/images/grof.jpeg",
    bio: "Stanislav Grof (born 1931) is a Czech-born psychiatrist and researcher known for his work on psychedelic psychotherapy, nonordinary states of consciousness, and transpersonal psychology. His investigations of LSD-assisted psychotherapy led him to propose an expanded model of the psyche that includes perinatal and transpersonal dimensions. He later helped develop Holotropic Breathwork with Christina Grof. His theories have been influential in transpersonal circles but remain controversial within mainstream psychology."
  },
  {
    name: "Abraham Maslow",
    image: "/images/maslow.jpg",
    bio: "Abraham Maslow (1908–1970) was an American psychologist and a major figure in humanistic psychology. He is widely known for his hierarchy of needs and his investigations of self-actualization, creativity, and psychological well-being. Maslow introduced the concept of peak experiences to describe moments of extraordinary fulfillment, insight, or perceived unity. His work influenced humanistic and transpersonal approaches to psychology."
  },
  {
    name: "Plotinus",
    image: "/images/plotinus.jpeg",
    bio: "Plotinus (c. 204/205–270 CE) was a philosopher of the Roman Empire and a central figure in the development of Neoplatonism. His teachings describe reality as emanating from the One, an ultimate principle beyond ordinary categories of being and thought. Through Intellect and Soul, the multiplicity of existence proceeds from this transcendent source. His writings, collected by his student Porphyry as the Enneads, profoundly influenced later Christian, Islamic, and Western mystical philosophy."
  },
  {
    name: "Meister Eckhart",
    image: "/images/eckhart.jpg",
    bio: "Meister Eckhart (c. 1260–c. 1328) was a German Dominican theologian, preacher, and Christian mystic. His sermons and theological writings explored detachment, divine union, the ground of the soul, and the birth of the Word within the human person. Eckhart emphasized the transformation of the inner life through surrender and spiritual poverty. Certain propositions associated with his teachings were condemned by Pope John XXII after his death, although his influence on Christian mysticism endured."
  },
  {
    name: "Pseudo-Dionysius the Areopagite",
    image: "/images/areopagite.jpg",
    bio: "Pseudo-Dionysius the Areopagite was an influential Christian theologian and mystical writer, generally dated to the late fifth or early sixth century. Writing under the name of a figure mentioned in the New Testament, he developed an influential account of divine transcendence, celestial hierarchy, and apophatic theology. His works include The Mystical Theology and The Divine Names. His thought deeply shaped Eastern Orthodox theology and medieval Western mysticism."
  },
  {
    name: "Gregory Palamas",
    image: "/images/palamas.jpg",
    bio: "Gregory Palamas (c. 1296–1359) was a Byzantine theologian, monk, and Archbishop of Thessalonica. He is especially known for defending the contemplative tradition of hesychasm and articulating the distinction between God's unknowable essence and divine energies through which human beings may participate in divine life. His theology became highly influential in Eastern Orthodox Christianity, particularly in discussions of prayer, mystical experience, and theosis."
  },
  {
    name: "Evagrius Ponticus",
    image: "/images/ponticus.jpg",
    bio: "Evagrius Ponticus (345–399) was an early Christian monk, theologian, and influential writer on ascetic practice and contemplative prayer. Drawing on the Egyptian desert monastic tradition, he analyzed recurring patterns of tempting thoughts and described spiritual development through disciplined attention, purification, and prayer. His writings significantly influenced Eastern Christian spirituality, although some teachings associated with his intellectual tradition later became controversial."
  },
  {
    name: "Hermes Trismegistus",
    image: "/images/trismegistus.jpg",
    bio: "Hermes Trismegistus is a legendary figure associated with the fusion of the Greek god Hermes and the Egyptian god Thoth. A body of philosophical and religious writings attributed to him, including the Corpus Hermeticum, emerged largely in the Hellenistic and Roman periods. These texts explore divine intellect, cosmology, spiritual rebirth, and humanity's relationship to the cosmos. Hermes became a foundational authority in later Hermetic and Western esoteric traditions."
  },
  {
    name: "Giordano Bruno",
    image: "/images/bruno.jpg",
    bio: "Giordano Bruno (1548–1600) was an Italian philosopher, former Dominican friar, and writer whose work combined cosmological speculation, Renaissance magic, and philosophical theology. He advocated an infinite universe containing innumerable worlds and developed distinctive ideas about nature, divinity, and the human mind. Bruno was executed by the Roman Inquisition after a lengthy heresy trial. His thought has been interpreted in the histories of philosophy, science, and Western esotericism."
  },
  {
    name: "Paracelsus",
    image: "/images/paracelsus.jpg",
    bio: "Paracelsus (c. 1493–1541) was a Swiss-German physician, alchemist, and natural philosopher who challenged established medical authorities of his time. He emphasized chemical approaches to medicine and understood the human body in relation to broader cosmic and spiritual processes. His writings influenced early modern medicine, alchemy, and esoteric thought, particularly ideas concerning correspondences between the microcosm and macrocosm."
  },
  {
    name: "Arthur Schopenhauer",
    image: "/images/schopenhauer.jpg",
    bio: "Arthur Schopenhauer (1788–1860) was a German philosopher best known for The World as Will and Representation. He argued that the world as experienced is representation and that a fundamental, striving will underlies phenomenal existence. His philosophy emphasized suffering, desire, aesthetic contemplation, and compassion. Schopenhauer also engaged deeply with Indian philosophical and religious texts, influencing later European discussions of Buddhism, metaphysics, and consciousness."
  },
  {
    name: "Friedrich Nietzsche",
    image: "/images/nietzsche.webp",
    bio: "Friedrich Nietzsche (1844–1900) was a German philosopher and cultural critic whose writings challenged conventional morality, religious authority, and inherited philosophical assumptions. His influential ideas include the death of God, the will to power, eternal recurrence, and the Übermensch. His works include Thus Spoke Zarathustra, Beyond Good and Evil, and On the Genealogy of Morality. Nietzsche's thought has shaped existentialism, psychology, literature, and modern debates about meaning and values."
  }
];

personData.forEach(item => {
  item.slug = slugify(item.name);
});

module.exports = personData;

