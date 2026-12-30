import { BmiCalculator } from '../features/calculators/bmi/BmiCalculator'
import { Link } from 'react-router'
import { Star } from 'lucide-react'
import { useContext } from 'react'
import { LocalData, CurrentCalculator, useText } from '../preferences'
import { PageAction } from '../ui/PageAction'
import { Button } from '../ui/controls'
import { BsaCalculator } from '../features/calculators/bsa/BsaCalculator'
import { GlucoseCalculator } from '../features/calculators/glucose/GlucoseCalculator'
import { TemperatureCalculator } from '../features/calculators/temperature/TemperatureCalculator'
import { UnitsCalculator } from '../features/calculators/units/UnitsCalculator'
import { MapCalculator } from '../features/calculators/map/MapCalculator'
import { CalculatorList } from './CalculatorList'
import type { Tool } from './tools'
const calculators = {
  imc: BmiCalculator,
  'surface-corporelle': BsaCalculator,
  glycemie: GlucoseCalculator,
  temperature: TemperatureCalculator,
  unites: UnitsCalculator,
  'pression-moyenne': MapCalculator,
}
function Detail({ tool }: { tool: Tool }) {
  const t = useText()
  const { id, title, description } = tool
  const Calculator = calculators[id]
  const data = useContext(LocalData)!
  const favorite = data.ids.includes(id)
  return (
    <article className="min-w-0">
      <Link to="/" className="mb-5 block md:hidden">
        ‹ {t('Tous les calculateurs', 'All calculators')}
      </Link>
      <div className="mb-5 md:mt-2 flex items-center justify-between gap-4">
        <h2 className="min-w-0 wrap-anywhere text-2xl font-bold lg:text-[34px]">
          {id === 'temperature'
            ? t('Convertisseur de température', 'Temperature converter')
            : id === 'imc'
              ? t(description.fr, description.en)
              : t(title.fr, title.en)}
        </h2>
        <Button
          aria-label={t('Favori', 'Favorite')}
          aria-pressed={favorite}
          className="border min-w-11"
          onClick={() => data.toggleFavorite(id)}
        >
          <Star fill={favorite ? 'currentColor' : 'none'} />
        </Button>
      </div>
      <CurrentCalculator.Provider value={id}>
        <Calculator />
      </CurrentCalculator.Provider>
    </article>
  )
}
export function Catalog({ tool, favorites = false }: { tool?: Tool; favorites?: boolean }) {
  const t = useText()
  return (
    <>
      {(tool || favorites) && (
        <div className={tool ? 'sr-only md:not-sr-only' : ''}>
          <h1 className="mb-4 text-3xl font-bold md:text-5xl">
            {favorites
              ? t('Favoris', 'Favorites')
              : t('Vos outils de calcul', 'Your calculation tools')}
          </h1>
          {!favorites && (
            <p className="my-4 md:mt-5 md:text-[19px]">
              {t('Six calculateurs médicaux', 'Six medical calculators')}
              <span className="hidden md:inline">
                {t(' et conversions scientifiques', ' and scientific conversions')}
              </span>
            </p>
          )}
        </div>
      )}
      <div
        className={tool ? 'grid md:grid-cols-[35.2%_minmax(0,1fr)] md:gap-[3.3%]' : 'max-w-[524px]'}
      >
        <div className={tool ? 'hidden md:block md:min-w-0 md:border-r md:pr-[9.3%]' : ''}>
          <CalculatorList
            key={favorites ? 'favorites' : 'catalog'}
            compact={!!tool}
            favorites={favorites}
          />
          {favorites && (
            <PageAction primary to="/">
              {t('Tous les calculateurs', 'All calculators')}
            </PageAction>
          )}
          {tool && (
            <p className="mt-6 md:hidden">
              {t('Usage éducatif uniquement.', 'Educational use only.')}
            </p>
          )}
        </div>
        {tool && <Detail key={tool.id} tool={tool} />}
      </div>
    </>
  )
}
