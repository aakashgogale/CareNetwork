import { Link, useParams } from 'react-router-dom'

import { NewsletterForm } from '@/shared/components/NewsletterForm'

const articles = [
  {
    slug: 'starting-a-care-conversation',
    category: 'FAMILY CARE',
    title: 'Starting a care conversation with someone you love',
    excerpt:
      'A gentle first conversation can open the door to more support, more understanding, and a plan that feels right.',
    image:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=85',
    read: '6 min read',
  },
  {
    slug: 'choosing-a-caregiver',
    category: 'FINDING CARE',
    title: 'What to look for when choosing a caregiver',
    excerpt:
      'Experience matters, and so does the way you feel talking with someone. Here are a few things to consider.',
    image:
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1000&q=85',
    read: '5 min read',
  },
  {
    slug: 'caregiver-wellbeing',
    category: 'CAREGIVER WELLBEING',
    title: 'Making a little room for your own wellbeing',
    excerpt:
      'Caregiving can be meaningful and demanding. Small moments of support for yourself can add up.',
    image:
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=85',
    read: '4 min read',
  },
]

export function ResourcesPage() {
  const { slug } = useParams()
  const article = articles.find((item) => item.slug === slug)
  if (slug && article)
    return (
      <article className="article-page">
        <div className="article-cover">
          <img alt="" src={article.image} />
        </div>
        <div className="article-content">
          <Link className="back-link" to="/resources">
            ← All resources
          </Link>
          <span className="eyebrow">
            {article.category} Â· {article.read}
          </span>
          <h1>{article.title}</h1>
          <p className="article-lede">{article.excerpt}</p>
          <p>
            Care decisions are rarely made all at once. They grow through small
            conversations, shared observations, and honest questions. Start with
            what is happening today and what would make the next week a little
            easier.
          </p>
          <h2>Begin with what matters most</h2>
          <p>
            It can help to write down a few things you'd like support with, the
            routines you want to keep, and the qualities you hope to find in a
            caregiver. There is no perfect script. A clear, kind conversation is
            a good beginning.
          </p>
          <h2>Make space for questions</h2>
          <p>
            Talk about availability, experience, preferences, and communication.
            A care connection works best when everyone can share what they need
            and what they can offer.
          </p>
          <div className="article-callout">
            <strong>Care can be a team effort.</strong>
            <p>
              Explore your options and take your next step when you feel ready.
            </p>
            <Link className="text-link" to="/find-care">
              Find care <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
          <Link className="text-link" to="/resources">
            Browse more resources <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </article>
    )
  return (
    <>
      <section className="resources-hero">
        <div className="container">
          <span className="eyebrow">THE CARE JOURNAL</span>
          <h1>
            A little guidance for the <em>care journey.</em>
          </h1>
          <p>
            Thoughtful ideas for families, caregivers, and all the moments in
            between.
          </p>
        </div>
      </section>
      <section className="section resources-list">
        <div className="resource-grid container">
          {articles.map((item) => (
            <article className="resource-card" key={item.slug}>
              <Link className="resource-image" to={`/resources/${item.slug}`}>
                <img alt="" loading="lazy" src={item.image} />
              </Link>
              <div>
                <span className="article-meta">
                  {item.category} <span>Â·</span> {item.read}
                </span>
                <h2>
                  <Link to={`/resources/${item.slug}`}>{item.title}</Link>
                </h2>
                <p>{item.excerpt}</p>
                <Link className="text-link" to={`/resources/${item.slug}`}>
                  Read article <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="newsletter-section">
        <div className="newsletter-grid container">
          <div>
            <span className="eyebrow">A NOTE FROM US</span>
            <h2>Helpful thoughts for the care journey.</h2>
            <p>
              Occasional ideas, resources, and encouragement for wherever you
              are in caregiving.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </>
  )
}
