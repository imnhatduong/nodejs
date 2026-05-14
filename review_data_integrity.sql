-- ============================================================
-- Hotel Management System — Phase 7: Review Data Integrity
-- Run these checks after seeding to verify all 4 components
-- ============================================================


-- ════════════════════════════════════════════════════════════
-- A. TABLE-LEVEL INTEGRITY
-- ════════════════════════════════════════════════════════════

-- A1. Verify no duplicate PKs exist
SELECT 'guests'                 AS tbl, COUNT(*) - COUNT(DISTINCT guest_id)   AS dup_pk FROM guests
UNION ALL
SELECT 'rooms',                          COUNT(*) - COUNT(DISTINCT room_number) FROM rooms
UNION ALL
SELECT 'staff',                          COUNT(*) - COUNT(DISTINCT staff_id)   FROM staff
UNION ALL
SELECT 'bookings',                       COUNT(*) - COUNT(DISTINCT booking_id) FROM bookings
UNION ALL
SELECT 'housekeeping_requests',          COUNT(*) - COUNT(DISTINCT request_id) FROM housekeeping_requests
UNION ALL
SELECT 'concierge_service_logs',         COUNT(*) - COUNT(DISTINCT log_id)     FROM concierge_service_logs;
-- Expected: all dup_pk = 0


-- A2. Verify no NULL primary keys
SELECT 'guests PK null'           AS check_name, COUNT(*) AS violations FROM guests                   WHERE guest_id IS NULL
UNION ALL
SELECT 'rooms PK null',                           COUNT(*) FROM rooms                                 WHERE room_number IS NULL
UNION ALL
SELECT 'staff PK null',                           COUNT(*) FROM staff                                 WHERE staff_id IS NULL
UNION ALL
SELECT 'bookings PK null',                        COUNT(*) FROM bookings                              WHERE booking_id IS NULL
UNION ALL
SELECT 'hk_requests PK null',                     COUNT(*) FROM housekeeping_requests                 WHERE request_id IS NULL
UNION ALL
SELECT 'concierge PK null',                       COUNT(*) FROM concierge_service_logs                WHERE log_id IS NULL;
-- Expected: all violations = 0


-- A3. Verify unique email (alternate key)
SELECT email, COUNT(*) AS occurrences
FROM guests
GROUP BY email
HAVING COUNT(*) > 1;
-- Expected: 0 rows


-- ════════════════════════════════════════════════════════════
-- B. FIELD-LEVEL INTEGRITY
-- ════════════════════════════════════════════════════════════

-- B1. Verify room_type values are within allowed set
SELECT room_number, room_type
FROM rooms
WHERE room_type NOT IN ('Single', 'Double', 'Suite');
-- Expected: 0 rows

-- B2. Verify booking_status values are within allowed set
SELECT booking_id, booking_status
FROM bookings
WHERE booking_status NOT IN ('Pending', 'Confirmed', 'Checked-out', 'Cancelled');
-- Expected: 0 rows

-- B3. Verify service_type values in housekeeping
SELECT request_id, service_type
FROM housekeeping_requests
WHERE service_type NOT IN ('Cleaning', 'Towel Change', 'Maintenance');
-- Expected: 0 rows

-- B4. Verify staff role values
SELECT staff_id, role
FROM staff
WHERE role NOT IN ('Receptionist', 'Housekeeper', 'Concierge');
-- Expected: 0 rows

-- B5. Verify price_per_night > 0
SELECT room_number, price_per_night
FROM rooms
WHERE price_per_night <= 0;
-- Expected: 0 rows

-- B6. Verify check_out_date > check_in_date (BR-F01)
SELECT booking_id, check_in_date, check_out_date
FROM bookings
WHERE check_out_date <= check_in_date;
-- Expected: 0 rows

-- B7. Verify no NULL values in required fields
SELECT 'guests.full_name null'        AS check_name, COUNT(*) AS violations FROM guests                WHERE full_name IS NULL
UNION ALL
SELECT 'guests.email null',                          COUNT(*) FROM guests                              WHERE email IS NULL
UNION ALL
SELECT 'rooms.room_type null',                       COUNT(*) FROM rooms                               WHERE room_type IS NULL
UNION ALL
SELECT 'bookings.check_in_date null',                COUNT(*) FROM bookings                            WHERE check_in_date IS NULL
UNION ALL
SELECT 'bookings.booking_status null',               COUNT(*) FROM bookings                            WHERE booking_status IS NULL
UNION ALL
SELECT 'hk_requests.service_type null',              COUNT(*) FROM housekeeping_requests               WHERE service_type IS NULL
UNION ALL
SELECT 'hk_requests.completion_status null',         COUNT(*) FROM housekeeping_requests               WHERE completion_status IS NULL;
-- Expected: all violations = 0


