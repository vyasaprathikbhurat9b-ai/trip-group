// The settle-up logic. It has no React and no database in it, only plain
// numbers, so it's easy to test (that's the next file).
//
// All amounts are in paise (see money.js).
//
// Input shapes:
//   members:  [{ id, name }]
//   expenses: [{
//     paid_by: memberId,
//     amount_paise: 45000,
//     splits: [{ member_id, share_paise }]   // who shares it, and how much each
//   }]

// For each person: what they paid, what their share of everything was,
// and the difference. A positive balance means they get money back,
// and a negative balance means they owe money.
export function computeTotals(members, expenses) {
  const totals = {};

  for (const m of members) {
    totals[m.id] = { paid: 0, share: 0, balance: 0 };
  }

  for (const e of expenses) {
    if (totals[e.paid_by]) {
      totals[e.paid_by].paid += e.amount_paise;
    }
    for (const s of e.splits ?? []) {
      if (totals[s.member_id]) {
        totals[s.member_id].share += s.share_paise;
      }
    }
  }

  for (const id of Object.keys(totals)) {
    totals[id].balance = totals[id].paid - totals[id].share;
  }

  return totals;
}

// Turns balances into "who pays whom".
// Repeatedly matches the person who owes the most with the person owed the most.
// This never needs more than (people - 1) payments.
// Returns: [{ from: memberId, to: memberId, amount_paise }]
export function settle(totals) {
  const creditors = [];
  const debtors = [];

  for (const [id, t] of Object.entries(totals)) {
    if (t.balance > 0) creditors.push({ id, amount: t.balance });
    if (t.balance < 0) debtors.push({ id, amount: -t.balance });
  }

  // Biggest first. Ties are broken by id so the result is always the same.
  const biggestFirst = (a, b) =>
    b.amount - a.amount || a.id.localeCompare(b.id);

  const payments = [];

  while (creditors.length > 0 && debtors.length > 0) {
    creditors.sort(biggestFirst);
    debtors.sort(biggestFirst);

    const creditor = creditors[0];
    const debtor = debtors[0];
    const amount = Math.min(creditor.amount, debtor.amount);

    payments.push({ from: debtor.id, to: creditor.id, amount_paise: amount });

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount === 0) creditors.shift();
    if (debtor.amount === 0) debtors.shift();
  }

  return payments;
}

// Everything a screen needs, in one call.
export function summarize(members, expenses) {
  const totals = computeTotals(members, expenses);
  const payments = settle(totals);
  const totalPaise = expenses.reduce((sum, e) => sum + e.amount_paise, 0);

  return { totals, payments, totalPaise };
}
