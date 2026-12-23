import Link from 'next/link'
import Layout, { waLink } from '../components/Layout'
import Photo from '../components/Photo'
import Seo from '../components/Seo'

const PRICE = '$70'
const BOOK = {
  title: 'What You Never Knew About Jollof Rice',
  tagline: 'The smoky party jollof — and the foil-paper secret behind it.',
  cover: '/media/ebook_cover.jpg',
  preview: '/ebooks/jollof-preview.pdf',
  inside: [
    'The story behind party jollof',
    'Three things you never knew before you cook',
    'Full ingredient guide',
    'Step-by-step smoky jollof with the foil-paper method',
    'Perfect boiled eggs to serve',
    'Chef Blessing’s notes for getting it right every time',
  ],
}
const ORDER_MSG = `Hi Chowby Didi Haus! I'd like to buy the culinary e-book "${BOOK.title}" for ${PRICE}.`

export default function Ebooks() {
  return (
    <>
      <Seo title="Culinary E-Books · Chowby Didi Haus" description="Chowby Didi Haus culinary e-books — learn the secrets behind smoky party jollof and more. From $70." image="/media/ebook_cover.jpg" imageAlt="E-book cover: What You Never Knew About Jollof Rice" imageSize={[933, 1400]} />
      <Layout>
        <section className="book">
          <div className="wrap block book__in">
            <Photo priority className="book__cover" src={BOOK.cover} alt={`Cover: ${BOOK.title}`} sizes="380px" />
            <div>
              <h1 className="h2">{BOOK.title}</h1>
              <p className="lead" style={{ marginTop: 16 }}>{BOOK.tagline}</p>
              <p className="book__price">{PRICE}</p>
              <div className="book__btns">
                <a className="btn btn--wa" href={waLink(ORDER_MSG)} target="_blank" rel="noopener">Buy on WhatsApp</a>
                <Link className="btn" href="/book#pay">Pay by bank transfer</Link>
                <a className="btn btn--ghost" href={BOOK.preview} target="_blank" rel="noopener">Read a free preview</a>
              </div>
              <p style={{ marginTop: 18 }}>A PDF you can cook from on any device. We email it within 24 hours of payment.</p>
            </div>
          </div>
        </section>
        <section className="wrap block">
          <h2 className="h2">What’s inside</h2>
          <ul className="ticks">{BOOK.inside.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="lead" style={{ marginTop: 40 }}>More e-books are on the way: canapés, grazing tables and party classics. <a href="#join" className="link">Join the list</a> to hear first.</p>
        </section>
      </Layout>
    </>
  )
}
