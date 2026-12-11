import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin | Skramblehouse Holiday Packages',
  robots: { index: false, follow: false },
}

export default function HolidayAdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
