export type BankVerse = {
  /** Stable slug the model picks by. Never reuse or rename one. */
  id: string;
  source: string;
  sanskrit: string;
  /** Plain-English gloss. */
  meaning: string;
  /** Cue the model matches a dream against. The only verse text it is sent. */
  whenToUse: string;
  /** Set to true once the verse, citation and gloss are checked against an edition. */
  verified: boolean;
  /** Where the text was taken from. For reviewers only, never sent to the model. */
  sourceUrl?: string;
  edition?: string;
};

/**
 * The only verses a reading may show. The model picks ids, and everything the
 * reader sees comes from here, so scripture is never generated.
 */
export const VERSE_BANK: BankVerse[] = [
  {
    // Review first: Who is addressed and the last line are read in different ways. Also check the spelling निरृत्या against निर्ऋत्या.
    id: "rv-10-164-1",
    source: "Rig Veda 10.164.1",
    sanskrit: "अपेहि मनसस्पतेऽप क्राम परश्चर। परो निरृत्या आ चक्ष्व बहुधा जीवतो मनः॥",
    meaning: "Go away, lord of the mind. Leave and wander far off. Tell Nirriti (the power of ruin), far from here, that the mind of a living person turns to many things.",
    whenToUse: "bad dreams, nightmares, wanting a bad dream to go away",
    verified: false,
  },
  {
    id: "rv-10-164-3",
    source: "Rig Veda 10.164.3",
    sanskrit: "यदाशसा निःशसाभिशसोपारिम जाग्रतो यत्स्वपन्तः ।\nअग्निर्विश्वान्यप दुष्कृतान्यजुष्टान्यारे अस्मद्दधातु ॥३॥",
    meaning: "Whatever wrong we have incurred through desire, denunciation, or imprecation, whether awake or sleeping, may Agni place all our unwanted misdeeds far away from us.",
    whenToUse: "guilt, regret, wrongs done awake or asleep, wanting to be cleansed",
    verified: false,
    sourceUrl: "https://sa.wikisource.org/wiki/%E0%A4%8B%E0%A4%97%E0%A5%8D%E0%A4%B5%E0%A5%87%E0%A4%A6%E0%A4%83_%E0%A4%B8%E0%A5%82%E0%A4%95%E0%A5%8D%E0%A4%A4%E0%A4%82_%E0%A5%A7%E0%A5%A6.%E0%A5%A7%E0%A5%AC%E0%A5%AA",
    edition: "Wikisource Sanskrit transcription of Ṛgveda, Sūkta 10.164 (page includes Sāyaṇa-bhāṣya section); English is a cautious literal rendering by the compiler, not a translation printed on this page.",
  },
  {
    id: "rv-7-59-12",
    source: "Rig Veda 7.59.12",
    sanskrit: "त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥",
    meaning: "We worship the three-eyed one, fragrant, who makes life thrive. May he free us from death, as a ripe fruit comes off its stem, but not from immortality.",
    whenToUse: "fear of death, illness, danger, asking for protection",
    verified: false,
  },
  {
    id: "rv-3-62-10",
    source: "Rig Veda 3.62.10",
    sanskrit: "तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि। धियो यो नः प्रचोदयात्॥",
    meaning: "We meditate on the splendid light of the divine Savitr (the sun). May he guide our minds.",
    whenToUse: "sun, light, dawn, confusion, seeking a clear mind",
    verified: false,
  },
  {
    // Review first: The meanings of all av- verses are modernised from Whitney (1905), so check them as new translations.
    id: "av-6-46-1",
    source: "Atharva Veda 6.46.1",
    sanskrit: "यो न जी॒वो ऽसि॒ न मृ॒तो दे॒वाना॑ममृतग॒र्भो ऽसि॑ स्वप्न।\nव॑रुणा॒नी ते॑ मा॒ता य॒मः पि॒ताररु॒र्नामा॑सि",
    meaning: "You are neither living nor dead; you are the immortal embryo of the gods, O Sleep. Varuṇānī is your mother, Yama your father; Araru is your name.",
    whenToUse: "sleep itself, being half asleep, feeling between life and death",
    verified: false,
    sourceUrl: "https://dhih.org/atharvaveda/kanda-6/sukta-46/",
    edition: "Śaunaka Atharvaveda Saṃhitā, Sanskrit with Vedic accents; English translation by William Dwight Whitney (1905), as presented by DHIH.",
  },
  {
    // Review first: The cited page has गछेम. The usual spelling is गच्छेम.
    id: "av-6-121-1",
    source: "Atharva Veda 6.121.1",
    sanskrit: "वि॒षाणा॒ पाशा॒न्वि ष्याध्य॒स्मद्य उ॑त्त॒मा अ॑ध॒मा वा॑रु॒णा ये।\nदु॒ष्वप्न्यं॑ दुरि॒तं नि ष्वा॒स्मदथ॑ गछेम सुकृ॒तस्य॑ लो॒कम्",
    meaning: "O unfastener, loosen from us the fetters that are highest and lowest, those belonging to Varuṇa; remove evil dreaming and distress from us. Then may we go to the world of good deeds.",
    whenToUse: "bad dreams while tied up or trapped, wanting release",
    verified: false,
    sourceUrl: "https://dhih.org/atharvaveda/kanda-6/sukta-121/",
    edition: "Śaunaka Atharvaveda Saṃhitā, Sanskrit with Vedic accents; English translation by William Dwight Whitney (1905), as presented by DHIH.",
  },
  {
    id: "av-16-5-1",
    source: "Atharva Veda 16.5.1",
    sanskrit: "वि॒द्म ते॑ स्वप्न ज॒नित्रं॒ ग्राह्याः॑ पु॒त्रो ऽसि॑ य॒मस्य॒ कर॑णः",
    meaning: "We know your place of birth, O Sleep; you are the offspring of seizure (grāhi), an agent of Yama.",
    whenToUse: "being grabbed or held down, asking where bad dreams come from",
    verified: false,
    sourceUrl: "https://dhih.org/atharvaveda/kanda-16/sukta-5/",
    edition: "Śaunaka Atharvaveda Saṃhitā, Sanskrit with Vedic accents; English translation by William Dwight Whitney (1905), as presented by DHIH.",
  },
  {
    id: "av-16-5-3",
    source: "Atharva Veda 16.5.3",
    sanskrit: "तं त्वा॑ स्वप्न॒ तथा॒ सं वि॑द्म॒ स नः॑ स्वप्न दु॒ष्वप्न्या॑त्पाहि",
    meaning: "Having understood you thus, O Sleep, we know you here; protect us, O Sleep, from evil dreaming.",
    whenToUse: "a short prayer for protection from bad dreams",
    verified: false,
    sourceUrl: "https://dhih.org/atharvaveda/kanda-16/sukta-5/",
    edition: "Śaunaka Atharvaveda Saṃhitā, Sanskrit with Vedic accents; English translation by William Dwight Whitney (1905), as presented by DHIH.",
  },
  {
    id: "bu-1-3-28",
    source: "Brihadaranyaka Upanishad 1.3.28",
    sanskrit: "असतो मा सद्गमय। तमसो मा ज्योतिर्गमय। मृत्योर्मामृतं गमय॥",
    meaning: "Lead me from the unreal to the real. Lead me from darkness to light. Lead me from death to immortality.",
    whenToUse: "darkness, being lost, moving from fear to peace",
    verified: false,
  },
  {
    // Review first: Some editions may number this 5.2.8.
    id: "chu-5-2-9",
    source: "Chandogya Upanishad 5.2.9",
    sanskrit: "यदा कर्मसु काम्येषु स्त्रियं स्वप्नेषु पश्यति। समृद्धिं तत्र जानीयात्तस्मिन्स्वप्ननिदर्शने॥",
    meaning: "If a person doing a rite for something they wish for sees a woman in a dream, they should know from that dream that it will succeed.",
    whenToUse: "a woman appearing in a dream, hopes for success, a good sign",
    verified: false,
  },
  {
    // Review first: Technical terms are kept literal.
    id: "mandukya-4",
    source: "Mandukya Upanishad 4",
    sanskrit: "स्वप्नस्थानोऽन्तःप्रज्ञः सप्ताङ्ग एकोनविंशतिमुखः प्रविविक्तभुक्तैजसो द्वितीयः पादः॥",
    meaning: "The second quarter of the self is Taijasa, whose place is the dream state. It is aware of what is within, has seven limbs and nineteen mouths, and experiences subtle things.",
    whenToUse: "what dreaming is, a very vivid inner world, knowing you are dreaming",
    verified: false,
  },
  {
    id: "katha-1-3-14",
    source: "Katha Upanishad 1.3.14",
    sanskrit: "उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत। क्षुरस्य धारा निशिता दुरत्यया दुर्गं पथस्तत्कवयो वदन्ति॥",
    meaning: "Arise, awake, go to the great teachers and learn. The wise say the path is hard to walk, like the sharp edge of a razor.",
    whenToUse: "waking up, a hard path, climbing, a call to act",
    verified: false,
  },
  {
    id: "isha-1",
    source: "Isha Upanishad 1",
    sanskrit: "ईशा वास्यमिदं सर्वं यत्किञ्च जगत्यां जगत्। तेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम्॥",
    meaning: "Everything that moves in this world is filled by the Lord. Enjoy it by letting go. Do not crave anyone's wealth.",
    whenToUse: "money, belongings, greed, losing things, nature",
    verified: false,
  },
  {
    // Review first: A non-dual (Advaita) teaching. Other schools read it differently.
    id: "karika-2-31",
    source: "Mandukya Karika of Gaudapada 2.31",
    sanskrit: "स्वप्नमाये यथा दृष्टे गन्धर्वनगरं यथा। तथा विश्वमिदं दृष्टं वेदान्तेषु विचक्षणैः॥",
    meaning: "As a dream, a magic show, or a city in the clouds is seen, so the wise in Vedanta see this whole world.",
    whenToUse: "strange or unreal scenes, illusion, asking what is real",
    verified: false,
  },
  {
    id: "bg-2-14",
    source: "Bhagavad Gita 2.14",
    sanskrit: "मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः। आगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत॥",
    meaning: "Contact with the world brings cold and heat, pleasure and pain. These come and go and do not last. Bear them patiently.",
    whenToUse: "passing pain, mood changes, discomfort, needing patience",
    verified: false,
  },
  {
    id: "bg-2-20",
    source: "Bhagavad Gita 2.20",
    sanskrit: "न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः। अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे॥",
    meaning: "The self is never born and never dies. It is unborn, eternal, and ancient. It is not killed when the body is killed.",
    whenToUse: "your own death, dying, being attacked",
    verified: false,
  },
  {
    id: "bg-2-22",
    source: "Bhagavad Gita 2.22",
    sanskrit: "वासांसि जीर्णानि यथा विहाय नवानि गृह्णाति नरोऽपराणि। तथा शरीराणि विहाय जीर्णान्यन्यानि संयाति नवानि देही॥",
    meaning: "As a person puts away worn-out clothes and puts on new ones, the self leaves worn-out bodies and enters new ones.",
    whenToUse: "loved ones who have died, ancestors, clothes, big change",
    verified: false,
  },
  {
    id: "bg-2-47",
    source: "Bhagavad Gita 2.47",
    sanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥",
    meaning: "You have a right to your work, but never to its results. Do not act only for the results, and do not cling to doing nothing.",
    whenToUse: "work, exams, failure, worry about results",
    verified: false,
  },
  {
    id: "bg-2-69",
    source: "Bhagavad Gita 2.69",
    sanskrit: "या निशा सर्वभूतानां तस्यां जागर्ति संयमी। यस्यां जाग्रति भूतानि सा निशा पश्यतो मुनेः॥",
    meaning: "What is night for all beings is when the self-controlled person is awake. When beings are awake, it is night for the sage who sees.",
    whenToUse: "night, being awake while others sleep, seeing what others miss",
    verified: false,
  },
  {
    id: "bg-6-16",
    source: "Bhagavad Gita 6.16",
    sanskrit: "नात्यश्नतस्तु योगोऽस्ति न चैकान्तमनश्नतः। न चातिस्वप्नशीलस्य जाग्रतो नैव चार्जुन॥",
    meaning: "Yoga is not for one who eats too much or nothing at all, nor for one who sleeps too much or stays awake too long.",
    whenToUse: "poor sleep, food, tiredness, excess",
    verified: false,
  },
  {
    id: "bg-6-17",
    source: "Bhagavad Gita 6.17",
    sanskrit: "युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु। युक्तस्वप्नावबोधस्य योगो भवति दुःखहा॥",
    meaning: "For one who is balanced in food, rest, work, sleep, and waking, yoga ends sorrow.",
    whenToUse: "restless sleep, stress, needing balance",
    verified: false,
  },
  {
    id: "bg-9-22",
    source: "Bhagavad Gita 9.22",
    sanskrit: "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते। तेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥",
    meaning: "For those who worship me and think of nothing else, always devoted, I bring what they need and protect what they have.",
    whenToUse: "a deity or temple, feeling alone, needing care",
    verified: false,
  },
  {
    // Review first: स्वप्न is often read as sleep here, not dreams. The tone may also feel harsh.
    id: "bg-18-35",
    source: "Bhagavad Gita 18.35",
    sanskrit: "यया स्वप्नं भयं शोकं विषादं मदमेव च। न विमुञ्चति दुर्मेधा धृतिः सा पार्थ तामसी॥",
    meaning: "The resolve by which an unwise person will not give up sleep, fear, grief, despair, and pride is dark (tamasic).",
    whenToUse: "holding on to fear or grief, dreams that keep coming back",
    verified: false,
  },
  {
    // Review first: Schools differ on what giving up all dharmas means.
    id: "bg-18-66",
    source: "Bhagavad Gita 18.66",
    sanskrit: "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज। अहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥",
    meaning: "Give up all duties and take refuge in me alone. I will free you from all sins. Do not grieve.",
    whenToUse: "guilt, being chased, feeling helpless, seeking refuge",
    verified: false,
  },
  {
    id: "ashtavakra-1-11",
    source: "Ashtavakra Gita 1.11",
    sanskrit: "मुक्ताभिमानी मुक्तो हि बद्धो बद्धाभिमान्यपि। किंवदन्तीह सत्येयं या मतिः सा गतिर्भवेत्॥",
    meaning: "One who thinks of themselves as free is free, and one who thinks of themselves as bound is bound. The saying is true: as you think, so you become.",
    whenToUse: "being trapped or tied up, flying, freedom, self-doubt",
    verified: false,
  },
  {
    id: "ys-1-38",
    source: "Yoga Sutras 1.38",
    sanskrit: "स्वप्ननिद्राज्ञानालम्बनं वा॥",
    meaning: "The mind also becomes steady by resting on the insight that comes from dream or sleep.",
    whenToUse: "a calm or meaningful dream, meditation, a restless mind",
    verified: false,
  },
  {
    // Review first: Several names, above all वीरहा, are explained in more than one way.
    id: "vishnu-sahasranama",
    source: "Vishnu Sahasranama, Mahabharata, Anushasana Parva",
    sanskrit: "उत्तारणो दुष्कृतिहा पुण्यो दुःस्वप्ननाशनः। वीरहा रक्षणः सन्तो जीवनः पर्यवस्थितः॥",
    meaning: "Names of Vishnu: the one who carries us across, destroyer of wrongdoing, the pure one, destroyer of bad dreams, slayer of the mighty, protector, the good, giver of life, the one present everywhere.",
    whenToUse: "bad dreams, nightmares, seeking protection from Vishnu",
    verified: false,
  },
  {
    id: "ramcharitmanas-bala",
    source: "Ramcharitmanas, Bala Kanda (Awadhi)",
    sanskrit: "मंगल भवन अमंगल हारी। द्रवउ सो दसरथ अजिर बिहारी॥",
    meaning: "The home of all that is good and remover of all that is bad, may he who played in Dasharatha's courtyard be kind to me.",
    whenToUse: "bad omens, fear of bad luck, Rama, childhood, home",
    verified: false,
  },
];
