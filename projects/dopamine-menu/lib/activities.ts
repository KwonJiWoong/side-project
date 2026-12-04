/* 딴짓 목록 (data/activities.json을 빌드할 때 읽어 들임 — 활동은 JSON에서만 고친다) */
import data from '@/data/activities.json';

export const TIMES = [5, 15, 30] as const;
export type Time = (typeof TIMES)[number];
export type Place = 'home' | 'out';
export type PlaceFilter = 'all' | Place;

export interface Activity {
  id: string;
  time: Time;
  title: string;
  desc: string;
  category: string;
  place: Place;
}

export const PLACE_FILTERS: Record<PlaceFilter, string> = { all: '어디서든', home: '집 안에서', out: '밖에 나가서' };
export const PLACE_LABELS: Record<Place, string> = { home: '집 안에서', out: '밖에 나가서' };
export const CATEGORIES: Record<string, string> = data.categories;

const isTime = (v: unknown): v is Time => TIMES.includes(v as Time);

export const ACTIVITIES: Activity[] = data.activities
  .filter((a) => typeof a.id === 'string' && typeof a.title === 'string' && isTime(a.time))
  .map((a) => ({ ...a, time: a.time as Time, place: a.place === 'out' ? 'out' : 'home', desc: a.desc || '' }));

export const BY_ID: Record<string, Activity> = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));

export const categoryLabel = (key: string) => CATEGORIES[key] || '딴짓';

export const COUNTS = {
  total: ACTIVITIES.length,
  home: ACTIVITIES.filter((a) => a.place === 'home').length,
  out: ACTIVITIES.filter((a) => a.place === 'out').length,
  byTime: Object.fromEntries(TIMES.map((t) => [t, ACTIVITIES.filter((a) => a.time === t).length])) as Record<Time, number>
};
