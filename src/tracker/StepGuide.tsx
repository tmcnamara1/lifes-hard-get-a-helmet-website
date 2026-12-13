const guides = [
  {
    inputs: ['Payday Map & Cash Flow', 'Debt inventory', 'Monthly Budget Audit'],
    intro: 'List what comes in, what needs to go out, and what you owe. Then build a plan for the next 30 days.',
    notes: [
      ['Monthly base take-home pay', 'Use what reliably lands in your account after taxes and paycheck deductions. Leave unpredictable overtime, bonuses, and side income out of the baseline.'],
      ['What are the 4 Walls Survival Expenses?', 'Add up your essential monthly costs for housing (rent or mortgage), utilities (electricity, water, and basic services), groceries to cook at home, and transportation you need for work and daily life. Include essentials such as fuel or transit, car insurance, and required car payments. Count each payment once.'],
      ['What belongs in each budget bucket?', 'Planned Fun is money set aside for things like dinner out. Shield/Debt is starter emergency savings and debt payments outside your four walls. Sinking/Future is money set aside for predictable future costs, such as an annual bill or a holiday.'],
      ['Monthly margin and unassigned dollars', 'Margin is take-home pay minus the four walls and planned fun. Assign that margin to your Shield/Debt and Sinking/Future buckets until Remaining Unassigned Dollars reaches $0.'],
    ],
    confirm: 'I listed my income, expenses, and non-mortgage debts (or have none), and made a 30-day plan.',
  },
  {
    inputs: ['Cash Accounts', 'Crash Pad Shield'],
    intro: 'Set aside $2,000 to absorb a real emergency without putting it on a card.',
    notes: [
      ['Cash accounts', 'Choose a generic nickname, the account type, and the amount in it today. Choose Crash Pad for the separate cash you’re reserving for emergencies. Checking balances stay outside the Shield total.'],
      ['Crash Pad Shield', 'Each filled block represents $100 toward the $2,000 goal. Use the actual amount saved.'],
      ['Active and Recharge Mode', 'Active is the normal setting. If you use the Crash Pad for an emergency, switch to Recharge Mode and refill it. The debt estimate pauses your extra payment during that time.'],
    ],
    confirm: 'I have set aside at least $2,000 in a separate emergency account.',
  },
  {
    inputs: ['Debt Boss Board', 'Leak Assassin Log'],
    intro: 'Use the debts you listed in Step 1. Pay required minimums and focus extra payments on the smallest active balance.',
    notes: [
      ['Starting and current balance', 'Keep the starting balance as your baseline. Update the current balance as payments post. The HP bar shows how much of the starting balance is still outstanding.'],
      ['Leak Assassin Log', 'Review recurring costs you can cut or downgrade. The monthly savings show how much cash you could free up for extra debt payments.'],
      ['APR and minimum payment', 'APR means annual percentage rate. Use the rate and required monthly minimum from your statement. Use the extra payment field for money above all required minimums.'],
      ['When a balance hits zero', 'Update its current balance to $0. The snowball rolls the freed payment into the next debt. The payoff month is an estimate based on the rates and payments entered.'],
    ],
    confirm: 'I have no remaining non-mortgage debt.',
  },
  {
    inputs: ['Emergency Reserve', 'High-Yield Savings Accounts'],
    intro: 'Build a larger emergency reserve of three to six months of essential expenses.',
    notes: [
      ['Find your target', 'The tracker multiplies the four walls amount from Step 1 by three and by six. Review that budget if your essential costs changed.'],
      ['What is a HYSA?', 'HYSA stands for high-yield savings account. Use the current balance of the savings you’ve earmarked for this reserve. Track each balance once.'],
    ],
    confirm: 'I have at least three months of essential expenses in high-yield savings.',
  },
  {
    inputs: ['Automatic investing', 'Two-Way Compounding'],
    intro: 'Set up recurring investing and record the percentage of income you’ve automated.',
    notes: [
      ['Automatic investing rate', 'Enter the share of your income already set to invest automatically. The program’s milestone is 15%.'],
      ['Two-Way Compounding', 'Use the sliders to compare an illustrative loan’s interest cost with potential investment growth over time. The slider inputs are examples and do not change your recorded investing rate.'],
    ],
    confirm: 'I set up recurring investing at the rate entered.',
  },
  {
    inputs: ['Cash goal and check-in plan', 'Monthly 20-Minute Check-In'],
    intro: 'Make a cash plan for a big goal and choose a repeating date to review your money.',
    notes: [
      ['Cash goal', 'Pick a goal such as replacing a car or building a down payment. Enter the total you want to save and what you can set aside each month.'],
      ['Recurring check-in', 'Pick a day from 1 to 28 so it exists every month. Put a recurring 20-minute appointment on your calendar. When you do the review, log it here to save that month’s snapshot.'],
    ],
    confirm: 'I have a cash plan for a big goal and put a recurring check-in on my calendar.',
  },
]

export function StepGuide({ step }: { step: number }) {
  const guide = guides[step - 1]
  return <aside className="panel step-guide" aria-labelledby="guide-title">
    <h2 id="guide-title">How to fill this out</h2>
    <dl>{guide.notes.map(([term, definition]) => <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>)}</dl>
  </aside>
}

export const getStepGuide = (step: number) => guides[step - 1]
