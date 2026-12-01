import { SETTINGS } from '../domain/constants.js';
import { card, sectionTitle, stack } from '../styles/ui.js';
import ChoiceGroup from './ChoiceGroup.jsx';
import Toggle from './Toggle.jsx';

/**
 * Étape 2 « Réglages » (UC-02). Les réglages sont lus dans SETTINGS (domain/constants.js) :
 * un réglage ajouté là-bas apparaît ici automatiquement.
 * Les nombres de questions supérieurs au nombre disponible sont désactivés, sauf « Toutes ».
 */
export default function QuizSettings({ settings, onChange, available }) {
  const isDisabled = (key) => (value) => key === 'questionCount' && value > available;

  return (
    <section className={stack} aria-labelledby="etape-reglages">
      <h2 id="etape-reglages" className={sectionTitle}>
        <span className="text-accent-strong">②</span> Réglages
      </h2>
      <div className={`${card} flex flex-col gap-4`}>
        {SETTINGS.map((setting) =>
          setting.type === 'toggle' ? (
            <Toggle
              key={setting.key}
              id={`setting-${setting.key}`}
              label={setting.label}
              checked={settings[setting.key]}
              onChange={(value) => onChange({ [setting.key]: value })}
              onText={setting.options.find((o) => o.value === true).label}
              offText={setting.options.find((o) => o.value === false).label}
            />
          ) : (
            <ChoiceGroup
              key={setting.key}
              name={`setting-${setting.key}`}
              legend={setting.label}
              options={setting.options}
              value={settings[setting.key]}
              onChange={(value) => onChange({ [setting.key]: value })}
              isDisabled={isDisabled(setting.key)}
            />
          ),
        )}
      </div>
    </section>
  );
}
