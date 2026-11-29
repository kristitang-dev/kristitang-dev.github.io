import { Navigate, useParams } from 'react-router-dom'
import { useEffect } from 'react'
import { DetailPage } from '../components/DetailPage/DetailPage'
import { getResearchById, researchKindLabels } from '../data/research'
import { useDetailReturn } from '../store/spatialStore'

export function ResearchDetail() {
  const { id } = useParams<{ id: string }>()
  const item = id ? getResearchById(id) : undefined

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  const backState = useDetailReturn('research')

  if (!item) {
    return <Navigate to="/" replace />
  }

  return (
    <DetailPage
      backTo="/"
      backLabel="Back to Research"
      backState={backState}
      eyebrow={researchKindLabels[item.kind]}
      title={item.title}
      lead={item.lead ?? item.contribution ?? item.description}
      meta={
        [
          item.status === 'in-progress' ? 'In progress' : undefined,
          item.period,
          ...item.tags,
        ].filter(Boolean) as string[]
      }
      image={item.image}
      imageAlt={item.title}
      body={item.body}
      sections={item.sections}
      gallery={item.gallery}
      galleryTitle={item.galleryTitle ?? 'Project gallery'}
      tags={item.tags}
      externalLink={
        item.doi
          ? { href: item.doi, label: 'View publication (DOI)' }
          : item.link
            ? { href: item.link, label: item.linkLabel ?? 'Open link' }
            : undefined
      }
    />
  )
}
