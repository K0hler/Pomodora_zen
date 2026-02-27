import {
  formatTime,
  formatTimeAccessible,
  msToSeconds,
  msToMinutes,
  minutesToMs,
  getISODate,
  getYesterdayISO,
  getLocalISODaysAgo,
  isWithinLast7Days,
} from '../time';

describe('formatTime', () => {
  it('formats 25 minutes correctly', () => {
    expect(formatTime(25 * 60 * 1000)).toBe('25:00');
  });

  it('formats 1 second correctly', () => {
    expect(formatTime(1000)).toBe('00:01');
  });

  it('formats 0 ms as 00:00', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('clamps negative values to 00:00', () => {
    expect(formatTime(-5000)).toBe('00:00');
  });

  it('formats 59:59 correctly', () => {
    expect(formatTime(59 * 60000 + 59 * 1000)).toBe('59:59');
  });

  it('pads single-digit minutes and seconds', () => {
    expect(formatTime(5 * 60000 + 3000)).toBe('05:03');
  });
});

describe('formatTimeAccessible', () => {
  it('returns minutes only when seconds is 0', () => {
    expect(formatTimeAccessible(5 * 60000)).toBe('5 minutes remaining');
  });

  it('returns singular minute', () => {
    expect(formatTimeAccessible(60000)).toBe('1 minute remaining');
  });

  it('includes seconds when non-zero', () => {
    expect(formatTimeAccessible(2 * 60000 + 30000)).toBe('2 minutes 30 seconds remaining');
  });

  it('handles singular second', () => {
    expect(formatTimeAccessible(60000 + 1000)).toBe('1 minute 1 second remaining');
  });

  it('handles 0 ms', () => {
    expect(formatTimeAccessible(0)).toBe('0 minutes remaining');
  });
});

describe('msToSeconds', () => {
  it('floors to nearest second', () => {
    expect(msToSeconds(1500)).toBe(1);
    expect(msToSeconds(999)).toBe(0);
    expect(msToSeconds(2000)).toBe(2);
  });
});

describe('msToMinutes', () => {
  it('rounds to nearest minute', () => {
    expect(msToMinutes(60000)).toBe(1);
    expect(msToMinutes(90000)).toBe(2); // rounds up
    expect(msToMinutes(89999)).toBe(1); // rounds down
  });
});

describe('minutesToMs', () => {
  it('converts minutes to milliseconds', () => {
    expect(minutesToMs(25)).toBe(1500000);
    expect(minutesToMs(0)).toBe(0);
    expect(minutesToMs(1)).toBe(60000);
  });
});

describe('getISODate', () => {
  it('returns local date in YYYY-MM-DD format', () => {
    const d = new Date(2025, 0, 15); // Jan 15, 2025 local
    expect(getISODate(d)).toBe('2025-01-15');
  });

  it('pads single-digit month and day', () => {
    const d = new Date(2025, 2, 5); // Mar 5, 2025 local
    expect(getISODate(d)).toBe('2025-03-05');
  });

  it('uses local time, not UTC', () => {
    // Create a date at 11:30 PM on Jan 15 local time
    const d = new Date(2025, 0, 15, 23, 30, 0);
    expect(getISODate(d)).toBe('2025-01-15');
  });

  it('returns today when no argument', () => {
    const now = new Date();
    const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    expect(getISODate()).toBe(expected);
  });
});

describe('getYesterdayISO', () => {
  it('returns yesterday in YYYY-MM-DD format', () => {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const expected = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    expect(getYesterdayISO()).toBe(expected);
  });
});

describe('getLocalISODaysAgo', () => {
  it('returns today for 0 days ago', () => {
    expect(getLocalISODaysAgo(0)).toBe(getISODate());
  });

  it('returns yesterday for 1 day ago', () => {
    expect(getLocalISODaysAgo(1)).toBe(getYesterdayISO());
  });

  it('returns correct date for 7 days ago', () => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    expect(getLocalISODaysAgo(7)).toBe(getISODate(d));
  });
});

describe('isWithinLast7Days', () => {
  it('returns true for today', () => {
    expect(isWithinLast7Days(getISODate())).toBe(true);
  });

  it('returns true for 6 days ago', () => {
    expect(isWithinLast7Days(getLocalISODaysAgo(6))).toBe(true);
  });

  it('returns true for 7 days ago (boundary)', () => {
    expect(isWithinLast7Days(getLocalISODaysAgo(7))).toBe(true);
  });

  it('returns false for 8 days ago', () => {
    expect(isWithinLast7Days(getLocalISODaysAgo(8))).toBe(false);
  });

  it('returns true for yesterday', () => {
    expect(isWithinLast7Days(getYesterdayISO())).toBe(true);
  });
});
