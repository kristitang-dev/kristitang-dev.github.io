import type {
  DetailGalleryItem,
  DetailSection,
} from '../components/DetailPage/DetailPage'

export interface ResearchItem {
  id: string
  title: string
  kind: 'physical' | 'analysis' | 'lab' | 'publication' | 'design-research'
  period?: string
  sortDate: string
  description: string
  doi?: string
  contribution?: string
  /** Detail-page lead — paper/project framing when different from contribution */
  lead?: string
  tags: string[]
  /** in-progress = live project, shown with an "In progress" badge */
  status?: 'placeholder' | 'in-progress' | 'ready'
  /** External link shown on the detail page when there is no DOI */
  link?: string
  linkLabel?: string
  image?: string
  /** Longer detail-page copy — expand over time */
  body: string[]
  sections?: DetailSection[]
  gallery?: DetailGalleryItem[] | string[]
  galleryTitle?: string
}

export const researchItems: ResearchItem[] = [
  {
    id: 'together-to-the-beyond',
    title: 'Together to the Beyond: Researching Grief Through a Game',
    kind: 'design-research',
    period: 'Sep 2026 – present',
    sortDate: '2026-11',
    description:
      'A cooperative board game used as a research tool to ask how the work of traditional funeral rituals shapes acute grief.',
    lead:
      'Funerals are supposed to help us grieve. But what if all the work of a funeral makes grief harder?',
    tags: ['Research through Design', 'Game Design', 'Grief & Ritual'],
    status: 'in-progress',
    image: '/images/TTTB/web/cover.jpg',
    galleryTitle: 'From the playtests',
    gallery: [
      { src: '/images/TTTB/web/cooperative.jpg' },
      { src: '/images/TTTB/web/laying_the_road.jpg'},
      { src: '/images/TTTB/web/playing2.jpg' },
      { src: '/images/TTTB/web/playing3.jpg' },
      { src: '/images/TTTB/web/playing4.jpg' },
      { src: '/images/TTTB/web/playing5.jpg' },
    ],
    //link: 'https://wp.nyu.edu/tandonschoolofengineering-researchmethods_ykc/',
    //linkLabel: 'Read the full weekly course logs',
    body: [
      'Funerals in many cultures come with rituals that ask a lot of the living. The closest family members circle the coffin again and again holding ritual objects, stay up all night keeping vigil, and set out meals for someone who can no longer eat. These acts carry real meaning, and for many families they are how goodbye is said. But they usually fall on the people who are grieving most, at the moment they have the least left to give. Our research asks when these rituals help people grieve together, and when they become one more thing to carry. We start with Chinese funeral customs, the ones we know best.',
      'I worked on this with Nicole Zhou and Can Wang for Research Methods in Creative Practice at NYU IDM. This page is the short version. The full weekly logs live on our course blog.',
    ],
    sections: [
      {
        heading: 'The question',
        blocks: [
          {
            type: 'statement',
            text: 'How do the physical, emotional, and social demands of traditional funeral rituals shape the experience of acute grief?',
          },
          { type: 'text', text: 'We broke it into three smaller questions.' },
          {
            type: 'text',
            text: 'Burden: How do funeral tasks and limited time, money and energy make people feel weighed down?',
          },
          {
            type: 'text',
            text: 'Expectations: How do family and cultural expectations decide who does what?',
          },
          {
            type: 'text',
            text: 'Cooperation: When does sharing the work feel supportive, and when does it feel like more pressure?',
          },
        ],
      },
      {
        heading: 'Why a game?',
        paragraphs: [
          'Grief is hard to talk about directly. A survey asking “how did your loss feel?” can feel cold or intrusive. A game gives people something to hold and talk about, so the conversation starts from the table instead of from their wound.',
          'This approach is called research through design. You make a thing, and the making and testing become your way of learning. Prototypes and playtest notes count as data, not just the finished product. Others have used play to talk about death too, such as the Death Deck party game, the Go Wish card game used in end-of-life studies, and The Artists’ Grief Deck.',
        ],
      },
      {
        heading: 'The game',
        blocks: [
          { type: 'text', text: 'Together to the Beyond is a cooperative tabletop game built on traditional Chinese three-day funeral customs. A death breaks the order of daily life and can leave the family feeling powerless. Funeral rituals are meant to help the living take back some control, but actually carrying them out is hard. The game puts players inside that tension. In testing, a full game took 30–45 minutes.' },
          { type: 'text', text: 'We started with Chinese funeral rituals because that is the culture we know best, and the whole journey across the board is built on it. But the game is not only for people who share that background. We invited players from different cultures, and we see this as the first in a possible series of card games, each grounded in a different culture’s rituals around death.' },
          {
            type: 'link',
            href: 'https://drive.google.com/file/d/1oX1FmY2nAELf2Pfpzhg4HnxyR1b3pPpJ/view?usp=sharing',
            label: 'Read the How to Play guide',
          },
          {
            type: 'image',
            src: '/images/TTTB/web/playing.jpg',
            caption: 'A full table mid-game: the roadmap board, funeral cards with Energy and Money tokens, and the Shichen time tracker.',
          },
          { type: 'text', text: 'Who you play. Each player draws an identity card: spouse, son, daughter, sibling, close friend or colleague. Each role starts with different amounts of Energy and Money, so not everyone carries the same load. Energy stands for time, physical strength and emotional capacity all at once. Money is your share of the budget.' },
          { type: 'text', text: 'The goal. Everyone wins or loses together. Over three days, the family has to complete the essential rites and guide the deceased through eight stages of the afterlife, from Passing Away at the edge of the board to A New Beginning at the center. If the deceased reaches the center by the morning of Day 3, the family wins. If time runs out first, everyone loses.' },
          {
            type: 'image',
            src: '/images/TTTB/web/stages_progression.png',
            caption: 'The eight stages of the afterlife journey, drawn from Chinese funeral customs and folk beliefs, spiral inward: Passing Away, Leaving the Body, Setting Out, Receiving Provisions, Following Familiar Sounds, The Final Crossing, Letting Go, and A New Beginning.',
          },
          { type: 'text', text: 'Time. The game runs on shichen, the traditional two-hour blocks of the Chinese day. There are 19 turns, from the morning of the death to the funeral procession at dawn on Day 3. After everyone has played, the laser-cut time tracker moves forward one shichen.' },
          { type: 'text', text: 'Funeral tasks. On your turn, you pay Energy and Money to place funeral cards, such as Write a Eulogy, Prepare a Memorial Portrait or Body Transportation. Together they build the road from one afterlife stage to the next, and ritual cards move the deceased forward along it.' },
          { type: 'text', text: 'Life doesn’t stop. Yellow daily-life cards bring in work, personal obligations and comforting each other. They are optional. Red emergency cards are not: the whole group has to pool 3 Energy and 3 Money to resolve one before the game ends.' },
          { type: 'text', text: 'Rituals that restore. Lighting a candle recovers 1 Energy, a quiet, grounding moment of mourning. Burning paper money gains 1 Money, standing for the support families gather through offerings.' },
          { type: 'text', text: 'Every piece is made by hand. The roadmap is the board. Funeral cards are laser-cut, engraved wood, and daily-life and emergency cards are acrylic. I modeled a memorial miniature in Fusion 360 and laser-cut it, and 3D-printed miniatures stand in for the deceased, the altar, the incense burner and the hired chef. We also designed and printed the How to Play guide.' },
          {
            type: 'imageGrid',
            columns: 2,
            images: [
              { src: '/images/TTTB/web/sorting_cards.jpg', caption: 'Funeral cards, laser-cut and engraved in wood, build the road between stages.' },
              { src: '/images/TTTB/web/non_funeral_related_cards.jpg', caption: 'Yellow daily-life cards, like Comforting Others and Dealing with Work, are optional.' },
              { src: '/images/TTTB/web/buring_spirital_money.jpg', caption: 'Burning paper money, a ritual that earns the family 1 Money.' },
              { src: '/images/TTTB/web/emergency_cards.jpg', caption: 'Red emergency cards are mandatory. The group pools 3 Energy and 3 Money to resolve one.' },
            ],
          },
          { type: 'text', text: 'Day and night. At lunch and dinner on the first two days, the family has to make a meal offering to the spirit. Miss one, and the deceased cannot move forward that night. Every night, the group decides who stays up to keep the incense burning. Everyone else gets their Energy back in the morning. The vigil keeper does not.' },
          {
            type: 'imageGrid',
            images: [
              { src: '/images/TTTB/web/moving_thedead_at_night.jpg', caption: 'The deceased moves along the road at night, if the family kept up the offerings.' },
              { src: '/images/TTTB/web/the_deceased.jpg', caption: 'The deceased miniature.' },
            ],
          },
        ],
      },
      {
        heading: 'How we gathered evidence',
        blocks: [
          { type: 'text', text: 'Literature Review. We searched Google Scholar, JSTOR and Web of Science. The biggest lesson was that keywords matter more than the database. “Bereaved” alone returned hundreds of thousands of clinical papers. Pairing a ritual word with a grief word (“death rituals” AND “bereavement process”) finally found the right ones.' },
          { type: 'text', text: 'Archives. At the New York Academy of Medicine, we read books on death customs and funeral costs written between 1914 and 2001. One idea stuck with me: the work of death falls on the living. Those sources also shaped the game directly, like giving each funeral task its own Energy and Money cost and timing the game by day and night.' },
          { type: 'text', text: 'Playtesting. We ran the playtest with 23 participants, including one internal player who tried the game before the official sessions. After each session, players filled in a 2–3 minute private paper survey, then joined a 5–15 minute semi-structured group chat that used leftover cards as optional prompts. An optional short debrief checked how people were feeling and reminded them they could withdraw their data.' },
          {
            type:'image',
            src: '/images/TTTB/web/playing6.jpg',
          },
          {
            type: 'imageGrid',
            images: [
              { src: '/images/TTTB/web/table_setup.jpg'},
              { src: '/images/TTTB/web/sticker_survey.jpg' },
            ],
          },
        ],
      },
      {
        heading: 'Recentering on the research',
        paragraphs: [
          'Around Week 10, we noticed we had gotten absorbed in making the game and were polishing the board more than planning the research. Our instructors reminded us to put inquiry before production, so we recentered. The game is a tool to surface people’s experiences, not the end goal. We moved recruitment, consent forms and emotional-support resources back to the front of the plan.',
          'Because the topic is grief, care is part of the method. Participants are adults, sign informed consent, are identified by codes rather than names, and can stop at any time.',
        ],
      },
      /* Hidden for now; bring back once survey results are in.
      {
        heading: 'What I’m taking away',
        paragraphs: [
          'A good question gets smaller and sharper over time.',
          'Making something is a legitimate way to know something.',
          'Methods are never neutral. How you ask shapes what people are willing to tell you.',
          'When the subject is painful, designing for the participant’s well-being is part of the research, not extra.',
        ],
      },
      {
        heading: 'What’s next',
        paragraphs: [
          'We have run four or five rounds of internal testing, and almost every round turned up new problems. Next, we’ll run outside playtests, write the game’s background story, add short cultural notes to the cards, and see what players tell us about burden, expectation and support. Findings will be added here.',
        ],
      },
      */
    ],
  },
  {
    id: 'vision-to-physics-paper',
    title:
      'From vision to physics: Generative occupant modeling and 3D spatial data architecture in indoor environments',
    kind: 'publication',
    period: '2026',
    sortDate: '2026-01',
    description: 'Li, R., Tang, L., & Feng, H. (2026). Energy and Buildings, 117785.',
    doi: 'https://doi.org/10.1016/j.enbuild.2026.117785',
    contribution:
      'Developed a custom Unreal Engine pipeline generating indoor environmental and thermal datasets for HVAC and building performance research.',
    lead:
      'A Vision-to-Physics generative framework that synthesizes digital occupants with 3D spatial thermal data for indoor environments.',
    tags: ['Energy and Buildings', 'HVAC', 'Unreal Engine'],
    status: 'ready',
    image: '/images/actwear.jpg',
    body: [
      'Indoor thermal comfort depends on more than air temperature. Occupant activity (Met) and clothing insulation (Clo) shape how people experience a room — yet gathering large, well-annotated datasets that jointly capture motion, clothing, and environmental conditions is expensive and hard to scale in real buildings. Typical vision pipelines also stay in 2D, while many building-energy models still lean on a well-mixed air assumption that flattens how heat actually sits in space.',
      'This paper introduces a Vision-to-Physics (V2P) generative framework built in Unreal Engine 5. Instead of only extracting 2D labels, the pipeline synthesizes digital occupants inside a virtual chamber and pairs synchronized video with explicit 3D spatial coordinates — (x, y) for position and (z₁, z₂) for vertical stratification — alongside ASHRAE Standard 55–compliant Clo and Met ground truth. The result is a 3D spatial data architecture that maps thermal parameters to specific locations in a room, linking what cameras see to the physics buildings need to model.',
      'Together, the work offers a scalable path from visual occupant cues to physics-ready indoor data for comfort research and energy-control studies — closing a gap between computer vision outputs and building simulation inputs.',
      'My contribution focused on helping establish the Unreal Engine 5 platform and video rendering pipelines that make that virtual-to-data workflow possible.',
    ],
    sections: [
      {
        heading: 'Simulation pipeline',
        image: '/images/actwear_pipeline.jpg',
        caption:
          'Data preparation → Unreal Engine virtual chamber → synthetic video clips with ground-truth spatial data.',
      },
    ],
  },
  {
    id: 'platform-framing',
    title: '1:10 Scale Platform Framing Models',
    kind: 'physical',
    period: 'May – Aug 2025',
    sortDate: '2025-08',
    description:
      'Physical scale models exploring platform framing systems — translating structural logic into tangible form at ten-to-one.',
    tags: ['Physical Model', 'Structural Systems', 'Wood Construction'],
    status: 'ready',
    image: '/images/timberhouse.jpg',
    body: [
      'As part of the research project at UBC’s Sustainable Built Environment Lab, I designed and built this model of a North American light-frame house. Beginning with a Revit BIM model, I translated the digital design into a fully removable physical structure used for both teaching and research.',
    ],
    sections: [
      {
        heading: 'Breakdown system',
        text: 'The model intentionally exposes insulation and layered assemblies — floor, wall, and roof — so students and visiting scholars can read how platform framing is put together: 1st-floor garage and living room, 2nd-floor bedroom / restroom / pantry, and the roof and floor systems as cutaway teaching sections.',
        image: '/images/timberhouse_breakdown.png',
        caption:
          'Annotated breakdown with intentionally exposed insulation for teaching structural and envelope design.',
      },
    ],
    gallery: ['/images/timberhousemodel.png', '/images/timberhouse_side.jpg'],
    galleryTitle: 'Project gallery',
  },
]

export const researchKindLabels: Record<ResearchItem['kind'], string> = {
  physical: 'Physical',
  analysis: 'Analysis',
  lab: 'Lab / TA',
  publication: 'Publication',
  'design-research': 'Design Research',
}

export function getResearchById(id: string) {
  return researchItems.find((item) => item.id === id)
}
