import Layout, { waLink } from '../components/Layout'
import Seo from '../components/Seo'
import { COURSES } from '../lib/content'

export default function Academy() {
  return (
    <>
      <Seo title="Academy · Chowby Didi Haus" description="Didi Academy — masterclasses in canapés, event styling, gourmet cooking and catering business." />
      <Layout>
        <div className="wrap side" style={{ paddingBottom: 'var(--gap)' }}>
          <div className="head" style={{ paddingBottom: 0 }}>
            <h1 className="h1">Didi Academy</h1>
            <p className="lead">Learn canapés, styling and the business of catering from Chef Blessing, online or live in Lagos. Most classes include a certificate.</p>
            <a href={waLink('Hi Chowby Didi Haus! I’d like to enrol in Didi Academy.')} target="_blank" rel="noopener" className="btn btn--wa btn--auto" style={{ marginTop: 28 }}>Ask about classes on WhatsApp</a>
          </div>
          <div className="academy">
            <p className="note" style={{ margin: '0 0 14px' }}>Choose a class to enrol on WhatsApp.</p>
            <ul className="list">
              {COURSES.map((c) => (
                <li key={c.name}>
                  <a className="list__row" href={waLink(`Hi Chowby Didi Haus! I'd like to enrol in "${c.name}" (${c.price}).`)} target="_blank" rel="noopener">
                    <h2 className="h3">{c.name}</h2>
                    <p>{c.meta.replaceAll(' · ', ', ')}</p>
                    <div className="price">{c.price}</div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Layout>
    </>
  )
}
