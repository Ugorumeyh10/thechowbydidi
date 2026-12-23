import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import Seo from '../components/Seo'
import BookingForm from '../components/BookingForm'
import ReceiptForm from '../components/ReceiptForm'
import { SERVICE_OPTIONS } from '../lib/content'

export default function Book() {
  const { query } = useRouter()
  const service = SERVICE_OPTIONS.includes(query.service) ? query.service : ''
  const type = ['enquiry', 'academy', 'voucher'].includes(query.type) ? query.type : 'enquiry'

  return (
    <>
      <Seo title="Book · Chowby Didi Haus" description="Book Chowby Didi Haus — tell us about your event and pay your deposit by bank transfer." />
      <Layout>
        <div className="page page--narrow">
          <div className="center">
            <div className="eyebrow">Secure Your Date</div>
            <h1 className="h1">Book an Experience</h1>
            <div className="rule" style={{ margin: '0 auto 8px' }} />
            <p className="lead">Tell us about your event — we’ll confirm availability within 24 hours.</p>
          </div>

          <section className="section">
            <BookingForm initialService={service} initialType={type} />
          </section>

          <section className="section" id="pay">
            <ReceiptForm />
          </section>
        </div>
      </Layout>
    </>
  )
}
