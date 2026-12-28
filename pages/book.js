import { useMemo } from 'react'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import Seo from '../components/Seo'
import BookingForm from '../components/BookingForm'
import ReceiptForm from '../components/ReceiptForm'
import { SERVICE_OPTIONS } from '../lib/content'
import { parseSpread } from '../lib/spread'

export default function Book() {
  const { query } = useRouter()
  const service = SERVICE_OPTIONS.includes(query.service) ? query.service : ''
  const type = ['enquiry', 'academy', 'voucher'].includes(query.type) ? query.type : 'enquiry'

  const { dish, guests, theme, main, accent, extras } = query
  const spread = useMemo(() => parseSpread({ dish, guests, theme, main, accent, extras }), [dish, guests, theme, main, accent, extras])

  return (
    <>
      <Seo title="Book · Chowby Didi Haus" description="Book Chowby Didi Haus — tell us about your event and pay your deposit by bank transfer." />
      <Layout>
        <div className="booking">
          <div className="wrap booking__in">
            <div className="head">
              <h1 className="h1">Book your event</h1>
              <ol className="steps">
                <li>Tell us about your event.</li>
                <li>We reply within 24 hours with a quote and confirm we’re free.</li>
                <li>Pay a 50% deposit to hold your date.</li>
              </ol>
            </div>
            <div className="booking__forms">
              <BookingForm initialService={service} initialType={type} spread={spread} />
              <div id="pay"><ReceiptForm /></div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  )
}
