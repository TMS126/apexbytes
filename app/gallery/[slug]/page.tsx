import Link from "next/link"
import { notFound } from "next/navigation"
import { ProjectActionsMenu } from "@/components/gallery/project-actions-menu"
import { ProjectPageMedia } from "@/components/gallery/project-page-media"
import { PROJECTS } from "@/lib/data"
import { CLIENT_TYPE_LABEL, buildInquireHref, hubLabelFor } from "@/lib/gallery-helpers"
import { pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const project = PROJECTS.find((item) => item.id === slug)
  return project
    ? pageMetadata({
        title: project.title,
        description: project.shortDesc,
        path: `/gallery/${project.id}`,
        image: project.image,
      })
    : {}
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = PROJECTS.find((item) => item.id === slug)
  if (!project) notFound()

  const siblings = PROJECTS.filter(
    (item) => item.hub === project.hub && item.id !== project.id,
  ).map((item) => ({ id: item.id, title: item.title }))
  const clientType = project.clientType
    ? CLIENT_TYPE_LABEL[project.clientType]
    : "Project"

  return (
    <div className="gallery-case-canvas">
      <main id="main-content" className="gallery-case-shell">
        <article className="gallery-case-sheet">
          <header className="gallery-case-topbar">
            <Link href="/" className="gallery-case-brand">
              ApexBytesHub
            </Link>

            <nav className="gallery-case-nav" aria-label="Case study navigation">
              <Link href="/gallery">Gallery</Link>
              <Link href="/services">Services</Link>
              <Link href="/contact">Contact</Link>
            </nav>

            <Link href="/gallery" className="gallery-case-back">
              <span aria-hidden="true">←</span> Back to gallery
            </Link>

            <ProjectActionsMenu
              projectId={project.id}
              title={project.title}
              hubLabel={hubLabelFor(project.hub)}
              inquireHref={buildInquireHref(project)}
              siblings={siblings}
            />
          </header>

          <div className="gallery-case-grid">
            <div className="gallery-case-main">
              <div className="gallery-case-intro">
                <p className="gallery-case-eyebrow">
                  {project.tag} · {clientType}
                </p>
                <h1 className="gallery-case-title">{project.title}</h1>
                <p className="gallery-case-subtitle">{project.shortDesc}</p>
              </div>

              <div className="gallery-case-body">
                <section className="gallery-case-section">
                  <h2>About the project:</h2>
                  <p>{project.clientGoal}</p>
                </section>

                <section className="gallery-case-section">
                  <h2>What we did:</h2>
                  <ul>
                    {project.whatWeDid.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>

                <section className="gallery-case-section">
                  <h2>Tools and format:</h2>
                  <p>{project.tools.join(" · ")}</p>
                </section>

                <section className="gallery-case-section">
                  <h2>Project outcome:</h2>
                  <p>{project.result}</p>
                </section>

                <Link
                  href={buildInquireHref(project)}
                  className="gallery-case-cta"
                  data-pill
                >
                  Enquire about a similar project
                </Link>
              </div>
            </div>

            <div className="gallery-case-media">
              <ProjectPageMedia title={project.title} images={project.images} />
            </div>
          </div>
        </article>
      </main>
    </div>
  )
}
