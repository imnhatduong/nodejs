import { faker } from "@faker-js/faker";
import pg from "pg";
import * as dotenv from "dotenv";

dotenv.config({
  path: "./.env",
});

const { Pool } = pg;

// DB connection
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME || "hotel",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASS || "postgres",
});

// Constants
const ROOM_TYPES = ["Single", "Double", "Suite"];
const ROOM_TYPE_WEIGHTS = [0.45, 0.35, 0.2];

// Occupied should be derived from Confirmed bookings.
const AVAILABILITY = ["Available", "Maintenance"];
const AVAIL_WEIGHTS = [0.95, 0.05];

const BOOKING_STATUSES = ["Pending", "Confirmed", "Checked-out", "Cancelled"];
const BOOKING_WEIGHTS = [0.1, 0.3, 0.5, 0.1];

const HK_SERVICE_TYPES = ["Cleaning", "Towel Change", "Maintenance"];
const HK_STATUSES = ["Pending", "In Progress", "Completed"];

const CONCIERGE_SERVICES = [
  "Airport pickup",
  "Restaurant reservation",
  "Spa appointment",
  "Tour booking",
  "Car rental arrangement",
  "Flower arrangement",
  "Business center access",
  "Laundry express service",
];

const NATIONALITIES = [
  "Vietnamese",
  "American",
  "French",
  "Japanese",
  "German",
  "British",
  "Australian",
  "Canadian",
  "Korean",
  "Singaporean",
];

const PRICE_MAP = {
  Single: [50, 120],
  Double: [100, 200],
  Suite: [250, 600],
};

const TARGET_GUESTS = 200;
const TARGET_ROOMS = 60; // 6 floors × 10 units
const TARGET_STAFF = 40;
const TARGET_BOOKINGS = 1000;

// Helpers

