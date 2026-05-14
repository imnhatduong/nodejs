-- ============================================================
-- Hotel Management System — DDL Schema
-- Compatible with: PostgreSQL 14+
-- ============================================================

-- ── DROP (reverse dependency order) ─────────────────────────────────────────
DROP TRIGGER  IF EXISTS trg_sync_room_availability       ON bookings;
DROP TRIGGER  IF EXISTS trg_concierge_suite_only         ON concierge_service_logs;
DROP TRIGGER  IF EXISTS trg_set_updated_at_guests        ON guests;
DROP TRIGGER  IF EXISTS trg_set_updated_at_rooms         ON rooms;
DROP TRIGGER  IF EXISTS trg_set_updated_at_staff         ON staff;
DROP TRIGGER  IF EXISTS trg_set_updated_at_bookings      ON bookings;
DROP TRIGGER  IF EXISTS trg_set_updated_at_hk            ON housekeeping_requests;
DROP TRIGGER  IF EXISTS trg_set_updated_at_concierge     ON concierge_service_logs;
DROP FUNCTION IF EXISTS trg_fn_sync_room_availability();
DROP FUNCTION IF EXISTS trg_fn_set_updated_at();
DROP FUNCTION IF EXISTS check_suite_booking();
DROP FUNCTION IF EXISTS resolve_room_status(TEXT);
DROP TABLE    IF EXISTS room_status_audit;
DROP TABLE    IF EXISTS concierge_service_logs;
DROP TABLE    IF EXISTS housekeeping_requests;
DROP TABLE    IF EXISTS bookings;
DROP TABLE    IF EXISTS staff;
DROP TABLE    IF EXISTS rooms;
DROP TABLE    IF EXISTS guests;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- ============================================================
-- 1. GUESTS
-- ============================================================
CREATE TABLE guests (
    guest_id      SERIAL        PRIMARY KEY,
    full_name     VARCHAR(100)  NOT NULL,
    nationality   VARCHAR(50)   NOT NULL,
    email         VARCHAR(100)  NOT NULL UNIQUE,
    -- audit fields
    created_at    TIMESTAMP     NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP,
    -- soft delete
    deleted_at    TIMESTAMP
);


-- ============================================================
-- 2. ROOMS
-- ============================================================
CREATE TABLE rooms (
    room_number         VARCHAR(10)    PRIMARY KEY,
    room_type           VARCHAR(10)    NOT NULL
                                       CHECK (room_type IN ('Single','Double','Suite')),
    price_per_night     DECIMAL(10,2)  NOT NULL
                                       CHECK (price_per_night > 0),
    availability_status VARCHAR(15)    NOT NULL DEFAULT 'Available'
                                       CHECK (availability_status IN
                                           ('Available','Occupied','Maintenance')),
    -- audit fields
    created_at          TIMESTAMP      NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP,
    -- soft delete
    deleted_at          TIMESTAMP
);


-- ============================================================
-- 3. STAFF
-- ============================================================
CREATE TABLE staff (
    staff_id    SERIAL        PRIMARY KEY,
    full_name   VARCHAR(100)  NOT NULL,
    role        VARCHAR(20)   NOT NULL
                              CHECK (role IN ('Receptionist','Housekeeper','Concierge')),
    -- audit fields
    created_at  TIMESTAMP     NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP,
    -- soft delete
    deleted_at  TIMESTAMP
);


-- ============================================================
-- 4. BOOKINGS
-- ============================================================
CREATE TABLE bookings (
    booking_id      SERIAL        PRIMARY KEY,
    guest_id        INT           NOT NULL
                                  REFERENCES guests(guest_id) ON DELETE RESTRICT,
    room_number     VARCHAR(10)   NOT NULL
                                  REFERENCES rooms(room_number) ON DELETE RESTRICT,
    check_in_date   DATE          NOT NULL,
    check_out_date  DATE          NOT NULL,
    booking_status  VARCHAR(15)   NOT NULL DEFAULT 'Pending'
                                  CHECK (booking_status IN
                                      ('Pending','Confirmed','Checked-out','Cancelled')),
    -- audit fields
    created_at      TIMESTAMP     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP,
    -- BR-F01: check-out must be strictly after check-in
    CONSTRAINT chk_dates CHECK (check_out_date > check_in_date)
);

