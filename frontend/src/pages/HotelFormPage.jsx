import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import HotelForm from "../components/HotelForm.jsx";
import { clearError, clearSelectedHotel, createHotel, fetchHotel, updateHotel } from "../features/hotels/hotelsSlice.js";

export default function HotelFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedHotel, loading, error } = useSelector((state) => state.hotels);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(clearError());
    if (isEditing) dispatch(fetchHotel(id));
    else dispatch(clearSelectedHotel());
    return () => dispatch(clearSelectedHotel());
  }, [dispatch, id, isEditing]);

  async function handleSubmit(formData) {
    setSubmitting(true);
    try {
      if (isEditing) await dispatch(updateHotel({ id, formData })).unwrap();
      else await dispatch(createHotel(formData)).unwrap();
      navigate("/", {
        state: {
          successMessage: isEditing
            ? "Hotel details updated successfully."
            : "Hotel added successfully.",
        },
      });
    } catch { } finally {
      setSubmitting(false);
    }
  }

  if (isEditing && loading && !selectedHotel) {
    return <p className="centered-message">Loading hotel details…</p>;
  }
  if (isEditing && error && !selectedHotel) {
    return <p className="centered-message page-error" role="alert">{error}</p>;
  }
  if (isEditing && !selectedHotel) {
    return <p className="centered-message">This hotel could not be found.</p>;
  }

  return (
    <>
      <Helmet>
        <title>{isEditing ? "Edit hotel" : "Add a hotel"} | SHA lagoon</title>
        <meta name="description" content={isEditing ? "Update a hotel in the SHA lagoon collection." : "Add a considered stay to the SHA lagoon collection."} />
      </Helmet>
      <section className="form-page">
        <Link className="back-link" to="/">← Back to hotels</Link>
        <div className="form-page-heading">
          <p className="eyebrow">{isEditing ? "Refine the details" : "Grow the collection"}</p>
          <h1>{isEditing ? "Edit this stay" : "Add a new stay"}</h1>
          <p>{isEditing ? "Make a thoughtful update to this hotel listing." : "Share a place that deserves to be discovered."}</p>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <HotelForm hotel={selectedHotel} onSubmit={handleSubmit} submitting={submitting} />
      </section>
    </>
  );
}
