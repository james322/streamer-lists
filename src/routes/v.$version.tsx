import { createFileRoute } from '@tanstack/react-router'
import Version1 from '@/routes/v/Version1'
import Version2 from '@/routes/v/Version2'
import Version3 from '@/routes/v/Version3'
import Version4 from '@/routes/v/Version4'
import Version5 from '@/routes/v/Version5'

const components: Record<string, React.ComponentType | undefined> = {
  '1': Version1,
  '2': Version2,
  '3': Version3,
  '4': Version4,
  '5': Version5,
}

export const Route = createFileRoute('/v/$version')({
  component: VersionPage,
  head: ({ params }) => ({
    meta: [{ title: `Version ${params.version}` }],
  }),
})

function VersionPage() {
  const { version } = Route.useParams()
  const Component = components[version]

  return Component ? (
    <Component />
  ) : (
    <div className="p-8 text-center">Version not found</div>
  )
}