-- BR-R07: Prevent double-booking for the same room and overlapping date ranges
ALTER TABLE bookings
ADD CONSTRAINT no_overlapping_active_bookings
EXCLUDE USING gist (
    room_number WITH =,
    daterange(check_in_date, check_out_date, '[)') WITH &&
)
WHERE (
    booking_status IN ('Pending', 'Confirmed')
);

CREATE INDEX idx_bookings_guest  ON bookings(guest_id);
CREATE INDEX idx_bookings_room   ON bookings(room_number);
CREATE INDEX idx_bookings_status ON bookings(booking_status);


-- ============================================================
-- 5. HOUSEKEEPING_REQUESTS
-- ============================================================
CREATE TABLE housekeeping_requests (
    request_id         SERIAL       PRIMARY KEY,
    booking_id         INT          NOT NULL
                                    REFERENCES bookings(booking_id) ON DELETE RESTRICT,
    staff_id           INT          NOT NULL
                                    REFERENCES staff(staff_id) ON DELETE RESTRICT,
    service_type       VARCHAR(20)  NOT NULL
                                    CHECK (service_type IN
                                        ('Cleaning','Towel Change','Maintenance')),
    requested_datetime TIMESTAMP    NOT NULL DEFAULT NOW(),
    completion_status  VARCHAR(15)  NOT NULL DEFAULT 'Pending'
                                    CHECK (completion_status IN
                                        ('Pending','In Progress','Completed')),
    -- audit fields
    created_at         TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMP
);

CREATE INDEX idx_hk_booking ON housekeeping_requests(booking_id);
CREATE INDEX idx_hk_staff   ON housekeeping_requests(staff_id);


-- ============================================================
-- 6. CONCIERGE_SERVICE_LOGS  (Suite bookings only — BR-R01)
-- ============================================================
CREATE TABLE concierge_service_logs (
    log_id               SERIAL        PRIMARY KEY,
    booking_id           INT           NOT NULL
                                       REFERENCES bookings(booking_id) ON DELETE RESTRICT,
    service_description  VARCHAR(255)  NOT NULL,
    requested_datetime   TIMESTAMP     NOT NULL DEFAULT NOW(),
    status               VARCHAR(15)   NOT NULL DEFAULT 'Pending'
                                       CHECK (status IN
                                           ('Pending','Completed','Cancelled')),
    -- audit fields
    created_at           TIMESTAMP     NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMP
);

CREATE INDEX idx_concierge_booking ON concierge_service_logs(booking_id);


-- ============================================================
-- 7. ROOM_STATUS_AUDIT  (BR-R03 — no FK by design, historical ref only)
-- ============================================================
CREATE TABLE room_status_audit (
    audit_id            SERIAL       PRIMARY KEY,
    booking_id          INT          NOT NULL,
    room_number         VARCHAR(10)  NOT NULL,
    old_booking_status  VARCHAR(15),
    new_booking_status  VARCHAR(15)  NOT NULL,
    old_room_status     VARCHAR(15)  NOT NULL,
    new_room_status     VARCHAR(15)  NOT NULL,
    changed_at          TIMESTAMP    NOT NULL DEFAULT NOW(),
    changed_by          TEXT         NOT NULL DEFAULT CURRENT_USER
);

CREATE INDEX idx_audit_booking ON room_status_audit(booking_id);
CREATE INDEX idx_audit_room    ON room_status_audit(room_number);
CREATE INDEX idx_audit_time    ON room_status_audit(changed_at);


-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- ── updated_at: auto-set on every UPDATE ─────────────────────────────────────
CREATE OR REPLACE FUNCTION trg_fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- attach to every table that has updated_at
CREATE TRIGGER trg_set_updated_at_guests
    BEFORE UPDATE ON guests
    FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();

