import { describe, expect, it } from "vitest";
import { computeTotals, settle, summarize } from "./settle.js";
import { splitEqually } from "./money.js";

const members = [
  { id: "a", name: "Aarav" },
  { id: "b", name: "Bhuvan" },
  { id: "c", name: "Chitra" },
  { id: "d", name: "Dev" },
];

// Builds an expense the same way the database does: split equally, in paise.
function expense(paidBy, rupees, among = ["a", "b", "c", "d"]) {
  const amount = rupees * 100;
  const shares = splitEqually(amount, among.length);
  return {
    paid_by: paidBy,
    amount_paise: amount,
    splits: among.map((id, i) => ({ member_id: id, share_paise: shares[i] })),
  };
}

// Pretends everyone made their payments, then returns the leftover balances.
function applyPayments(totals, payments) {
  const left = {};
  for (const id of Object.keys(totals)) left[id] = totals[id].balance;
  for (const p of payments) {
    left[p.from] += p.amount_paise;
    left[p.to] -= p.amount_paise;
  }
  return left;
}

describe("your example: A 500, B 1700, C 0, D 200", () => {
  const expenses = [expense("a", 500), expense("b", 1700), expense("d", 200)];

  it("works out each balance", () => {
    const totals = computeTotals(members, expenses);
    expect(totals.a.balance).toBe(-10000); // owes ₹100
    expect(totals.b.balance).toBe(110000); // gets back ₹1,100
    expect(totals.c.balance).toBe(-60000); // owes ₹600
    expect(totals.d.balance).toBe(-40000); // owes ₹400
  });

  it("everyone has the same fair share of ₹600", () => {
    const totals = computeTotals(members, expenses);
    for (const id of ["a", "b", "c", "d"]) {
      expect(totals[id].share).toBe(60000);
    }
  });

  it("says who pays whom", () => {
    const { payments, totalPaise } = summarize(members, expenses);
    expect(totalPaise).toBe(240000);
    expect(payments).toEqual([
      { from: "c", to: "b", amount_paise: 60000 },
      { from: "d", to: "b", amount_paise: 40000 },
      { from: "a", to: "b", amount_paise: 10000 },
    ]);
  });
});

describe("edge cases", () => {
  it("has no payments when there are no expenses", () => {
    expect(summarize(members, []).payments).toEqual([]);
  });

  it("has no payments when everyone paid the same", () => {
    const expenses = [
      expense("a", 400),
      expense("b", 400),
      expense("c", 400),
      expense("d", 400),
    ];
    expect(summarize(members, expenses).payments).toEqual([]);
  });

  it("leaves out someone who skipped the dinner", () => {
    const expenses = [expense("b", 800, ["a", "b", "d"])];
    const { totals, payments } = summarize(members, expenses);

    expect(totals.c.share).toBe(0);
    expect(totals.c.balance).toBe(0);
    expect(payments.some((p) => p.from === "c" || p.to === "c")).toBe(false);
  });

  it("keeps every paisa when splitting does not divide evenly", () => {
    // ₹100 between 3 people is 34p + 33p + 33p in paise terms: nothing lost.
    const expenses = [expense("a", 100, ["a", "b", "c"])];
    const totals = computeTotals(members, expenses);
    const sum = Object.values(totals).reduce((s, t) => s + t.balance, 0);
    expect(sum).toBe(0);
  });
});

describe("settling a messier trip", () => {
  const expenses = [
    expense("a", 1250),
    expense("b", 333, ["a", "b", "c"]),
    expense("c", 97, ["c", "d"]),
    expense("d", 2410),
    expense("a", 75, ["a", "d"]),
    expense("b", 1999),
  ];

  it("balances always add up to zero", () => {
    const totals = computeTotals(members, expenses);
    const sum = Object.values(totals).reduce((s, t) => s + t.balance, 0);
    expect(sum).toBe(0);
  });

  it("uses at most one payment fewer than the number of people", () => {
    const { payments } = summarize(members, expenses);
    expect(payments.length).toBeLessThanOrEqual(members.length - 1);
  });

  it("leaves everyone at exactly zero once the payments are made", () => {
    const { totals, payments } = summarize(members, expenses);
    const left = applyPayments(totals, payments);
    for (const id of Object.keys(left)) {
      expect(left[id]).toBe(0);
    }
  });
});
