import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { formatPrice, hotelImageUrl } from "../components/HotelCard.jsx";
import { fetchHotel } from "../features/hotels/hotelsSlice.js";

function distanceInKm(first, second) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const latDifference = radians(second.latitude - first.latitude);
  const lngDifference = radians(second.longitude - first.longitude);
  const value = Math.sin(latDifference / 2) ** 2 +
    Math.cos(radians(first.latitude)) * Math.cos(radians(second.latitude)) *
    Math.sin(lngDifference / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

export default function HotelDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedHotel: hotel, loading, error } = useSelector((state) => state.hotels);
  const [nearbyMessage, setNearbyMessage] = useState("");

  useEffect(() => {
    dispatch(fetchHotel(id));
  }, [dispatch, id]);

  const mapUrl = useMemo(() => {
    if (!hotel) return "";
    const latitude = Number(hotel.latitude);
    const longitude = Number(hotel.longitude);
    const padding = 0.015;
    const bounds = `${longitude - padding},${latitude - padding},${longitude + padding},${latitude + padding}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik&marker=${latitude},${longitude}`;
  }, [hotel]);

  function locateVisitor() {
    if (!navigator.geolocation) {
      setNearbyMessage("Your browser does not support location access.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const distance = distanceInKm(
          { latitude: coords.latitude, longitude: coords.longitude },
          { latitude: Number(hotel.latitude), longitude: Number(hotel.longitude) },
        );
        setNearbyMessage(`This stay is about ${Math.round(distance)} km from your current location.`);
      },
      () => setNearbyMessage("Location access was unavailable. The hotel coordinates are shown on the map."),
      { timeout: 8000 },
    );
  }

  if (loading && !hotel) return <p className="centered-message">Finding this stay…</p>;
  if (error && !hotel) return <p className="centered-message page-error" role="alert">{error}</p>;
  if (!hotel) return <p className="centered-message">This hotel could not be found.</p>;

  return (
    <>
      <Helmet>
        <title>{hotel.title} | SHA lagoon</title>
        <meta name="description" content={hotel.description.slice(0, 155)} />
      </Helmet>
      <article className="detail-page">
        <Link className="back-link" to="/">← Back to hotels</Link>
        <img className="detail-image" src={hotelImageUrl(hotel.image)} alt={`${hotel.title} in ${hotel.location}`} />
        <div className="detail-content">
          <div className="detail-heading">
            <div>
              <p className="eyebrow">{hotel.location}</p>
              <h1>{hotel.title}</h1>
            </div>
            <p className="detail-price">{formatPrice(hotel.price)} <span>per day</span></p>
          </div>
          <div className="detail-description">
            <p>{hotel.description}</p>
            <dl className="coordinates">
              <div><dt>Latitude</dt><dd>{Number(hotel.latitude).toFixed(5)}</dd></div>
              <div><dt>Longitude</dt><dd>{Number(hotel.longitude).toFixed(5)}</dd></div>
            </dl>
          </div>
          <section className="map-section">
            <div className="map-heading">
              <div>
                <p className="eyebrow">Find your way</p>
                <h2>Right where you belong.</h2>
              </div>
              <button className="text-link location-button" type="button" onClick={locateVisitor}>Locate me</button>
            </div>
            <iframe
              className="hotel-map"
              title={`Map showing ${hotel.title} in ${hotel.location}`}
              src={mapUrl}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            {nearbyMessage && <p className="location-result" role="status">{nearbyMessage}</p>}
          </section>
        </div>
      </article>
    </>
  );
}
