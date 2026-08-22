import type { Account } from '../types'
import { PLATFORM_COLORS, PlatformIcon } from './PlatformIcon'

interface Props {
  account: Account
  size?: number
}

export function Avatar({ account, size = 40 }: Props) {
  const colors = PLATFORM_COLORS[account.platform]
  const initials = account.displayName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {account.profilePhoto ? (
        <img
          src={account.profilePhoto}
          alt={account.displayName}
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        <div
          className="w-full h-full rounded-full flex items-center justify-center text-white font-semibold"
          style={{ backgroundColor: colors.solid, fontSize: size * 0.38 }}
        >
          {initials || '?'}
        </div>
      )}
      <div
        className={`absolute -bottom-0.5 -right-0.5 rounded-full flex items-center justify-center text-white ring-2 ring-white dark:ring-zinc-900 ${colors.bg}`}
        style={{ width: size * 0.44, height: size * 0.44 }}
      >
        <PlatformIcon platform={account.platform} className="w-[60%] h-[60%]" />
      </div>
    </div>
  )
}