-- ════════════════════════════════════════════════════════════
-- C. RELATIONSHIP-LEVEL INTEGRITY
-- ════════════════════════════════════════════════════════════

-- C1. Verify no orphaned bookings (guest_id must exist in GUESTS)
SELECT b.booking_id, b.guest_id
FROM bookings b
LEFT JOIN guests g ON b.guest_id = g.guest_id
WHERE g.guest_id IS NULL;
-- Expected: 0 rows

-- C2. Verify no orphaned bookings (room_number must exist in ROOMS)
SELECT b.booking_id, b.room_number
FROM bookings b
LEFT JOIN rooms r ON b.room_number = r.room_number
WHERE r.room_number IS NULL;
-- Expected: 0 rows

-- C3. Verify no orphaned housekeeping_requests (booking_id must exist)
SELECT hr.request_id, hr.booking_id
FROM housekeeping_requests hr
LEFT JOIN bookings b ON hr.booking_id = b.booking_id
WHERE b.booking_id IS NULL;
-- Expected: 0 rows

-- C4. Verify no orphaned housekeeping_requests (staff_id must exist)
SELECT hr.request_id, hr.staff_id
FROM housekeeping_requests hr
LEFT JOIN staff s ON hr.staff_id = s.staff_id
WHERE s.staff_id IS NULL;
-- Expected: 0 rows

-- C5. Verify no orphaned concierge_service_logs
SELECT cl.log_id, cl.booking_id
FROM concierge_service_logs cl
LEFT JOIN bookings b ON cl.booking_id = b.booking_id
WHERE b.booking_id IS NULL;
-- Expected: 0 rows


-- ════════════════════════════════════════════════════════════
-- D. BUSINESS RULES INTEGRITY
-- ════════════════════════════════════════════════════════════

-- D1. Verify BR-F01: check_out > check_in (already in B6, repeated here for completeness)
SELECT COUNT(*) AS br_f01_violations
FROM bookings
WHERE check_out_date <= check_in_date;
-- Expected: 0

-- D2. Verify BR-R01: Concierge logs ONLY for Suite bookings
SELECT
    cl.log_id,
    b.booking_id,
    r.room_number,
    r.room_type         AS actual_room_type
FROM concierge_service_logs cl
JOIN bookings b ON cl.booking_id  = b.booking_id
JOIN rooms    r ON b.room_number  = r.room_number
WHERE r.room_type != 'Suite';
-- Expected: 0 rows — trigger trg_concierge_suite_only prevents any violation

-- D3. Verify BR-F05: email uniqueness (already in A3, repeated here for rule traceability)
SELECT COUNT(*) AS br_f05_violations
FROM (
    SELECT email FROM guests GROUP BY email HAVING COUNT(*) > 1
) t;
-- Expected: 0

-- D4. Verify BR-F02: price > 0
SELECT COUNT(*) AS br_f02_violations FROM rooms WHERE price_per_night <= 0;
-- Expected: 0

-- D5. Verify BR-R07: no overlapping active bookings for same room
SELECT
    b1.booking_id AS booking_1,
    b2.booking_id AS booking_2,
    b1.room_number,
    b1.check_in_date  AS booking_1_check_in,
    b1.check_out_date AS booking_1_check_out,
    b2.check_in_date  AS booking_2_check_in,
    b2.check_out_date AS booking_2_check_out
FROM bookings b1
JOIN bookings b2
  ON b1.room_number = b2.room_number
 AND b1.booking_id < b2.booking_id
 AND daterange(b1.check_in_date, b1.check_out_date, '[)')
     && daterange(b2.check_in_date, b2.check_out_date, '[)')
WHERE b1.booking_status IN ('Pending', 'Confirmed')
  AND b2.booking_status IN ('Pending', 'Confirmed');
-- Expected: 0 rows — constraint no_overlapping_active_bookings prevents violation

-- ════════════════════════════════════════════════════════════
-- E. SUMMARY DASHBOARD — run last
-- ════════════════════════════════════════════════════════════
SELECT
    (SELECT COUNT(*) FROM guests)                   AS total_guests,
    (SELECT COUNT(*) FROM rooms)                    AS total_rooms,
    (SELECT COUNT(*) FROM staff)                    AS total_staff,
    (SELECT COUNT(*) FROM bookings)                 AS total_bookings,
    (SELECT COUNT(*) FROM housekeeping_requests)    AS total_hk_requests,
    (SELECT COUNT(*) FROM concierge_service_logs)   AS total_concierge_logs,
    (SELECT COUNT(*) FROM bookings
     WHERE booking_status = 'Confirmed')            AS active_bookings,
    (SELECT COUNT(*) FROM rooms
     WHERE availability_status = 'Available')       AS available_rooms,
    (SELECT COUNT(*) FROM housekeeping_requests
     WHERE completion_status = 'Pending')           AS pending_hk_tasks;


