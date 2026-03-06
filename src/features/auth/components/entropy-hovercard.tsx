import { InfoIcon } from 'lucide-react'

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '#/components/ui/hover-card'

export function EntropyHoverCard() {
  return (
    <HoverCard>
      <HoverCardTrigger
        delay={50}
        closeDelay={50}
        render={
          <button
            type="button"
            tabIndex={-1}
            className="text-muted-foreground hover:text-foreground transition"
            aria-label="What is password entropy?"
          />
        }
      >
        <InfoIcon size={16} />
      </HoverCardTrigger>

      <HoverCardContent className="text-sm space-y-2">
        <p className="font-medium">What is password entropy?</p>

        <p className="text-muted-foreground">
          Entropy is a statistical measure of how hard a password is to guess.
          Higher entropy means more possible combinations and stronger
          protection against brute-force attacks.
        </p>

        <p className="text-muted-foreground">
          Researchers usually recommend 80 bits minimum and 128 bits or more for
          high security accounts.
        </p>

        <p className="text-muted-foreground">
          There is no absolute minimum required to use the app. Have fun!
        </p>
      </HoverCardContent>
    </HoverCard>
  )
}