CREATE TRIGGER trg_set_updated_at_rooms
    BEFORE UPDATE ON rooms
    FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();

CREATE TRIGGER trg_set_updated_at_staff
    BEFORE UPDATE ON staff
    FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();

CREATE TRIGGER trg_set_updated_at_bookings
    BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();

CREATE TRIGGER trg_set_updated_at_hk
    BEFORE UPDATE ON housekeeping_requests
    FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();

CREATE TRIGGER trg_set_updated_at_concierge
    BEFORE UPDATE ON concierge_service_logs
    FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();


-- ── BR-R01: Only Suite bookings may have concierge logs ──────────────────────
CREATE OR REPLACE FUNCTION check_suite_booking()
RETURNS TRIGGER AS $$
BEGIN
    IF (
        SELECT r.room_type
        FROM   bookings b
        JOIN   rooms    r ON b.room_number = r.room_number
        WHERE  b.booking_id = NEW.booking_id
    ) != 'Suite' THEN
        RAISE EXCEPTION
            'Concierge service logs are only allowed for Suite bookings (booking_id: %)',
            NEW.booking_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_concierge_suite_only
    BEFORE INSERT OR UPDATE ON concierge_service_logs
    FOR EACH ROW EXECUTE FUNCTION check_suite_booking();


-- ── BR-R03: Sync room availability when booking status changes ────────────────
--
-- State machine:
--   Booking Status  ->  Room Availability Status
--   --------------------------------------------
--   Pending         ->  Available
--   Confirmed       ->  Occupied
--   Checked-out     ->  Available
--   Cancelled       ->  Available

CREATE OR REPLACE FUNCTION resolve_room_status(p_booking_status TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN CASE p_booking_status
        WHEN 'Confirmed'   THEN 'Occupied'
        WHEN 'Checked-out' THEN 'Available'
        WHEN 'Cancelled'   THEN 'Available'
        WHEN 'Pending'     THEN 'Available'
        ELSE NULL
    END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

CREATE OR REPLACE FUNCTION trg_fn_sync_room_availability()
RETURNS TRIGGER AS $$
DECLARE
    v_new_room_status TEXT;
    v_old_room_status TEXT;
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.booking_status = NEW.booking_status THEN
        RETURN NEW;
    END IF;

    v_new_room_status := resolve_room_status(NEW.booking_status);
    IF v_new_room_status IS NULL THEN RETURN NEW; END IF;

    SELECT availability_status INTO v_old_room_status
    FROM   rooms WHERE room_number = NEW.room_number;

    IF v_old_room_status = v_new_room_status THEN RETURN NEW; END IF;

    -- Guard: never overwrite Maintenance via booking action
    IF v_old_room_status = 'Maintenance' AND NEW.booking_status = 'Confirmed' THEN
        RAISE EXCEPTION
            'Cannot confirm booking % — room % is under Maintenance.',
            NEW.booking_id, NEW.room_number;
    END IF;

    UPDATE rooms SET availability_status = v_new_room_status
    WHERE  room_number = NEW.room_number;

    INSERT INTO room_status_audit (
        booking_id, room_number,
        old_booking_status, new_booking_status,
        old_room_status,    new_room_status
    ) VALUES (
        NEW.booking_id, NEW.room_number,
        CASE TG_OP WHEN 'UPDATE' THEN OLD.booking_status ELSE NULL END,
        NEW.booking_status,
        v_old_room_status, v_new_room_status
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_room_availability
    AFTER INSERT OR UPDATE OF booking_status ON bookings
    FOR EACH ROW EXECUTE FUNCTION trg_fn_sync_room_availability();


CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings
ADD CONSTRAINT no_overlapping_bookings
EXCLUDE USING gist (
    room_number WITH =,
    daterange(check_in_date, check_out_date, '[)') WITH &&
)
WHERE (
    booking_status IN ('Pending', 'Confirmed')
);