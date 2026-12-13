import type { Metadata } from 'next'
import MiniProfitDeskClient from './MiniProfitDeskClient'

export const metadata: Metadata = {
  title: 'Mini Profit & Idea Desk — OnePersonCEO',
  description: 'แอปตัวอย่างจริง P.A.R.A. + คำนวณกำไร Unit-First & Daily-Ops ใน Ebook Studio',
}

export default function MiniProfitDeskPage() {
  return <MiniProfitDeskClient />
}
