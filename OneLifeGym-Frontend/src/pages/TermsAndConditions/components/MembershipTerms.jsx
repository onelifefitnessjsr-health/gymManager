import gymConfig from "@/config/gym.config";

const sections = [
  {
    heading: "Gym Etiquette",
    rules: [
      ["Respect for others", "Treat staff and other members respectfully. Abusive language, altercations, or misconduct will lead to immediate cancellation of your membership."],
      ["Using equipment", "Handle equipment with care. Re-rack your weights and put accessories back where they belong after use."],
      ["Workout attire", "Wear suitable workout clothes and clean indoor athletic shoes. Outdoor footwear is prohibited on the gym floor."],
    ],
  },
  {
    heading: "Health and Safety",
    rules: [
      ["Before training", `Tell the trainers about any existing injuries or medical conditions before you start. ${gymConfig.name} management assumes no liability for injuries or accidents that occur during workouts.`],
      ["Fitness to exercise", "By joining, you confirm that you are physically fit and have no medical condition that prevents you from doing strenuous exercise."],
    ],
  },
  {
    heading: "Hours and Admission",
    rules: [
      ["Gym hours", "Members must follow the gym’s official opening and closing times. The gym will announce holidays in advance on the notice board or in the WhatsApp group."],
      ["Right of admission", "Management reserves the right of admission and may end a membership without prior notice if these rules are broken."],
    ],
  },
  {
    heading: "Membership and Fees",
    rules: [
      ["Monthly renewals", "Pay your monthly membership fee in advance by your assigned due date."],
      ["Refunds and transfers", "All fees are non-refundable and non-transferable in every circumstance."],
      ["Membership freezes", "A verified medical emergency is the only reason a membership may be frozen. Freezes are limited to once a year for up to seven days."],
    ],
  },
  {
    heading: "Personal Belongings",
    rules: [
      ["Valuables", "You are solely responsible for keeping your valuables, including phones, wallets, and jewellery, safe. Management accepts no responsibility for items lost, stolen, or damaged on the premises."],
    ],
  },
];

export default function MembershipTerms() {
  return (
    <div className="grid gap-3">
      {sections.map(({ heading, rules }) => (
        <section key={heading} className="grid gap-3 rounded-xl border border-(--line) bg-[#121315] p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8">
          <h2 className="life-terms-heading text-2xl leading-tight text-(--gold) sm:text-3xl">{heading}</h2>
          <ul className="list-disc space-y-3 pl-5 leading-relaxed text-(--muted) marker:text-(--gold)">
            {rules.map(([label, description]) => (
              <li key={label}><strong className="font-semibold text-white">{label}.</strong> {description}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
