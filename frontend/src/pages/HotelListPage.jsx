import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import HotelCard from "../components/HotelCard.jsx";
import Pagination from "../components/Pagination.jsx";
import { clearError, deleteHotel, fetchHotels } from "../features/hotels/hotelsSlice.js";

const PAGE_SIZE = 6;

export default function HotelListPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { items, total, loading, error } = useSelector((state) => state.hotels);
  const [filters, setFilters] = useState({ search: "", minPrice: "", maxPrice: "" });
  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [filterError, setFilterError] = useState("");

  useEffect(() => {
    const successMessage = location.state?.successMessage;
    if (!successMessage) return;
    setNotice(successMessage);
    navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  useEffect(() => {
    dispatch(fetchHotels({
      ...appliedFilters,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }));
  }, [dispatch, appliedFilters, page]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function updateFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function applyFilters(event) {
    event.preventDefault();
    const minimum = filters.minPrice === "" ? null : Number(filters.minPrice);
    const maximum = filters.maxPrice === "" ? null : Number(filters.maxPrice);
    if (minimum !== null && maximum !== null && minimum > maximum) {
      setFilterError("Minimum price must be less than or equal to maximum price.");
      return;
    }
    setFilterError("");
    dispatch(clearError());
    setPage(1);
    setAppliedFilters({ ...filters });
  }

  function clearFilters() {
    const emptyFilters = { search: "", minPrice: "", maxPrice: "" };
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setFilterError("");
    dispatch(clearError());
    setPage(1);
  }

  async function handleDelete(hotel) {
    try {
      await dispatch(deleteHotel(hotel.id)).unwrap();
      setNotice(`${hotel.title} was deleted successfully.`);
      const newPage = page > 1 && items.length === 1 ? page - 1 : page;
      setPage(newPage);
      if (newPage === page) {
        dispatch(fetchHotels({
          ...appliedFilters,
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
        }));
      }
    } catch { }
  }

  const pageCount = Math.ceil(total / PAGE_SIZE);

  function scrollToHotels(event) {
    event.preventDefault();
    const section = document.getElementById("hotel-list");
    if (!section) return;

    window.history.pushState(null, "", "#hotel-list");
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <Helmet>
        <title>Discover Exceptional Stays | SHA lagoon</title>
        <meta name="description" content="Find considered hotels and memorable stays across Tamil Nadu and Puducherry with SHA lagoon." />
      </Helmet>
      <section className="listing-hero" id="home">
        <div className="listing-hero-inner">
          <p className="eyebrow">A collection of considered stays</p>
          <h1>Discover Exceptional<br /><em>Stays</em></h1>
          <p className="hero-copy">Find a slower kind of escape, from lakeside palaces to quiet corners in the hills.</p>
          <a className="hero-scroll" href="#hotel-list" onClick={scrollToHotels}>Explore the collection <span aria-hidden="true">↓</span></a>
        </div>
        <div className="hero-image" role="img" aria-label="Peaceful luxury hotel with a pool" />
      </section>

      <section className="collection-section" id="hotel-list">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The SHA lagoon collection</p>
            <h2>Places to stay <em>a little longer.</em></h2>
          </div>
          <p className="collection-intro">Each stay has its own sense of place. Find the one that feels like yours.</p>
        </div>

        <form className="filter-bar" onSubmit={applyFilters}>
          <label className="filter-search">
            <span>Search hotels</span>
            <input name="search" value={filters.search} onChange={updateFilter} placeholder="Try a hotel or destination" />
          </label>
          <label>
            <span>Min price (₹)</span>
            <input name="minPrice" type="number" min="0" step="1" value={filters.minPrice} onChange={updateFilter} placeholder="e.g. 10000" />
          </label>
          <label>
            <span>Max price (₹)</span>
            <input name="maxPrice" type="number" min="0" step="1" value={filters.maxPrice} onChange={updateFilter} placeholder="e.g. 30000" />
          </label>
          <div className="filter-actions">
            <button className="button button-dark filter-button" type="submit">Search stays <span aria-hidden="true">↗</span></button>
            <button className="button filter-clear" type="button" onClick={clearFilters}>Clear</button>
          </div>
        </form>

        {filterError && <p className="filter-error" role="alert">{filterError}</p>}
        <div className="results-meta">
          <p><strong>{total}</strong> {total === 1 ? "stay" : "stays"} to discover</p>
          {loading && <span className="loading-label">Updating collection…</span>}
        </div>

        {notice && (
          <div className="success-toast" role="status">
            <span className="success-icon" aria-hidden="true">✓</span>
            <span>{notice}</span>
          </div>
        )}
        {error && <p className="page-error" role="alert">{error}</p>}
        {!loading && !error && items.length === 0 && (
          <div className="empty-state">
            <h3>No stays found just yet.</h3>
            <p>Try adjusting your search or price range.</p>
          </div>
        )}
        <div className="hotel-grid">
          {items.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} onDelete={handleDelete} />
          ))}
        </div>
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
      </section>
    </>
  );
}
