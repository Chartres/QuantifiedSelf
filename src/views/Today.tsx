import { useState } from 'react';
import type { Entry } from '../domain/entries';
import { latestValue } from '../domain/entries';
import { todayISO } from '../domain/date';
import { Stepper } from '../components/Stepper';

type TodayProps = {
  entries: Entry[];
  /** Returns false when the entry could not be stored. */
  onSave: (entry: Entry) => boolean;
};

const ENERGY_LEVELS: { value: 1 | 2 | 3 | 4 | 5; label: string }[] = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
];

type FormValues = Required<Omit<Entry, 'date'>>;

/** The day's logged values where it has them, else the latest logged value, so Uložit never
 * replaces a stored value the user did not change. */
function formValuesFor(entries: Entry[], date: string): FormValues {
  const day = entries.find((e) => e.date === date);
  return {
    wallGapCm: day?.wallGapCm ?? (latestValue(entries, 'wallGapCm') as number | undefined) ?? 0,
    wallAngels: day?.wallAngels ?? (latestValue(entries, 'wallAngels') as number | undefined) ?? 0,
    hollowHoldSec:
      day?.hollowHoldSec ?? (latestValue(entries, 'hollowHoldSec') as number | undefined) ?? 0,
    wallHoldSec: day?.wallHoldSec ?? (latestValue(entries, 'wallHoldSec') as number | undefined) ?? 0,
    energy:
      day?.energy ?? (latestValue(entries, 'energy') as 1 | 2 | 3 | 4 | 5 | undefined) ?? 3,
  };
}

export function Today({ entries, onSave }: TodayProps) {
  const [date, setDate] = useState(todayISO());
  const [initial] = useState(() => formValuesFor(entries, date));

  const [wallGapCm, setWallGapCm] = useState(initial.wallGapCm);
  const [wallAngels, setWallAngels] = useState(initial.wallAngels);
  const [hollowHoldSec, setHollowHoldSec] = useState(initial.hollowHoldSec);
  const [wallHoldSec, setWallHoldSec] = useState(initial.wallHoldSec);
  const [energy, setEnergy] = useState<1 | 2 | 3 | 4 | 5>(initial.energy);
  const [saved, setSaved] = useState(false);

  const pickDate = (next: string) => {
    const v = formValuesFor(entries, next);
    setDate(next);
    setWallGapCm(v.wallGapCm);
    setWallAngels(v.wallAngels);
    setHollowHoldSec(v.hollowHoldSec);
    setWallHoldSec(v.wallHoldSec);
    setEnergy(v.energy);
  };

  const handleSave = () => {
    if (!onSave({ date, wallGapCm, wallAngels, hollowHoldSec, wallHoldSec, energy })) return;
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="view view--today">
      <h1 className="view__title">Dnes</h1>

      <label className="field">
        <span className="field__label">Datum</span>
        <input
          type="date"
          value={date}
          onChange={(e) => pickDate(e.target.value)}
          className="field__input"
        />
      </label>

      <Stepper
        label="Test u zdi (mezera)"
        value={wallGapCm}
        unit=" cm"
        step={0.5}
        onChange={setWallGapCm}
      />

      <Stepper label="Wall angels (opakování)" value={wallAngels} onChange={setWallAngels} />

      <Stepper
        label="Hollow hold (výdrž)"
        value={hollowHoldSec}
        unit=" s"
        step={5}
        onChange={setHollowHoldSec}
      />

      <Stepper
        label="Stoj u zdi (výdrž)"
        value={wallHoldSec}
        unit=" s"
        step={5}
        onChange={setWallHoldSec}
      />

      <div className="field">
        <span className="field__label">Energie</span>
        <div className="energy-picker" role="radiogroup" aria-label="Energie dnes">
          {ENERGY_LEVELS.map((level) => (
            <button
              key={level.value}
              type="button"
              role="radio"
              aria-checked={energy === level.value}
              className={`energy-picker__seg${energy === level.value ? ' energy-picker__seg--active' : ''}`}
              onClick={() => setEnergy(level.value)}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      <div className="save-bar">
        <button type="button" className="save-bar__btn" onClick={handleSave}>
          {saved ? 'Uloženo ✓' : 'Uložit'}
        </button>
      </div>
    </div>
  );
}
