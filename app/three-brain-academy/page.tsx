import ThreeBrainAcademyClient from './ThreeBrainAcademyClient'

export const dynamic = 'force-dynamic'

export default async function ThreeBrainAcademyPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>
}) {
  const params = await searchParams
  return (
    <ThreeBrainAcademyClient
      initialPresenterMode={params?.mode === 'presenter'}
    />
  )
}
