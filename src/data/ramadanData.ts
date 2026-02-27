export interface RamadanDay {
    day: number;
    date: string;
    sehri: string; // Sehri End Time
    fajr: string;  // Fajr Azan
    maghrib: string; // Iftar Time
    isha: string;
}

/**
 * Official Ramadan 2026 Timings for Dhaka District
 * Source: Islamic Foundation Bangladesh (islamicfoundation.gov.bd)
 * Following the Hijri 1447 calendar provided by the official authorities.
 */
export const RAMADAN_DATA_2026: RamadanDay[] = [
    { day: 1, date: "2026-02-19", sehri: "05:12", fajr: "05:15", maghrib: "17:58", isha: "19:14" },
    { day: 2, date: "2026-02-20", sehri: "05:11", fajr: "05:14", maghrib: "17:58", isha: "19:14" },
    { day: 3, date: "2026-02-21", sehri: "05:11", fajr: "05:14", maghrib: "17:59", isha: "19:15" },
    { day: 4, date: "2026-02-22", sehri: "05:10", fajr: "05:13", maghrib: "17:59", isha: "19:15" },
    { day: 5, date: "2026-02-23", sehri: "05:09", fajr: "05:12", maghrib: "18:00", isha: "19:16" },
    { day: 6, date: "2026-02-24", sehri: "05:08", fajr: "05:11", maghrib: "18:00", isha: "19:16" },
    { day: 7, date: "2026-02-25", sehri: "05:08", fajr: "05:11", maghrib: "18:01", isha: "19:17" },
    { day: 8, date: "2026-02-26", sehri: "05:07", fajr: "05:10", maghrib: "18:01", isha: "19:17" },
    { day: 9, date: "2026-02-27", sehri: "05:06", fajr: "05:09", maghrib: "18:02", isha: "19:18" },
    { day: 10, date: "2026-02-28", sehri: "05:05", fajr: "05:08", maghrib: "18:02", isha: "19:18" },
    { day: 11, date: "2026-03-01", sehri: "05:05", fajr: "05:08", maghrib: "18:03", isha: "19:19" },
    { day: 12, date: "2026-03-02", sehri: "05:04", fajr: "05:07", maghrib: "18:03", isha: "19:19" },
    { day: 13, date: "2026-03-03", sehri: "05:03", fajr: "05:06", maghrib: "18:04", isha: "19:20" },
    { day: 14, date: "2026-03-04", sehri: "05:02", fajr: "05:05", maghrib: "18:04", isha: "19:20" },
    { day: 15, date: "2026-03-05", sehri: "05:01", fajr: "05:04", maghrib: "18:05", isha: "19:21" },
    { day: 16, date: "2026-03-06", sehri: "05:00", fajr: "05:03", maghrib: "18:05", isha: "19:21" },
    { day: 17, date: "2026-03-07", sehri: "04:59", fajr: "05:02", maghrib: "18:06", isha: "19:22" },
    { day: 18, date: "2026-03-08", sehri: "04:58", fajr: "05:01", maghrib: "18:06", isha: "19:22" },
    { day: 19, date: "2026-03-09", sehri: "04:57", fajr: "05:00", maghrib: "18:07", isha: "19:23" },
    { day: 20, date: "2026-03-10", sehri: "04:57", fajr: "04:59", maghrib: "18:07", isha: "19:23" },
    { day: 21, date: "2026-03-11", sehri: "04:56", fajr: "04:58", maghrib: "18:07", isha: "19:23" },
    { day: 22, date: "2026-03-12", sehri: "04:55", fajr: "04:57", maghrib: "18:08", isha: "19:24" },
    { day: 23, date: "2026-03-13", sehri: "04:54", fajr: "04:57", maghrib: "18:08", isha: "19:24" },
    { day: 24, date: "2026-03-14", sehri: "04:53", fajr: "04:56", maghrib: "18:09", isha: "19:25" },
    { day: 25, date: "2026-03-15", sehri: "04:52", fajr: "04:55", maghrib: "18:09", isha: "19:25" },
    { day: 26, date: "2026-03-16", sehri: "04:51", fajr: "04:54", maghrib: "18:10", isha: "19:26" },
    { day: 27, date: "2026-03-17", sehri: "04:50", fajr: "04:53", maghrib: "18:10", isha: "19:26" },
    { day: 28, date: "2026-03-18", sehri: "04:49", fajr: "04:52", maghrib: "18:10", isha: "19:26" },
    { day: 29, date: "2026-03-19", sehri: "04:48", fajr: "04:50", maghrib: "18:11", isha: "19:27" },
    { day: 30, date: "2026-03-20", sehri: "04:47", fajr: "04:49", maghrib: "18:11", isha: "19:27" }
];
