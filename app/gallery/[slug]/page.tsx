import Link from "next/link"
import { notFound } from "next/navigation"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { BackPill } from "@/components/back-pill"
import { ProjectActionsMenu } from "@/components/gallery/project-actions-menu"
import { ProjectPageMedia } from "@/components/gallery/project-page-media"
import { ReviewModal } from "@/components/review-modal"
import { Star } from "@phosphor-icons/react/dist/ssr"
import { PROJECTS } from "@/lib/data"
import { CLIENT_TYPE_LABEL, buildInquireHref, hubLabelFor, projectImages } from "@/lib/gallery-helpers"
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
        keywords: [project.title, project.tag, "ApexBytesHub portfolio", "Bothaville design and print"],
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
  const images = projectImages(project.images)

  return (
    <div className="gallery-case-page" data-hub={project.hub}>
      <Navbar />
      <main id="main-content" className="gallery-case-page-main">
        <section className="gallery-case-hero" aria-labelledby="project-title">
          <div className="gallery-case-container">
            <div className="gallery-case-topbar">
              <BackPill href="/gallery" label="All projects" ariaLabel="Back to all gallery projects" />
              <ProjectActionsMenu
                projectId={project.id}
                title={project.title}
                hubLabel={hubLabelFor(project.hub)}
                inquireHref={buildInquireHref(project)}
                siblings={siblings}
              />
            </div>

            <div className="gallery-case-intro">
              <p className="gallery-case-eyebrow">
                {project.tag} · {clientType}
              </p>
              <h1 id="project-title" className="gallery-case-title">{project.title}</h1>
              <p className="gallery-case-subtitle">{project.shortDesc}</p>
            </div>
          </div>
        </section>

        <section className="gallery-case-content" aria-label="Project details">
          <div className="gallery-case-container gallery-case-grid">
            <div className="gallery-case-media">
              <ProjectPageMedia title={project.title} images={images} />
            </div>

            <div className="gallery-case-main">
              <div className="gallery-case-body">
                <section className="gallery-case-section" aria-labelledby="project-about">
                  <h2 id="project-about">About the project:</h2>
                  <p>{project.clientGoal}</p>
                </section>

                <section className="gallery-case-section" aria-labelledby="project-work">
                  <h2 id="project-work">What we did:</h2>
                  <ul>
                    {project.whatWeDid.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>

                <section className="gallery-case-section" aria-labelledby="project-tools">
                  <h2 id="project-tools">Tools and format:</h2>
                  <p>{project.tools.join(" · ")}</p>
                </section>

                <section className="gallery-case-section" aria-labelledby="project-outcome">
                  <h2 id="project-outcome">Project outcome:</h2>
                  <p>{project.result}</p>
                </section>

                <Link
                  href={buildInquireHref(project)}
                  className="gallery-case-cta"
                  data-pill
                >
                  Enquire about a similar project
                </Link>
                <div className="gallery-case-review">
                  <p>Worked with us on a project like this?</p>
                  <ReviewModal
                    trigger={(
                      <button type="button" className="gallery-case-cta" data-pill>
                        <Star size={15} weight="regular" aria-hidden="true" />
                        Leave a review
                      </button>
                    )}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
