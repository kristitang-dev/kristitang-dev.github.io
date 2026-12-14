---
title: Creative Inquiry - Blurred Border
date: 2026-12-13
excerpt: A sound map of the streets where Chinatown, Little Italy and the Lower East Side meet, on the web and in acrylic. With Journey Brown-Saintel.
cover: /images/garden/creative-inquiry-physical-map/map-hero.jpg
---

Group project with Journey Brown-Saintel.

![The finished map lying on a white table: a clear sheet engraved with streets and neighborhood names, with twelve numbered, colored tokens, bolted above a blue island and a glowing red study area](/images/garden/creative-inquiry-physical-map/map-hero.jpg)

Blurred Border, laser-cut acrylic with NFC tokens

Blurred Border is a map you can listen to. Twelve tokens mark where we recorded the streets around Chinatown, Little Italy and the Lower East Side, and tapping one with your phone opens the sound from that spot.

## The Question

We recognize a neighborhood by its architecture, its signs and the languages around us. Could we also recognize it with our eyes closed? On the street there is no line between these neighborhoods, yet something seemed to change as we walked from Mulberry to Canal: the languages, a vendor calling out, the music from a storefront. We didn't know what that change was, or whether we were imagining it, so we decided to listen.

We first asked how soundscapes define the unofficial borders between the neighborhoods. In our critique, our teacher and classmates pointed out that this already contains its answer: it assumes there are borders, and that sound defines them. After more listening, the question became:

> Do the sounds at the edges of Chinatown, Little Italy and the Lower East Side divide these neighborhoods, or reveal a city that is more shared and mixed than its map suggests?

## Where It Started

It began with a night walk through Little Italy on Nov 17. The street was all light, and shops sold I ❤ NY shirts and Italian flags under one sign. It felt less like a piece of Italy and more like an idea of Italy, packaged for New York.

![A collage on cardboard: the Little Italy sign photo in the center, the gift shop sign with tiny paper T-shirts hanging on red thread, friends holding a Peroni and a slice of pizza, string lights, and red paint](/images/garden/creative-inquiry-evergreen/little-italy-collage.jpg)

Collage of the field trip, printed photos on cardboard

I turned my photos from that night into a collage, with tiny paper T-shirts hanging on red thread. What stayed with me most was that Little Italy sits right next to Chinatown, and that the same few blocks have been home to one immigrant community after another.

## Listening

