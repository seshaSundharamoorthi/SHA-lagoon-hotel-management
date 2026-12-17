INSERT INTO hotels (image, title, location, description, latitude, longitude, price)
SELECT sample.image, sample.title, sample.location, sample.description,
       sample.latitude, sample.longitude, sample.price
FROM (VALUES
  ('/images/hotels/villa-shanti.jpg',
   'Villa Shanti', 'White Town, Puducherry',
   'A restored French-Tamil townhouse with a quiet courtyard, airy rooms and a relaxed restaurant in the heart of White Town.',
   11.9324, 79.8355, 12500.00),
  ('/images/hotels/la-villa.jpg',
   'La Villa', 'White Town, Puducherry',
   'An intimate heritage villa with elegant rooms, a peaceful garden and easy walks to Puducherry’s promenade.',
   11.9331, 79.8345, 18500.00),
  ('/images/hotels/le-dupleix.jpg',
   'Le Dupleix', 'White Town, Puducherry',
   'A lovingly restored colonial residence offering period details, a leafy courtyard and a taste of old Puducherry.',
   11.9344, 79.8349, 9800.00),
  ('/images/hotels/taj-fishermans-cove.jpg',
   'Taj Fisherman''s Cove Resort & Spa', 'Kovalam, Tamil Nadu',
   'A coastal retreat on the Coromandel shore, with sea-facing rooms, tropical gardens and a relaxed beachfront atmosphere.',
   12.7979, 80.2532, 23500.00),
  ('/images/hotels/svatma.jpg',
   'Svatma', 'Thanjavur, Tamil Nadu',
   'A heritage stay celebrating Thanjavur’s classical arts, local cuisine and gracious Tamil architecture.',
   10.7868, 79.1378, 15800.00),
  ('/images/hotels/grand-palace-yercaud.jpg',
   'Grand Palace Hotel & Spa', 'Yercaud, Tamil Nadu',
   'A hillside escape above the plains, with cool mountain air, broad valley views and a calm garden setting.',
   11.7753, 78.2098, 11200.00)
) AS sample(image, title, location, description, latitude, longitude, price)
WHERE NOT EXISTS (SELECT 1 FROM hotels);

UPDATE hotels
SET title = 'Villa Shanti',
    location = 'White Town, Puducherry',
    description = 'A restored French-Tamil townhouse with a quiet courtyard, airy rooms and a relaxed restaurant in the heart of White Town.',
    latitude = 11.9324, longitude = 79.8355, price = 12500.00,
    image = '/images/hotels/villa-shanti.jpg'
WHERE title = 'The Leela Palace';

UPDATE hotels
SET title = 'La Villa',
    location = 'White Town, Puducherry',
    description = 'An intimate heritage villa with elegant rooms, a peaceful garden and easy walks to Puducherry’s promenade.',
    latitude = 11.9331, longitude = 79.8345, price = 18500.00,
    image = '/images/hotels/la-villa.jpg'
WHERE title = 'Taj Lake Palace';

UPDATE hotels
SET title = 'Le Dupleix',
    location = 'White Town, Puducherry',
    description = 'A lovingly restored colonial residence offering period details, a leafy courtyard and a taste of old Puducherry.',
    latitude = 11.9344, longitude = 79.8349, price = 9800.00,
    image = '/images/hotels/le-dupleix.jpg'
WHERE title = 'The Oberoi Amarvilas';

UPDATE hotels
SET title = 'Taj Fisherman''s Cove Resort & Spa',
    location = 'Kovalam, Tamil Nadu',
    description = 'A coastal retreat on the Coromandel shore, with sea-facing rooms, tropical gardens and a relaxed beachfront atmosphere.',
    latitude = 12.7979, longitude = 80.2532, price = 23500.00,
    image = '/images/hotels/taj-fishermans-cove.jpg'
WHERE title = 'Evolve Back Coorg';

UPDATE hotels
SET title = 'Svatma',
    location = 'Thanjavur, Tamil Nadu',
    description = 'A heritage stay celebrating Thanjavur’s classical arts, local cuisine and gracious Tamil architecture.',
    latitude = 10.7868, longitude = 79.1378, price = 15800.00,
    image = '/images/hotels/svatma.jpg'
WHERE title = 'Ahilya by the Sea';

UPDATE hotels
SET title = 'Grand Palace Hotel & Spa',
    location = 'Yercaud, Tamil Nadu',
    description = 'A hillside escape above the plains, with cool mountain air, broad valley views and a calm garden setting.',
    latitude = 11.7753, longitude = 78.2098, price = 11200.00,
    image = '/images/hotels/grand-palace-yercaud.jpg'
WHERE title = 'The Kumaon';
