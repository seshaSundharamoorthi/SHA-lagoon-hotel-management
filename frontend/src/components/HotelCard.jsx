import { Link } from "react-router-dom";
import { apiUrl } from "../api/hotels.js";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  currencyDisplay: "symbol",
  maximumFractionDigits: 0,
});

export function formatPrice(price) {
  return inrFormatter.format(Number(price));
}

export function hotelImageUrl(image) {
  if (typeof image !== "string" || !image) return "";
  return image.startsWith("/uploads/") ? apiUrl(image) : image;
}

export default function HotelCard({ hotel, onDelete }) {
  function handleDelete() {
    if (window.confirm(`Delete ${hotel.title}? This cannot be undone.`)) {
      onDelete(hotel);
    }
  }

  return (
    <article className="hotel-card">
      <Link className="hotel-card-image" to={`/hotels/${hotel.id}`}>
        <img src={hotelImageUrl(hotel.image)} alt={`${hotel.title} hotel`} />
      </Link>
      <div className="hotel-card-content">
        <div className="hotel-card-topline">
          <p className="eyebrow">{hotel.location}</p>
          <p className="hotel-price">{formatPrice(hotel.price)} <span>per day</span></p>
        </div>
        <Link className="hotel-title-link" to={`/hotels/${hotel.id}`}>
          <h2>{hotel.title}</h2>
        </Link>
        <p className="hotel-description">{hotel.description}</p>
        <div className="hotel-card-actions">
          <Link className="text-link" to={`/hotels/${hotel.id}`}>View details <span aria-hidden="true">↗</span></Link>
          <div className="quiet-actions">
            <Link to={`/hotels/${hotel.id}/edit`} aria-label={`Edit ${hotel.title}`}>Edit</Link>
            <button type="button" onClick={handleDelete}>Delete</button>
          </div>
        </div>
      </div>
    </article>
  );
}
