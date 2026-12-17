import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Header() {
  const { pathname } = useLocation();
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    if (pathname === "/contact") {
      setActiveSection("contact");
      return undefined;
    }

    if (pathname !== "/") {
      setActiveSection(pathname.startsWith("/hotels/") ? "hotel-list" : "");
      return undefined;
    }

    function updateActiveSection() {
      const headerHeight = document.querySelector(".site-header")?.offsetHeight ?? 0;
      const activeLine = headerHeight + (window.innerHeight - headerHeight) / 2;
      let currentSection = "home";

      ["home", "hotel-list", "about", "contact"].forEach((id) => {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= activeLine) {
          currentSection = id;
        }
      });

      setActiveSection(currentSection);
    }

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    const frame = window.requestAnimationFrame(updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="wordmark" to="/#home" aria-label="SHA lagoon home">
          SHA lagoon<span>.</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link className={activeSection === "home" ? "active" : ""} aria-current={activeSection === "home" ? "location" : undefined} to="/#home">Home</Link>
          <Link className={activeSection === "hotel-list" ? "active" : ""} aria-current={activeSection === "hotel-list" ? "location" : undefined} to="/#hotel-list">Hotels</Link>
          <Link className={activeSection === "about" ? "active" : ""} aria-current={activeSection === "about" ? "location" : undefined} to="/#about">About</Link>
          <Link className={activeSection === "contact" ? "active" : ""} aria-current={activeSection === "contact" ? "location" : undefined} to="/contact">Contact</Link>
        </nav>
        <Link className="button button-dark header-cta" to="/hotels/new">
          Add hotel <span aria-hidden="true">+</span>
        </Link>
      </div>
    </header>
  );
}
