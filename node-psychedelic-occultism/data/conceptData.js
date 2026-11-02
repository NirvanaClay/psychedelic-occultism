
const conceptData = [
  {
    name: "Collective Unconscious",
    summary: "A concept developed by Carl Jung referring to a shared, inherited dimension of the unconscious mind containing universal psychological patterns and archetypes."
  },
  {
    name: "Archetypes",
    summary: "Universal patterns or organizing structures of the psyche, particularly associated with Jungian psychology, that find expression in dreams, myths, symbols, and human behavior."
  },
  {
    name: "Synchronicity",
    summary: "A concept developed by Carl Jung describing meaningful coincidences between events that are not connected by an apparent causal relationship."
  },
  {
    name: "Individuation",
    summary: "In Jungian psychology, the lifelong process of psychological development through which an individual integrates conscious and unconscious aspects of the psyche."
  },
  {
    name: "Ego Death",
    summary: "An experience involving the temporary dissolution or radical alteration of the ordinary sense of self, often discussed in mystical traditions and psychedelic experiences."
  },
  {
    name: "Nonduality",
    summary: "A philosophical and spiritual perspective emphasizing the fundamental unity or non-separation of reality, often challenging conventional distinctions between subject and object."
  },
  {
    name: "Mystical Experience",
    summary: "An experience characterized by a perceived encounter with ultimate reality, profound unity, transcendence, or sacred significance."
  },
  {
    name: "Altered States of Consciousness",
    summary: "States of awareness that differ substantially from ordinary waking consciousness, including those associated with meditation, dreaming, trance, and psychedelic substances."
  },
  {
    name: "Shadow",
    summary: "In Jungian psychology, aspects of the personality that a person does not recognize or accept as part of themselves, including rejected, hidden, or undeveloped qualities."
  },
  {
    name: "Anima and Animus",
    summary: "In classical Jungian psychology, archetypal figures representing feminine and masculine dimensions of the psyche; their gendered formulation has been widely reconsidered."
  },
  {
    name: "The Self",
    summary: "In Jungian psychology, the archetype of psychic wholeness encompassing conscious and unconscious life, distinguished from the everyday ego."
  },
  {
    name: "Persona",
    summary: "In Jungian psychology, the social role or outward identity through which an individual relates to the expectations of others."
  },
  {
    name: "Projection",
    summary: "A psychological process in which a person attributes their own feelings, motives, or characteristics to someone or something outside themselves."
  },
  {
    name: "Active Imagination",
    summary: "A Jungian method of engaging consciously with images, figures, and narratives arising from the imagination or unconscious."
  },
  {
    name: "Complex",
    summary: "In analytical psychology, an emotionally charged cluster of memories, ideas, and associations organized around a recurring theme."
  },
  {
    name: "Dream Interpretation",
    summary: "The practice of exploring the possible meanings of dreams through their imagery, emotions, narratives, and personal or cultural associations."
  },
  {
    name: "Lucid Dreaming",
    summary: "Dreaming in which the dreamer becomes aware that they are dreaming, sometimes gaining some influence over the dream."
  },
  {
    name: "Recurring Dreams",
    summary: "Dreams featuring repeated situations, themes, or images across different nights, sometimes associated with persistent concerns or emotional patterns."
  },
  {
    name: "Dream Incubation",
    summary: "A practice of setting an intention or posing a question before sleep in the hope of influencing dream content."
  },
  {
    name: "Symbolism",
    summary: "The use of images, objects, actions, or narratives to convey meanings beyond their immediate literal significance."
  },
  {
    name: "Myth",
    summary: "A culturally significant narrative that can express ideas about origins, divinity, human life, social order, or the structure of reality."
  },
  {
    name: "The Hero's Journey",
    summary: "A comparative narrative pattern popularized by Joseph Campbell in which a protagonist undergoes departure, trials, transformation, and return."
  },
  {
    name: "Ego",
    summary: "A term with different meanings across psychological traditions, often referring to the organized sense of personal identity or conscious self."
  },
  {
    name: "Unconscious Mind",
    summary: "Mental processes, memories, motives, or dispositions that operate outside immediate conscious awareness."
  },
  {
    name: "Consciousness",
    summary: "Subjective awareness and experience, including sensations, thoughts, feelings, and the sense of being aware."
  },
  {
    name: "Self-Awareness",
    summary: "The capacity to recognize and reflect on one's own thoughts, feelings, identity, or experience."
  },
  {
    name: "Introspection",
    summary: "The observation and examination of one's own conscious thoughts, feelings, and mental processes."
  },
  {
    name: "Dissociation",
    summary: "A disruption or separation in ordinarily integrated aspects of experience, such as memory, identity, perception, or awareness."
  },
  {
    name: "Depersonalization",
    summary: "An experience of detachment from one's own body, thoughts, feelings, or sense of self."
  },
  {
    name: "Derealization",
    summary: "An experience in which one's surroundings seem unreal, distant, dreamlike, or strangely unfamiliar."
  },
  {
    name: "Transpersonal Psychology",
    summary: "An approach to psychology that studies experiences and forms of development described as extending beyond ordinary personal identity."
  },
  {
    name: "Peak Experience",
    summary: "A term associated with Abraham Maslow for moments of intense fulfillment, insight, wonder, or felt significance."
  },
  {
    name: "Flow State",
    summary: "A state of deep absorption in an activity, often involving focused attention, reduced self-consciousness, and a sense of effortless engagement."
  },
  {
    name: "Meditation",
    summary: "A broad family of practices that cultivate attention, awareness, concentration, compassion, or contemplative insight."
  },
  {
    name: "Mindfulness",
    summary: "Attention to present-moment experience with an attitude of openness and reduced automatic judgment."
  },
  {
    name: "Contemplation",
    summary: "Sustained reflective or receptive attention directed toward a subject, mystery, spiritual reality, or experience."
  },
  {
    name: "Mantra",
    summary: "A sound, word, or phrase repeated in religious or contemplative practice, often as a focus of attention or devotion."
  },
  {
    name: "Breathwork",
    summary: "Deliberate regulation or observation of breathing patterns for contemplative, emotional, or physiological purposes."
  },
  {
    name: "Trance",
    summary: "A state of altered attention or absorption that may involve reduced awareness of ordinary surroundings."
  },
  {
    name: "Ecstasy",
    summary: "An intense state of rapture or exaltation, sometimes described in religious or mystical contexts as going beyond ordinary self-awareness."
  },
  {
    name: "Ineffability",
    summary: "The perceived difficulty or impossibility of adequately expressing an experience in ordinary language, often associated with mystical states."
  },
  {
    name: "Noetic Quality",
    summary: "A characteristic of some mystical experiences in which the experience seems to convey profound insight or knowledge."
  },
  {
    name: "Unitive Experience",
    summary: "An experience of perceived unity or interconnectedness in which ordinary boundaries between self and world may diminish."
  },
  {
    name: "Sacredness",
    summary: "The quality of being regarded as holy, set apart, or invested with religious or ultimate significance."
  },
  {
    name: "Transcendence",
    summary: "The condition or experience of going beyond ordinary limits, categories, or modes of existence."
  },
  {
    name: "Immanence",
    summary: "The presence or operation of the divine or ultimate reality within the world rather than wholly beyond it."
  },
  {
    name: "Gnosis",
    summary: "A form of spiritual knowledge understood as direct insight or revelation, especially important in traditions commonly called Gnostic."
  },
  {
    name: "Theosis",
    summary: "In Eastern Christian theology, participation in divine life through grace, understood as transformation and union with God without becoming identical to God's essence."
  },
  {
    name: "Apophatic Theology",
    summary: "An approach to theology that emphasizes what cannot adequately be said or affirmed about God, often using negation to acknowledge divine mystery."
  },
  {
    name: "Cataphatic Theology",
    summary: "An approach to theology that describes God through affirmative language, attributes, symbols, and analogies."
  },
  {
    name: "Logos",
    summary: "A Greek term meaning word, reason, or rational principle, used in Greek philosophy and Christian theology with differing meanings."
  },
  {
    name: "Divine Providence",
    summary: "The belief that divine wisdom or care guides, sustains, or governs creation and history."
  },
  {
    name: "Revelation",
    summary: "The disclosure of divine truth or reality, understood in religious traditions through scripture, prophecy, experience, or other means."
  },
  {
    name: "Salvation",
    summary: "Deliverance from a condition understood as spiritually destructive, such as sin, suffering, ignorance, or bondage, with meanings varying across traditions."
  },
  {
    name: "Grace",
    summary: "Divine favor or assistance given freely rather than earned, especially central to many Christian understandings of salvation."
  },
  {
    name: "Sin",
    summary: "A violation of divine will, moral order, or right relationship, understood differently across religious traditions."
  },
  {
    name: "Repentance",
    summary: "A turning away from wrongdoing or harmful patterns toward moral and spiritual renewal."
  },
  {
    name: "Prayer",
    summary: "Communication or communion with the divine through petition, thanksgiving, praise, confession, silence, or contemplation."
  },
  {
    name: "Hesychasm",
    summary: "An Eastern Orthodox contemplative tradition emphasizing inner stillness, watchfulness, and the Jesus Prayer."
  },
  {
    name: "Mysticism",
    summary: "Religious and contemplative traditions emphasizing direct or transformative encounter with divine or ultimate reality."
  },
  {
    name: "Perennial Philosophy",
    summary: "The view that diverse religious and philosophical traditions express a shared underlying metaphysical or spiritual truth."
  },
  {
    name: "Religious Syncretism",
    summary: "The combination or blending of beliefs, symbols, or practices drawn from different religious traditions."
  },
  {
    name: "Esotericism",
    summary: "Teachings and practices often concerned with hidden knowledge, initiation, symbolic interpretation, or spiritual transformation."
  },
  {
    name: "Hermeticism",
    summary: "A family of religious, philosophical, and esoteric traditions associated with writings attributed to Hermes Trismegistus."
  },
  {
    name: "Alchemy",
    summary: "A historical complex of practical and symbolic traditions concerning the transformation of substances, often interpreted in spiritual or psychological terms."
  },
  {
    name: "Correspondence",
    summary: "In esoteric thought, a perceived symbolic or structural relationship between different levels of reality, often expressed through microcosm and macrocosm."
  },
  {
    name: "Microcosm and Macrocosm",
    summary: "The idea that the human being or a smaller system reflects the organization of the larger cosmos."
  },
  {
    name: "Divination",
    summary: "Practices intended to gain insight or guidance through symbolic systems, omens, ritual procedures, or other interpretive methods."
  },
  {
    name: "Ritual",
    summary: "A patterned sequence of actions invested with symbolic, religious, social, or transformative significance."
  },
  {
    name: "Ceremonial Magic",
    summary: "Forms of ritual practice that use symbols, invocations, gestures, and structured procedures to seek spiritual or intended effects."
  },
  {
    name: "Theurgy",
    summary: "Ritual or contemplative practices intended to facilitate union with, participation in, or elevation toward divine reality."
  },
  {
    name: "Astral Projection",
    summary: "A reported experience or esoteric practice involving the sensation of awareness existing outside the physical body; literal separation is not scientifically established."
  },
  {
    name: "Out-of-Body Experience",
    summary: "An experience in which a person seems to perceive themselves or their surroundings from a location outside their physical body."
  },
  {
    name: "Near-Death Experience",
    summary: "A set of unusual experiences reported in connection with actual or perceived proximity to death, sometimes involving light, altered time, or apparent separation from the body."
  },
  {
    name: "Shamanism",
    summary: "A comparative term for diverse traditions involving ritual specialists who engage with spirits or altered states for healing, guidance, or communal purposes."
  },
  {
    name: "Animism",
    summary: "A broad category of worldviews in which animals, plants, places, objects, or natural phenomena may be understood as persons or spiritually significant beings."
  },
  {
    name: "Idealism",
    summary: "A family of philosophical positions assigning mind, experience, or ideas a fundamental role in the nature of reality."
  },
  {
    name: "Materialism",
    summary: "The philosophical position that reality is fundamentally material or physical, with mental phenomena understood in relation to that basis."
  },
  {
    name: "Dualism",
    summary: "A philosophical position distinguishing two fundamental kinds of reality or properties, often mind and matter."
  },
  {
    name: "Monism",
    summary: "The philosophical view that reality is ultimately constituted by one fundamental principle, substance, or kind of being."
  },
  {
    name: "Panpsychism",
    summary: "A family of philosophical views proposing that mentality or experience is fundamental and widespread in nature."
  },
  {
    name: "Free Will",
    summary: "The capacity or possibility of choosing and acting in a way that grounds meaningful agency or responsibility, debated across philosophy and theology."
  },
  {
    name: "Determinism",
    summary: "The view that events are necessitated by prior conditions and laws or principles governing reality."
  },
  {
    name: "Phenomenology",
    summary: "A philosophical approach investigating the structures of lived experience and how things appear to consciousness."
  },
  {
    name: "Qualia",
    summary: "The subjective felt qualities of experience, such as what it is like to see a color or feel pain."
  },
  {
    name: "Hard Problem of Consciousness",
    summary: "The philosophical problem of explaining why and how physical processes are accompanied by subjective experience."
  },
  {
    name: "Simulation Hypothesis",
    summary: "The speculative proposal that perceived reality could be generated by an artificial computational system."
  },
  {
    name: "Psychedelic Experience",
    summary: "An altered state associated with psychedelic substances, potentially involving changes in perception, emotion, thought, sense of self, and meaning."
  },
  {
    name: "Set and Setting",
    summary: "A framework emphasizing how a person's mindset and surrounding environment can influence a psychedelic experience."
  },
  {
    name: "Psychedelic Integration",
    summary: "The process of reflecting on and incorporating insights or difficulties from psychedelic experiences into everyday life."
  },
  {
    name: "Entity Encounter",
    summary: "A reported experience of meeting an apparently autonomous being or presence, sometimes occurring in dreams, psychedelic states, or other altered states."
  },
  {
    name: "Time Dilation",
    summary: "A change in the subjective perception of time, such that moments seem unusually prolonged or compressed."
  },
  {
    name: "Synesthesia",
    summary: "A perceptual phenomenon in which stimulation of one sensory or conceptual domain consistently evokes an additional experience in another."
  },
  {
    name: "Neuroplasticity",
    summary: "The capacity of the nervous system to change its structure or functioning in response to experience, learning, injury, or development."
  },
  {
    name: "Default Mode Network",
    summary: "A set of interacting brain regions often active during internally directed thought, autobiographical reflection, and aspects of self-referential processing."
  },
  {
    name: "Meaning-Making",
    summary: "The process through which people interpret experiences and events in relation to beliefs, values, identity, and larger narratives."
  },
  {
    name: "Spiritual Emergence",
    summary: "A term used for periods of significant spiritual transformation, sometimes involving unusual experiences or changes in identity and worldview."
  },
];

module.exports = conceptData;