/** Weighted random pick from an array */
function weightedRandom(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

/** Random integer in [min, max] inclusive */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Random element from array */
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Random Date object between (now - startDaysAgo) and (now - startDaysAgo + spanDays) */
function randDate(startDaysAgo = 730, spanDays = 365) {
  const base = Date.now() - startDaysAgo * 86_400_000;
  return new Date(base + randInt(0, spanDays) * 86_400_000);
}

/** Format Date as YYYY-MM-DD string */
function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

function isActiveBooking(status) {
  return status === "Pending" || status === "Confirmed";
}

function overlaps(startA, endA, startB, endB) {
  // Same logic as PostgreSQL daterange(..., '[)') overlap
  return startA < endB && startB < endA;
}

async function batchInsert(client, table, columns, rows, types) {
  if (rows.length === 0) return;

  const colList = columns.join(", ");
  const unnestArgs = columns
    .map((_, i) => `$${i + 1}::${types[i]}[]`)
    .join(", ");

  const sql = `
    INSERT INTO ${table} (${colList})
    SELECT * FROM unnest(${unnestArgs})
  `;

  const colArrays = columns.map((_, ci) => rows.map((r) => r[ci]));
  await client.query(sql, colArrays);
}

async function batchInsertReturning(
  client,
  table,
  columns,
  rows,
  types,
  returning,
) {
  if (rows.length === 0) return [];

  const colList = columns.join(", ");
  const unnestArgs = columns
    .map((_, i) => `$${i + 1}::${types[i]}[]`)
    .join(", ");

  const sql = `
    INSERT INTO ${table} (${colList})
    SELECT * FROM unnest(${unnestArgs})
    RETURNING ${returning}
  `;

  const colArrays = columns.map((_, ci) => rows.map((r) => r[ci]));
  const result = await client.query(sql, colArrays);

  return result.rows;
}

// Soft delete demo
async function seedSoftDeletes(client) {
  console.log("\nSeeding soft deletes (demo subset)…");

  const g = await client.query(`
    UPDATE guests SET deleted_at = NOW()
    WHERE guest_id IN (
      SELECT g.guest_id
      FROM guests g
      WHERE g.deleted_at IS NULL
        AND NOT EXISTS (
          SELECT 1
          FROM bookings b
          WHERE b.guest_id = g.guest_id
            AND b.booking_status IN ('Pending', 'Confirmed')
        )
      LIMIT 5
    )
  `);

  console.log(`  → ${g.rowCount} guests soft-deleted`);

  const r = await client.query(`
    UPDATE rooms SET deleted_at = NOW()
    WHERE room_number IN (
      SELECT r.room_number
      FROM rooms r
      WHERE r.deleted_at IS NULL
        AND r.availability_status != 'Occupied'
        AND NOT EXISTS (
          SELECT 1
          FROM bookings b
          WHERE b.room_number = r.room_number
            AND b.booking_status IN ('Pending', 'Confirmed')
        )
      LIMIT 3
    )
  `);

  console.log(`  → ${r.rowCount} rooms soft-deleted`);
}

// Main seed
async function seed() {
  const client = await pool.connect();
  console.log(`Connected to database: ${process.env.DB_NAME || "hotel"}`);

  try {
    await client.query("BEGIN");

    // 1. GUESTS
    console.log(`Seeding ${TARGET_GUESTS} guests…`);

    const emailsSeen = new Set();
    const guestRows = [];

    while (guestRows.length < TARGET_GUESTS) {
      const email = faker.internet.email().toLowerCase();

      if (emailsSeen.has(email)) continue;

      emailsSeen.add(email);
      guestRows.push([faker.person.fullName(), pick(NATIONALITIES), email]);
    }

    const insertedGuests = await batchInsertReturning(
      client,
      "guests",
      ["full_name", "nationality", "email"],
      guestRows,
      ["text", "text", "text"],
      "guest_id",
    );

    const guestIds = insertedGuests.map((r) => r.guest_id);
    console.log(`  → ${guestIds.length} guests inserted`);

    // 2. ROOMS
    console.log(`Seeding ${TARGET_ROOMS} rooms…`);

    const roomRows = [];

    for (let floor = 1; floor <= 6; floor++) {
      for (let unit = 1; unit <= 10; unit++) {
        const roomType = weightedRandom(ROOM_TYPES, ROOM_TYPE_WEIGHTS);
        const [lo, hi] = PRICE_MAP[roomType];

        const price = Math.round((Math.random() * (hi - lo) + lo) * 100) / 100;

        const availability = weightedRandom(AVAILABILITY, AVAIL_WEIGHTS);

        roomRows.push([
          `${floor}${String(unit).padStart(2, "0")}`,
          roomType,
          price,
          availability,
        ]);
      }
    }

    await batchInsert(
      client,
      "rooms",
      ["room_number", "room_type", "price_per_night", "availability_status"],
      roomRows,
      ["text", "text", "numeric", "text"],
    );

    const allRooms = (
      await client.query(`
        SELECT room_number, room_type, availability_status
        FROM rooms
      `)
    ).rows;

    const roomIds = allRooms.map((r) => r.room_number);

    const bookableRoomIds = allRooms
      .filter((r) => r.availability_status !== "Maintenance")
      .map((r) => r.room_number);

    const suiteRooms = new Set(
      allRooms.filter((r) => r.room_type === "Suite").map((r) => r.room_number),
    );

    console.log(
      `  → ${roomIds.length} rooms inserted (${suiteRooms.size} suites, ${bookableRoomIds.length} bookable)`,
    );

    // 3. STAFF
    console.log(`Seeding ${TARGET_STAFF} staff…`);

    const rolePool = [
      ...Array(8).fill("Receptionist"),
      ...Array(25).fill("Housekeeper"),
      ...Array(7).fill("Concierge"),
    ];

    for (let i = rolePool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rolePool[i], rolePool[j]] = [rolePool[j], rolePool[i]];
    }

    const staffRows = rolePool
      .slice(0, TARGET_STAFF)
      .map((role) => [faker.person.fullName(), role]);

    const insertedStaff = await batchInsertReturning(
      client,
      "staff",
      ["full_name", "role"],
      staffRows,
      ["text", "text"],
      "staff_id, role",
    );

    const staffIds = insertedStaff.map((r) => r.staff_id);

    const hkStaffIds = insertedStaff
      .filter((r) => r.role === "Housekeeper")
      .map((r) => r.staff_id);

    console.log(`  → ${staffIds.length} staff inserted`);

    // 4. BOOKINGS
    console.log(`Seeding ${TARGET_BOOKINGS} bookings…`);

    const bookingRows = [];
    const activeRangesByRoom = new Map();

    function canBookRoom(roomNumber, checkIn, checkOut, status) {
      if (!isActiveBooking(status)) return true;

      const ranges = activeRangesByRoom.get(roomNumber) || [];

      return !ranges.some(([existingIn, existingOut]) =>
        overlaps(checkIn, checkOut, existingIn, existingOut),
      );
    }

    function rememberBookingRange(roomNumber, checkIn, checkOut, status) {
      if (!isActiveBooking(status)) return;

      if (!activeRangesByRoom.has(roomNumber)) {
        activeRangesByRoom.set(roomNumber, []);
      }

      activeRangesByRoom.get(roomNumber).push([checkIn, checkOut]);
    }

    let attempts = 0;
    const MAX_ATTEMPTS = TARGET_BOOKINGS * 100;

    while (bookingRows.length < TARGET_BOOKINGS && attempts < MAX_ATTEMPTS) {
      attempts++;

      const checkIn = randDate(730, 600);
      const nights = randInt(1, 14);
      const checkOut = new Date(checkIn.getTime() + nights * 86_400_000);
      const status = weightedRandom(BOOKING_STATUSES, BOOKING_WEIGHTS);

      const roomPool = isActiveBooking(status) ? bookableRoomIds : roomIds;
      const roomPick = pick(roomPool);

      if (!canBookRoom(roomPick, checkIn, checkOut, status)) {
        continue;
      }

      bookingRows.push([
        pick(guestIds),
        roomPick,
        toDateStr(checkIn),
        toDateStr(checkOut),
        status,
      ]);

      rememberBookingRange(roomPick, checkIn, checkOut, status);
    }

    if (bookingRows.length < TARGET_BOOKINGS) {
      throw new Error(
        `Could only generate ${bookingRows.length}/${TARGET_BOOKINGS} non-overlapping bookings`,
      );
    }

    const insertedBookings = await batchInsertReturning(
      client,
      "bookings",
      [
        "guest_id",
        "room_number",
        "check_in_date",
        "check_out_date",
        "booking_status",
      ],
      bookingRows,
      ["int", "text", "date", "date", "text"],
      "booking_id, room_number",
    );

    const bookingIds = insertedBookings.map((r) => r.booking_id);

    const suiteBookingIds = insertedBookings
      .filter((r) => suiteRooms.has(r.room_number))
      .map((r) => r.booking_id);

    console.log(
      `  → ${bookingIds.length} bookings inserted (${suiteBookingIds.length} suite bookings)`,
    );

    // 5. HOUSEKEEPING_REQUESTS
    const hkRows = [];
    const hkPool = hkStaffIds.length > 0 ? hkStaffIds : staffIds;

    for (const bid of bookingIds) {
      const n = randInt(0, 4);

      for (let i = 0; i < n; i++) {
        const dt = new Date(
          Date.now() -
            randInt(0, 500) * 86_400_000 -
            randInt(0, 23) * 3_600_000,
        );

        hkRows.push([
          bid,
          pick(hkPool),
          pick(HK_SERVICE_TYPES),
          dt.toISOString(),
          pick(HK_STATUSES),
        ]);
      }
    }

    console.log(`Seeding ${hkRows.length} housekeeping requests…`);

    await batchInsert(
      client,
      "housekeeping_requests",
      [
        "booking_id",
        "staff_id",
        "service_type",
        "requested_datetime",
        "completion_status",
      ],
      hkRows,
      ["int", "int", "text", "timestamptz", "text"],
    );

    console.log(`  → ${hkRows.length} housekeeping requests inserted`);

    // 6. CONCIERGE_SERVICE_LOGS
    const conciergeRows = [];

    for (const bid of suiteBookingIds) {
      const n = randInt(1, 5);

      for (let i = 0; i < n; i++) {
        const dt = new Date(
          Date.now() -
            randInt(0, 400) * 86_400_000 -
            randInt(0, 23) * 3_600_000,
        );

        conciergeRows.push([
          bid,
          pick(CONCIERGE_SERVICES),
          dt.toISOString(),
          pick(["Pending", "Completed", "Cancelled"]),
        ]);
      }
    }

    console.log(`Seeding ${conciergeRows.length} concierge service logs…`);

    await batchInsert(
      client,
      "concierge_service_logs",
      ["booking_id", "service_description", "requested_datetime", "status"],
      conciergeRows,
      ["int", "text", "timestamptz", "text"],
    );

    console.log(`  → ${conciergeRows.length} concierge logs inserted`);

    await client.query("COMMIT");

    await seedSoftDeletes(client);

    console.log("\nSeed complete");

    const tables = [
      "guests",
      "rooms",
      "staff",
      "bookings",
      "housekeeping_requests",
      "concierge_service_logs",
    ];

    for (const tbl of tables) {
      const { rows } = await client.query(`SELECT COUNT(*) AS n FROM ${tbl}`);
      console.log(`  ${tbl.padEnd(30)} ${String(rows[0].n).padStart(6)} rows`);
    }
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Seed failed — transaction rolled back");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
