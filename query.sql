-- Hotel Management System — Query Collection
-- Answers all questions from the requirements


-- Q1: List all guests with their booking history
SELECT
    g.guest_id,
    g.full_name,
    g.nationality,
    g.email,
    COUNT(b.booking_id)    AS total_bookings,
    MIN(b.check_in_date)   AS first_stay,
    MAX(b.check_in_date)   AS latest_stay
FROM guests g
LEFT JOIN bookings b ON g.guest_id = b.guest_id
GROUP BY g.guest_id, g.full_name, g.nationality, g.email
ORDER BY total_bookings DESC;

-- Current room availability
SELECT
    room_number,
    room_type,
    price_per_night,
    availability_status
FROM rooms
WHERE availability_status = 'Available'
ORDER BY room_type, price_per_night;