import { BedSingleIcon, ClipboardCheckIcon, CreditCardIcon, FileTextIcon } from 'lucide-react'

const steps = [
  {
    icon: BedSingleIcon,
    title: 'Pick your seat',
    copy: 'Open a hostel, compare rooms floor by floor, and tap an open bed on the live seat map.',
  },
  {
    icon: FileTextIcon,
    title: 'Apply in a minute',
    copy: 'Choose a move-in date and stay length. Rent and total are calculated before you submit.',
  },
  {
    icon: ClipboardCheckIcon,
    title: 'Manager reviews',
    copy: 'The manager of that hostel approves or rejects with a reason. You see the decision right away.',
  },
  {
    icon: CreditCardIcon,
    title: 'Pay within 48 hours',
    copy: 'Once approved, complete a secure Stripe Checkout and your seat is locked. Then move in.',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            How booking works
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Four steps from searching to sleeping in your own room.
          </h2>
          <p className="text-muted-foreground">
            Approval always comes before payment, so you never send money to a hostel that has not
            accepted you yet.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <li
                key={step.title}
                className="relative flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-display text-sm font-semibold tracking-[0.12em] text-muted-foreground">
                    STEP {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm/relaxed text-muted-foreground">{step.copy}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
