import Layout from '../components/Layout'
import Invite from '../components/Invite'
import Photo from '../components/Photo'
import Seo from '../components/Seo'
import { MENU } from '../lib/content'

export default function Menu() {
  return (
    <>
      <Seo title="Menu · Chowby Didi Haus" description="Signature canapés, grazing tables, fruit tablescapes and private dining menus from Chowby Didi Haus." />
      <Layout>
        <div className="wrap head">
          <h1 className="h1">Menu</h1>
          <p className="lead">Starting points. Every spread is adjusted to your event and guest count.</p>
        </div>
        <div className="wrap side" style={{ paddingBottom: 'var(--gap)' }}>
          <div className="side__pic"><Photo priority src="/media/img1.jpg" alt="Round wooden tray of spring rolls and orange slices" sizes="(min-width: 880px) 460px, 300px" /></div>
          <ul className="list">
            {MENU.map((m) => (
              <li key={m.name} className="list__row">
                <h2 className="h3">{m.name}</h2>
                <p>{m.meta}</p>
                <div className="price">{m.price}</div>
              </li>
            ))}
          </ul>
        </div>
        <Invite />
      </Layout>
    </>
  )
}
