import type * as Database from 'better-sqlite3';

function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

const rng = mulberry32(42);

function randomNormal(mean: number, std: number): number {
  let u1 = 0, u2 = 0;
  while (u1 === 0) u1 = rng();
  while (u2 === 0) u2 = rng();
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z * std + mean;
}

function randomInteger(min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickRandom<T>(array: T[]): T {
  return array[Math.floor(rng() * array.length)];
}

function randomTimeOnDay(dateStr: string): string {
  const d = new Date(dateStr);
  const hr = Math.floor(rng() * 24);
  const min = Math.floor(rng() * 60);
  const sec = Math.floor(rng() * 60);
  d.setUTCHours(hr, min, sec, 0);
  return d.toISOString();
}

function randomTransitTimeOnDay(dateStr: string): string {
  const d = new Date(dateStr);
  const hr = Math.floor(rng() * 16) + 6;
  const min = Math.floor(rng() * 60);
  const sec = Math.floor(rng() * 60);
  d.setUTCHours(hr, min, sec, 0);
  return d.toISOString();
}

export function runSeed(db: Database.Database): void {
  const START_DATE = new Date('2026-06-25T00:00:00Z');
  const DAYS = 7;

  const routes = ["22 Clark", "42 Cermak", "8 Halsted", "36 Broadway", "77 Belmont"];
  const transitStops = ["State & Madison", "Michigan & Chicago", "Clark & Division", "Belmont & Sheffield", "Western & Addison", "Roosevelt & Wabash", "Fullerton & Halsted"];
  const facilities = ["Cherry Pharmacy", "South Shore Clinic", "Hyde Park Medical", "Bronzeville Health Center", "Jackson Park Hospital", "Woodlawn Family Practice"];
  const stations = ["Station A - Near South", "Station B - Loop", "Station C - Hyde Park", "Station D - Logan Square"];
  const envMetrics = ["AQI", "PM2.5", "PM10", "noise_db"];
  const programs = ["Weekend Cleanup", "Youth Soccer League", "Senior Art Workshop", "Community Garden Workday", "Food Pantry Distribution", "Block Watch Meeting"];
  const reportTypes = ["Noise Complaint", "Pothole", "Graffiti", "Streetlight Out", "Illegal Dumping"];

  const insertTransit = db.prepare(`
    INSERT INTO transit_observations (observed_at, source_name, ward_id, value_numeric, route_id, delay_minutes, vehicle_id, stop_name)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertEnv = db.prepare(`
    INSERT INTO environment_observations (observed_at, source_name, ward_id, value_numeric, metric_type, metric_value, station_name)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertHealth = db.prepare(`
    INSERT INTO healthcare_observations (observed_at, source_name, ward_id, value_numeric, facility_name, facility_type, wait_time_minutes, service_available)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertComm = db.prepare(`
    INSERT INTO community_observations (observed_at, source_name, ward_id, value_numeric, program_name, category, participant_count, capacity, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertReport = db.prepare(`
    INSERT INTO reports_observations (observed_at, source_name, ward_id, value_numeric, report_type, status, resolution_hours, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPref = db.prepare(`
    INSERT INTO user_preferences (home_ward, commute_corridor, household_signals, created_at)
    VALUES (?, ?, ?, ?)
  `);

  const seedAll = db.transaction(() => {
    insertPref.run('5', '22 Clark', '["has_children"]', START_DATE.toISOString());

    for (let day = 0; day < DAYS; day++) {
      const currentDate = new Date(START_DATE);
      currentDate.setUTCDate(currentDate.getUTCDate() + day);
      const dateStr = currentDate.toISOString().split('T')[0] + 'T00:00:00Z';

      // 1. Transit
      let route22Count = 0;
      for (let i = 0; i < 30; i++) {
        const time = randomTransitTimeOnDay(dateStr);
        let route = pickRandom(routes);
        if (i >= 22 && route22Count < 8) {
          route = "22 Clark";
        }
        if (route === "22 Clark") route22Count++;

        let delay = randomNormal(2, 3);
        if (route === "22 Clark" && day >= 3 && day <= 5) {
          delay += (day - 2) * 5;
        }
        delay = Math.max(0, delay);

        insertTransit.run(
          time,
          'CTA Bus Tracker',
          randomInteger(1, 50),
          delay,
          route,
          delay,
          `BUS-${randomInteger(1000, 9999)}`,
          pickRandom(transitStops)
        );
      }

      // 2. Environment
      for (let i = 0; i < 25; i++) {
        const time = randomTimeOnDay(dateStr);
        let metric = pickRandom(envMetrics);
        let val = 0;
        let ward = randomInteger(1, 50);

        // Guarantee AQI spike on day 5 (index 4)
        if (day === 4 && i < 5) {
          metric = "AQI";
          ward = [3, 5, 7, 12, 20][i];
        }

        if (metric === "AQI") {
          val = randomNormal(45, 8);
          if (day === 4 && [3, 5, 7, 12, 20].includes(ward)) {
            val = randomNormal(95, 10);
          }
        } else if (metric === "PM2.5") {
          val = randomNormal(12, 3);
        } else if (metric === "PM10") {
          val = randomNormal(25, 5);
        } else if (metric === "noise_db") {
          val = randomNormal(65, 10);
        }

        insertEnv.run(
          time,
          'EPA AirNow',
          ward,
          val,
          metric,
          val,
          pickRandom(stations)
        );
      }

      // 3. Healthcare
      for (let i = 0; i < 20; i++) {
        const time = randomTimeOnDay(dateStr);
        const facility = pickRandom(facilities);
        let wait = randomNormal(12, 4);
        
        let facType = "Clinic";
        if (facility.includes("Pharmacy")) facType = "Pharmacy";
        else if (facility.includes("Hospital")) facType = "Hospital";

        if (facility === 'Cherry Pharmacy') {
          wait += day * 8;
        }
        wait = Math.max(0, wait);

        insertHealth.run(
          time,
          facility === 'Cherry Pharmacy' ? 'Pharmacy Wait Times' : 'City Health Dept',
          randomInteger(1, 50),
          wait,
          facility,
          facType,
          wait,
          rng() > 0.1 ? 1 : 0
        );
      }

      // 4. Community
      for (let i = 0; i < 15; i++) {
        const time = randomTimeOnDay(dateStr);
        const part = randomInteger(15, 45);
        const cap = randomInteger(50, 60);
        const prog = pickRandom(programs);
        const stat = rng() > 0.8 ? "Completed" : "Active";
        
        let cat = "Meeting";
        if (prog.includes("Cleanup")) cat = "Cleanup";
        else if (prog.includes("Soccer")) cat = "Sports";
        else if (prog.includes("Workshop")) cat = "Workshop";
        else if (prog.includes("Pantry")) cat = "Distribution";

        insertComm.run(
          time,
          'Community Board',
          randomInteger(1, 50),
          part,
          prog,
          cat,
          part,
          cap,
          stat
        );
      }

      // 5. Reports
      for (let i = 0; i < 10; i++) {
        const time = randomTimeOnDay(dateStr);
        const type = pickRandom(reportTypes);
        const resTime = Math.max(0, randomNormal(48, 24));
        const r = rng();
        const stat = r < 0.6 ? "Resolved" : (r < 0.85 ? "In Progress" : "Open");

        insertReport.run(
          time,
          '311 Reports',
          randomInteger(1, 50),
          resTime,
          type,
          stat,
          stat === "Resolved" ? resTime : 0,
          `Report for ${type}`
        );
      }
    }

    db.exec(`
      INSERT INTO planner_aggregates (ward_id, domain, metric_name, avg_value, sample_count, computed_at)
      SELECT ward_id, 'transit', 'avg_delay_minutes', AVG(delay_minutes), COUNT(*), datetime('now') FROM transit_observations GROUP BY ward_id
      UNION ALL
      SELECT ward_id, 'environment', 'avg_aqi', AVG(metric_value), COUNT(*), datetime('now') FROM environment_observations WHERE metric_type = 'AQI' GROUP BY ward_id
      UNION ALL
      SELECT ward_id, 'healthcare', 'avg_wait_minutes', AVG(wait_time_minutes), COUNT(*), datetime('now') FROM healthcare_observations GROUP BY ward_id
      UNION ALL
      SELECT ward_id, 'community', 'avg_participants', AVG(participant_count), COUNT(*), datetime('now') FROM community_observations GROUP BY ward_id
      UNION ALL
      SELECT ward_id, 'reports', 'avg_resolution_hours', AVG(resolution_hours), COUNT(*), datetime('now') FROM reports_observations GROUP BY ward_id
    `);
  });

  seedAll();
}
