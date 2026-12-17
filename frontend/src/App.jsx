import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import ContactPage, { ContactDetails } from "./pages/ContactPage.jsx";
import Header from "./components/Header.jsx";
import HotelDetailPage from "./pages/HotelDetailPage.jsx";
import HotelFormPage from "./pages/HotelFormPage.jsx";
import HotelListPage from "./pages/HotelListPage.jsx";
import useScrollReveal from "./hooks/useScrollReveal.js";

function ScrollToHash() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, pathname]);

  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const ctaRef = useScrollReveal();

  return (
    <>
      <ScrollToHash />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HotelListPage />} />
          <Route path="/hotels/new" element={<HotelFormPage />} />
          <Route path="/hotels/:id/edit" element={<HotelFormPage />} />
          <Route path="/hotels/:id" element={<HotelDetailPage />} />
          <Route path="/contact" element={null} />
          <Route path="*" element={<HotelListPage />} />
        </Routes>
      </main>
      <section className="closing-cta scroll-reveal" id="about" ref={ctaRef}>
        <div>
          <p className="eyebrow">Make room for a new story</p>
          <h2>Your next favourite stay<br /><em>starts here.</em></h2>
          <p className="closing-copy">Know a place worth discovering? Add it to the SHA lagoon collection.</p>
        </div>
        <div className="closing-actions">
          <Link className="button button-light" to="/hotels/new">Add a new hotel <span aria-hidden="true">↗</span></Link>
          <Link className="button button-outline-light" to="/contact">Contact us <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      {pathname === "/contact" && <ContactPage />}
      {pathname === "/" && <ContactDetails />}
    </>
  );
}
