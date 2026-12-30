import { Link } from 'react-router'
import { Button } from './controls'
import type { ReactNode } from 'react'

type Action = { children: ReactNode; primary?: boolean } & (
  { to: string } | { onClick: () => void }
)
export function PageAction(props: Action) {
  const classes =
    'flex min-h-12 w-full max-w-[352px] items-center justify-center rounded-lg px-3 text-sm font-semibold ' +
    (props.primary
      ? 'bg-brand text-navy hover:bg-brand/85'
      : 'border border-current hover:bg-brand/20')
  return 'to' in props ? (
    <Link className={classes} to={props.to}>
      {props.children}
    </Link>
  ) : (
    <Button className={classes} onClick={props.onClick}>
      {props.children}
    </Button>
  )
}
