import { Router } from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { pool } from "../db.js";

const router = Router();
const uploadDirectory = path.resolve("uploads");
await mkdir(uploadDirectory, { recursive: true });

const allowedTypes = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (_request, file, callback) => {
      callback(null, `${randomUUID()}${allowedTypes.get(file.mimetype) || ".img"}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      callback(Object.assign(new Error("Upload a JPEG, PNG, or WebP image."), { status: 400 }));
      return;
    }
    callback(null, true);
  },
});

function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

function imagePath(file) {
  return file ? `/uploads/${file.filename}` : null;
}

async function removeImage(image) {
  if (!image?.startsWith("/uploads/")) return;
  const filePath = path.join(uploadDirectory, path.basename(image));
  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

async function discardNewImage(request) {
  if (request.file) await removeImage(imagePath(request.file));
}

function validateHotel(request, response, next) {
  const { title, location, description, latitude, longitude, price } = request.body || {};
  const lat = Number(latitude);
  const lng = Number(longitude);
  const amount = Number(price);
  let error;

  if (typeof title !== "string" || !title.trim() || title.trim().length > 160) {
    error = "Hotel title is required and must be 160 characters or fewer.";
  } else if (typeof location !== "string" || !location.trim() || location.trim().length > 160) {
    error = "Hotel location is required and must be 160 characters or fewer.";
  } else if (typeof description !== "string" || !description.trim()) {
    error = "Hotel description is required.";
  } else if (latitude === "" || !Number.isFinite(lat) || lat < -90 || lat > 90) {
    error = "Latitude must be between -90 and 90.";
  } else if (longitude === "" || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    error = "Longitude must be between -180 and 180.";
  } else if (price === "" || !Number.isFinite(amount) || amount <= 0 || amount > 9999999999.99) {
    error = "Price must be greater than zero and no more than 9999999999.99.";
  } else if (request.path === "/" && request.method === "POST" && !request.file) {
    error = "A hotel image is required.";
  }

  if (error) {
    discardNewImage(request).then(() => next(Object.assign(new Error(error), { status: 400 }))).catch(next);
    return;
  }

  request.hotelValues = {
    title: title.trim(),
    location: location.trim(),
    description: description.trim(),
    latitude: lat,
    longitude: lng,
    price: amount,
  };
  next();
}

function parseId(request, response, next) {
  const id = Number(request.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    next(Object.assign(new Error("Hotel not found."), { status: 404 }));
    return;
  }
  request.hotelId = id;
  next();
}

const hotelColumns = `
  id, image, title, location, description, latitude, longitude, price,
  created_at AS "createdAt"
`;

router.get("/", asyncHandler(async (request, response) => {
  const { minPrice, maxPrice } = request.query;
  const search = request.query.search ?? "";
  const limit = Number(request.query.limit ?? 6);
  const offset = Number(request.query.offset ?? 0);

  if (typeof search !== "string") {
    response.status(400).json({ error: "Search text must be a single string value." });
    return;
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
      !Number.isInteger(offset) || offset < 0) {
    response.status(400).json({ error: "Limit must be 1–100 and offset must be zero or more." });
    return;
  }
  if (search.length > 160) {
    response.status(400).json({ error: "Search text must be 160 characters or fewer." });
    return;
  }

  const conditions = [];
  const values = [];
  if (search.trim()) {
    values.push(`%${search.trim()}%`);
    conditions.push(`title ILIKE $${values.length}`);
  }
  if (minPrice !== undefined && minPrice !== "") {
    const minimum = Number(minPrice);
    if (!Number.isFinite(minimum) || minimum < 0) {
      response.status(400).json({ error: "Minimum price must be zero or more." });
      return;
    }
    values.push(minimum);
    conditions.push(`price >= $${values.length}`);
  }
  if (maxPrice !== undefined && maxPrice !== "") {
    const maximum = Number(maxPrice);
    if (!Number.isFinite(maximum) || maximum < 0) {
      response.status(400).json({ error: "Maximum price must be zero or more." });
      return;
    }
    values.push(maximum);
    conditions.push(`price <= $${values.length}`);
  }
  const minimumValue = minPrice === undefined || minPrice === "" ? null : Number(minPrice);
  const maximumValue = maxPrice === undefined || maxPrice === "" ? null : Number(maxPrice);
  if (minimumValue !== null && maximumValue !== null && minimumValue > maximumValue) {
    response.status(400).json({ error: "Minimum price cannot be greater than maximum price." });
    return;
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const countResult = await pool.query(`SELECT COUNT(*)::int AS total FROM hotels ${where}`, values);
  const hotelsResult = await pool.query(
    `SELECT ${hotelColumns} FROM hotels ${where} ORDER BY id DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, offset],
  );
  response.json({ hotels: hotelsResult.rows, total: countResult.rows[0].total, limit, offset });
}));

router.get("/:id", parseId, asyncHandler(async (request, response) => {
  const result = await pool.query(`SELECT ${hotelColumns} FROM hotels WHERE id = $1`, [request.hotelId]);
  if (result.rowCount === 0) {
    response.status(404).json({ error: "Hotel not found." });
    return;
  }
  response.json({ hotel: result.rows[0] });
}));

router.post("/", upload.single("image"), validateHotel, asyncHandler(async (request, response) => {
  const { title, location, description, latitude, longitude, price } = request.hotelValues;
  const image = imagePath(request.file);
  try {
    const result = await pool.query(
      `INSERT INTO hotels (image, title, location, description, latitude, longitude, price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${hotelColumns}`,
      [image, title, location, description, latitude, longitude, price],
    );
    response.status(201).json({ hotel: result.rows[0] });
  } catch (error) {
    await discardNewImage(request);
    throw error;
  }
}));

router.put("/:id", parseId, upload.single("image"), validateHotel, asyncHandler(async (request, response) => {
  const { title, location, description, latitude, longitude, price } = request.hotelValues;
  const newImage = imagePath(request.file);
  let result;
  try {
    result = await pool.query(
      `WITH existing AS (
         SELECT image FROM hotels WHERE id = $8
       ), updated AS (
         UPDATE hotels
         SET title = $1, location = $2, description = $3, latitude = $4,
             longitude = $5, price = $6, image = COALESCE($7, image)
         WHERE id = $8
         RETURNING ${hotelColumns}
       )
       SELECT updated.*, existing.image AS "previousImage"
       FROM updated JOIN existing ON TRUE`,
      [title, location, description, latitude, longitude, price, newImage, request.hotelId],
    );
  } catch (error) {
    await discardNewImage(request);
    throw error;
  }
  if (result.rowCount === 0) {
    await discardNewImage(request);
    response.status(404).json({ error: "Hotel not found." });
    return;
  }
  const updatedHotel = result.rows[0];
  if (newImage) {
    try {
      await removeImage(updatedHotel.previousImage);
    } catch (error) {
      console.error("Hotel was updated but its previous image could not be removed:", error);
    }
  }
  delete updatedHotel.previousImage;
  response.json({ hotel: updatedHotel });
}));

router.delete("/:id", parseId, asyncHandler(async (request, response) => {
  const result = await pool.query(
    `DELETE FROM hotels WHERE id = $1 RETURNING image`,
    [request.hotelId],
  );
  if (result.rowCount === 0) {
    response.status(404).json({ error: "Hotel not found." });
    return;
  }
  try {
    await removeImage(result.rows[0].image);
  } catch (error) {
    console.error("Hotel was deleted but its image could not be removed:", error);
  }
  response.json({ message: "Hotel deleted successfully." });
}));

export default router;
