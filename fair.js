/* VETRES — วันงาน: แก้วันที่ที่นี่ที่เดียว ใช้ทั้งหน้าแรกและ dashboard */
const FAIR = { name: 'เกษตรแฟร์', start: '2027-01-30', end: '2027-02-06' }; // 30 ม.ค. – 6 ก.พ. 2570

// วันนี้อยู่ตรงไหนของงาน (เวลาไทย): toStart = อีกกี่วันเริ่ม, toEnd = อีกกี่วันจบ, total = งานกี่วัน, n = วันที่เท่าไรของงาน
FAIR.now = (t = Date.now()) => {
    const d = s => Date.parse(s + 'T00:00:00Z') / 864e5, today = Math.floor((t + 7 * 3600e3) / 864e5), a = d(FAIR.start), b = d(FAIR.end);
    return { toStart: a - today, toEnd: b - today, total: b - a + 1, n: today - a + 1, phase: today < a ? 'before' : today > b ? 'after' : 'on' };
};
