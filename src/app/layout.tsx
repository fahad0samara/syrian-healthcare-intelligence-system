import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "واقع وأزمة القطاع الصحي في سوريا — تقرير بحثي",
  description:
    "تحليل شامل ومتعمق على مستوى المحافظات لأضرار الحرب، الثغرات الخدمية وعدم المساواة في الوصول إلى الرعاية الصحية في سوريا، معد للحكومات والمنظمات غير الحكومية والهيئات الإنسانية.",
  authors: [{ name: "مرصد القطاع الصحي السوري" }],
  openGraph: {
    title: "واقع وأزمة القطاع الصحي في سوريا — تقرير بحثي",
    description: "تحليل على مستوى المحافظات لأضرار الحرب والثغرات الخدمية في سوريا",
    locale: "ar_SY",
    type: "article",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
