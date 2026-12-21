import { sandboxEntries } from '../../data/sandbox'
import { workItems, type WorkCategoryId } from '../../data/work'
import { getPost } from '../../content/loadPosts'
import { researchItems } from '../../data/research'

export type GalleryCard = {
  id: string
  title: string
  description: string
  tags: string[]
  /** Short labels under the preview. The detail card keeps `tags`. */
  previewTags?: string[]
  /** Sort Up groups. Pieces with none stay in All. */
  sorts?: string[]
  image?: string
  /** Show the whole image inside the preview instead of cropping it. */
  contain?: boolean
  /** Plays only while the card is hovered or focused. */
  motion?: string
  preview?: string
  to: string
  /** Work filters. Pieces without a category stay in All. */
  categories?: WorkCategoryId[]
  /** Smaller, and drifts a little more loosely than the main orbit. */
  quiet?: boolean
  /** YYYY-MM[-DD]. Not shown; the gallery lists newest first by it. */
  sortDate?: string
}

const kindLabel: Record<string, string> = {
  code: 'Code',
  game: 'Game',
  photography: 'Photography',
  video: 'Video',
  writing: 'Writing',
}

const quiet = new Set(['somo', 'bubblebright'])

/** Sandbox pieces carry no date of their own; these are when the coursework was made. */
const sandboxDates: Record<string, string> = {
  'time-space-clock': '2026-10-18',
  halftone: '2026-10-08',
}

const previewTags: Record<string, string[]> = {
  graintwin: ['Human–Machine Interaction', 'MR', 'Apple Vision Pro'],
  paloma: ['Figma', 'Video'],
  'pull-up-a-chair': ['P5.js', 'OpenCV'],
  'endangered-animal': ['Material'],
  'blurred-border': ['Material'],
  'lens-of-bias': ['VR', 'Game', 'Unreal Engine'],
  'time-capsule': ['Three.js', 'Material'],
  bubblebright: ['Game', 'Unity'],
  nutrisynth: ['AI × Interaction', 'Game'],
  somo: ['Wearable'],
  'time-space-clock': ['P5.js'],
  halftone: ['Material'],
  'vision-to-physics-paper': ['Unreal Engine', 'Synthetic data'],
  'together-to-the-beyond': ['Game', 'Research'],
}

const sortFromTag: Record<string, string> = {
  MR: 'mr-vr',
  VR: 'mr-vr',
  Game: 'game',
  Material: 'material',
  'Three.js': 'code',
  'P5.js': 'code',
}

function sortsFor(id: string) {
  const groups = (previewTags[id] ?? []).map((tag) => sortFromTag[tag]).filter((group) => group != null)
  return [...new Set(groups)]
}

export const gallerySorts: { id: string; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'mr-vr', label: 'MR/VR' },
  { id: 'game', label: 'Game' },
  { id: 'material', label: 'Material' },
  { id: 'code', label: 'Code' },
]

const heroGallery: Record<string, { still: string; motion?: string }> = {
  paloma: {
    still: '/images/paloma/paloma-cover.jpg',
    motion: '/images/herogallery/paloma-reply.gif',
  },
  'pull-up-a-chair': {
    still: '/images/pullachair/scene7.mp4',
  },
  // No static cover: the GIF is the card image, so it plays by default.
  nutrisynth: {
    still: '/images/herogallery/LLM%20AI%20Native%20Game%20-%20NutriSynth.gif',
  },
  'lens-of-bias': {
    still: '/images/herogallery/Trimmed_Through.gif',
  },
  // The laser-cut time dial turning, small enough for a card (the case study has the full clips).
  'together-to-the-beyond': {
    still: '/images/TTTB/web/card-preview.gif',
  },
}

const studioPosts = ['blurred-border', 'endangered-animal', 'time-capsule']
  .map((slug) => getPost('ideation-prototyping', slug))
  .filter((post) => post != null)

const unsortedCards: GalleryCard[] = [
  ...workItems.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    tags: item.tags,
    previewTags: previewTags[item.id],
    sorts: sortsFor(item.id),
    image: heroGallery[item.id]?.still ?? item.detailImage ?? item.image,
    motion: heroGallery[item.id]?.motion,
    categories: item.categories,
    to: `/work/${item.id}`,
    quiet: quiet.has(item.id),
    sortDate: item.sortDate,
  })),
  ...sandboxEntries.map((entry) => ({
    id: entry.id,
    title: entry.title,
    description: entry.description,
    tags:
      entry.id === 'halftone'
        ? ['Code', 'Material']
        : entry.kinds.map((kind) => kindLabel[kind] ?? kind),
    previewTags: previewTags[entry.id],
    sorts: entry.id === 'halftone' ? ['code', 'material'] : sortsFor(entry.id),
    image: entry.image,
    preview: entry.image ? undefined : entry.preview,
    to: `/garden/${entry.id}`,
    quiet: quiet.has(entry.id),
    sortDate: sandboxDates[entry.id],
  })),
  ...studioPosts.map((post) => ({
    id: post.slug,
    title: post.slug === 'blurred-border' ? 'Blurred Border' : post.title,
    description: post.excerpt ?? '',
    tags:
      post.slug === 'time-capsule'
        ? ['Form', 'Material', 'Three.js']
        : post.slug === 'endangered-animal'
          ? ['Form', 'Material']
          : post.slug === 'blurred-border'
            ? ['Material', 'Sound', 'NFC', 'Mapping']
            : ['Ideation & Prototyping'],
    previewTags: previewTags[post.slug],
    sorts: sortsFor(post.slug),
    image:
      post.slug === 'time-capsule'
        ? '/images/herogallery/Misinterpretation.gif'
        : post.slug === 'endangered-animal'
          ? '/images/herogallery/endangered-animal.png'
          : post.cover,
    contain: post.slug === 'endangered-animal',
    to: `/garden/${post.series}/${post.slug}`,
    sortDate: post.sortDate,
  })),
  // Research pieces that also belong with the projects.
  ...researchItems
    .filter((item) => item.id === 'vision-to-physics-paper')
    .map((item) => ({
      id: item.id,
      title: 'ActWear',
      description:
        'An Unreal Engine 5 pipeline that renders digital occupants with frame-by-frame 3D coordinates, built for a paper in Energy and Buildings.',
      tags: ['Unreal Engine', 'Python', 'Synthetic data'],
      previewTags: previewTags[item.id],
      // Kept under Code for the Python batch scripts behind it.
      sorts: ['code'],
      image: item.image,
      motion: '/images/v2p/charactersintheroom.gif',
      to: `/research/${item.id}`,
      sortDate: item.sortDate,
    })),
  ...researchItems
    .filter((item) => item.id === 'together-to-the-beyond')
    .map((item) => ({
      id: item.id,
      title: 'Together to the Beyond',
      description: item.description,
      tags: item.tags,
      previewTags: previewTags[item.id],
      sorts: sortsFor(item.id),
      image: heroGallery[item.id]?.still ?? item.image,
      to: `/research/${item.id}`,
      sortDate: item.sortDate,
    })),
]

/** Newest first. Array#sort is stable, so equal dates keep the order they were listed in above. */
export const galleryCards: GalleryCard[] = [...unsortedCards].sort((a, b) =>
  (b.sortDate ?? '').localeCompare(a.sortDate ?? ''),
)

export function getGalleryCard(id: string) {
  return galleryCards.find((card) => card.id === id)
}

export function galleryCardMatches(card: GalleryCard, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  const haystack = [card.title, card.description, ...card.tags, ...(card.previewTags ?? [])]
    .join(' ')
    .toLowerCase()
  return haystack.includes(needle)
}
