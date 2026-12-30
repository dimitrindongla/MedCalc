import { PageAction } from '../ui/PageAction'

import { Button } from '../ui/controls'
import { useContext, useState } from 'react'
import { LocalData, useText } from '../preferences'
import { CalculatorCard } from './CalculatorCard'
import { SearchInput } from './SearchInput'
import { searchCalculators } from './tools'

export function CalculatorList({ compact, favorites }: { compact: boolean; favorites: boolean }) {
  const t = useText()
  const [query, setQuery] = useState('')
  const matches = searchCalculators(query)
  const data = useContext(LocalData)
  const list = favorites ? matches.filter((tool) => data?.ids.includes(tool.id)) : matches
  return (
    <>
      {!compact && !favorites && (
        <>
          <h1 className="text-3xl font-bold md:w-max md:max-w-[calc(100vw-6rem)] md:text-5xl">
            {query
              ? t('Rechercher un calculateur', 'Find a calculator')
              : t('Vos outils de calcul', 'Your calculation tools')}
          </h1>
          <p className={query ? 'sr-only' : 'my-4'}>
            {query
              ? t('Recherche instantanée', 'Instant search')
              : t('Six calculateurs médicaux', 'Six medical calculators')}
          </p>
        </>
      )}
      {!favorites && <SearchInput inline={!compact && !!query} value={query} onChange={setQuery} />}
      {favorites && list.length > 0 && (
        <p className="leading-5">{t('Retrouvez vos outils favoris.', 'Your favorite tools.')}</p>
      )}
      <p role="status" className={list.length ? 'sr-only' : 'my-4 leading-5'}>
        {list.length
          ? t('Résultats', 'Results') + ' (' + list.length + ')'
          : favorites && !query.trim()
            ? t('Aucun calculateur favori.', 'No favorite calculators.')
            : t('Aucun résultat', 'No results')}
      </p>
      {list.length > 0 && (
        <ul
          className={
            favorites ? 'my-4 grid gap-3' : compact ? 'mt-2.5 grid gap-2.5' : 'mt-2.5 grid gap-3.5'
          }
        >
          {list.map((tool) => (
            <li
              key={tool.id}
              className={
                favorites
                  ? 'flex min-h-24 flex-col items-start rounded-xl border px-4 pt-4 pb-1'
                  : 'flex items-center gap-2'
              }
            >
              <div
                className={
                  favorites
                    ? 'w-full'
                    : query && !compact
                      ? 'flex-1 [&_a]:min-h-20 [&_a]:px-4 [&_strong]:text-xl'
                      : 'min-w-0 flex-1 self-stretch'
                }
              >
                <CalculatorCard tool={tool} favorite={favorites} compact={compact} />
              </div>
              {favorites && (
                <Button
                  className="font-normal hover:underline"
                  aria-label={
                    t('Retirer des favoris', 'Remove from favorites') +
                    ' ' +
                    t(tool.title.fr, tool.title.en)
                  }
                  onClick={() => data?.toggleFavorite(tool.id)}
                >
                  {t('Retirer des favoris', 'Remove from favorites')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {!compact && !favorites && query && (
        <div className="mt-4">
          <PageAction onClick={() => setQuery('')}>
            {t('Effacer la recherche', 'Clear search results')}
          </PageAction>
        </div>
      )}
      {!compact && !favorites && !query && (
        <p className="mt-16 text-sm">{t('Usage éducatif uniquement.', 'Educational use only.')}</p>
      )}
    </>
  )
}
