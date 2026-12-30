import { useRef } from 'react'
import { X } from 'lucide-react'
import { Button, Field } from '../ui/controls'
import { useText } from '../preferences'

export function SearchInput({
  value,
  inline = false,
  onChange,
}: {
  value: string
  inline?: boolean
  onChange: (value: string) => void
}) {
  const t = useText()
  const input = useRef<HTMLInputElement>(null)
  function reset() {
    onChange('')
    input.current?.focus()
  }
  return (
    <div
      role="search"
      className={
        inline
          ? 'mt-4 mb-3 flex items-center gap-1 leading-5'
          : 'flex items-center rounded-lg border'
      }
    >
      {inline && <span className="shrink-0">{t('Recherche :', 'Search:')}</span>}
      <Field
        ref={input}
        type="search"
        className={
          inline
            ? 'min-w-0 rounded-none border-0 p-0 leading-5 [&::-webkit-search-cancel-button]:hidden'
            : 'min-w-0 h-[44px] border-0 text-sm placeholder:text-current [&::-webkit-search-cancel-button]:hidden'
        }
        aria-label={t('Rechercher', 'Search')}
        placeholder={t('Rechercher un calculateur…', 'Search calculators…')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') reset()
        }}
      />
      {value && (
        <Button
          onClick={reset}
          aria-label={t('Réinitialiser la recherche', 'Clear search')}
          className="shrink-0"
        >
          <X size={18} aria-hidden />
        </Button>
      )}
    </div>
  )
}
