import Link from 'next/link'
import Layout from '../components/Layout'
import Invite from '../components/Invite'
import SpreadHero from '../components/SpreadHero'
import HeroVideo from '../components/HeroVideo'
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
        <SpreadHero />
        <HeroVideo />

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
              <p className="lead">Roasts, pasta, citrus and candlelight. We set the whole table, not just the food.</p>
              <Link href="/gallery" className="link">See more tables in the gallery</Link>
            </div>
            <div className="evening__pics">
              <Photo src="/media/roast_chicken.jpg" alt="Glazed roast chicken with potatoes and citrus on a festive red table" sizes="(min-width: 880px) 330px, 45vw" />
              <Photo src="/media/rigatoni_meatballs.jpg" alt="Rigatoni and meatballs in tomato sauce with grated cheese and rocket" sizes="(min-width: 880px) 330px, 45vw" />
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
