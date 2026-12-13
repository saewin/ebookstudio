import CourseBuilderClient from './CourseBuilderClient'
import { getProjects } from '@/lib/notion'

export const dynamic = 'force-dynamic'

export default async function CourseBuilderPage({
    searchParams,
}: {
    searchParams: Promise<{ projectId?: string }>
}) {
    const [projects, params] = await Promise.all([getProjects(), searchParams])

    return (
        <CourseBuilderClient
            projects={projects}
            initialProjectId={params?.projectId}
        />
    )
}
