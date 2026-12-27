/* =====================================================================
   ROOT LAYOUT — Dawat E-Hind Biryani & Restaurant (Kankarbagh, Patna)
   Royal Biryani · Indo-Chinese · Tandoori · Open till 12:30 AM
   ===================================================================== */

export const metadata = {
  title: "Dawat E-Hind Biryani & Restaurant | AI Review Generator",
  description:
    "Share your experience with Dawat E-Hind Biryani & Restaurant at No. 09, Jogipur Canal Road, Kanti Factory Rd, near Malti Hospital, Sanjay Gandhi Nagar, Kankarbagh, Patna — Royal Biryani, Tandoori Chicken, Dal Makhani, Kolkata & Honey Chili Chicken, Hunan/Kung Pao/Thai Chicken, Chili Fish, Fish 65, Veg Chinese, Soups, Noodles, Fried Rice, Momos, Rolls, Chopsuey and Shahi Desserts.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#871019",
        }}
      >
        {children}
      </body>
    </html>
  );
}
