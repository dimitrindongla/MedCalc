import { useContext } from 'react'
import { Link } from 'react-router'
import { Trash2 } from 'lucide-react'
import { calculatorPath, tools } from '../catalog/tools'
import { LocalData, useText } from '../preferences'
import { Button } from '../ui/controls'
import { PageAction } from '../ui/PageAction'
import { formatNumber } from './calculators/shared/numbers'

export function SettingsPage() {
  const t = useText()
  return (
    <div className="max-w-[524px] space-y-4 leading-5 md:space-y-5">
      <h1 className="text-3xl font-bold md:text-5xl">{t('Préférences', 'Preferences')}</h1>
      <p>{t('Personnalisez votre expérience MedCalc.', 'Personalize your MedCalc experience.')}</p>
      <PageAction primary to="/">
        {t('Calculateurs', 'Calculators')}
      </PageAction>
      <PageAction to="/favoris">{t('Favoris', 'Favorites')}</PageAction>
      <PageAction to="/historique">
        {t('Historique et confidentialité', 'History and privacy')}
      </PageAction>
      <PageAction to="/a-propos">{t('À propos', 'About')}</PageAction>
    </div>
  )
}
export function HistoryPage() {
  const t = useText()
  const { prefs, rows, clear, remove, toggleHistory } = useContext(LocalData)!
  const enabled = prefs.historyEnabled
  const locale = t('fr-FR', 'en-US')
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
  return (
    <div className="max-w-[524px] space-y-4 leading-5 md:space-y-5">
      <h1 className="text-3xl font-bold md:text-5xl">{t('Historique', 'History')}</h1>
      <p role="status">
        {!enabled ? (
          <>
            <span>{t('Historique désactivé par défaut.', 'History is off.')}</span>{' '}
            {t('Aucun calcul n’est enregistré.', 'No calculations are saved.')}
          </>
        ) : rows.length ? (
          t('Résultats enregistrés localement.', 'Results saved locally.')
        ) : (
          <>
            {t('Historique activé.', 'History is on.')}{' '}
            <span>{t('Aucun calcul enregistré.', 'No saved calculations.')}</span>
          </>
        )}
      </p>
      {rows.length > 0 && (
        <>
          <ol className="grid gap-3">
            {rows.map((row) => {
              const { title } = tools.find((tool) => tool.id === row.calculatorId)!
              const label = t(title.fr, title.en)
              const timestamp = date.format(new Date(row.date))
              return (
                <li
                  key={row.id}
                  className="flex min-h-[92px] items-center gap-3 rounded-xl border border-current px-4 py-3"
                >
                  <Link
                    className="min-w-0 flex-1 hover:underline"
                    to={calculatorPath(row.calculatorId)}
                  >
                    <span className="block break-words text-xl font-semibold">
                      {label} ·{' '}
                      {formatNumber(row.value, locale, row.calculatorId === 'unites' ? 6 : 2)}{' '}
                      {row.unit}
                    </span>
                    <span className="mt-1 block text-sm">
                      {t('Ouvrir le calcul', 'Open calculation')}
                    </span>
                    <time
                      className={rows.length > 1 ? 'block text-xs' : 'sr-only'}
                      dateTime={row.date}
                    >
                      {timestamp}
                    </time>
                  </Link>
                  <Button
                    aria-label={t('Supprimer', 'Delete') + ' ' + label + ' ' + timestamp}
                    onClick={() => remove(row.id)}
                  >
                    <Trash2 aria-hidden size={18} />
                  </Button>
                </li>
              )
            })}
          </ol>
          <PageAction
            onClick={() => {
              if (
                window.confirm(
                  t('Effacer définitivement tout l’historique ?', 'Permanently clear all history?'),
                )
              )
                clear()
            }}
          >
            {t('Effacer l’historique', 'Clear history')}
          </PageAction>
        </>
      )}
      <label
        className={
          'relative flex min-h-12 w-full max-w-[352px] cursor-pointer items-center justify-center rounded-lg text-sm font-semibold has-focus-visible:outline-2 dark:has-focus-visible:outline-paper has-focus-visible:outline-offset-2 ' +
          (enabled ? 'border hover:bg-brand/20' : 'bg-brand text-navy hover:bg-brand/85')
        }
      >
        <input
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          type="checkbox"
          role="switch"
          aria-label={
            enabled
              ? t('Désactiver l’historique', 'Disable history')
              : t('Activer l’historique', 'Enable history')
          }
          aria-describedby="history-note"
          checked={enabled}
          onChange={toggleHistory}
        />
        {enabled
          ? t('Désactiver l’historique', 'Disable history')
          : t('Activer l’historique', 'Enable history')}
      </label>
      {enabled && !rows.length && (
        <PageAction primary to="/">
          {t('Faire un calcul', 'Start a calculation')}
        </PageAction>
      )}
      <PageAction to="/">{t('Tous les calculateurs', 'All calculators')}</PageAction>
      <p id="history-note" className={rows.length ? 'max-w-[352px] text-sm' : 'sr-only'}>
        {enabled
          ? t(
              'La désactivation efface tous les résultats.',
              'Turning history off deletes all results.',
            )
          : t(
              'Seuls les 50 derniers résultats restent dans ce navigateur, sans les valeurs saisies.',
              'Only the last 50 results stay in this browser, without the inputs.',
            )}
      </p>
    </div>
  )
}
