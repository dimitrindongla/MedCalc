import { NavLink } from 'react-router'
import { useText } from '../preferences'
import { calculatorPath, type Tool } from './tools'

export function CalculatorCard({
  tool,
  favorite = false,
  compact = false,
}: {
  tool: Tool
  favorite?: boolean
  compact?: boolean
}) {
  const t = useText()
  const { title, description, unit, id } = tool
  return (
    <NavLink
      to={calculatorPath(id)}
      className={
        favorite
          ? 'block text-xl hover:underline'
          : 'flex h-full min-h-[66px] items-center justify-between gap-2 rounded-lg border border-current px-3 py-2 not-aria-[current=page]:hover:bg-brand/20 aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-navy'
      }
    >
      <span className="min-w-0 wrap-anywhere">
        <strong className="block font-semibold">
          {id === 'pression-moyenne' ? t('Pression moyenne', title.en) : t(title.fr, title.en)}
        </strong>
        {!favorite && <small className="block">{t(description.fr, description.en)}</small>}
      </span>
      {compact && <small className="shrink-0">{unit}</small>}
    </NavLink>
  )
}
