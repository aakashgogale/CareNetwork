import { Link } from 'react-router-dom'

import { careGuide, type Article } from '@/features/home/data/homeContent'
import { ArrowGlyph, ButtonLink } from '@/shared/ui/Button'
import { FadeIn, SplitText } from '@/shared/ui/motion'

function ArticleCard({ article }: { article: Article }) {
  return (
    <Link className="group block" to={article.href}>
      <div
        className={`bg-sand overflow-hidden ${article.tall ? 'aspect-[3/4]' : 'aspect-square'}`}
      >
        <img
          alt=""
          className="ease-out-expo h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
          loading="lazy"
          src={article.image}
        />
      </div>
      <h3 className="mt-3 max-w-[22rem] text-[1.1rem] leading-[1.15] tracking-[-0.02em]">
        {article.title}
      </h3>
      <span className="mt-2 inline-flex items-center gap-1.5 text-[0.8rem]">
        <ArrowGlyph />
        <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
          Read article
        </span>
      </span>
    </Link>
  )
}

export function CareGuideSection() {
  // Distribute articles across three columns; the middle one is offset for a staggered layout.
  const columns: Article[][] = [[], [], []]
  careGuide.articles.forEach((article, index) =>
    columns[index % 3]!.push(article),
  )

  return (
    <section aria-labelledby="guide-title" className="px-4 py-24 lg:py-32">
      <SplitText
        className="text-vw-[16] md:text-vw-[8.5] text-center leading-[0.95] tracking-[-0.05em]"
        id="guide-title"
        lines={['Care Guide']}
      />
      <div className="mt-14 grid gap-12 md:mt-24 lg:grid-cols-12 lg:gap-3">
        <FadeIn className="text-center lg:sticky lg:top-28 lg:col-span-3 lg:self-start lg:text-left">
          <p className="mx-auto max-w-xs text-[1.25rem] leading-[1.15] tracking-[-0.02em] lg:mx-0">
            {careGuide.heading}
          </p>
          <p className="text-body mx-auto mt-4 max-w-xs text-[0.85rem] leading-[1.45] lg:mx-0">
            {careGuide.text}
          </p>
          <ButtonLink className="mt-6" to="/resources">
            View all posts
          </ButtonLink>
        </FadeIn>

        <div className="flex flex-col gap-12 md:flex-row md:gap-3 lg:col-span-9">
          {columns.map((column, columnIndex) => (
            <div
              className={`flex flex-1 flex-col gap-12 ${columnIndex === 1 ? 'md:pt-28' : ''}`}
              key={columnIndex}
            >
              {column.map((article, index) => (
                <FadeIn
                  delay={columnIndex * 0.1 + index * 0.05}
                  key={article.title}
                >
                  <ArticleCard article={article} />
                </FadeIn>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
