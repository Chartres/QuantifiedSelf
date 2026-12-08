import { useState } from 'react';
import { TabBar, type TabId } from './components/TabBar';
import { Today } from './views/Today';
import { Trends } from './views/Trends';
import { Exercises } from './views/Exercises';
import { Photos } from './views/Photos';
import type { Entry } from './domain/entries';
import { upsertEntry } from './domain/entries';
import { loadState, saveState } from './domain/storage';

const LOAD_NOTICE = {
  kept:
    'Uložené záznamy nešly celé přečíst. Původní data zůstala odložená v prohlížeči (klíč telo:v1:corrupt:…), nic se nepřepsalo.',
  unreadable:
    'Uložené záznamy nejde přečíst ani odložit. Aplikace je nepřepíše, ale nové záznamy se zatím neuloží.',
};
const SAVE_FAILED =
  'Uložení se nepovedlo (úložiště prohlížeče je plné nebo nedostupné). Záznam zmizí po zavření stránky.';

export default function App() {
  const [tab, setTab] = useState<TabId>('dnes');
  const [initial] = useState(loadState);
  const [entries, setEntries] = useState<Entry[]>(initial.entries);
  const [notice, setNotice] = useState(initial.problem ? LOAD_NOTICE[initial.problem] : '');

  const handleSave = (entry: Entry) => {
    const next = upsertEntry(entries, entry);
    setEntries(next);
    const ok = saveState({ entries: next });
    // A good save clears an earlier save failure, not the load notice.
    setNotice((n) => (ok ? (n === SAVE_FAILED ? '' : n) : SAVE_FAILED));
    return ok;
  };

  return (
    <div className="app">
      <main className="app__content">
        {notice && (
          <p className="notice" role="alert">
            {notice}
          </p>
        )}
        {tab === 'dnes' && <Today entries={entries} onSave={handleSave} />}
        {tab === 'trendy' && <Trends entries={entries} />}
        {tab === 'cviceni' && <Exercises />}
        {tab === 'fotky' && <Photos />}
      </main>
      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}