-- ════════════════════════════════════════════════════════════
-- F. BR-R03 INTEGRITY  (room availability sync)
-- ════════════════════════════════════════════════════════════

-- F1. Every Confirmed booking's room must be Occupied
SELECT
    b.booking_id,
    b.room_number,
    b.booking_status,
    r.availability_status
FROM bookings b
JOIN rooms r ON b.room_number = r.room_number
WHERE b.booking_status = 'Confirmed'
  AND r.availability_status != 'Occupied';
-- Expected: 0 rows

-- F2. No Occupied room without an active Confirmed booking
SELECT
    r.room_number,
    r.availability_status
FROM rooms r
WHERE r.availability_status = 'Occupied'
  AND NOT EXISTS (
      SELECT 1 FROM bookings b
      WHERE  b.room_number    = r.room_number
        AND  b.booking_status = 'Confirmed'
  );
-- Expected: 0 rows

-- F3. Audit log coverage — every booking status change should have an audit row
SELECT
    b.booking_id,
    b.booking_status,
    COUNT(a.audit_id) AS audit_entries
FROM bookings b
LEFT JOIN room_status_audit a ON b.booking_id = a.booking_id
WHERE b.booking_status != 'Pending'   -- Pending -> Available often no-ops
GROUP BY b.booking_id, b.booking_status
HAVING COUNT(a.audit_id) = 0;
-- Expected: 0 rows (every non-Pending transition was logged)

-- F4. No audit entry has null room or booking reference
SELECT COUNT(*) AS bad_audit_rows
FROM room_status_audit
WHERE booking_id IS NULL OR room_number IS NULL;
-- Expected: 0


-- ════════════════════════════════════════════════════════════
-- G. AUDIT FIELDS & SOFT DELETE INTEGRITY  (BR-F06)
-- ════════════════════════════════════════════════════════════

-- G1. No record missing created_at
SELECT 'guests'                AS tbl, COUNT(*) AS missing FROM guests                WHERE created_at IS NULL
UNION ALL
SELECT 'rooms',                         COUNT(*) FROM rooms                           WHERE created_at IS NULL
UNION ALL
SELECT 'staff',                         COUNT(*) FROM staff                           WHERE created_at IS NULL
UNION ALL
SELECT 'bookings',                      COUNT(*) FROM bookings                        WHERE created_at IS NULL
UNION ALL
SELECT 'housekeeping_requests',         COUNT(*) FROM housekeeping_requests           WHERE created_at IS NULL
UNION ALL
SELECT 'concierge_service_logs',        COUNT(*) FROM concierge_service_logs          WHERE created_at IS NULL;
-- Expected: all missing = 0

-- G2. updated_at must be >= created_at when not null
SELECT 'guests'    AS tbl, COUNT(*) AS violations FROM guests WHERE updated_at IS NOT NULL AND updated_at < created_at
UNION ALL
SELECT 'rooms',             COUNT(*) FROM rooms   WHERE updated_at IS NOT NULL AND updated_at < created_at
UNION ALL
SELECT 'staff',             COUNT(*) FROM staff   WHERE updated_at IS NOT NULL AND updated_at < created_at
UNION ALL
SELECT 'bookings',          COUNT(*) FROM bookings WHERE updated_at IS NOT NULL AND updated_at < created_at;
-- Expected: all violations = 0

-- G3. deleted_at must be >= created_at when not null
SELECT 'guests' AS tbl, COUNT(*) AS violations FROM guests WHERE deleted_at IS NOT NULL AND deleted_at < created_at
UNION ALL
SELECT 'rooms',          COUNT(*) FROM rooms  WHERE deleted_at IS NOT NULL AND deleted_at < created_at
UNION ALL
SELECT 'staff',          COUNT(*) FROM staff  WHERE deleted_at IS NOT NULL AND deleted_at < created_at;
-- Expected: all violations = 0

-- G4. Soft-deleted guests must not have active bookings
SELECT g.guest_id, g.full_name, g.deleted_at, COUNT(b.booking_id) AS active_bookings
FROM guests g
JOIN bookings b ON g.guest_id = b.guest_id
WHERE g.deleted_at IS NOT NULL
  AND b.booking_status IN ('Pending', 'Confirmed')
GROUP BY g.guest_id, g.full_name, g.deleted_at;
-- Expected: 0 rows — cannot soft-delete guest with active booking

-- G5. Soft-deleted rooms must not have active bookings
SELECT r.room_number, r.deleted_at, COUNT(b.booking_id) AS active_bookings
FROM rooms r
JOIN bookings b ON r.room_number = b.room_number
WHERE r.deleted_at IS NOT NULL
  AND b.booking_status IN ('Pending', 'Confirmed')
GROUP BY r.room_number, r.deleted_at;
-- Expected: 0 rows