import Layout from '../components/Layout'
import Invite from '../components/Invite'
import Photo from '../components/Photo'
import Seo from '../components/Seo'

export default function About() {
  return (
    <>
      <Seo title="About · Chowby Didi Haus" description="Meet Blessing Christopher David — founder & executive chef of Chowby Didi Haus, known as the Picasso of the kitchen." />
      <Layout>
        <section className="chef">
          <div className="wrap chef__in">
            <div className="chef__text">
              <h1 className="h1">Meet Chef Blessing</h1>
              <p className="lead">Blessing Christopher David is the founder and executive chef of Chowby Didi Haus. Clients and peers call her “the Picasso”, because she treats every event like a blank canvas.</p>
              <p className="quote" style={{ marginBottom: 0 }}>“If it doesn’t look like art and taste even better, it doesn’t leave my kitchen.”</p>
            </div>
            <Photo priority className="chef__photo" src="/media/ceo.jpg" alt="Chef Blessing Christopher David in her black chef’s jacket" sizes="(min-width: 880px) 550px, 100vw" />
          </div>
        </section>
        <section className="wrap block side">
          <h2 className="h2">The Haus</h2>
          <div>
            <p className="lead">Chowby Didi Haus is a Lagos food and hospitality studio. We make canapés, cook private dinners, style event tables and pack celebration boxes.</p>
            <p className="lead" style={{ marginTop: 18 }}>From one canapé platter to a table for 500, we choose the flowers, linen, lighting and plating as carefully as the food.</p>
            <ul className="list" style={{ marginTop: 32 }}>
              <li className="list__row"><span>Guests served</span><span className="price">500+</span></li>
              <li className="list__row"><span>Events styled</span><span className="price">200+</span></li>
              <li className="list__row"><span>Client rating</span><span className="price">5 stars</span></li>
            </ul>
          </div>
        </section>
        <Invite />
      </Layout>
    </>
  )
}