We went back with our phones. Sometimes we stood on a corner and let the street play, and sometimes we talked to people, like the owner of Sun Sai Gai on Canal Street, a visitor named Nigel on the Bowery, and someone at the Tenement Museum. The recordings went onto our first prototype, [Blurred Border](https://blurred-frequencies.lovable.app), a web map built by one of my teammates.

My part was a pipeline that labels the languages in each recording. Signs can stay for decades after a community moves, but the language you hear comes from whoever is there right now. And a language can be labeled without writing down what anyone said, so strangers' conversations stay private.

![The language pipeline: recordings, find voices, 3-second segments, guess language, filter and collect, suggested label, check by ear, sheet and map panel](/images/garden/creative-inquiry-evergreen/language-pipeline.png)

The language pipeline, from recording to map

It runs Whisper, an open-source speech model, on my own laptop. Whisper normally picks one language per file, so I cut the recordings into 3-second pieces to catch people switching languages.

It still needed a human ear. When the owner of Sun Sai Gai said a few words of Cantonese, Whisper guessed Vietnamese. At 189 Hester, another transcription model jumped between Hindi and Korean, which may mean a Chinese language it handles badly. The model, like a map, sees the main category, and the in-between moments are where you have to listen closely.

## Listening for the Wrong Thing

We expected each neighborhood to have its own sound. In Chinatown we heard mostly Mandarin, English, Korean and Cantonese. But in SoHo we also heard mostly Mandarin and English, and in Little Italy we heard very little Italian. That doesn't mean Italian isn't spoken there, only that the sound of the street didn't match the signs above it.

So maybe we were listening for the wrong thing. We had been looking for what separates these neighborhoods and overlooking what connects them. Unlike a building or a storefront, language moves with people. Instead of mapping borders, we started to map overlap.

## The Map

How do you make a blurred border something you can touch? Our critique had asked what this listening could become off the screen, and our answer is two maps in one object.

The lower level is the drawn map: the ocean, the island, and our study area as one translucent shape. The upper level is the felt map: a clear sheet engraved with streets, neighborhood names and the places where we recorded. The names float without any line around them, and the gap between the sheets makes the two maps shift against each other as you move.

![Two drawings side by side: the lower level with the outline of the upper street map laid over it, and the upper level with street names, neighborhood names and twelve numbered token positions](/images/garden/creative-inquiry-physical-map/layer-drawings.png)

Left, how the two levels line up; right, the upper level with its tokens

Each token is a small numbered disc with an NFC tag, and a thin line connects it to the spot where we recorded. You can tap it with your phone right on the map, or take it out and hold it in your hand. We first planned to hide a reader and speaker between the levels, but with your phone as the reader, the map stays thin and free of wires.

![Two close-ups of the tokens side by side: on the left in bright light, with clear pink, purple, green and amber discs; on the right lit from behind, with the colors melting into the blue map](/images/garden/creative-inquiry-physical-map/tokens-light.jpg)

Light Experiments

The color of a token stands for a language. We chose acrylic because it lets light through, so the colors reach past the edges of the discs and mix with the layers below. Where they overlap, it gets harder to say where one ends and the next begins.

![The finished map, upright in red light](/images/garden/creative-inquiry-physical-map/map-finished.jpg)

The finished map

## Where It Led

We started with one question: could we hear a neighborhood's border?

Along the way, our assumptions were challenged, about geography, language and cultural identity. Little Italy looks Italian, but we barely heard Italian there. And at one corner on Grand Street, we heard four languages at once.

Looking back, there are things we'd do differently. We were in a rush to get to a result, so we started recording and cutting before our plan was complete, and that led to some of our mistakes. If we did it again, we'd plan more at the start: be clearer about what we were going to collect, where, and at what times of day, and plan our materials before we got to the laser cutter.

In the end, our project became a way to explore the relationships between geography, language and cultural identity: not to decide where one neighborhood ends and the next begins, but to let people hear where they overlap.

<!-- Run command and sample output, hidden for now

Running it is one command per folder:

```
python detect_languages.py "Ambient Noise" --sensitive --device mps --out results
```

Sample output for one segment of the 240 Grand St recording:

```
240 Grand St.m4a, 37.1s–39.0s, Korean 0.54, Japanese 0.09, Norwegian Nynorsk 0.08
```

On a laptop, all of our recordings (about 45 minutes of audio) took about 10 minutes.

-->

<!-- Phase 1 (Evergreen) — hidden for now, kept for future reference

---

## Phase 1: Evergreen (Original Direction)

### Topic & Area of Inquiry

As a team of three coming from 3 different cultures, we began our inquiry by looking at a ubiquitous seasonal icon in New York City: the Christmas tree. As November turns into December, evergreen trees take over the city, from towering commercial spectacles like Rockefeller Center to temporary sidewalk stands on nearly every corner.

![A holiday tree going up in a plaza, still wrapped in construction](/images/garden/creative-inquiry-evergreen/metro-tech.png)

Christmas Tree in Construction @Metro Tech, Nov 14, 2026

We became curious about what actually makes a **"holiday tree"** special, and how different cultures mark winter time, light, and collective gathering. Rather than treating the Christmas tree purely as a pine tree, we are investigating it as a cultural interface and scaffold for accumulation—a vertical structure where individual gestures, light, and wishes gather over time. Through fieldwork across NYC, we want to explore how various cultural winter traditions overlap, contrast, and remix in an urban environment.

### Guiding Questions

To ground our initial fieldwork before jumping into making, we developed some speculative "What If" provocations to push our creative thinking:

- What if the holiday tree represented a different cultural tradition?
- What if the Festival of Lights (Diwali) had a representative "tree" instead of lighting the home?
- What if we staged a micro-holiday festival that remixed all three traditions?


To anchor our Phase 1 desk research, we identified three starting points across the city and art/design practice:

Place(s): NYC Sidewalk Christmas Tree Stands & Rockefeller Center: To observe the commercial spectacle, labor, and temporary street architecture of traditional evergreen trees.

What we are planning to do: **Multi-Sensory & Material Sampling:**

1. Capture 20–30 macro observations (bark textures, LED meshes, plastic netting, lantern folds, light reflections).
2. Smellscape Log: Record dominant scents across all three sites (fir resin, sandalwood/incense, citrus/tea).
3. Trace Observation: Document how New Yorkers leave physical or digital marks on public holiday structures.

### Creative Practice we were proposing

1. Magic Crystal Paper Trees. Paper trees that "bloom" with frost crystals over several hours via capillary action, serving as a key metaphor for how a festive object can grow and transform over time.
2. A combined & Living Tree Interactive Installation.
3. A Puzzle Tree.
4. A scent-based gallery.

-->
