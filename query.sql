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

-- Q2: Current room availability
SELECT
    room_number,
    room_type,
    price_per_night,
    availability_status
FROM rooms
WHERE availability_status = 'Available'
ORDER BY room_type, price_per_night;

-- Q3: All active bookings (Confirmed + Pending) with guest & room info
SELECT
    b.booking_id,
    g.full_name         AS guest_name,
    r.room_number,
    r.room_type,
    b.check_in_date,
    b.check_out_date,
    (b.check_out_date - b.check_in_date) AS nights,
    r.price_per_night,
    ROUND((b.check_out_date - b.check_in_date) * r.price_per_night, 2) AS total_cost,
    b.booking_status
FROM bookings b
JOIN guests g ON b.guest_id = g.guest_id
JOIN rooms  r ON b.room_number = r.room_number
WHERE b.booking_status IN ('Pending', 'Confirmed')
ORDER BY b.check_in_date;

-- Q4: Housekeeping requests per booking — with assigned staff
SELECT
    hr.request_id,
    b.booking_id,
    g.full_name         AS guest_name,
    r.room_number,
    hr.service_type,
    hr.requested_datetime,
    hr.completion_status,
    s.full_name         AS assigned_staff,
    s.role
FROM housekeeping_requests hr
JOIN bookings b ON hr.booking_id = b.booking_id
JOIN guests  g ON b.guest_id = g.guest_id
JOIN rooms   r ON b.room_number = r.room_number
JOIN staff   s ON hr.staff_id = s.staff_id
ORDER BY hr.requested_datetime DESC;

-- Q5: Staff workload — number of assigned housekeeping requests
SELECT
    s.staff_id,
    s.full_name,
    s.role,
    COUNT(hr.request_id)                                           AS total_requests,
    COUNT(hr.request_id) FILTER (WHERE hr.completion_status = 'Completed')  AS completed,
    COUNT(hr.request_id) FILTER (WHERE hr.completion_status = 'Pending')    AS pending
FROM staff s
LEFT JOIN housekeeping_requests hr ON s.staff_id = hr.staff_id
GROUP BY s.staff_id, s.full_name, s.role
ORDER BY total_requests DESC;

-- Q6: Revenue summary by room type
SELECT
    r.room_type,
    COUNT(DISTINCT b.booking_id)                                        AS total_bookings,
    ROUND(AVG(b.check_out_date - b.check_in_date), 1)                  AS avg_nights,
    ROUND(SUM((b.check_out_date - b.check_in_date) * r.price_per_night), 2) AS total_revenue
FROM bookings b
JOIN rooms r ON b.room_number = r.room_number
WHERE b.booking_status = 'Checked-out'
GROUP BY r.room_type
ORDER BY total_revenue DESC;

-- Q7: Rooms that were booked the most
SELECT
    r.room_number,
    r.room_type,
    r.price_per_night,
    COUNT(b.booking_id) AS times_booked
FROM rooms r
LEFT JOIN bookings b ON r.room_number = b.room_number
GROUP BY r.room_number, r.room_type, r.price_per_night
ORDER BY times_booked DESC
LIMIT 10;

-- Q8: Guests who booked a Suite and their concierge requests
SELECT
    g.full_name         AS guest_name,
    b.booking_id,
    b.check_in_date,
    b.check_out_date,
    r.room_number,
    cl.service_description,
    cl.requested_datetime,
    cl.status           AS concierge_status
FROM concierge_service_logs cl
JOIN bookings b ON cl.booking_id = b.booking_id
JOIN guests  g ON b.guest_id = g.guest_id
JOIN rooms   r ON b.room_number = r.room_number
ORDER BY g.full_name, cl.requested_datetime;

-- Q9: Verify constraint — confirm no non-Suite booking has concierge logs
SELECT
    cl.log_id,
    b.booking_id,
    r.room_type
FROM concierge_service_logs cl
JOIN bookings b ON cl.booking_id = b.booking_id
JOIN rooms   r ON b.room_number = r.room_number
WHERE r.room_type != 'Suite';
-- Expected: 0 rows (trigger prevents it)

-- Q10: Monthly booking trend
SELECT
    DATE_TRUNC('month', check_in_date)  AS month,
    COUNT(*)                             AS bookings,
    COUNT(*) FILTER (WHERE booking_status = 'Cancelled') AS cancellations,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE booking_status = 'Cancelled') / COUNT(*), 1
    ) AS cancel_rate_pct
FROM bookings
GROUP BY DATE_TRUNC('month', check_in_date)
ORDER BY month;

-- Q11: Pending housekeeping requests right now
SELECT
    hr.request_id,
    r.room_number,
    g.full_name     AS guest_name,
    hr.service_type,
    hr.requested_datetime,
    s.full_name     AS assigned_staff
FROM housekeeping_requests hr
JOIN bookings b ON hr.booking_id = b.booking_id
JOIN rooms   r ON b.room_number = r.room_number
JOIN guests  g ON b.guest_id = g.guest_id
JOIN staff   s ON hr.staff_id = s.staff_id
WHERE hr.completion_status = 'Pending'
ORDER BY hr.requested_datetime ASC;

-- Q12: Audit log — room status change history (BR-R03)
SELECT
    a.audit_id,
    a.booking_id,
    a.room_number,
    r.room_type,
    COALESCE(a.old_booking_status, 'NEW')   AS booking_from,
    a.new_booking_status                     AS booking_to,
    a.old_room_status                        AS room_from,
    a.new_room_status                        AS room_to,
    a.changed_at,
    a.changed_by
FROM room_status_audit a
JOIN rooms r ON a.room_number = r.room_number
ORDER BY a.changed_at DESC;


-- Q13: Available rooms for a specific date range
SELECT
    r.room_number,
    r.room_type,
    r.price_per_night
FROM rooms r
WHERE r.deleted_at IS NULL
  AND r.availability_status != 'Maintenance'
  AND NOT EXISTS (
      SELECT 1
      FROM bookings b
      WHERE b.room_number = r.room_number
        AND b.booking_status IN ('Pending', 'Confirmed')
        AND daterange(b.check_in_date, b.check_out_date, '[)')
            && daterange(DATE '2026-05-10', DATE '2026-05-15', '[)')
  )
ORDER BY r.room_type, r.price_per_night;

-- OR

-- Available rooms for a specific date range with views
SELECT
    r.room_number,
    r.room_type,
    r.price_per_night
FROM rooms r
WHERE r.deleted_at IS NULL
  AND r.availability_status != 'Maintenance'
  AND NOT EXISTS (
      SELECT 1
      FROM vw_active_room_bookings arb
      WHERE arb.room_number = r.room_number
        AND daterange(arb.check_in_date, arb.check_out_date, '[)')
            && daterange(DATE '2026-05-10', DATE '2026-05-15', '[)')
  )
ORDER BY r.room_type, r.price_per_night;