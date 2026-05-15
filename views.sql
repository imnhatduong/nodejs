-- ============================================================
-- Hotel Management System — Views
-- All views filter deleted_at IS NULL (BR-F06)
-- ============================================================


-- ── VIEW 1: vw_booking_summary (Data View — Multi-table) ────────────────────
CREATE OR REPLACE VIEW vw_booking_summary AS
SELECT
    b.booking_id,
    b.booking_status,
    g.guest_id,
    g.full_name                                              AS guest_name,
    g.nationality,
    g.email,
    r.room_number,
    r.room_type,
    r.price_per_night,
    b.check_in_date,
    b.check_out_date,
    (b.check_out_date - b.check_in_date)                    AS total_nights,
    ROUND((b.check_out_date - b.check_in_date)
          * r.price_per_night, 2)                           AS total_cost,
    b.created_at                                             AS booking_created_at
FROM bookings b
JOIN guests g ON b.guest_id    = g.guest_id
JOIN rooms  r ON b.room_number = r.room_number
WHERE b.booking_status IN ('Pending', 'Confirmed')
  AND g.deleted_at IS NULL    -- BR-F06: exclude soft-deleted guests
  AND r.deleted_at IS NULL;   -- BR-F06: exclude soft-deleted roomssummary

-- ── VIEW 2: vw_room_availability (Data View — Single-table) ─────────────────
CREATE OR REPLACE VIEW vw_room_availability AS
SELECT
    room_number,
    room_type,
    price_per_night
FROM rooms
WHERE availability_status = 'Available'
  AND deleted_at IS NULL      -- BR-F06
ORDER BY room_type, price_per_night;

-- ── VIEW 2.1: vw_active_room_bookings ──────────────────────
-- Active booking ranges used to check room availability by date
CREATE OR REPLACE VIEW vw_active_room_bookings AS
SELECT
    b.booking_id,
    b.room_number,
    r.room_type,
    r.price_per_night,
    b.check_in_date,
    b.check_out_date,
    b.booking_status
FROM bookings b
JOIN rooms r ON b.room_number = r.room_number
WHERE b.booking_status IN ('Pending', 'Confirmed')
  AND r.deleted_at IS NULL;


-- ── VIEW 3: vw_housekeeping_dashboard (Data View — Multi-table) ─────────────
CREATE OR REPLACE VIEW vw_housekeeping_dashboard AS
SELECT
    hr.request_id,
    r.room_number,
    hr.service_type,
    hr.requested_datetime,
    hr.completion_status,
    s.full_name                                              AS assigned_staff,
    s.role                                                   AS staff_role
FROM housekeeping_requests hr
JOIN bookings b ON hr.booking_id  = b.booking_id
JOIN rooms    r ON b.room_number  = r.room_number
JOIN staff    s ON hr.staff_id    = s.staff_id
WHERE hr.completion_status IN ('Pending', 'In Progress')
  AND r.deleted_at IS NULL    -- BR-F06
  AND s.deleted_at IS NULL    -- BR-F06
ORDER BY hr.requested_datetime ASC;


-- ── VIEW 4: vw_revenue_by_room_type (Aggregate View) ────────────────────────
CREATE OR REPLACE VIEW vw_revenue_by_room_type AS
SELECT
    r.room_type,
    COUNT(b.booking_id)                                     AS total_bookings,
    ROUND(AVG(b.check_out_date - b.check_in_date), 1)      AS avg_nights,
    ROUND(SUM((b.check_out_date - b.check_in_date)
              * r.price_per_night), 2)                      AS total_revenue
FROM bookings b
JOIN rooms r ON b.room_number = r.room_number
WHERE b.booking_status = 'Checked-out'
GROUP BY r.room_type;
-- Note: includes soft-deleted rooms intentionally — historical revenue must be preserved

-- ── VIEW 5: vw_staff_workload (Aggregate View) ───────────────────────────────
CREATE OR REPLACE VIEW vw_staff_workload AS
SELECT
    s.staff_id,
    s.full_name,
    s.role,
    COUNT(hr.request_id)                                                    AS total_assigned,
    COUNT(hr.request_id) FILTER (WHERE hr.completion_status = 'Completed') AS completed,
    COUNT(hr.request_id) FILTER (WHERE hr.completion_status = 'Pending')   AS pending,
    COUNT(hr.request_id) FILTER (WHERE hr.completion_status = 'In Progress') AS in_progress
FROM staff s
LEFT JOIN housekeeping_requests hr ON s.staff_id = hr.staff_id
WHERE s.deleted_at IS NULL          -- BR-F06: active staff only
GROUP BY s.staff_id, s.full_name, s.role
ORDER BY total_assigned DESC;

-- ── VIEW 6: vw_concierge_activity (Data View — Multi-table, Bonus) ───────────
CREATE OR REPLACE VIEW vw_concierge_activity AS
SELECT
    cl.log_id,
    g.full_name                                              AS guest_name,
    r.room_number,
    b.check_in_date,
    b.check_out_date,
    cl.service_description,
    cl.requested_datetime,
    cl.status
FROM concierge_service_logs cl
JOIN bookings b ON cl.booking_id  = b.booking_id
JOIN guests   g ON b.guest_id     = g.guest_id
JOIN rooms    r ON b.room_number  = r.room_number
WHERE cl.status  != 'Cancelled'
  AND g.deleted_at IS NULL         -- BR-F06
  AND r.deleted_at IS NULL         -- BR-F06
ORDER BY cl.requested_datetime DESC;