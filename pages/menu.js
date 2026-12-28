import Link from 'next/link'
import Layout from '../components/Layout'
import Invite from '../components/Invite'
import Clip from '../components/Clip'
import Photo, { posterFor } from '../components/Photo'
import Seo from '../components/Seo'
import { naira } from '../lib/content'
import { DISHES, TABLES, bookHref } from '../lib/spread'

const STAR = DISHES.find((d) => d.id === 'jollof')
// Ordered so burgundy and pink cards alternate.
const PLATES = ['fruit', 'dinner', 'penne', 'canape', 'rice'].map((id) => DISHES.find((d) => d.id === id))
const price = (d) => (d.from ? `From ${naira(d.from)}${d.perHead ? ' per head' : ''}` : 'Price on request')
const pic = (name) => `/media/dishes/${name}.webp`

export default function Menu() {
  return (
    <>
      <Seo title="Menu · Chowby Didi Haus" description="Smoky jollof, penne, canapés, grazing tables, fruit tablescapes and private dining from Chowby Didi Haus in Lagos." />
      <Layout>
        <div className="wrap head">
          <h1 className="h1">Menu</h1>
          <p className="lead">Starting points. Every spread is adjusted to your event and guest count.</p>
        </div>

        <section className="star" style={{ '--bg': STAR.bg, '--on': STAR.ink }}>
          <div className="wrap star__in">
            <div>
              <h2 className="h1">{STAR.name}</h2>
              <p className="lead">{STAR.text}</p>
              <p className="price-line">{price(STAR)}</p>
              <Link href={bookHref(STAR.id)} className="btn btn--plain btn--auto">Book {STAR.name}</Link>
            </div>
            <div className="star__pics">
              <Photo priority src="/media/jollof_plate.jpg" alt="Jollof rice with glazed roast chicken, fried plantain and green chilli on a white plate" sizes="(min-width: 880px) 400px, 56vw" />
              <Clip src="/media/jollof_pan.mp4" poster={posterFor('/media/jollof_pan_poster.jpg')} label="Close view moving across the jollof, chicken and plantain" />
            </div>
          </div>
        </section>

        <section className="wrap block" aria-labelledby="plates">
          <h2 className="h2" id="plates">Plates and platters</h2>
          <div className="plates" style={{ marginTop: 'clamp(28px, 4vw, 48px)' }}>
            {PLATES.map((d) => (
              <article key={d.id} className="plate" style={{ '--bg': d.bg, '--on': d.ink }}>
                <div className="plate__pic">
                  <img src={pic(d.id)} srcSet={`${pic(`${d.id}-640`)} 640w, ${pic(d.id)} ${d.size[0]}w`} sizes="(min-width: 720px) 420px, 90vw" width={d.size[0]} height={d.size[1]} alt={d.alt} loading="lazy" />
                </div>
                <div>
                  <h3 className="h3">{d.name}</h3>
                  <p>{d.text}</p>
                  <p className="price-line">{price(d)}</p>
                </div>
                <Link href={bookHref(d.id)} className="btn btn--plain">Book {d.name}</Link>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: 'var(--gap)' }} aria-labelledby="tables">
          <h2 className="h2" id="tables">Tables and boxes</h2>
          <div className="tables">
            {TABLES.map((d) => (
              <article key={d.id}>
                <Photo src={d.img} alt={d.alt} sizes="(min-width: 720px) 380px, 90vw" />
                <h3 className="h3">{d.name}</h3>
                <p>{d.text}</p>
                <p className="price-line">{price(d)}</p>
                <Link href={bookHref(d.id)} className="btn">Book {d.name}</Link>
              </article>
            ))}
          </div>
        </section>
        <Invite />
      </Layout>
    </>
  )
}
