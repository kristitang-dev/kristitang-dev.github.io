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
    period: 'Sep 2026 – Dec 2026',
    sortDate: '2026-12',
    description:
      'A cooperative board game used as a research tool to ask how the work of traditional funeral rituals shapes acute grief.',
    lead:
      'Funerals are supposed to help us grieve. But what if all the work of a funeral makes grief harder?',
    tags: ['Research through Design', 'Game Design', 'Grief & Ritual'],
    status: 'ready',
    image: '/images/TTTB/web/cover.jpg',
    galleryTitle: 'More from the playtests',
    gallery: [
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
            text: 'How do the physical and emotional demands and the social expectations of traditional funeral rituals shape grief in the days immediately after a death?',
          },
        ],
      },
      {
        heading: 'Why a game?',
        paragraphs: [
          'Grief is hard to talk about directly. A survey asking “how did your loss feel?” can feel cold or intrusive. A game gives people something to hold and talk about, so the conversation starts from the table instead of from their wound.',
          'We followed a research through design approach, in which designing and testing an artefact is itself a way of producing knowledge, and prototypes and playtest notes count as data. Play has been used to open conversations about death before, as in the Death Deck party game, the Go Wish cards used in end-of-life studies, and The Artists’ Grief Deck.',
        ],
      },
      {
        heading: 'The game',
        blocks: [
          { type: 'text', text: 'Together to the Beyond is a cooperative tabletop game built on traditional Chinese three-day funeral customs. A death breaks the order of daily life and can leave the family feeling powerless. Funeral rituals are meant to help the living take back some control, but actually carrying them out is hard. The game puts players inside that tension. In testing, a full game took 30–45 minutes.' },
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
          { type: 'text', label: 'The goal', text:'Everyone wins or loses together. Over three days, the family has to complete the essential rites and guide the deceased through eight stages of the afterlife, from Passing Away at the edge of the board to A New Beginning at the center. If the deceased reaches the center by the morning of Day 3, the family wins. If time runs out first, everyone loses.' },
          {
            type: 'image',
            src: '/images/TTTB/web/Successful.mp4',
            scale: 0.8,
            caption: 'Reaching the center by the morning of Day 3 means the family wins.',
          },
          { type: 'text', label: 'Who you play',text: 'Each player draws an identity card at random: spouse, mom, dad, kid, sibling, relative, close friend or colleague. Each role starts with different amounts of Energy and Money, so not everyone carries the same load. Energy stands for time, physical strength and emotional capacity all at once. Money is your share of the budget.' },
          { type: 'text', label: 'Three smaller questions', text: 'As we designed the game, the survey and the interviews, we broke our question into three smaller ones.' },
          {
            type: 'text',
            text: 'Load: How do people experience funeral tasks and limited time, money and energy: as burden, as purpose, or both?',
          },
          {
            type: 'text',
            text: 'Expectations: How do family and cultural expectations shape who does what, and how do people accept, negotiate or resist them?',
          },
          {
            type: 'text',
            text: 'Cooperation: When does sharing the work feel supportive, and when does it feel like more pressure?',
          },
          { type: 'text', label: 'Playtesting', text: 'Twenty-three adults played across eight sessions of three or four players. The first session was an internal pilot with one player. After each game, players filled in a 2–3 minute private paper survey of nine statements, each rated from −3 (strongly disagree) to +3 (strongly agree). Then they joined a 5–15 minute semi-structured group interview that used leftover cards as optional prompts. We also recorded each game: whether the team finished, the end round, leftover Energy and Money, yellow cards in hand, and facilitator notes. Because the topic is grief, participants were adults who gave informed consent, were identified by codes and could stop at any time. An optional short debrief checked how people were feeling and reminded them they could withdraw their data.' },
        ],
      },
      {
        heading: 'What the survey showed',
        blocks: [
          { type: 'playtestSurvey' },
          { type: 'text', text: 'Associations below use Spearman’s rank correlation (ρ, from −1 to +1), which suits ordinal ratings. Because many answers were tied, we computed it as the Pearson correlation of the ranks. ρ indicates association, not cause.' },
          {
            type: 'code',
            label: 'Spearman’s rank correlation, no ties',
            code: 'ρ = 1 − 6Σd² / n(n² − 1)\n\nd = difference between a player’s two ranks · n = 23',
          },
          { type: 'text', text: 'Pressure and burden went together. Players who felt more pressure from limited Energy and Money were more likely to see the rituals as exhausting (ρ = .53). The link held when we accounted for prior familiarity and team result, and when we left out the pilot session.' },
          { type: 'text', text: 'Knowing the customs made the game clearer. Players who already knew Chinese funeral rituals found the rules easier and understood better what to do (ρ ≈ .55 for both), and they felt less pressure from limited resources (ρ = −.47).' },
        ],
      },
      {
        heading: 'What players told us',
        blocks: [
          /* Hidden for now
          {
            type: 'statement',
            text: 'Whether a ritual supports or burdens depends less on the ritual itself than on its conditions: time, authenticity, who does the work, and how close you are.',
          },
          */
          { type: 'text', text: '**The game worked as a probe: playing it led players to talk about their own real funeral experiences.** They drew on Taiwanese, Korean, Indian, African American, Sichuanese and Christian funerals they had attended, and five themes emerged.' },
          { type: 'text', text: 'Functional labour is not meaningful ritual. Players separated logistics, like moving the body or hiring staff, from spiritual acts like incense, paper money and eulogies. The first felt stressful. The second could feel cathartic. “I think the burden is more in the time … I don’t think the rituals themselves are a burden” (Session 4). Practices people chose, like three months of vegetarianism, were not felt as burdens.' },
          { type: 'text', text: 'Authentic or performed. Rituals helped when they felt personal and broke grief when they felt scripted. One player said professional mourners and formulaic eulogies broke her sadness, while friends’ stories at a Christian funeral made her “cry and laugh” (Session 1). Another described hiring professional mourners, still done in some Asian countries, as “outsourcing filial piety” (Session 5).' },
          { type: 'text', text: 'The work lands on the wrong people. Those who believe in a ritual, those who decide to hold it and those who do its labour are often different people. One player described seven ancestral rites a year held for their father’s side of the family but prepared mainly by their mother (Session 2). In another session, older relatives handled the logistics while younger ones carried the emotional shock and the travel (Session 4).' },
          { type: 'text', text: 'Closeness sets the limit. Playing in character, people matched their effort to how close their role was. The Session 7 Colleague refused open-ended lending: “I’m not her close friend; I still have to work.”' },
          { type: 'text', text: 'Every task confirms the loss. The step-by-step structure was read both ways. For some it gives time to accept the death (Session 5). For others, “every task reminds you that this person is gone” (Session 6).' },
        ],
      },
      {
        heading: 'Putting it together',
        blocks: [
          { type: 'text', text: 'The survey and the interviews mostly told the same story. The same rituals were described as both comforting and draining, and what tipped the balance was less the ritual itself than the circumstances around it: how much time and money there was, whether the act felt chosen or put on for others, who did the work, and how close that person was to the one who died.' },
          { type: 'text', text: 'The burden is in who carries it. Fourteen of 23 players disagreed that the rituals felt like exhausting obligations, yet in the interviews they kept coming back to time, logistics and why a few family members end up doing most of the work. Grief researchers describe mourning as moving back and forth between facing the loss and dealing with practical changes (Stroebe & Schut, 1999). Our players put the stress on the practical side, such as transport, money and deadlines, and the meaning on farewells, eulogies and offerings. A funeral packs both into three days, and strain appeared when the practical work left little time to mourn.' },
          { type: 'text', text: 'Pressure changes how a ritual feels. Players who felt more squeezed for Energy and Money were more likely to see the rituals as exhausting (ρ = .53), and the interviews described the same thing. A meal offering or a night vigil can feel like care when there is room for it, and like one more chore when there is none.' },
          { type: 'text', text: 'Rituals also give grief a shape. Players described costly acts as “one last thing” they could do for the person who died (Sessions 3, 6), and the fixed steps as time to accept that the death had happened (Session 5). This matches research on continuing bonds with the deceased (Klass, Silverman & Nickman, 1996) and on rituals restoring a sense of control after a loss (Norton & Gino, 2014). For others, the same steps reopened the loss with every task.' },
          { type: 'text', text: 'Expectations decide who works and whose grief counts. In real funerals, players placed both the work and the mourning on the closest family, while more distant mourners carried less and were also recognised less, close to what Doka (1989) calls disenfranchised grief. Players did not simply follow these expectations. They adjusted them by place, by the kind of death and by how often a rite comes around, keeping what felt like care and questioning what was done mainly for appearances.' },
          { type: 'text', text: 'These pressures feed into each other. The diagram traces seven ways one shaped another, with the evidence for each.' },
          { type: 'ritualPathways' },
          { type: 'text', text: 'Two patterns stand out. Time, money and family roles largely decide whether a ritual comforts or exhausts: the same eulogy can do either, depending on who gives it, how rushed they are and who it is for. And love can partly make up for the cost: players were willing to spend money and lose sleep when an act expressed care and was their own choice.' },
          { type: 'text', text: 'When rituals helped and when they weighed people down. Five conditions made the difference.' },
          {
            type: 'table',
            head: ['Condition', 'Tended to help when…', 'Tended to weigh down when…'],
            rows: [
              ['Time and money', 'There was room to do them with care', 'They had to be done short of resources and against deadlines'],
              ['Type of work', 'The act was personal or spiritual: a eulogy, an offering, a farewell', 'The work was logistics: transport, staff, arrangements'],
              ['Choice', 'The act was personal, story-based or voluntary', 'The act was scripted or done to avoid judgement'],
              ['Who does the work', 'Work was shared and fell on those who valued the ritual', 'Work fell on people who neither decided on it nor believed in it'],
              ['Knowing the customs', 'People knew what was required', 'People had to work out what to do'],
            ],
            caption: 'These conditions come from a small group of players. They are starting points for research with bereaved families, not settled findings.',
          },
          { type: 'text', text: 'What the game made visible. Once players understood the rules, some stepped out of their roles to play efficiently. In Session 6, the team gave the night vigil to the Colleague two nights in a row because that role had the least to lose. The player said, “I stayed up two nights in a row, and I’m just a colleague.” In real funerals, players said, the vigil and the rest of the work fall on the closest family, not on whoever can best afford it (Sessions 4, 5, 7). What keeps the load on the closest family is expectation, not efficiency, and the game made that gap easy to see.' },
          { type: 'text', text: 'Where the game falls short. Sharing cost nothing in the game, so players cooperated easily (over 90% felt responsible and comfortable asking for help), while real families negotiate over money, values and schedules. What we know about closeness comes from the interviews alone, since the survey had no question on it. And the atmosphere of a real funeral, with constant crying and crowds of relatives and strangers, cannot be recreated at a table (Sessions 5, 6).' },
        ],
      },
      {
        heading: 'What We Learnt',
        blocks: [
          { type: 'text', text: 'The three demands work together. Running short of time and money wore down the meaning of rituals, family roles decided whose physical load was heaviest, and social expectations could turn mourning into a performance.' },
          { type: 'text', text: '**Physical: the burden sits in logistics and time, not in ritual.** Players separated practical tasks, such as arranging the body, transport and hiring staff, from spiritual acts like incense, paper money and eulogies. The load came mostly from the first. As time and money ran short, meaningful acts started to feel like exhausting obligations.' },
          { type: 'text', text: '**Emotional: rituals cut both ways.** They gave love a concrete form and gave people time to accept the death. But the same step-by-step confirmation could deepen the pain, and scripted moments could interrupt real grief.' },
          { type: 'text', text: '**Social: expectations decide who carries the grief and the work.** Rituals spread grief across a community, but tasks were handed out by role, closeness and expectation, not always to the people who valued the ritual most. Fear of judgement could turn ritual into performance, and where expectations are deeply absorbed, duty and care become hard to tell apart. The game showed this by contrast: when the rules allowed it, players gave the vigil to whoever could best afford it, but in real funerals it fell to the closest family.' },
          { type: 'text', text: '**A game as common ground.** Unlike conversation-prompt card games, which put questions about death to players directly, our game never asks players to talk about loss. Direct questions can feel cold or intrusive, and rarely create an environment in which people feel free to discuss death. Instead, the game gives players a shared fictional funeral to work through together. Our playtests suggest that this can provide common ground for discussing death and funeral rituals: participants reflected on sensitive topics through their decisions and interactions, rather than relying entirely on personal experiences of loss.' },
          { type: 'text', text: 'In the post-game discussions, participants exchanged cultural knowledge, questioned traditional rituals, and explored the relationships between burden, responsibility, cooperation and care. Their differing perspectives show that funeral rituals are complex, and that people hold complex feelings about them. The meaning of a ritual depends not only on the effort it requires, but also on personal relationships, social expectations and the willingness to take part.' },
          { type: 'text', text: 'The value of the project therefore lies not simply in simulating funeral rituals, but in making discussable what usually goes unsaid — what people hesitate to say, or never find time to say, in the days after a death — and in creating an open space where different experiences and perspectives can coexist.' },
          { type: 'note', text: 'These findings come from participants who were not recruited as bereaved and should be read as hypotheses about how ritual demands are perceived and remembered, not as measurements of acute grief. They offer a framework — time and resources, type of work, authenticity and choice, distribution of labour, and knowledge of the ritual script — for future research with bereaved families across cultures, and a reminder that the question is rarely whether to keep a ritual, but who is expected to carry it, and how freely.' },
        ],
      },
      {
        heading: 'How the game works',
        blocks: [
          { type: 'text', text: 'We started with Chinese funeral rituals because that is the culture we know best, and the whole journey across the board is built on it. But the game is not only for people who share that background. We invited players from different cultures, and we see this as the first in a possible series of card games, each grounded in a different culture’s rituals around death.' },
          {
            type: 'image',
            src: '/images/TTTB/web/identity_cards.webp',
            caption: 'The eight identity cards. The top number on each is starting Energy, the bottom is starting Money.',
          },
          { type: 'text', label: 'Balancing the load', text:'Each role’s starting Energy and Money reflects how much that person would usually be willing to contribute to organising a funeral, so close family starts with more than a colleague or relative. Together, the starting tokens cover about 75% of the 30 Energy and 37 Money the roadmap requires, so the family has to recover the rest through rituals. Four of the seven official teams finished.' },
          {
            type: 'image',
            src: '/images/TTTB/web/stages_progression.png',
            caption: 'The eight stages of the afterlife journey, drawn from Chinese funeral customs and folk beliefs, spiral inward: Passing Away, Leaving the Body, Setting Out, Receiving Provisions, Following Familiar Sounds, The Final Crossing, Letting Go, and A New Beginning.',
          },
          { type: 'text', label: 'Time',text:' The game runs on shichen, the traditional two-hour blocks of the Chinese day. There are 19 turns, from the morning of the death to the funeral procession at dawn on Day 3. After everyone has played, the laser-cut time tracker moves forward one shichen.' },
          {
            type: 'image',
            src: '/images/TTTB/web/RollingDial.mp4',
            scale: 0.8,
            caption: 'After everyone has played, the laser-cut time tracker moves forward one shichen.',
          },
          {
            type: 'table',
            head: ['Deck', 'Card category', 'Description'],
            rows: [
              [{ text: 'Funeral-related (36 cards)', rowSpan: 3 }, 'Afterlife Stage Cards', 'Milestone markers for the eight afterlife stages along the board, from Passing Away to A New Beginning.'],
              ['Essential Rite Cards', 'Core tasks placed on the map to build the road forward.'],
              ['Ritual Amplification Cards', 'Ceremonial performances and offerings that move the Deceased miniature forward.'],
              [{ text: 'Non-funeral-related (18 cards)', rowSpan: 2 }, 'Daily Life & Care Cards', 'Ongoing work, personal obligations and mutual emotional support during the three-day vigil.'],
              ['Emergency Cards', 'The group must immediately negotiate and pool 3 Energy and 3 Money together.'],
            ],
          },
          { type: 'text', text: 'Funeral tasks. On your turn, you pay Energy and Money to place funeral cards, such as Write a Eulogy, Prepare a Memorial Portrait or Body Transportation. Together they build the road from one afterlife stage to the next, and ritual cards move the deceased forward along it.' },
          {
            type: 'imageGrid',
            columns: 2,
            fit: 'width',
            images: [
              { src: '/images/TTTB/web/TogetherFinish.mp4', caption: 'Players place funeral cards together to build the road between stages.' },
              { src: '/images/TTTB/web/DeceasedMove.mp4', caption: 'Ritual cards move the deceased miniature forward along the road.' },
            ],
          },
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
          {
            type:'image',
            src: '/images/TTTB/web/cooperative.jpg',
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
        heading: 'How we gathered evidence',
        blocks: [
          { type: 'text', label: 'Literature review', text: 'We searched Google Scholar, JSTOR and Web of Science. The biggest lesson was that keywords matter more than the database. “Bereaved” alone returned hundreds of thousands of clinical papers. Pairing a ritual word with a grief word (“death rituals” AND “bereavement process”) finally found the right ones. Our reading fell into four threads.' },
          { type: 'text', text: 'Some of it looked at what rituals do for the living. Comparing death customs from Melanesia to Siberia to India, E. Bendann found that despite their differences, rituals everywhere help people respond to death and stay connected to the dead. Ralph Houlbrooke’s history of British mourning gave us a Western contrast, helping us separate burdens that seem universal from ones specific to Chinese custom. Stuart Blackburn’s study of Tamil folk cults showed how memorial stones and spoken stories turn a sudden death into something a community can live with. That idea of story as a way to restore order stayed with us.' },
          { type: 'text', text: 'Some looked at what Chinese funerals cost today. Tong Chee Kiong’s ethnography of Chinese funerals in Singapore documents families spending heavily, even going into debt, and presenting a united front in public while arguing in private over money. It is a large part of why every task in our game costs Money as well as Energy. Lily Kong’s study of urban Asia showed families inventing new rituals as cities run out of space for the dead: watering plants at woodland sites, making offerings online. Constraints change how people mourn, but they rarely stop them.' },
          { type: 'text', text: 'A third thread treated ritual as connection. Pamela Prickett and Stefan Timmermans found that taking part in funeral rituals can create bonds even between strangers. Their argument that a funeral “must work for all, not just for the closely bereaved” made us ask how players with no shared funeral experience might still find meaning at the same table.' },
          { type: 'text', text: 'The last asked how games carry values. José Zagal and colleagues warned that in cooperative games one player can end up deciding for everyone, so we gave every role its own resources and choices. Jonas Heide Smith described the pull between personal interest and shared resources in multiplayer games. Mary Flanagan and Helen Nissenbaum argue that a game’s rules express values, whether designers intend it or not. That became the lens for one of our clearest playtest moments, when a team gave the all-night vigil to the colleague simply because the rules made it efficient.' },
          { type: 'text', label: 'Archives', text: 'At the New York Academy of Medicine, we read books on death customs and funeral costs written between 1914 and 2001. One idea stuck with me: the work of death falls on the living. Those sources also shaped the game directly, like giving each funeral task its own Energy and Money cost and timing the game by day and night.' },
          { type: 'text', label: 'Analysis', text: 'We used a convergent mixed-methods design. Survey answers were treated as ordinal and analysed with medians, the share agreeing, Mann–Whitney U tests and Spearman’s ρ. Interview notes were analysed with reflexive thematic analysis, and each behaviour was tagged as mechanic-, role- or experience-driven, so that findings about the game’s design stayed separate from findings about ritual. The two strands were then compared side by side. With 23 players in eight sessions, all tests are exploratory.' },
        ],
      },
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
      'Built ActWear, the Unreal Engine 5 pipeline that turns SMPL-X motion data into rendered occupant videos with frame-by-frame 3D coordinates: 2,010 clips and 603,000 frames for HVAC and building performance research.',
    lead:
      'A Vision-to-Physics generative framework that synthesizes digital occupants with 3D spatial thermal data for indoor environments.',
    tags: ['Energy and Buildings', 'HVAC', 'Unreal Engine', 'ActWear'],
    status: 'ready',
    image: '/images/actwear.jpg',
    body: [
      'Indoor thermal comfort depends on more than air temperature. Occupant activity (Met) and clothing insulation (Clo) shape how people experience a room — yet gathering large, well-annotated datasets that jointly capture motion, clothing, and environmental conditions is expensive and hard to scale in real buildings. Typical vision pipelines also stay in 2D, while many building-energy models still lean on a well-mixed air assumption that flattens how heat actually sits in space.',
      'This paper introduces a Vision-to-Physics (V2P) generative framework built in Unreal Engine 5. Instead of only extracting 2D labels, the pipeline synthesizes digital occupants inside a virtual chamber and pairs synchronized video with explicit 3D spatial coordinates — (x, y) for position and (z₁, z₂) for vertical stratification — alongside ASHRAE Standard 55–compliant Clo and Met ground truth. The result is a 3D spatial data architecture that maps thermal parameters to specific locations in a room, linking what cameras see to the physics buildings need to model.',
      'Together, the work offers a scalable path from visual occupant cues to physics-ready indoor data for comfort research and energy-control studies — closing a gap between computer vision outputs and building simulation inputs.',
      'I built the Unreal Engine 5 side of the project, a pipeline I call ActWear: the virtual chamber, the asset and material library, and a batch Python script that runs inside the UE editor. For each row of a dataset spreadsheet, the script assembles a scene, records where the occupant is on every frame, and queues the scene for rendering.',
    ],
    sections: [
      {
        heading: 'Simulation pipeline',
        blocks: [
          {
            type: 'image',
            src: '/images/v2p/pipeline.webp',
            fullBleed: true,
            zoom: true,
            caption:
              'Data preparation → Unreal Engine virtual chamber → synthetic video clips with ground-truth spatial data.',
          },
        ],
      },
      {
        heading: 'A room you can measure',
        blocks: [
          {
            type: 'text',
            text: 'Every pixel in the video should map back to a real place in a real room.',
          },
          {
            type: 'text',
            text: 'The virtual chamber is a 1:1 copy of a real test chamber, 5.5 m × 5.5 m with a 2.5 m ceiling, from a published dataset that pairs chamber experiments with CFD simulations (Li et al., 2024, Building and Environment). Because the geometry matches, any coordinate in Unreal is also a coordinate in that chamber, and it can go straight into CFD or energy-modeling software without a conversion step.',
          },
          {
            type: 'text',
            text: 'The origin sits at the center of the floor. The camera never moves: it is at x = 2.2 m, y = −2.2 m, 1.75 m above the floor, pitched down 20° and turned 135° toward the room, with a 90° field of view. With a fixed camera, the camera position is never a variable, so any change in a clip comes from the occupant.',
          },
          {
            type: 'text',
            text: 'Where an occupant starts depends on what they do. Sitting tasks start at the desk at the origin (Zone A). Straight-line walks start at one of four points 2 m from the center (Zones B–E) and move along the edge of the room. Circular walks stay in the middle (Zone F), and low-movement tasks use the ring around it (Zone G), away from the furniture. Each starting direction is random, so the same motion produces a different path every time it is placed.',
          },
          {
            type: 'image',
            src: '/images/v2p/spawn_zones.webp',
            scale: 0.75,
            zoom: true,
            caption:
              'Top-down plan of the 5.5 m × 5.5 m chamber. Zone coordinates are in cm from the origin at the center of the floor.',
          },
        ],
      },
      {
        heading: 'From motion capture to Unreal',
        blocks: [
          {
            type: 'text',
            text: 'Motion data. The occupants are SMPL-X body models driven by motion clips from the AMASS archive, labeled with BABEL activity tags. Following the BEDLAM workflow, we narrowed these to 18 indoor activities, from sitting and drinking to walking, lifting, dancing and jogging. Each activity maps to an ASHRAE 55 metabolic rate, from 1.0 met for sitting to 3.8 met for jogging.',
          },
          {
            type: 'text',
            text: 'Alembic export. Unreal cannot import an SMPL-X body with its full parametric rig. So a batch Blender 4.3 script, running six processes in parallel, bakes every body animation and every clothing simulation into Alembic (.abc) files. These keep the full mesh deformation, so wrinkles, sleeves and trouser legs move the way they did in the simulation.',
          },
          {
            type: 'text',
            text: 'One spreadsheet runs everything. Each row describes one occupant: name, gender, height, motion label, and the file paths of the body Alembic, the clothing Alembic and the source NPZ motion file. Before a batch runs, a validator checks every path on disk and removes rows with missing or broken files, so a long render never stops halfway on a bad file.',
          },
          {
            type: 'text',
            text: 'Material library. Two more editor scripts import the BEDLAM skin textures (male and female, with a shared eye texture) and every clothing texture, then create a material instance for each one from two master materials. Clothing materials are filed by outfit, so the generator can always find textures that fit the garment it just loaded.',
          },
          {
            type: 'text',
            text: 'At full scale, the library holds 34 body shapes, 50 skin tones and up to 11 outfits per body. Combined with the indoor motions, that comes to more than 450,800 possible scenes.',
          },
        ],
      },
      {
        heading: 'One scene, start to finish',
        timelineSteps: [
          {
            title: 'Import',
            text: 'Body and clothing Alembic files come in as Geometry Caches, scaled from meters to centimeters.',
            image: '/images/v2p/importing.gif',
            imagePlacement: 'below',
          },
          {
            title: 'Spawn and dress',
            text: 'Body and clothing spawn together, each with a random skin or outfit texture.',
            image: '/images/v2p/charactersintheroom.gif',
            imagePlacement: 'below',
          },
          {
            title: 'Sequence and track',
            text: 'Each scene gets its own 10-second, 30 fps Level Sequence, and every frame’s coordinates are saved to JSON.',
          },
          {
            title: 'Queue the render',
            text: 'Movie Render Queue renders the scene as 1920 × 1080 PNG frames.',
            image: '/images/v2p/MovieRenderQueue.gif',
            imagePlacement: 'below',
          },
        ],
      },
      /* Hidden for now: engineering details of the UE batch script.
      {
        heading: 'Problems I had to solve',
        blocks: [
          {
            type: 'text',
            text: 'Hundreds of people in one room. Movie Render Queue only renders actors that exist in the level when the queue runs. So I couldn’t delete each occupant after setting up its scene. Every occupant from the batch stays in the same level, overlapping at the origin. To keep each video showing only one person, the script adds a visibility track for every occupant in the level to each new sequence. It turns that scene’s own body and clothing on and everyone else off. It then goes back through every earlier sequence and hides the newcomer there too. Matching is done by strict actor names (Scene_…_Body, Scene_…_Clothing), so a duplicate Unreal makes with a number at the end still matches.',
          },
          {
            type: 'text',
            text: 'Two coordinate systems. SMPL-X stores motion in meters with Y pointing up. Unreal works in centimeters with Z pointing up. Every frame’s root translation is remapped (SMPL-X forward → Unreal X, right → Y, up → Z) and scaled by 100. That way the JSON matches what the camera actually sees.',
          },
          {
            type: 'text',
            text: 'NumPy wouldn’t load inside Unreal’s Python. So I moved the NPZ reading into a separate script that runs in system Python ahead of time. It exports each motion’s per-frame root positions to JSON. The Unreal script only has to read plain JSON, and it falls back to a static position (with a log warning) if a file is missing.',
          },
          {
            type: 'text',
            text: 'Long batches. The generator works through a range of spreadsheet rows (for example rows 1–20, then 21–40). Each scene runs inside its own try/except and logs its own errors, so a failed scene doesn’t stop the batch. At the end, it reports how many scenes succeeded and failed.',
          },
        ],
      },
      */
      {
        heading: 'Where the numbers come from',
        blocks: [
          {
            type: 'text',
            text: 'A floor position alone doesn’t tell a CFD model where heat comes off a body, so each frame also carries two heights. The upper centroid z₁ sits halfway between the pelvis and the top of the head and anchors torso clothing and the upper-body thermal plume. The lower centroid z₂ sits halfway between the floor and the pelvis and anchors leg clothing and ankle-level draft checks.',
          },
          {
            type: 'image',
            src: '/images/v2p/dual_centroids.webp',
            zoom: true,
            caption:
              'The floor projection (x, y) places the occupant in the room. The upper and lower centroids (z₁, z₂) split the body into two thermal zones.',
          },
          {
            type: 'code',
            label: 'The centroid formula, and frame 120 of a real seated scene (H = 174 cm)',
            code: `# z  = pelvis height from the motion file (cm)
# H  = occupant height from the spreadsheet (cm)
z1_upper_body = 0.5 * H + 0.5 * z   # midpoint of pelvis → head
z2_lower_body = 0.5 * z             # midpoint of floor → pelvis

# Scene_rp_ashley_posed_002_1080_sit_coordinates.json
{ "frame": 120, "time": 4.0,
  "x": -0.23, "y": -0.1, "z": 103.44,
  "z1_upper_body": 138.72, "z2_lower_body": 51.72,
  "rotation_yaw": -0.82 }`,
          },
          {
            type: 'text',
            text: 'A final script joins each scene’s PNG frames with its coordinate JSON to make the video clips. Any clip where the occupant walked through a wall or left the frame was dropped, and the rest were padded to exactly 10 seconds so the neural networks get a fixed input length. The renders ran on a laptop workstation (Intel i9-14900HX, RTX 4080 Laptop GPU). The final dataset has 2,010 valid video–coordinate pairs, or 603,000 frames at 30 fps.',
          },
        ],
      },
      {
        heading: 'Putting the dataset to the test',
        blocks: [
          {
            type: 'text',
            text: 'To check that the clips carry real, learnable information, we compared two ways of reading MET and CLO from video. One is a SlowFast CNN trained on the dataset. It has two heads: one picks the activity, the other lists every garment, and both answers are converted to MET and CLO with the ASHRAE tables. The other uses Gemini 2.5 Flash and Gemini 3 Pro with no training at all. They get the frames plus a step-by-step prompt that includes the same ASHRAE tables.',
          },
          {
            type: 'image',
            src: '/images/v2p/slowfast_pathway.webp',
            scale: 0.85,
            zoom: true,
            caption:
              'Supervised: a SlowFast network with an activity head and a clothing head, each mapped to MET or CLO.',
          },
          {
            type: 'image',
            src: '/images/v2p/vlm_pathway.webp',
            scale: 0.85,
            zoom: true,
            caption:
              'Zero-shot: video frames and the prompt go into a vision-language model, which returns activity, MET, clothing and CLO.',
          },
          {
            type: 'text',
            text: 'Gemini 3 Pro was the most accurate, with a mean absolute error of 0.17 met and 0.023 clo. That is smaller than the 0.2 met difference between sitting and standing. The CNN was about ten times faster, at 6.35 s per clip versus 60.21 s. That points to using both: the CNN for frequent tracking and the large model for occasional checks.',
          },
        ],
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
