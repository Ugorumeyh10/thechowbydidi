import Link from 'next/link'
import Layout, { waLink } from '../components/Layout'
import Invite from '../components/Invite'
import Photo from '../components/Photo'
import Seo, { SITE } from '../components/Seo'
import { SERVICES, naira } from '../lib/content'

export default function Home() {
  return (
    <>
      <Seo title="Chowby Didi Haus — Made to Hit Different" description="Luxury canapés, private dining, event setups and celebration boxes — Lagos to the world. Chowby Didi Haus creates elevated food experiences.">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org', '@type': 'FoodEstablishment', name: 'Chowby Didi Haus',
          url: SITE, image: `${SITE}/og.jpg`,
          description: 'Elevated food experiences — luxury canapés, private dining, event setups and celebration boxes in Lagos.',
          servesCuisine: ['Nigerian', 'Continental', 'Canapés'], areaServed: 'Lagos, Nigeria',
          address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
          email: 'Chowbydidi@gmail.com', priceRange: '₦₦₦',
          founder: { '@type': 'Person', name: 'Blessing Christopher David', jobTitle: 'Founder & Executive Chef' },
        }) }} />
      </Seo>
      <Layout>
        <section className="hero">
          <div className="wrap hero__in">
            <div className="hero__text">
              <h1 className="display">Made to hit different</h1>
              <p className="lead">Canapés, private dining and styled event tables, by Chef Blessing in Lagos.</p>
              <div className="hero__btns">
                <Link href="/book" className="btn btn--auto">Book your event</Link>
                <a href={waLink('Hi Chowby Didi Haus! I found you on your website (Home page) and would like to enquire.')} className="btn btn--ghost btn--auto" target="_blank" rel="noopener">Ask on WhatsApp</a>
              </div>
            </div>
            <img className="hero__platter" src="/media/platter-l.webp" srcSet="/media/platter-s.webp 560w, /media/platter-l.webp 937w"
              sizes="(min-width: 880px) 520px, 88vw" width="937" height="1390" fetchPriority="high" alt="Oval platter of watermelon, grapes, kiwi, berries and a coconut half" />
          </div>
        </section>

        <section className="wrap block">
          <h2 className="h2">What we can bring to your table</h2>
          <div className="dishes">
            {SERVICES.map((s) => (
              <Link href="/services" key={s.name} className={`dish dish--${s.shape}`}>
                <Photo src={s.img} alt="" sizes="(min-width: 720px) 500px, 90vw" />
                <h3 className="h3">{s.name}</h3>
                <p className="price"><span>From</span> {naira(s.from)}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="evening">
          <div className="wrap block evening__in">
            <div>
              <h2 className="h2">Lit, styled and ready before your guests arrive</h2>
              <p className="lead">Tiered displays, fresh flowers, candles and heat lamps. We set the whole table, not just the food.</p>
              <Link href="/gallery" className="link">See more tables in the gallery</Link>
            </div>
            <div className="evening__pics">
              <Photo src="/media/video7_poster.jpg" alt="Evening table with white lilies, canapés and cocktails under copper heat lamps" sizes="(min-width: 880px) 330px, 45vw" />
              <Photo src="/media/video3_poster.jpg" alt="Dark table setting with grapefruit, canapés and a small pleated lamp" sizes="(min-width: 880px) 330px, 45vw" />
            </div>
          </div>
        </section>

        <section className="chef">
          <div className="wrap chef__in">
            <div className="chef__text">
              <h2 className="h2">Chef Blessing cooks like she’s painting</h2>
              <p className="lead">Clients call her “the Picasso”. She plans every table by colour, texture and height, then makes sure it tastes even better than it looks.</p>
              <Link href="/about" className="link">Meet Chef Blessing</Link>
            </div>
            <Photo className="chef__photo" src="/media/ceo.jpg" alt="Chef Blessing Christopher David in her black chef’s jacket" sizes="(min-width: 880px) 550px, 100vw" />
          </div>
        </section>

        <Invite />
      </Layout>
    </>
  )
}
