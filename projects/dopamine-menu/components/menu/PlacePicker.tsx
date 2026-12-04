'use client';

import { PLACE_FILTERS, type PlaceFilter } from '@/lib/activities';

/* 어디서 할까요? (라디오 3개) */
export default function PlacePicker({ value, onChange }: { value: PlaceFilter; onChange: (p: PlaceFilter) => void }) {
  return (
    <fieldset className="place">
      <legend className="place__legend">어디서 할까요?</legend>
      <div className="place__opts">
        {(Object.keys(PLACE_FILTERS) as PlaceFilter[]).map((key) => (
          <label key={key} className="place__opt">
            <input className="place__input" type="radio" name="place" value={key} checked={value === key} onChange={() => onChange(key)} />
            <span className="place__text">{PLACE_FILTERS[key]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
