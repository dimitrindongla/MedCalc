import type { ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'

export function Button({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={twMerge(
        'inline-flex min-h-11 min-w-10 items-center justify-center rounded-lg text-sm font-semibold hover:bg-brand/20',
        className,
      )}
      {...props}
    />
  )
}
export function Field({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={twMerge(
        'w-full rounded-lg border border-current/60 px-3 py-3 text-base',
        className,
      )}
      {...props}
    />
  )
}
export function ResultPanel({ children }: ComponentProps<'section'>) {
  return <section className="rounded-xl bg-navy p-5 text-paper">{children}</section>
}
