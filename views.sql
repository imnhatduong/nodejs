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
  AND r.deleted_at IS NULL;   -- BR-F06: exclude soft-deleted rooms