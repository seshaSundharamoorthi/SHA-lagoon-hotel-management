import { useEffect, useState } from "react";
import { hotelImageUrl } from "./HotelCard.jsx";

export default function HotelForm({ hotel, onSubmit, submitting }) {
  const [values, setValues] = useState({
    title: hotel?.title || "",
    location: hotel?.location || "",
    description: hotel?.description || "",
    latitude: hotel?.latitude ?? "",
    longitude: hotel?.longitude ?? "",
    price: hotel?.price ?? "",
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(hotel ? hotelImageUrl(hotel.image) : "");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!image) return undefined;
    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleImageChange(event) {
    const selected = event.target.files?.[0] || null;
    if (selected && !selected.type.startsWith("image/")) {
      setError("Please choose an image file.");
      event.target.value = "";
      return;
    }
    setError("");
    setImage(selected);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const latitude = Number(values.latitude);
    const longitude = Number(values.longitude);
    const price = Number(values.price);

    if (!values.title.trim() || !values.location.trim() || !values.description.trim()) {
      setError("Please complete all required fields.");
      return;
    }
    if (values.latitude === "" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      setError("Latitude must be between -90 and 90.");
      return;
    }
    if (values.longitude === "" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      setError("Longitude must be between -180 and 180.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0 || price > 9999999999.99) {
      setError("Enter a valid price greater than zero and no more than 9999999999.99.");
      return;
    }
    if (!hotel && !image) {
      setError("Please upload a hotel image.");
      return;
    }

    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.append(key, value));
    if (image) formData.append("image", image);
    setError("");
    onSubmit(formData);
  }

  return (
    <form className="hotel-form" onSubmit={handleSubmit} noValidate>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-image-field">
        {preview ? (
          <img className="form-image-preview" src={preview} alt="Hotel image preview" />
        ) : (
          <div className="image-placeholder">Your hotel image preview will appear here</div>
        )}
        <label className="file-label">
          <span>
            {image
              ? "Choose a different image"
              : hotel
                ? "Click here to replace image"
                : "Click here to upload image"}
          </span>
          <input type="file" accept="image/*" onChange={handleImageChange} />
        </label>
      </div>
      <div className="form-grid">
        <label className="field field-wide">
          Hotel name
          <input name="title" value={values.title} onChange={updateField} required maxLength="160" />
        </label>
        <label className="field field-wide">
          Location
          <input name="location" value={values.location} onChange={updateField} required maxLength="160" placeholder="White Town, Puducherry" />
        </label>
        <label className="field field-wide">
          Description
          <textarea name="description" rows="5" value={values.description} onChange={updateField} required />
        </label>
        <label className="field">
          Latitude
          <input name="latitude" type="number" step="any" min="-90" max="90" value={values.latitude} onChange={updateField} required />
        </label>
        <label className="field">
          Longitude
          <input name="longitude" type="number" step="any" min="-180" max="180" value={values.longitude} onChange={updateField} required />
        </label>
        <label className="field field-wide">
          Price per night (₹)
          <input name="price" type="number" min="0.01" max="9999999999.99" step="0.01" value={values.price} onChange={updateField} required />
        </label>
      </div>
      <div className="form-actions">
        <button className="button button-dark" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : hotel ? "Save changes" : "Add hotel"}
        </button>
      </div>
    </form>
  );
}
