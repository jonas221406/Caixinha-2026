import { useState, useMemo, useEffect } from "react";

const C = {
  bg: "#0f1117", surface: "#181c27", card: "#1e2333", border: "#2a3050",
  gold: "#f5c842", goldDim: "#b8902e", green: "#34d399", red: "#f87171",
  blue: "#60a5fa", purple: "#a78bfa", text: "#e8eaf0", muted: "#8892aa",
};

const MONTHLY_FEE = 100;
const RIFA_VALUE = 50;
const LOAN_RATE = 0.2;
const ADMIN_FEE = 0.05;
const INTEREST_GOAL = 300;
const RIFA_MONTHS = [2, 4, 6, 8, 10, 12];
const MONTH_NAMES = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const TABS = ["Dashboard","Participantes","Mensalidades","Rifas","Empréstimos","Ranking"];
const CURRENT_MONTH = 6;

const SEED_PARTICIPANTS = [
  "Cris","Fani","Irene","Joni's","Sophia","Nena","Adrieli","Emília","Jandira","Mirela",
  "Nilson","Vilhena","Socorro","Harlene","Veloso","Nega","Deise","Day","Adalberto",
  "Stefany","Rosana","Claudia","Iury","Gyzelle","Hugo","Dinho","Daniel"
].map((name, i) => ({ id: i + 1, name, active: true }));

const SEED_RIFAS = SEED_PARTICIPANTS.flatMap(p =>
  RIFA_MONTHS.map(m => ({ id: p.id * 100 + m, month: m, participantId: p.id, paid: false, amount: 0, winner: false }))
);

// Fani (id 2) — registros já informados
const FANI_ID = SEED_PARTICIPANTS.find(p => p.name === "Fani").id;

const SEED_PAYMENTS = [
  { id: 100001, participantId: FANI_ID, month: 1, amount: 100, fine: 0, date: "2026-01-04" },
  { id: 100002, participantId: FANI_ID, month: 2, amount: 100, fine: 0, date: "2026-02-08" },
  { id: 100003, participantId: FANI_ID, month: 3, amount: 100, fine: 0, date: "2026-02-24" }, // antecipado
  { id: 100004, participantId: FANI_ID, month: 4, amount: 100, fine: 0, date: "2026-03-20" },
  { id: 100005, participantId: FANI_ID, month: 5, amount: 100, fine: 0, date: "2026-05-08" },
  { id: 100006, participantId: FANI_ID, month: 6, amount: 100, fine: 0, date: "2026-05-15" }, // antecipado
];

const SEED_LOANS = [
  { id: 100101, participantId: FANI_ID, amount: 400, interest: 80, startMonth: 5, startDay: 10, paid: false, paidMonth: null, paidDate: null, interestPaid: 80, interestPaidDate: "2026-06-10" },
];

// marca as rifas pagas pela Fani (meses 2, 4 e 6)
const FANI_RIFA_DATES = { 2: "2026-02-19", 4: "2026-04-06", 6: "2026-06-09" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === FANI_ID && FANI_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = FANI_RIFA_DATES[r.month];
  }
});

// Irene — registros já informados
const IRENE_ID = SEED_PARTICIPANTS.find(p => p.name === "Irene").id;

SEED_PAYMENTS.push(
  { id: 200001, participantId: IRENE_ID, month: 1, amount: 100, fine: 0, date: "2026-01-06" },
  { id: 200002, participantId: IRENE_ID, month: 2, amount: 100, fine: 0, date: "2026-02-04" },
  { id: 200003, participantId: IRENE_ID, month: 3, amount: 100, fine: 0, date: "2026-03-04" },
  { id: 200004, participantId: IRENE_ID, month: 4, amount: 100, fine: 0, date: "2026-03-31" },
  { id: 200005, participantId: IRENE_ID, month: 5, amount: 100, fine: 0, date: "2026-04-29" },
  { id: 200006, participantId: IRENE_ID, month: 6, amount: 100, fine: 0, date: "2026-05-28" },
);

SEED_LOANS.push(
  { id: 200101, participantId: IRENE_ID, amount: 350, interest: 70, startMonth: 5, startDay: 22, paid: true, paidMonth: 5, paidDate: "2026-05-31", interestPaid: 70, interestPaidDate: "2026-05-31" },
);

const IRENE_RIFA_DATES = { 2: "2026-02-04", 4: "2026-04-10", 6: "2026-06-03" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === IRENE_ID && IRENE_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = IRENE_RIFA_DATES[r.month];
  }
});

// Ganhador da rifa de Fevereiro: Adalberto
const ADALBERTO_ID = SEED_PARTICIPANTS.find(p => p.name === "Adalberto").id;
SEED_RIFAS.forEach(r => {
  if (r.participantId === ADALBERTO_ID && r.month === 2) {
    r.winner = true;
  }
});

// Joni's — registros já informados
const JONIS_ID = SEED_PARTICIPANTS.find(p => p.name === "Joni's").id;

SEED_PAYMENTS.push(
  { id: 300001, participantId: JONIS_ID, month: 1, amount: 100, fine: 0, date: "2026-01-06" },
  { id: 300002, participantId: JONIS_ID, month: 2, amount: 100, fine: 0, date: "2026-01-30" }, // antecipado
  { id: 300003, participantId: JONIS_ID, month: 3, amount: 100, fine: 0, date: "2026-03-04" },
  { id: 300004, participantId: JONIS_ID, month: 4, amount: 100, fine: 0, date: "2026-03-31" },
  { id: 300005, participantId: JONIS_ID, month: 5, amount: 100, fine: 0, date: "2026-04-29" },
  { id: 300006, participantId: JONIS_ID, month: 6, amount: 100, fine: 0, date: "2026-05-28" },
);

// sem empréstimo

const JONIS_RIFA_DATES = { 2: "2026-02-14", 4: "2026-04-10", 6: "2026-06-03" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === JONIS_ID && JONIS_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = JONIS_RIFA_DATES[r.month];
  }
});

// Sophia — registros já informados
const SOPHIA_ID = SEED_PARTICIPANTS.find(p => p.name === "Sophia").id;

SEED_PAYMENTS.push(
  { id: 400001, participantId: SOPHIA_ID, month: 1, amount: 100, fine: 0, date: "2026-01-06" },
  { id: 400002, participantId: SOPHIA_ID, month: 2, amount: 100, fine: 0, date: "2026-01-30" }, // antecipado
  { id: 400003, participantId: SOPHIA_ID, month: 3, amount: 100, fine: 0, date: "2026-03-04" },
  { id: 400004, participantId: SOPHIA_ID, month: 4, amount: 100, fine: 0, date: "2026-03-31" },
  { id: 400005, participantId: SOPHIA_ID, month: 5, amount: 100, fine: 0, date: "2026-04-29" },
  { id: 400006, participantId: SOPHIA_ID, month: 6, amount: 100, fine: 0, date: "2026-05-28" },
);

// sem empréstimo

const SOPHIA_RIFA_DATES = { 2: "2026-02-14", 4: "2026-04-10", 6: "2026-06-03" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === SOPHIA_ID && SOPHIA_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = SOPHIA_RIFA_DATES[r.month];
  }
});

// Nena — registros já informados
const NENA_ID = SEED_PARTICIPANTS.find(p => p.name === "Nena").id;

SEED_PAYMENTS.push(
  { id: 500001, participantId: NENA_ID, month: 1, amount: 100, fine: 0, date: "2026-01-06" },
  { id: 500002, participantId: NENA_ID, month: 2, amount: 100, fine: 0, date: "2026-02-04" },
  { id: 500003, participantId: NENA_ID, month: 3, amount: 100, fine: 0, date: "2026-03-04" },
  { id: 500004, participantId: NENA_ID, month: 4, amount: 100, fine: 0, date: "2026-03-31" },
  { id: 500005, participantId: NENA_ID, month: 5, amount: 100, fine: 0, date: "2026-04-29" },
  { id: 500006, participantId: NENA_ID, month: 6, amount: 100, fine: 0, date: "2026-05-28" },
);

// 1° empréstimo: R$400 em 10/03, juros pagos mensalmente (80 em 31/03 + 80 em 29/04 = 160 total), quitado em 29/04
SEED_LOANS.push(
  {
    id: 500101, participantId: NENA_ID, amount: 400, interest: 160, startMonth: 3, startDay: 10,
    paid: true, paidMonth: 4, paidDate: "2026-04-29",
    interestPaid: 160, interestPaidDate: "2026-04-29",
    interestPayments: [
      { amount: 80, date: "2026-03-31" },
      { amount: 80, date: "2026-04-29" },
    ],
  },
);

const NENA_RIFA_DATES = { 2: "2026-02-04", 4: "2026-04-10", 6: "2026-06-03" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === NENA_ID && NENA_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = NENA_RIFA_DATES[r.month];
  }
});

// Emília — registros já informados
const EMILIA_ID = SEED_PARTICIPANTS.find(p => p.name === "Emília").id;

SEED_PAYMENTS.push(
  { id: 600001, participantId: EMILIA_ID, month: 1, amount: 100, fine: 0, date: "2026-01-15" },
  { id: 600002, participantId: EMILIA_ID, month: 2, amount: 100, fine: 0, date: "2026-02-11" },
  { id: 600003, participantId: EMILIA_ID, month: 3, amount: 100, fine: 0, date: "2026-03-15" },
  { id: 600004, participantId: EMILIA_ID, month: 4, amount: 100, fine: 0, date: "2026-04-06" },
  { id: 600005, participantId: EMILIA_ID, month: 5, amount: 100, fine: 0, date: "2026-05-06" },
  { id: 600006, participantId: EMILIA_ID, month: 6, amount: 100, fine: 0, date: "2026-06-01" },
);

// 1° empréstimo: R$100 em 12/02 — juros de R$20/mês cobrados enquanto em aberto + multa de R$4 por atraso na 1ª parcela
SEED_LOANS.push({
  id: 600101, participantId: EMILIA_ID, amount: 100, interest: 84, startMonth: 2, startDay: 12,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 84, interestPaidDate: "2026-06-01",
  interestPayments: [
    { amount: 24, date: "2026-03-15", note: "inclui multa de R$4 por atraso" },
    { amount: 20, date: "2026-04-06" },
    { amount: 20, date: "2026-05-06" },
    { amount: 20, date: "2026-06-01" },
  ],
});

// 2° empréstimo: R$100 em 14/02 — mesmo esquema
SEED_LOANS.push({
  id: 600102, participantId: EMILIA_ID, amount: 100, interest: 84, startMonth: 2, startDay: 14,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 84, interestPaidDate: "2026-06-01",
  interestPayments: [
    { amount: 24, date: "2026-03-15", note: "inclui multa de R$4 por atraso" },
    { amount: 20, date: "2026-04-06" },
    { amount: 20, date: "2026-05-06" },
    { amount: 20, date: "2026-06-01" },
  ],
});

// 3° empréstimo: R$300 em 10/05 — juros de R$60/mês (20% de 300)
SEED_LOANS.push({
  id: 600103, participantId: EMILIA_ID, amount: 300, interest: 60, startMonth: 5, startDay: 10,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 60, interestPaidDate: "2026-06-01",
  interestPayments: [
    { amount: 60, date: "2026-06-01" },
  ],
});

const EMILIA_RIFA_DATES = { 2: "2026-02-11", 4: "2026-04-06", 6: "2026-06-01" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === EMILIA_ID && EMILIA_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = EMILIA_RIFA_DATES[r.month];
  }
});

// Jandira — registros já informados
const JANDIRA_ID = SEED_PARTICIPANTS.find(p => p.name === "Jandira").id;

SEED_PAYMENTS.push(
  { id: 700001, participantId: JANDIRA_ID, month: 1, amount: 100, fine: 0, date: "2026-01-12" },
  { id: 700002, participantId: JANDIRA_ID, month: 2, amount: 100, fine: 0, date: "2026-02-02" },
  { id: 700003, participantId: JANDIRA_ID, month: 3, amount: 100, fine: 0, date: "2026-03-05" },
  { id: 700004, participantId: JANDIRA_ID, month: 4, amount: 100, fine: 0, date: "2026-04-06" },
  { id: 700005, participantId: JANDIRA_ID, month: 5, amount: 100, fine: 0, date: "2026-05-04" },
  { id: 700006, participantId: JANDIRA_ID, month: 6, amount: 100, fine: 0, date: "2026-06-02" },
);

// contribuição voluntária de juros (sem empréstimo) — só para ajudar a bater a meta de R$300
SEED_LOANS.push({
  id: 700101, participantId: JANDIRA_ID, amount: 0, interest: 100, startMonth: 2, startDay: 19,
  paid: true, paidMonth: 2, paidDate: "2026-02-19",
  interestPaid: 100, interestPaidDate: "2026-05-04",
  interestPayments: [
    { amount: 50, date: "2026-02-19", note: "contribuição voluntária" },
    { amount: 50, date: "2026-05-04", note: "contribuição voluntária" },
  ],
  voluntary: true,
});

const JANDIRA_RIFA_DATES = { 2: "2026-02-19", 4: "2026-04-06", 6: "2026-06-17" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === JANDIRA_ID && JANDIRA_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = JANDIRA_RIFA_DATES[r.month];
  }
});

// Mirela — registros já informados
const MIRELA_ID = SEED_PARTICIPANTS.find(p => p.name === "Mirela").id;

SEED_PAYMENTS.push(
  { id: 800001, participantId: MIRELA_ID, month: 1, amount: 100, fine: 0, date: "2026-01-06" },
  { id: 800002, participantId: MIRELA_ID, month: 2, amount: 100, fine: 0, date: "2026-02-07" },
  { id: 800003, participantId: MIRELA_ID, month: 3, amount: 100, fine: 0, date: "2026-03-07" },
  { id: 800004, participantId: MIRELA_ID, month: 4, amount: 100, fine: 0, date: "2026-03-30" }, // antecipado
  { id: 800005, participantId: MIRELA_ID, month: 5, amount: 100, fine: 0, date: "2026-04-29" },
  { id: 800006, participantId: MIRELA_ID, month: 6, amount: 100, fine: 0, date: "2026-06-02" },
);

// 1° empréstimo: R$200 em 23/01 — quitado em 18/03, com juros recorrentes (40 em 20/02 + 40 em 18/03 = 80 total)
SEED_LOANS.push({
  id: 800101, participantId: MIRELA_ID, amount: 200, interest: 80, startMonth: 1, startDay: 23,
  paid: true, paidMonth: 3, paidDate: "2026-03-18",
  interestPaid: 80, interestPaidDate: "2026-03-18",
  interestPayments: [
    { amount: 40, date: "2026-02-20" },
    { amount: 40, date: "2026-03-18" },
  ],
});

// 2° empréstimo: R$100 em 24/02 — quitado em 18/03, com 1 parcela de juros (20)
SEED_LOANS.push({
  id: 800102, participantId: MIRELA_ID, amount: 100, interest: 20, startMonth: 2, startDay: 24,
  paid: true, paidMonth: 3, paidDate: "2026-03-18",
  interestPaid: 20, interestPaidDate: "2026-03-18",
  interestPayments: [
    { amount: 20, date: "2026-03-18" },
  ],
});

const MIRELA_RIFA_DATES = { 2: "2026-02-07", 4: "2026-04-29" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === MIRELA_ID && MIRELA_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = MIRELA_RIFA_DATES[r.month];
  }
});

// Vilhena — registros já informados
const VILHENA_ID = SEED_PARTICIPANTS.find(p => p.name === "Vilhena").id;

SEED_PAYMENTS.push(
  { id: 900001, participantId: VILHENA_ID, month: 1, amount: 100, fine: 0, date: "2026-01-04" },
  { id: 900002, participantId: VILHENA_ID, month: 2, amount: 100, fine: 0, date: "2026-02-05" },
  { id: 900003, participantId: VILHENA_ID, month: 3, amount: 100, fine: 0, date: "2026-03-05" },
  { id: 900004, participantId: VILHENA_ID, month: 4, amount: 100, fine: 0, date: "2026-04-02" },
  { id: 900005, participantId: VILHENA_ID, month: 5, amount: 100, fine: 0, date: "2026-05-05" },
  { id: 900006, participantId: VILHENA_ID, month: 6, amount: 100, fine: 0, date: "2026-06-03" },
);

// 1° empréstimo: R$300 em 09/01 — em aberto, 5 parcelas de juros pagas (60 cada = 300 total)
SEED_LOANS.push({
  id: 900101, participantId: VILHENA_ID, amount: 300, interest: 300, startMonth: 1, startDay: 9,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 300, interestPaidDate: "2026-06-08",
  interestPayments: [
    { amount: 60, date: "2026-02-08" },
    { amount: 60, date: "2026-03-09" },
    { amount: 60, date: "2026-04-09" },
    { amount: 60, date: "2026-05-08" },
    { amount: 60, date: "2026-06-08" },
  ],
});

// 2° empréstimo: R$500 em 09/02 — em aberto, 4 parcelas de juros pagas (100 cada = 400 total)
SEED_LOANS.push({
  id: 900102, participantId: VILHENA_ID, amount: 500, interest: 400, startMonth: 2, startDay: 9,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 400, interestPaidDate: "2026-06-03",
  interestPayments: [
    { amount: 100, date: "2026-03-05" },
    { amount: 100, date: "2026-04-02" },
    { amount: 100, date: "2026-05-05" },
    { amount: 100, date: "2026-06-03" },
  ],
});

// 3° empréstimo: R$200 em 08/04 — em aberto, 2 parcelas de juros pagas (40 cada = 80 total)
SEED_LOANS.push({
  id: 900103, participantId: VILHENA_ID, amount: 200, interest: 80, startMonth: 4, startDay: 8,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 80, interestPaidDate: "2026-06-03",
  interestPayments: [
    { amount: 40, date: "2026-05-05" },
    { amount: 40, date: "2026-06-03" },
  ],
});

const VILHENA_RIFA_DATES = { 2: "2026-02-19", 4: "2026-04-29" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === VILHENA_ID && VILHENA_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = VILHENA_RIFA_DATES[r.month];
  }
});

// Cris — registros já informados
const CRIS_ID = SEED_PARTICIPANTS.find(p => p.name === "Cris").id;

SEED_PAYMENTS.push(
  { id: 1000001, participantId: CRIS_ID, month: 1, amount: 100, fine: 0, date: "2026-01-04" },
  { id: 1000002, participantId: CRIS_ID, month: 2, amount: 100, fine: 0, date: "2026-02-04" },
  { id: 1000003, participantId: CRIS_ID, month: 3, amount: 100, fine: 0, date: "2026-03-06" },
  { id: 1000004, participantId: CRIS_ID, month: 4, amount: 100, fine: 0, date: "2026-03-12" }, // antecipado
  { id: 1000005, participantId: CRIS_ID, month: 5, amount: 100, fine: 0, date: "2026-03-12" }, // antecipado
  { id: 1000006, participantId: CRIS_ID, month: 6, amount: 100, fine: 0, date: "2026-03-19" }, // antecipado
  { id: 1000007, participantId: CRIS_ID, month: 7, amount: 100, fine: 0, date: "2026-03-19" }, // antecipado
  { id: 1000008, participantId: CRIS_ID, month: 8, amount: 100, fine: 0, date: "2026-05-05" }, // antecipado
  { id: 1000009, participantId: CRIS_ID, month: 9, amount: 100, fine: 0, date: "2026-06-03" }, // antecipado
);

// contribuição voluntária de juros (sem empréstimo) — mesma situação da Jandira
SEED_LOANS.push({
  id: 1000101, participantId: CRIS_ID, amount: 0, interest: 140, startMonth: 4, startDay: 22,
  paid: true, paidMonth: 4, paidDate: "2026-04-22",
  interestPaid: 140, interestPaidDate: "2026-05-06",
  interestPayments: [
    { amount: 50, date: "2026-04-22", note: "contribuição voluntária" },
    { amount: 50, date: "2026-05-03", note: "contribuição voluntária" },
    { amount: 40, date: "2026-05-06", note: "contribuição voluntária" },
  ],
  voluntary: true,
});

const CRIS_RIFA_DATES = { 2: "2026-02-19", 4: "2026-04-10" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === CRIS_ID && CRIS_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = CRIS_RIFA_DATES[r.month];
  }
});

// Socorro — registros já informados (mensalidades pagas via Claudia)
const SOCORRO_ID = SEED_PARTICIPANTS.find(p => p.name === "Socorro").id;

SEED_PAYMENTS.push(
  { id: 1100001, participantId: SOCORRO_ID, month: 1, amount: 100, fine: 0, date: "2026-01-04" },
  { id: 1100002, participantId: SOCORRO_ID, month: 2, amount: 100, fine: 0, date: "2026-02-02" },
  { id: 1100003, participantId: SOCORRO_ID, month: 3, amount: 100, fine: 0, date: "2026-03-15" },
  { id: 1100004, participantId: SOCORRO_ID, month: 4, amount: 100, fine: 0, date: "2026-04-01" },
  { id: 1100005, participantId: SOCORRO_ID, month: 5, amount: 100, fine: 0, date: "2026-05-06" },
  { id: 1100006, participantId: SOCORRO_ID, month: 6, amount: 100, fine: 0, date: "2026-06-03" },
);

// 1° empréstimo: R$150 em 14/03 — quitado em 27/04 com R$180 (150 + 30 de juros, 20%)
SEED_LOANS.push({
  id: 1100101, participantId: SOCORRO_ID, amount: 150, interest: 30, startMonth: 3, startDay: 14,
  paid: true, paidMonth: 4, paidDate: "2026-04-27",
  interestPaid: 30, interestPaidDate: "2026-04-27",
  interestPayments: [
    { amount: 30, date: "2026-04-27" },
  ],
});

// contribuição voluntária de juros (sem empréstimo) — mesma situação da Jandira/Cris
SEED_LOANS.push({
  id: 1100102, participantId: SOCORRO_ID, amount: 0, interest: 50, startMonth: 6, startDay: 3,
  paid: true, paidMonth: 6, paidDate: "2026-06-03",
  interestPaid: 50, interestPaidDate: "2026-06-03",
  interestPayments: [
    { amount: 50, date: "2026-06-03", note: "contribuição voluntária" },
  ],
  voluntary: true,
});

const SOCORRO_RIFA_DATES = { 2: "2026-02-08", 4: "2026-04-12", 6: "2026-06-03" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === SOCORRO_ID && SOCORRO_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = SOCORRO_RIFA_DATES[r.month];
  }
});

// Harlene — registros já informados
const HARLENE_ID = SEED_PARTICIPANTS.find(p => p.name === "Harlene").id;

SEED_PAYMENTS.push(
  { id: 1200001, participantId: HARLENE_ID, month: 1, amount: 100, fine: 0, date: "2026-01-05" },
  { id: 1200002, participantId: HARLENE_ID, month: 2, amount: 100, fine: 0, date: "2026-02-06" },
  { id: 1200003, participantId: HARLENE_ID, month: 3, amount: 100, fine: 0, date: "2026-03-05" },
  { id: 1200004, participantId: HARLENE_ID, month: 4, amount: 100, fine: 0, date: "2026-04-07" },
  { id: 1200005, participantId: HARLENE_ID, month: 5, amount: 100, fine: 0, date: "2026-05-04" },
  { id: 1200006, participantId: HARLENE_ID, month: 6, amount: 100, fine: 0, date: "2026-06-04" },
);

// sem empréstimo

const HARLENE_RIFA_DATES = { 2: "2026-02-06", 4: "2026-04-07", 6: "2026-06-04" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === HARLENE_ID && HARLENE_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = HARLENE_RIFA_DATES[r.month];
  }
});

// Veloso — registros já informados
const VELOSO_ID = SEED_PARTICIPANTS.find(p => p.name === "Veloso").id;

SEED_PAYMENTS.push(
  { id: 1300001, participantId: VELOSO_ID, month: 1, amount: 100, fine: 0, date: "2026-01-11" },
  { id: 1300002, participantId: VELOSO_ID, month: 2, amount: 100, fine: 0, date: "2026-02-15" },
  { id: 1300003, participantId: VELOSO_ID, month: 3, amount: 100, fine: 0, date: "2026-03-07" },
  { id: 1300004, participantId: VELOSO_ID, month: 4, amount: 100, fine: 0, date: "2026-04-11" },
  { id: 1300005, participantId: VELOSO_ID, month: 5, amount: 100, fine: 0, date: "2026-05-14" },
  { id: 1300006, participantId: VELOSO_ID, month: 6, amount: 100, fine: 0, date: "2026-06-04" },
);

// sem empréstimo

const VELOSO_RIFA_DATES = { 2: "2026-02-15", 4: "2026-04-11", 6: "2026-06-04" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === VELOSO_ID && VELOSO_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = VELOSO_RIFA_DATES[r.month];
  }
});

// Nega — registros já informados
const NEGA_ID = SEED_PARTICIPANTS.find(p => p.name === "Nega").id;

SEED_PAYMENTS.push(
  { id: 1400001, participantId: NEGA_ID, month: 1, amount: 100, fine: 0, date: "2026-01-05" },
  { id: 1400002, participantId: NEGA_ID, month: 2, amount: 100, fine: 0, date: "2026-02-10" },
  { id: 1400003, participantId: NEGA_ID, month: 3, amount: 100, fine: 0, date: "2026-03-09" },
  { id: 1400004, participantId: NEGA_ID, month: 4, amount: 100, fine: 0, date: "2026-04-10" },
  { id: 1400005, participantId: NEGA_ID, month: 5, amount: 100, fine: 0, date: "2026-05-08" },
  { id: 1400006, participantId: NEGA_ID, month: 6, amount: 100, fine: 0, date: "2026-06-08" },
);

// 1° empréstimo: R$300 em 02/03 — quitado em 06/05, juros recorrentes (60+60=120 total)
SEED_LOANS.push({
  id: 1400101, participantId: NEGA_ID, amount: 300, interest: 120, startMonth: 3, startDay: 2,
  paid: true, paidMonth: 5, paidDate: "2026-05-06",
  interestPaid: 120, interestPaidDate: "2026-05-02",
  interestPayments: [
    { amount: 60, date: "2026-04-02" },
    { amount: 60, date: "2026-05-02" },
  ],
});

// 2° empréstimo: R$1000 em 06/04 — EM ABERTO. Pagamento parcial de R$300 do principal em 06/05
// (saldo devedor passa a R$700), juros recalculados sobre o saldo a cada parcela.
SEED_LOANS.push({
  id: 1400102, participantId: NEGA_ID, amount: 1000, interest: 340, startMonth: 4, startDay: 6,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 340, interestPaidDate: "2026-06-09",
  interestPayments: [
    { amount: 200, date: "2026-05-06", note: "juros sobre R$1000" },
    { amount: 140, date: "2026-06-09", note: "juros sobre saldo de R$700" },
  ],
  amountPaid: 300, // pagamento parcial do principal em 06/05
  principalPayments: [
    { amount: 300, date: "2026-05-06" },
  ],
});

const NEGA_RIFA_DATES = { 2: "2026-02-10", 4: "2026-04-10", 6: "2026-06-15" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === NEGA_ID && NEGA_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = NEGA_RIFA_DATES[r.month];
  }
});

// Deise — registros já informados
const DEISE_ID = SEED_PARTICIPANTS.find(p => p.name === "Deise").id;

SEED_PAYMENTS.push(
  { id: 1500001, participantId: DEISE_ID, month: 1, amount: 100, fine: 0, date: "2026-01-15" },
  { id: 1500002, participantId: DEISE_ID, month: 2, amount: 100, fine: 0, date: "2026-02-15" },
  { id: 1500003, participantId: DEISE_ID, month: 3, amount: 100, fine: 0, date: "2026-03-14" },
  { id: 1500004, participantId: DEISE_ID, month: 4, amount: 100, fine: 0, date: "2026-04-15" },
  { id: 1500005, participantId: DEISE_ID, month: 5, amount: 100, fine: 0, date: "2026-05-06" },
  { id: 1500006, participantId: DEISE_ID, month: 6, amount: 100, fine: 0, date: "2026-06-11" },
);

// 1° empréstimo: R$200 em 20/02 — em aberto, 4 parcelas de juros (40 cada = 160 total)
SEED_LOANS.push({
  id: 1500101, participantId: DEISE_ID, amount: 200, interest: 160, startMonth: 2, startDay: 20,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 160, interestPaidDate: "2026-06-11",
  interestPayments: [
    { amount: 40, date: "2026-03-21" },
    { amount: 40, date: "2026-04-07" },
    { amount: 40, date: "2026-05-06" },
    { amount: 40, date: "2026-06-11" },
  ],
});

// 2° empréstimo: R$120 em 25/03 — em aberto, 3 parcelas de juros (24 cada = 72 total)
SEED_LOANS.push({
  id: 1500102, participantId: DEISE_ID, amount: 120, interest: 72, startMonth: 3, startDay: 25,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 72, interestPaidDate: "2026-06-11",
  interestPayments: [
    { amount: 24, date: "2026-04-07" },
    { amount: 24, date: "2026-05-06" },
    { amount: 24, date: "2026-06-11" },
  ],
});

const DEISE_RIFA_DATES = { 2: "2026-02-28", 4: "2026-04-29", 6: "2026-06-11" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === DEISE_ID && DEISE_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = DEISE_RIFA_DATES[r.month];
  }
});

// Day — registros já informados
const DAY_ID = SEED_PARTICIPANTS.find(p => p.name === "Day").id;

SEED_PAYMENTS.push(
  { id: 1600001, participantId: DAY_ID, month: 1, amount: 100, fine: 0, date: "2026-01-04" },
  { id: 1600002, participantId: DAY_ID, month: 2, amount: 100, fine: 0, date: "2026-02-13" },
  { id: 1600003, participantId: DAY_ID, month: 3, amount: 100, fine: 0, date: "2026-03-11" },
  { id: 1600004, participantId: DAY_ID, month: 4, amount: 100, fine: 0, date: "2026-04-10" },
  { id: 1600005, participantId: DAY_ID, month: 5, amount: 100, fine: 0, date: "2026-05-13" },
  { id: 1600006, participantId: DAY_ID, month: 6, amount: 100, fine: 0, date: "2026-06-11" },
);

// 1° empréstimo: R$200 em 16/02 — em aberto, 4 parcelas de juros (40 cada = 160 total)
SEED_LOANS.push({
  id: 1600101, participantId: DAY_ID, amount: 200, interest: 160, startMonth: 2, startDay: 16,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 160, interestPaidDate: "2026-06-11",
  interestPayments: [
    { amount: 40, date: "2026-03-10" },
    { amount: 40, date: "2026-04-10" },
    { amount: 40, date: "2026-05-13" },
    { amount: 40, date: "2026-06-11" },
  ],
});

// 2° empréstimo: R$200 em 18/04 — em aberto, 2 parcelas de juros (40 cada = 80 total)
SEED_LOANS.push({
  id: 1600102, participantId: DAY_ID, amount: 200, interest: 80, startMonth: 4, startDay: 18,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 80, interestPaidDate: "2026-06-11",
  interestPayments: [
    { amount: 40, date: "2026-05-13" },
    { amount: 40, date: "2026-06-11" },
  ],
});

const DAY_RIFA_DATES = { 2: "2026-02-13", 4: "2026-04-29" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === DAY_ID && DAY_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = DAY_RIFA_DATES[r.month];
  }
});

// Stefany — registros já informados
const STEFANY_ID = SEED_PARTICIPANTS.find(p => p.name === "Stefany").id;

SEED_PAYMENTS.push(
  { id: 1700001, participantId: STEFANY_ID, month: 1, amount: 100, fine: 0, date: "2026-01-09" },
  { id: 1700002, participantId: STEFANY_ID, month: 2, amount: 100, fine: 0, date: "2026-02-09" },
  { id: 1700003, participantId: STEFANY_ID, month: 3, amount: 100, fine: 0, date: "2026-03-11" },
  { id: 1700004, participantId: STEFANY_ID, month: 4, amount: 100, fine: 0, date: "2026-04-10" },
  { id: 1700005, participantId: STEFANY_ID, month: 5, amount: 100, fine: 0, date: "2026-05-12" },
  { id: 1700006, participantId: STEFANY_ID, month: 6, amount: 100, fine: 0, date: "2026-06-11" },
);

// 1° empréstimo: R$300 em 12/01 — EM ABERTO, 5 parcelas de juros (60 cada = 300 total)
SEED_LOANS.push({
  id: 1700101, participantId: STEFANY_ID, amount: 300, interest: 300, startMonth: 1, startDay: 12,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 300, interestPaidDate: "2026-06-11",
  interestPayments: [
    { amount: 60, date: "2026-02-09" },
    { amount: 60, date: "2026-03-11" },
    { amount: 60, date: "2026-04-10" },
    { amount: 60, date: "2026-05-12" },
    { amount: 60, date: "2026-06-11" },
  ],
});

// 2° empréstimo: R$150 em 12/03 — QUITADO em 13/05, 2 parcelas de juros (30+30 = 60 total)
SEED_LOANS.push({
  id: 1700102, participantId: STEFANY_ID, amount: 150, interest: 60, startMonth: 3, startDay: 12,
  paid: true, paidMonth: 5, paidDate: "2026-05-13",
  interestPaid: 60, interestPaidDate: "2026-05-12",
  interestPayments: [
    { amount: 30, date: "2026-04-10" },
    { amount: 30, date: "2026-05-12" },
  ],
});

// 3° empréstimo: R$150 em 16/04 — EM ABERTO, 2 parcelas de juros (30+30 = 60 total)
SEED_LOANS.push({
  id: 1700103, participantId: STEFANY_ID, amount: 150, interest: 60, startMonth: 4, startDay: 16,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 60, interestPaidDate: "2026-06-11",
  interestPayments: [
    { amount: 30, date: "2026-05-12" },
    { amount: 30, date: "2026-06-11" },
  ],
});

// 4° empréstimo: R$250 em 14/05 — EM ABERTO, 1 parcela de juros (50)
SEED_LOANS.push({
  id: 1700104, participantId: STEFANY_ID, amount: 250, interest: 50, startMonth: 5, startDay: 14,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 50, interestPaidDate: "2026-06-11",
  interestPayments: [
    { amount: 50, date: "2026-06-11" },
  ],
});

const STEFANY_RIFA_DATES = { 2: "2026-02-21", 4: "2026-04-29" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === STEFANY_ID && STEFANY_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = STEFANY_RIFA_DATES[r.month];
  }
});

// Adalberto — registros já informados (ganhador da rifa de Fevereiro)
const ADALBERTO_DATA_ID = SEED_PARTICIPANTS.find(p => p.name === "Adalberto").id;

SEED_PAYMENTS.push(
  { id: 1800001, participantId: ADALBERTO_DATA_ID, month: 1, amount: 100, fine: 0, date: "2026-01-12" },
  { id: 1800002, participantId: ADALBERTO_DATA_ID, month: 2, amount: 100, fine: 0, date: "2026-02-08" },
  { id: 1800003, participantId: ADALBERTO_DATA_ID, month: 3, amount: 100, fine: 0, date: "2026-03-14" },
  { id: 1800004, participantId: ADALBERTO_DATA_ID, month: 4, amount: 100, fine: 0, date: "2026-04-13" },
  { id: 1800005, participantId: ADALBERTO_DATA_ID, month: 5, amount: 100, fine: 0, date: "2026-05-14" },
  { id: 1800006, participantId: ADALBERTO_DATA_ID, month: 6, amount: 100, fine: 0, date: "2026-06-13" },
);

// 1° empréstimo: R$200 em 13/01 — QUITADO em 13/04 (via Claudia), 2 parcelas de juros (40+40=80)
SEED_LOANS.push({
  id: 1800101, participantId: ADALBERTO_DATA_ID, amount: 200, interest: 80, startMonth: 1, startDay: 13,
  paid: true, paidMonth: 4, paidDate: "2026-04-13",
  interestPaid: 80, interestPaidDate: "2026-03-13",
  interestPayments: [
    { amount: 40, date: "2026-02-13" },
    { amount: 40, date: "2026-03-13" },
  ],
});

// 2° empréstimo: R$200 em 15/03 — EM ABERTO, 3 parcelas de juros (40 cada = 120 total)
// Nota: dois registros em 13/04 (computado + pagamento normal via Claudia)
SEED_LOANS.push({
  id: 1800102, participantId: ADALBERTO_DATA_ID, amount: 200, interest: 120, startMonth: 3, startDay: 15,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 120, interestPaidDate: "2026-06-14",
  interestPayments: [
    { amount: 40, date: "2026-04-13", note: "via Claudia (computado)" },
    { amount: 40, date: "2026-05-13", note: "via Claudia" },
    { amount: 40, date: "2026-06-14" },
  ],
});

// 3° empréstimo: R$200 em 27/05 — EM ABERTO, nenhum pagamento de juros ainda
SEED_LOANS.push({
  id: 1800103, participantId: ADALBERTO_DATA_ID, amount: 200, interest: 0, startMonth: 5, startDay: 27,
  paid: false, paidMonth: null, paidDate: null,
  interestPaid: 0, interestPaidDate: null,
  interestPayments: [],
});

const ADALBERTO_RIFA_DATES = { 2: "2026-02-25", 4: "2026-04-22" };
SEED_RIFAS.forEach(r => {
  if (r.participantId === ADALBERTO_DATA_ID && ADALBERTO_RIFA_DATES[r.month]) {
    r.paid = true;
    r.amount = RIFA_VALUE;
    r.date = ADALBERTO_RIFA_DATES[r.month];
  }
});

const fmt = (n) => `R$ ${Number(n).toFixed(2).replace(".", ",")}`;
const calcFine = (day) => day >= 23 ? 20 : day >= 16 ? 10 : 0;

// O vencimento do empréstimo é sempre o MESMO DIA do mês da data do empréstimo,
// avançando 1 mês a cada parcela de juros já paga (independente do dia em que o pagamento foi feito).
function getNextDueDate(l) {
  if (l.paid) return null;
  const paymentsCount = l.interestPayments ? l.interestPayments.length : ((l.interestPaid || 0) > 0 ? 1 : 0);
  const dueMonth = l.startMonth + paymentsCount + 1;
  const day = l.startDay || 1;
  return `2026-${String(dueMonth).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}

function saveData(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}
function loadData(key, fallback) {
  try {
    const r = localStorage.getItem(key);
    return r ? JSON.parse(r) : fallback;
  } catch (e) { return fallback; }
}

// ── UI ────────────────────────────────────────────────────────────
function Badge({ color, children }) {
  const map = {
    green:  ["#0d2e22", C.green,  "#1a5c40"],
    red:    ["#2e0d0d", C.red,    "#5c1a1a"],
    gold:   ["#2e260a", C.gold,   "#5c4e14"],
    blue:   ["#0d1e2e", C.blue,   "#1a3a5c"],
    purple: ["#1a0d2e", C.purple, "#36185c"],
    gray:   ["#1a1e2e", C.muted,  "#2a3050"],
  };
  const [bg, text, border] = map[color] || map.gray;
  return <span style={{ background: bg, color: text, border: `1px solid ${border}`, borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 600 }}>{children}</span>;
}

function Card({ children, style }) {
  return <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20, ...style }}>{children}</div>;
}

function StatCard({ label, value, sub, accent }) {
  return (
    <Card style={{ flex: 1, minWidth: 140 }}>
      <div style={{ color: C.muted, fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
      <div style={{ color: accent || C.gold, fontSize: 24, fontWeight: 800, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>{sub}</div>}
    </Card>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
      <div style={{ width: 3, height: 20, background: C.gold, borderRadius: 2 }} />
      <span style={{ color: C.text, fontSize: 16, fontWeight: 700 }}>{children}</span>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 24, width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span style={{ color: C.text, fontSize: 17, fontWeight: 700 }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 20 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FInput({ label, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>}
      <input style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: "10px 12px", fontSize: 14, outline: "none", boxSizing: "border-box" }} {...props} />
    </div>
  );
}

function FSelect({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>}
      <select style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: "10px 12px", fontSize: 14, outline: "none", boxSizing: "border-box" }} {...props}>{children}</select>
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", style }) {
  const v = {
    primary: { background: C.gold,  color: "#0f1117", fontWeight: 700, border: "none" },
    danger:  { background: C.red,   color: "#fff",    fontWeight: 700, border: "none" },
    ghost:   { background: "transparent", color: C.muted, border: `1px solid ${C.border}`, fontWeight: 600 },
    success: { background: C.green, color: "#0f1117", fontWeight: 700, border: "none" },
    info:    { background: C.blue,  color: "#0f1117", fontWeight: 700, border: "none" },
  };
  return <button onClick={onClick} style={{ padding: "9px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13, ...v[variant], ...style }}>{children}</button>;
}

function InfoBox({ children }) {
  return <div style={{ background: C.surface, borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13 }}>{children}</div>;
}

// ── TABS ──────────────────────────────────────────────────────────

function Dashboard({ participants, payments, rifas, loans }) {
  const activeCount = participants.filter(p => p.active).length;
  const totalCapital = useMemo(() => {
    const m = payments.reduce((s, p) => s + p.amount + p.fine, 0);
    const r = rifas.filter(r => r.paid).reduce((s, r) => s + r.amount, 0);
    const prizes = RIFA_MONTHS.filter(m => m <= CURRENT_MONTH).length * 150;
    const i = loans.reduce((s, l) => s + l.interest, 0);
    return m + r - prizes + i;
  }, [payments, rifas, loans]);

  const totalInterest = loans.reduce((s, l) => s + l.interest, 0);
  const outstandingTotal = loans.filter(l => !l.paid).reduce((s, l) => s + (l.amount - (l.amountPaid || 0)), 0);
  const fmtDate = (d) => d ? d.split("-").reverse().join("/") : "—";

  // calcula o próximo vencimento de cada empréstimo aberto, e ordena por data
  const activeLoans = useMemo(() => {
    return loans.filter(l => !l.paid).map(l => ({ ...l, nextDueStr: getNextDueDate(l) }))
      .sort((a, b) => a.nextDueStr.localeCompare(b.nextDueStr));
  }, [loans]);

  const pendingPay = useMemo(() => {
    let c = 0;
    participants.filter(p => p.active).forEach(p => {
      for (let m = 1; m <= CURRENT_MONTH; m++)
        if (!payments.find(x => x.participantId === p.id && x.month === m)) c++;
    });
    return c;
  }, [participants, payments]);

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <div style={{ color: C.gold, fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>Junho 2026 · Mês {CURRENT_MONTH} de 12</div>
        <h2 style={{ color: C.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Visão Geral</h2>
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
        <StatCard label="Capital Total" value={fmt(totalCapital)} sub="contribuições + juros" />
        <StatCard label="Juros" value={fmt(totalInterest)} accent={C.green} sub="empréstimos" />
        <StatCard label="Fora da Caixinha" value={fmt(outstandingTotal)} accent={C.red} sub={`${activeLoans.length} empréstimo(s) em aberto`} />
        <StatCard label="Participantes" value={activeCount} accent={C.blue} sub="ativos" />
        <StatCard label="Mensalidades" value={pendingPay} accent={pendingPay > 0 ? C.red : C.green} sub="pendentes" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card>
          <SectionTitle>Empréstimos Ativos</SectionTitle>
          {activeLoans.length === 0
            ? <p style={{ color: C.muted, fontSize: 13 }}>Nenhum em aberto.</p>
            : activeLoans.map(l => {
                const p = participants.find(x => x.id === l.participantId);
                return (
                  <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ color: C.text, fontSize: 13 }}>{p?.name}</span>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ color: C.muted, fontSize: 12 }}>{fmt(l.amount)}</span>
                      <span style={{ color: C.gold, fontSize: 11 }}>venc. {fmtDate(l.nextDueStr)}</span>
                    </div>
                  </div>
                );
              })
          }
        </Card>
        <Card>
          <SectionTitle>Próximas Rifas</SectionTitle>
          {RIFA_MONTHS.filter(m => m > CURRENT_MONTH).map(m => (
            <div key={m} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.text, fontSize: 13 }}>Rifa de {MONTH_NAMES[m - 1]}</span>
              <Badge color="blue">Em breve</Badge>
            </div>
          ))}
        </Card>
      </div>
      <Card>
        <SectionTitle>Progresso do Ano</SectionTitle>
        <div style={{ display: "flex", gap: 3 }}>
          {MONTH_NAMES.map((name, i) => {
            const m = i + 1;
            const done = m <= CURRENT_MONTH;
            const isRifa = RIFA_MONTHS.includes(m);
            return (
              <div key={m} style={{ flex: 1, textAlign: "center" }}>
                <div style={{ height: 26, borderRadius: 6, background: done ? (isRifa ? C.purple : C.gold) : C.surface, border: `1px solid ${done ? "transparent" : C.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: done ? "#0f1117" : C.muted }}>{name}</div>
                {isRifa && <div style={{ width: 4, height: 4, borderRadius: 2, background: C.purple, margin: "2px auto 0" }} />}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 3, background: C.gold }} /><span style={{ color: C.muted, fontSize: 11 }}>Mês concluído</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 3, background: C.purple }} /><span style={{ color: C.muted, fontSize: 11 }}>Mês com rifa</span></div>
        </div>
      </Card>
    </div>
  );
}

function ParticipantDetail({ participant, payments, rifas, loans, onClose }) {
  if (!participant) return null;
  const pPayments = payments.filter(x => x.participantId === participant.id).sort((a, b) => a.month - b.month);
  const pLoans = loans.filter(x => x.participantId === participant.id);
  const pRifas = rifas.filter(x => x.participantId === participant.id).sort((a, b) => a.month - b.month);

  const totalPaid = pPayments.reduce((s, x) => s + x.amount + x.fine, 0);
  const totalFines = pPayments.reduce((s, x) => s + x.fine, 0);
  const totalInterest = pLoans.reduce((s, l) => s + l.interest, 0);
  const totalLoaned = pLoans.reduce((s, l) => s + l.amount, 0);
  const openLoans = pLoans.filter(l => !l.paid);
  const rifaPaidCount = pRifas.filter(r => r.paid).length;
  const rifaTotal = pRifas.filter(r => r.paid).reduce((s, r) => s + r.amount, 0);
  const missingMonths = MONTH_NAMES.map((_, i) => i + 1).filter(m => m <= CURRENT_MONTH && !pPayments.find(p => p.month === m));
  const interestMissing = Math.max(0, INTEREST_GOAL - totalInterest);
  const fmtDate = (d) => d ? d.split("-").reverse().join("/") : "—";

  return (
    <Modal title={participant.name} onClose={onClose}>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <Badge color={participant.active ? "green" : "gray"}>{participant.active ? "Ativo" : "Inativo"}</Badge>
        <Badge color={totalInterest >= INTEREST_GOAL ? "green" : "red"}>{totalInterest >= INTEREST_GOAL ? "Meta de juros atingida" : `Faltam ${fmt(interestMissing)} p/ meta`}</Badge>
      </div>

      {/* resumo geral */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 18 }}>
        <InfoBox><b style={{ color: C.gold }}>{fmt(totalPaid)}</b><br /><span style={{ color: C.muted }}>Total em mensalidades</span></InfoBox>
        <InfoBox><b style={{ color: C.green }}>{fmt(totalInterest)}</b><br /><span style={{ color: C.muted }}>Juros gerados</span></InfoBox>
        <InfoBox><b style={{ color: C.blue }}>{fmt(totalLoaned)}</b><br /><span style={{ color: C.muted }}>Total emprestado</span></InfoBox>
        <InfoBox><b style={{ color: C.purple }}>{fmt(rifaTotal)}</b><br /><span style={{ color: C.muted }}>{rifaPaidCount} rifa(s) paga(s)</span></InfoBox>
      </div>

      {/* mensalidades */}
      <SectionTitle>Mensalidades</SectionTitle>
      <div style={{ marginBottom: 16 }}>
        {pPayments.length === 0 && <p style={{ color: C.muted, fontSize: 13 }}>Nenhuma mensalidade registrada.</p>}
        {pPayments.map(pay => (
          <div key={pay.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.border}`, fontSize: 13 }}>
            <span style={{ color: C.text }}>{MONTH_NAMES[pay.month - 1]}</span>
            <span style={{ color: C.muted }}>Pago em {fmtDate(pay.date)}{pay.fine > 0 ? ` · multa ${fmt(pay.fine)}` : ""}</span>
          </div>
        ))}
        {missingMonths.length > 0 && (
          <div style={{ marginTop: 8, color: C.red, fontSize: 12 }}>⚠️ Pendente: {missingMonths.map(m => MONTH_NAMES[m - 1]).join(", ")}</div>
        )}
        {totalFines > 0 && <div style={{ marginTop: 6, color: C.gold, fontSize: 12 }}>Total em multas: {fmt(totalFines)}</div>}
      </div>

      {/* empréstimos */}
      <SectionTitle>Empréstimos</SectionTitle>
      <div style={{ marginBottom: 16 }}>
        {pLoans.length === 0 && <p style={{ color: C.muted, fontSize: 13 }}>Nenhum empréstimo registrado.</p>}
        {pLoans.map((l, idx) => {
          const loanDateStr = `2026-${String(l.startMonth).padStart(2,"0")}-${String(l.startDay || 1).padStart(2,"0")}`;
          const interestOwed = Math.max(0, l.interest - (l.interestPaid || 0));
          const nextDueStr = getNextDueDate(l);
          const amountPaid = l.amountPaid || 0;
          const balance = l.amount - amountPaid;

          return (
            <div key={l.id} style={{ padding: "10px 0", borderBottom: `1px solid ${C.border}`, fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <span style={{ color: C.text, fontWeight: 700 }}>
                  {l.voluntary ? "Contribuição voluntária de juros" : `${idx + 1}° empréstimo ${fmt(l.amount)} em ${fmtDate(loanDateStr)}`}
                </span>
                <Badge color={l.voluntary ? "purple" : l.paid ? "green" : "red"}>{l.voluntary ? "Sem empréstimo" : l.paid ? "Quitado" : "Em aberto"}</Badge>
              </div>
              <div style={{ color: C.muted, marginTop: 4 }}>
                Juros gerados: <span style={{ color: C.green, fontWeight: 600 }}>{fmt(l.interest)}</span>
              </div>
              {l.interestPayments && l.interestPayments.length > 0 ? (
                l.interestPayments.map((ip, ipIdx) => (
                  <div key={ipIdx} style={{ color: C.muted, marginTop: 2 }}>
                    {fmt(ip.amount)} de juros pago em <span style={{ color: C.text }}>{fmtDate(ip.date)}</span>
                    {ip.note && <span style={{ color: C.gold, fontSize: 11 }}> ({ip.note})</span>}
                  </div>
                ))
              ) : (l.interestPaid || 0) > 0 && (
                <div style={{ color: C.muted, marginTop: 2 }}>
                  Juros pagos em <span style={{ color: C.text }}>{fmtDate(l.interestPaidDate)}</span>
                  {interestOwed > 0 && <span style={{ color: C.gold }}> · restam {fmt(interestOwed)}</span>}
                </div>
              )}
              {!l.voluntary && l.principalPayments && l.principalPayments.length > 0 && (
                <>
                  {l.principalPayments.map((pp, ppIdx) => (
                    <div key={ppIdx} style={{ color: C.blue, marginTop: 2 }}>
                      {fmt(pp.amount)} do principal devolvido em <span style={{ color: C.text }}>{fmtDate(pp.date)}</span>
                    </div>
                  ))}
                  {!l.paid && (
                    <div style={{ color: C.gold, marginTop: 2, fontWeight: 600 }}>
                      Saldo devedor: {fmt(balance)}
                    </div>
                  )}
                </>
              )}
              {l.voluntary ? null : l.paid ? (
                <div style={{ color: C.green, marginTop: 2 }}>
                  Empréstimo quitado em {fmtDate(l.paidDate) !== "—" ? fmtDate(l.paidDate) : MONTH_NAMES[(l.paidMonth || 1) - 1]}
                </div>
              ) : (
                nextDueStr && <div style={{ color: C.gold, marginTop: 2 }}>Próximo vencimento: {fmtDate(nextDueStr)}</div>
              )}
            </div>
          );
        })}
        {openLoans.length > 0 && <div style={{ marginTop: 6, color: C.red, fontSize: 12 }}>⚠️ {openLoans.length} empréstimo(s) em aberto</div>}
      </div>

      {/* rifas */}
      <SectionTitle>Rifas</SectionTitle>
      <div>
        {pRifas.map(r => (
          <div key={r.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.border}`, fontSize: 13 }}>
            <span style={{ color: C.text }}>{MONTH_NAMES[r.month - 1]}{r.winner ? " 🏆" : ""}</span>
            <span style={{ color: r.paid ? C.green : C.red }}>{r.paid ? `Pago em ${fmtDate(r.date)}` : "Pendente"}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>Fechar</Btn>
      </div>
    </Modal>
  );
}

function Participantes({ participants, payments, rifas, loans, onAdd, onToggle, onSelect }) {
  const [search, setSearch] = useState("");
  const sorted = [...participants].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const filtered = sorted.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const getStats = (pid) => {
    const paid = payments.filter(p => p.participantId === pid);
    const fines = paid.reduce((s, p) => s + p.fine, 0);
    const interest = loans.filter(l => l.participantId === pid).reduce((s, l) => s + l.interest, 0);
    const rifaDebt = rifas.filter(r => r.participantId === pid && !r.paid && RIFA_MONTHS.some(m => m <= CURRENT_MONTH)).length * RIFA_VALUE;
    return { monthsPaid: paid.length, fines, interest, rifaDebt, balance: paid.reduce((s, p) => s + p.amount, 0) };
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <SectionTitle>Participantes ({participants.filter(p => p.active).length})</SectionTitle>
        <Btn onClick={onAdd}>+ Adicionar</Btn>
      </div>
      <FInput placeholder="🔍 Buscar participante..." value={search} onChange={e => setSearch(e.target.value)} />
      {filtered.map(p => {
        const s = getStats(p.id);
        const pct = Math.min((s.interest / INTEREST_GOAL) * 100, 100);
        return (
          <Card key={p.id} style={{ marginBottom: 10, opacity: p.active ? 1 : 0.6, cursor: "pointer" }}>
            <div onClick={() => onSelect(p.id)} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ color: C.text, fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{p.name} <span style={{ color: C.muted, fontWeight: 400, fontSize: 11 }}>→ ver detalhes</span></div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <Badge color={p.active ? "green" : "gray"}>{p.active ? "Ativo" : "Inativo"}</Badge>
                  <Badge color={s.monthsPaid >= CURRENT_MONTH ? "green" : "red"}>{s.monthsPaid}/{CURRENT_MONTH} mens.</Badge>
                  {s.fines > 0 && <Badge color="gold">Multa: {fmt(s.fines)}</Badge>}
                  {s.rifaDebt > 0 && <Badge color="red">Rifa: {fmt(s.rifaDebt)}</Badge>}
                </div>
              </div>
              <div style={{ textAlign: "right", marginLeft: 12 }}>
                <div style={{ color: C.muted, fontSize: 11 }}>Contribuído</div>
                <div style={{ color: C.gold, fontWeight: 700, fontSize: 15 }}>{fmt(s.balance)}</div>
              </div>
            </div>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ color: C.muted, fontSize: 11 }}>Meta de juros: {fmt(s.interest)} / {fmt(INTEREST_GOAL)}</span>
                <span style={{ color: s.interest >= INTEREST_GOAL ? C.green : C.muted, fontSize: 11, fontWeight: 700 }}>{pct.toFixed(0)}%</span>
              </div>
              <div style={{ height: 5, background: C.surface, borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: s.interest >= INTEREST_GOAL ? C.green : C.gold, borderRadius: 4 }} />
              </div>
            </div>
            {!p.active && <div style={{ marginTop: 8 }}><Badge color="gray">Devolução estimada: {fmt(s.balance * 0.5)}</Badge></div>}
            <div style={{ marginTop: 8, textAlign: "right" }}>
              <button onClick={(e) => { e.stopPropagation(); onToggle(p.id); }} style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 6, color: C.muted, fontSize: 11, padding: "3px 8px", cursor: "pointer" }}>
                {p.active ? "Desativar" : "Reativar"}
              </button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function Mensalidades({ participants, payments, onAdd, onDelete }) {
  const [filterP, setFilterP] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null); // { participant, pay, month }
  const sortedActive = [...participants.filter(p => p.active)].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  let filtered = filterP ? sortedActive.filter(p => p.id === Number(filterP)) : sortedActive;
  if (search.trim()) filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  const fmtDate = (d) => d ? d.split("-").reverse().join("/") : "—";

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <SectionTitle>Mensalidades</SectionTitle>
        <Btn onClick={onAdd}>+ Registrar</Btn>
      </div>
      <FInput placeholder="🔍 Buscar participante..." value={search} onChange={e => setSearch(e.target.value)} />
      <FSelect value={filterP} onChange={e => setFilterP(e.target.value)}>
        <option value="">Todos os participantes</option>
        {sortedActive.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </FSelect>
      {filtered.map(p => {
        const pPay = payments.filter(x => x.participantId === p.id);
        const total = pPay.reduce((s, x) => s + x.amount + x.fine, 0);
        const fines = pPay.reduce((s, x) => s + x.fine, 0);
        return (
          <Card key={p.id} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ color: C.text, fontWeight: 700 }}>{p.name}</div>
              <div style={{ display: "flex", gap: 10 }}>
                <span style={{ color: C.muted, fontSize: 12 }}>Total: <span style={{ color: C.gold, fontWeight: 700 }}>{fmt(total)}</span></span>
                {fines > 0 && <span style={{ color: C.muted, fontSize: 12 }}>Multas: <span style={{ color: C.gold }}>{fmt(fines)}</span></span>}
              </div>
            </div>
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
              {MONTH_NAMES.map((name, i) => {
                const m = i + 1;
                const pay = pPay.find(x => x.month === m);
                const future = m > CURRENT_MONTH;
                return (
                  <div key={m} style={{ width: 36, height: 36, borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, cursor: "pointer", background: pay ? (pay.fine > 0 ? "#2e260a" : "#0d2e22") : future ? C.surface : "#2e0d0d", border: `1px solid ${pay ? (pay.fine > 0 ? C.goldDim : "#1a5c40") : future ? C.border : "#5c1a1a"}`, color: pay ? (pay.fine > 0 ? C.gold : C.green) : future ? C.muted : C.red }}
                    onClick={() => setSelected({ participant: p, pay, month: m, future })}>
                    <span>{name}</span>
                    {pay?.fine > 0 && <span style={{ fontSize: 7 }}>+{pay.fine}</span>}
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}

      {selected && (
        <Modal title={`${selected.participant.name} · ${MONTH_NAMES[selected.month - 1]}`} onClose={() => setSelected(null)}>
          {selected.pay ? (
            <>
              <InfoBox>
                <div style={{ color: C.text }}>Mensalidade: {fmt(selected.pay.amount)}</div>
                <div style={{ color: C.text }}>Data do pagamento: <b>{fmtDate(selected.pay.date)}</b></div>
                {selected.pay.fine > 0
                  ? <div style={{ color: C.gold }}>Multa aplicada: {fmt(selected.pay.fine)}</div>
                  : <div style={{ color: C.green }}>Sem multa</div>}
                <div style={{ color: C.gold, fontWeight: 700, marginTop: 4 }}>Total pago: {fmt(selected.pay.amount + selected.pay.fine)}</div>
              </InfoBox>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <Btn variant="ghost" onClick={() => setSelected(null)}>Fechar</Btn>
                <Btn variant="danger" onClick={() => { onDelete("payment", selected.pay.id); setSelected(null); }}>Remover registro</Btn>
              </div>
            </>
          ) : (
            <>
              <p style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>
                {selected.future ? "Mês ainda não chegou." : "Nenhum pagamento registrado para este mês."}
              </p>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Btn variant="ghost" onClick={() => setSelected(null)}>Fechar</Btn>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}

function Rifas({ participants, rifas, onPay, onWinner, onDelete }) {
  const [filterM, setFilterM] = useState("");
  const [selected, setSelected] = useState(null); // { participant, rifa, month }
  const months = filterM ? [Number(filterM)] : RIFA_MONTHS;
  const fmtDate = (d) => d ? d.split("-").reverse().join("/") : "—";

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <SectionTitle>Rifas</SectionTitle>
        <Btn onClick={onPay}>+ Registrar Pagamento</Btn>
      </div>
      <FSelect value={filterM} onChange={e => setFilterM(e.target.value)}>
        <option value="">Todos os meses</option>
        {RIFA_MONTHS.map(m => <option key={m} value={m}>{MONTH_NAMES[m - 1]}</option>)}
      </FSelect>
      {months.map(m => {
        const mRifas = rifas.filter(r => r.month === m);
        const total = mRifas.filter(r => r.paid).reduce((s, r) => s + r.amount, 0);
        const net = Math.max(0, total - 150);
        const isPast = m <= CURRENT_MONTH;
        const winner = mRifas.find(r => r.winner);
        const winnerName = winner ? participants.find(p => p.id === winner.participantId)?.name : null;
        const paidCount = mRifas.filter(r => r.paid).length;
        const totalP = participants.filter(p => p.active).length;
        return (
          <Card key={m} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div>
                <div style={{ color: C.text, fontWeight: 700, marginBottom: 4 }}>Rifa de {MONTH_NAMES[m - 1]}</div>
                <span style={{ color: C.muted, fontSize: 12 }}>{paidCount}/{totalP} pagos</span>
              </div>
              <Badge color={isPast ? "purple" : "blue"}>{isPast ? "Realizada" : "Futura"}</Badge>
            </div>
            {winnerName && <div style={{ marginBottom: 8 }}><Badge color="gold">🏆 Ganhador: {winnerName}</Badge></div>}
            {isPast && !winnerName && (
              <div style={{ marginBottom: 8 }}>
                <FSelect label="Definir ganhador" onChange={e => e.target.value && onWinner(m, Number(e.target.value))}>
                  <option value="">Selecionar ganhador...</option>
                  {participants.filter(p => p.active).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </FSelect>
              </div>
            )}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {participants.filter(p => p.active).map(p => {
                const rifa = mRifas.find(r => r.participantId === p.id);
                return (
                  <div key={p.id} onClick={() => setSelected({ participant: p, rifa, month: m })} style={{ background: rifa?.paid ? "#0d2e22" : "#2e0d0d", border: `1px solid ${rifa?.paid ? "#1a5c40" : "#5c1a1a"}`, borderRadius: 8, padding: "4px 8px", fontSize: 11, fontWeight: 600, color: rifa?.paid ? C.green : C.red, cursor: "pointer" }}>
                    {p.name.split(" ")[0]} {rifa?.paid ? "✓" : "✗"}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 10, background: C.surface, borderRadius: 8, padding: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: C.muted }}>Arrecadado</span>
                <span style={{ color: C.text, fontWeight: 600 }}>{fmt(total)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginTop: 2 }}>
                <span style={{ color: C.muted }}>Prêmio</span>
                <span style={{ color: C.red }}>− {fmt(150)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginTop: 4, paddingTop: 4, borderTop: `1px solid ${C.border}` }}>
                <span style={{ color: C.text, fontWeight: 700 }}>Para o capital</span>
                <span style={{ color: C.gold, fontWeight: 800 }}>{fmt(net)}</span>
              </div>
            </div>
          </Card>
        );
      })}

      {selected && (
        <Modal title={`${selected.participant.name} · Rifa de ${MONTH_NAMES[selected.month - 1]}`} onClose={() => setSelected(null)}>
          {selected.rifa?.paid ? (
            <>
              <InfoBox>
                <div style={{ color: C.text }}>Valor pago: {fmt(selected.rifa.amount)}</div>
                <div style={{ color: C.text }}>Data do pagamento: <b>{fmtDate(selected.rifa.date)}</b></div>
              </InfoBox>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <Btn variant="ghost" onClick={() => setSelected(null)}>Fechar</Btn>
                <Btn variant="danger" onClick={() => { onDelete("rifa", selected.rifa.id); setSelected(null); }}>Remover registro</Btn>
              </div>
            </>
          ) : (
            <>
              <p style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>Pagamento ainda não registrado para esta rifa.</p>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Btn variant="ghost" onClick={() => setSelected(null)}>Fechar</Btn>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}

function LoanCard({ l, p, onPaid, onPayInterest, onPayPrincipal, onDelete }) {
  const fmtDate = (d) => d ? d.split("-").reverse().join("/") : "—";
  const interestPaid = l.interestPaid || 0;
  const interestOwed = Math.max(0, l.interest - interestPaid);
  const loanDate = `2026-${String(l.startMonth).padStart(2,"0")}-${String(l.startDay || 1).padStart(2,"0")}`;
  const amountPaid = l.amountPaid || 0;
  const balance = l.amount - amountPaid;
  return (
    <Card style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: C.text, fontWeight: 700, marginBottom: 4 }}>{p?.name}</div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {l.voluntary ? (
              <span style={{ color: C.purple, fontSize: 13, fontWeight: 600 }}>Contribuição voluntária de juros (sem empréstimo)</span>
            ) : (
              <>
                <span style={{ color: C.muted, fontSize: 13 }}>Principal: <span style={{ color: C.text }}>{fmt(l.amount)}</span></span>
                <span style={{ color: C.muted, fontSize: 13 }}>Juros: <span style={{ color: C.green }}>{fmt(l.interest)}</span></span>
                <span style={{ color: C.muted, fontSize: 13 }}>Total: <span style={{ color: C.gold, fontWeight: 700 }}>{fmt(l.amount + l.interest)}</span></span>
              </>
            )}
          </div>
          {!l.voluntary && (
            <div style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
              Emprestado em <b style={{ color: C.text }}>{fmtDate(loanDate)}</b>
            </div>
          )}
          {l.interestPayments && l.interestPayments.length > 0 ? (
            l.interestPayments.map((ip, ipIdx) => (
              <div key={ipIdx} style={{ color: C.green, fontSize: 12, marginTop: 2 }}>
                Juros pago: {fmt(ip.amount)} em {fmtDate(ip.date)}
                {ip.note && <span style={{ color: C.gold }}> ({ip.note})</span>}
              </div>
            ))
          ) : interestPaid > 0 && (
            <div style={{ color: C.green, fontSize: 12, marginTop: 2 }}>
              Juros pago: {fmt(interestPaid)} em {fmtDate(l.interestPaidDate)}
            </div>
          )}
          {!l.voluntary && l.principalPayments && l.principalPayments.length > 0 && (
            l.principalPayments.map((pp, ppIdx) => (
              <div key={ppIdx} style={{ color: C.blue, fontSize: 12, marginTop: 2 }}>
                Principal devolvido: {fmt(pp.amount)} em {fmtDate(pp.date)}
              </div>
            ))
          )}
          {l.paid && !l.voluntary && (
            <div style={{ color: C.green, fontSize: 12, marginTop: 2 }}>
              Quitado em {fmtDate(l.paidDate) !== "—" ? fmtDate(l.paidDate) : MONTH_NAMES[(l.paidMonth || 1) - 1]}
            </div>
          )}
          {!l.paid && interestOwed > 0 && interestPaid > 0 && (
            <div style={{ color: C.red, fontSize: 12, marginTop: 2 }}>Juros restante: {fmt(interestOwed)}</div>
          )}
          {!l.paid && !l.voluntary && (
            <div style={{ color: C.gold, fontSize: 12, marginTop: 2, fontWeight: 600 }}>
              {amountPaid > 0 ? `Saldo devedor: ${fmt(balance)} (de ${fmt(l.amount)})` : `Fora da caixinha: ${fmt(l.amount)}`}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
          <Badge color={l.voluntary ? "purple" : l.paid ? "green" : "red"}>{l.voluntary ? "Sem empréstimo" : l.paid ? "Quitado" : "Em aberto"}</Badge>
          {!l.paid && (
            <>
              <Btn variant="info" style={{ fontSize: 11, padding: "5px 10px" }} onClick={() => onPayInterest(l.id)}>Registrar pgto. de juros</Btn>
              {!l.voluntary && <Btn variant="ghost" style={{ fontSize: 11, padding: "5px 10px" }} onClick={() => onPayPrincipal(l.id)}>Pagamento parcial do principal</Btn>}
              <Btn variant="success" style={{ fontSize: 11, padding: "5px 10px" }} onClick={() => onPaid(l.id)}>Marcar Quitado</Btn>
            </>
          )}
          <button onClick={() => onDelete("loan", l.id)} style={{ background: "none", border: "none", color: C.muted, fontSize: 11, cursor: "pointer" }}>✕ remover</button>
        </div>
      </div>
    </Card>
  );
}

function Emprestimos({ participants, loans, onAdd, onPaid, onPayInterest, onPayPrincipal, onDelete }) {
  const [filterP, setFilterP] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [expanded, setExpanded] = useState({}); // { participantId: bool }
  const sortedActive = [...participants.filter(p => p.active)].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  let filtered = loans;
  if (filterP) filtered = filtered.filter(l => l.participantId === Number(filterP));
  if (filterStatus === "open") filtered = filtered.filter(l => !l.paid);
  if (filterStatus === "paid") filtered = filtered.filter(l => l.paid);

  const outstandingTotal = loans.filter(l => !l.paid).reduce((s, l) => s + (l.amount - (l.amountPaid || 0)), 0);
  const outstandingCount = loans.filter(l => !l.paid).length;

  // agrupar por participante
  const byParticipant = sortedActive.map(p => {
    const pLoans = filtered.filter(l => l.participantId === p.id);
    const hasOpen = pLoans.some(l => !l.paid);
    return { p, pLoans, hasOpen };
  }).filter(g => g.pLoans.length > 0);

  const withOpen = byParticipant.filter(g => g.hasOpen);
  const withoutOpen = byParticipant.filter(g => !g.hasOpen);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <SectionTitle>Empréstimos</SectionTitle>
        <Btn onClick={onAdd}>+ Novo</Btn>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <StatCard label="Total Emprestado" value={fmt(loans.reduce((s, l) => s + l.amount, 0))} accent={C.blue} />
        <StatCard label="Juros Totais" value={fmt(loans.reduce((s, l) => s + l.interest, 0))} accent={C.green} />
        <StatCard label="Fora da Caixinha" value={fmt(outstandingTotal)} sub={`${outstandingCount} em aberto`} accent={C.red} />
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        <FSelect value={filterP} onChange={e => setFilterP(e.target.value)}>
          <option value="">Todos os participantes</option>
          {sortedActive.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </FSelect>
        <FSelect value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Todos</option>
          <option value="open">Em aberto</option>
          <option value="paid">Quitados</option>
        </FSelect>
      </div>

      {byParticipant.length === 0 && <Card><p style={{ color: C.muted, textAlign: "center" }}>Nenhum empréstimo encontrado.</p></Card>}

      {/* com empréstimo em aberto: sempre visível */}
      {withOpen.map(g => (
        <div key={g.p.id}>
          {g.pLoans.map(l => <LoanCard key={l.id} l={l} p={g.p} onPaid={onPaid} onPayInterest={onPayInterest} onPayPrincipal={onPayPrincipal} onDelete={onDelete} />)}
        </div>
      ))}

      {/* sem empréstimo em aberto (só quitados): minimizado */}
      {withoutOpen.length > 0 && (
        <>
          <div style={{ color: C.muted, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", margin: "16px 0 8px" }}>
            Sem empréstimo em aberto ({withoutOpen.length})
          </div>
          {withoutOpen.map(g => {
            const isOpen = expanded[g.p.id];
            return (
              <Card key={g.p.id} style={{ marginBottom: 8, padding: 14 }}>
                <div onClick={() => setExpanded(e => ({ ...e, [g.p.id]: !e[g.p.id] }))} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}>
                  <span style={{ color: C.text, fontWeight: 600, fontSize: 14 }}>{g.p.name}</span>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <Badge color="green">{g.pLoans.length} quitado(s)</Badge>
                    <span style={{ color: C.muted, fontSize: 12 }}>{isOpen ? "▲" : "▼"}</span>
                  </div>
                </div>
                {isOpen && (
                  <div style={{ marginTop: 12 }}>
                    {g.pLoans.map(l => <LoanCard key={l.id} l={l} p={g.p} onPaid={onPaid} onPayInterest={onPayInterest} onPayPrincipal={onPayPrincipal} onDelete={onDelete} />)}
                  </div>
                )}
              </Card>
            );
          })}
        </>
      )}
    </div>
  );
}

function Ranking({ participants, payments, rifas, loans }) {
  const ranked = participants.filter(p => p.active).map(p => {
    const pPay = payments.filter(x => x.participantId === p.id);
    const interest = loans.filter(l => l.participantId === p.id).reduce((s, l) => s + l.interest, 0);
    const totalContrib = pPay.reduce((s, x) => s + x.amount + x.fine, 0);
    const rifaContrib = rifas.filter(r => r.participantId === p.id && r.paid).reduce((s, r) => s + r.amount, 0);
    const missing = Math.max(0, INTEREST_GOAL - interest);
    return { ...p, interest, totalContrib, rifaContrib, missing, metOk: interest >= INTEREST_GOAL };
  }).sort((a, b) => b.interest - a.interest);

  return (
    <div>
      <SectionTitle>Ranking de Juros</SectionTitle>
      <div style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>
        Meta mínima: <span style={{ color: C.gold, fontWeight: 700 }}>{fmt(INTEREST_GOAL)}</span> em juros para participar da divisão final
      </div>
      {ranked.map((p, i) => (
        <Card key={p.id} style={{ marginBottom: 8, borderColor: p.metOk ? C.green : C.border }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: i === 0 ? C.gold : i === 1 ? "#9ca3af" : i === 2 ? "#cd7c2f" : C.surface, color: i < 3 ? "#0f1117" : C.muted, fontWeight: 800, fontSize: 15, flexShrink: 0 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: C.text, fontWeight: 700 }}>{p.name}{p.metOk ? " 🏅" : ""}</span>
                <span style={{ color: C.green, fontWeight: 800 }}>{fmt(p.interest)}</span>
              </div>
              <div style={{ marginTop: 4 }}>
                {p.metOk ? (
                  <Badge color="green">✓ Meta batida</Badge>
                ) : (
                  <span style={{ color: C.muted, fontSize: 12 }}>Faltam <span style={{ color: C.gold, fontWeight: 600 }}>{fmt(p.missing)}</span> para a meta</span>
                )}
              </div>
              <div style={{ marginTop: 6, height: 4, background: C.surface, borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min((p.interest / INTEREST_GOAL) * 100, 100)}%`, background: p.metOk ? C.green : C.gold, borderRadius: 4 }} />
              </div>
            </div>
          </div>
        </Card>
      ))}
      <Card style={{ marginTop: 20, borderColor: C.purple }}>
        <SectionTitle>Projeção de Encerramento</SectionTitle>
        <div style={{ color: C.muted, fontSize: 12, marginBottom: 12 }}>Mensalidades + rifas + juros, após 5% de taxa de administração (Fani Xavier & Jonas Oliveira)</div>
        {ranked.filter(p => p.metOk).length === 0 && <p style={{ color: C.muted, fontSize: 13 }}>Nenhum participante atingiu a meta ainda.</p>}
        {ranked.filter(p => p.metOk).map(p => {
          const raw = p.totalContrib + p.rifaContrib + p.interest;
          const net = raw * (1 - ADMIN_FEE);
          return (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.text, fontSize: 13 }}>{p.name}</span>
              <div style={{ display: "flex", gap: 12 }}>
                <span style={{ color: C.muted, fontSize: 12 }}>bruto: {fmt(raw)}</span>
                <span style={{ color: C.gold, fontWeight: 700 }}>{fmt(net)}</span>
              </div>
            </div>
          );
        })}
        {ranked.filter(p => !p.metOk).length > 0 && (
          <div style={{ marginTop: 10, color: C.muted, fontSize: 12 }}>
            ⚠️ {ranked.filter(p => !p.metOk).length} participante(s) ainda sem meta atingida.
          </div>
        )}
      </Card>
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("Dashboard");
  const [participants, setParticipants] = useState([]);
  const [payments, setPayments]         = useState([]);
  const [rifas, setRifas]               = useState([]);
  const [loans, setLoans]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [savedMsg, setSavedMsg]         = useState(false);
  const [modal, setModal]               = useState(null);
  const [confirmDel, setConfirmDel]     = useState(null);

  // forms
  const [newName, setNewName]   = useState("");
  const [payForm, setPayForm]   = useState({ participantId: "", month: CURRENT_MONTH, day: 15 });
  const [rifaForm, setRifaForm] = useState({ participantId: "", month: 2, day: 1 });
  const [loanForm, setLoanForm] = useState({ participantId: "", amount: "", month: CURRENT_MONTH, day: 1 });
  const [interestForm, setInterestForm] = useState({ loanId: null, amount: "", month: CURRENT_MONTH, day: 1 });
  const [principalForm, setPrincipalForm] = useState({ loanId: null, amount: "", month: CURRENT_MONTH, day: 1 });
  const [selectedParticipantId, setSelectedParticipantId] = useState(null);

  // load — localStorage é síncrono, não precisa de async
  useEffect(() => {
    const p   = loadData("cx26:participants", null);
    const pay = loadData("cx26:payments",     null);
    const r   = loadData("cx26:rifas",        null);
    const l   = loadData("cx26:loans",        null);
    setParticipants(p   ?? SEED_PARTICIPANTS);
    setPayments(pay     ?? SEED_PAYMENTS);
    setRifas(r          ?? SEED_RIFAS);
    setLoans(l          ?? SEED_LOANS);
    setLoading(false);
  }, []);

  // save
  const flash = () => { setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2000); };
  useEffect(() => { if (!loading) { saveData("cx26:participants", participants); flash(); } }, [participants]);
  useEffect(() => { if (!loading) { saveData("cx26:payments",     payments);     flash(); } }, [payments]);
  useEffect(() => { if (!loading) { saveData("cx26:rifas",        rifas);        flash(); } }, [rifas]);
  useEffect(() => { if (!loading) { saveData("cx26:loans",        loans);        flash(); } }, [loans]);

  const totalCapital = useMemo(() => {
    const m = payments.reduce((s, p) => s + p.amount + p.fine, 0);
    const r = rifas.filter(r => r.paid).reduce((s, r) => s + r.amount, 0);
    const prizes = RIFA_MONTHS.filter(m => m <= CURRENT_MONTH).length * 150;
    const i = loans.reduce((s, l) => s + l.interest, 0);
    return m + r - prizes + i;
  }, [payments, rifas, loans]);

  // actions
  function addParticipant() {
    if (!newName.trim()) return;
    const id = Date.now();
    setParticipants(prev => [...prev, { id, name: newName.trim(), active: true }]);
    setRifas(prev => [...prev, ...RIFA_MONTHS.map(m => ({ id: id * 100 + m, month: m, participantId: id, paid: false, amount: 0, winner: false }))]);
    setNewName(""); setModal(null);
  }

  function toggleParticipant(id) {
    setParticipants(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p));
  }

  function registerPayment() {
    if (!payForm.participantId) return;
    const exists = payments.find(p => p.participantId === Number(payForm.participantId) && p.month === Number(payForm.month));
    if (exists) { alert("Pagamento já registrado!"); return; }
    const fine = calcFine(Number(payForm.day));
    setPayments(prev => [...prev, { id: Date.now(), participantId: Number(payForm.participantId), month: Number(payForm.month), amount: MONTHLY_FEE, fine, date: `2026-${String(payForm.month).padStart(2,"0")}-${String(payForm.day).padStart(2,"0")}` }]);
    setModal(null);
  }

  function registerRifaPayment() {
    if (!rifaForm.participantId) return;
    const date = `2026-${String(rifaForm.month).padStart(2,"0")}-${String(rifaForm.day || 1).padStart(2,"0")}`;
    setRifas(prev => prev.map(r =>
      r.participantId === Number(rifaForm.participantId) && r.month === Number(rifaForm.month)
        ? { ...r, paid: true, amount: RIFA_VALUE, date } : r
    ));
    setRifaForm({ participantId: "", month: 2, day: 1 });
    setModal(null);
  }

  function setWinner(month, participantId) {
    setRifas(prev => prev.map(r =>
      r.month === month ? { ...r, winner: r.participantId === participantId } : r
    ));
  }

  function addLoan() {
    if (!loanForm.participantId || !loanForm.amount) return;
    const amt = Number(loanForm.amount);
    setLoans(prev => [...prev, { id: Date.now(), participantId: Number(loanForm.participantId), amount: amt, interest: amt * LOAN_RATE, startMonth: Number(loanForm.month), startDay: Number(loanForm.day) || 1, paid: false, paidMonth: null, paidDate: null, interestPaid: 0, interestPaidDate: null }]);
    setLoanForm({ participantId: "", amount: "", month: CURRENT_MONTH, day: 1 });
    setModal(null);
  }

  function payInterest() {
    if (!interestForm.loanId || !interestForm.amount) return;
    const day = String(interestForm.day).padStart(2, "0");
    const month = String(interestForm.month).padStart(2, "0");
    const date = `2026-${month}-${day}`;
    setLoans(prev => prev.map(l => {
      if (l.id !== interestForm.loanId) return l;
      const amt = Number(interestForm.amount);
      const newPaid = (l.interestPaid || 0) + amt;
      const newPayments = [...(l.interestPayments || []), { amount: amt, date }].sort((a, b) => a.date.localeCompare(b.date));
      // o total de juros gerados cresce a cada novo pagamento (juros recorrentes enquanto o empréstimo está em aberto)
      const newInterestTotal = newPayments.reduce((s, p) => s + p.amount, 0);
      const lastDate = newPayments[newPayments.length - 1].date;
      return { ...l, interest: newInterestTotal, interestPaid: newPaid, interestPaidDate: lastDate, interestPayments: newPayments };
    }));
    setInterestForm({ loanId: null, amount: "", month: CURRENT_MONTH, day: 1 });
    setModal(null);
  }

  function markLoanPaid(id) {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, "0");
    setLoans(prev => prev.map(l => l.id === id ? { ...l, paid: true, paidMonth: CURRENT_MONTH, paidDate: `2026-${String(CURRENT_MONTH).padStart(2,"0")}-${day}` } : l));
  }

  function openPayInterest(loanId) {
    setInterestForm({ loanId, amount: "", month: CURRENT_MONTH, day: 1 });
    setModal("payInterest");
  }

  function openPayPrincipal(loanId) {
    setPrincipalForm({ loanId, amount: "", month: CURRENT_MONTH, day: 1 });
    setModal("payPrincipal");
  }

  function payPrincipal() {
    if (!principalForm.loanId || !principalForm.amount) return;
    const day = String(principalForm.day).padStart(2, "0");
    const month = String(principalForm.month).padStart(2, "0");
    const date = `2026-${month}-${day}`;
    setLoans(prev => prev.map(l => {
      if (l.id !== principalForm.loanId) return l;
      const amt = Number(principalForm.amount);
      const newAmountPaid = (l.amountPaid || 0) + amt;
      const newPrincipalPayments = [...(l.principalPayments || []), { amount: amt, date }];
      return { ...l, amountPaid: newAmountPaid, principalPayments: newPrincipalPayments };
    }));
    setPrincipalForm({ loanId: null, amount: "", month: CURRENT_MONTH, day: 1 });
    setModal(null);
  }

  function handleDelete(type, id) {
    setConfirmDel({ type, id });
  }

  function confirmDelete() {
    const { type, id } = confirmDel;
    if (type === "payment") setPayments(prev => prev.filter(x => x.id !== id));
    if (type === "rifa")    setRifas(prev => prev.map(r => r.id === id ? { ...r, paid: false, amount: 0 } : r));
    if (type === "loan")    setLoans(prev => prev.filter(x => x.id !== id));
    setConfirmDel(null);
  }

  if (loading) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
      <div style={{ width: 52, height: 52, borderRadius: 14, background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "#0f1117", fontSize: 26 }}>C</div>
      <div style={{ color: C.muted, fontSize: 14 }}>Carregando Caixinha 2026...</div>
    </div>
  );

  const tabProps = { participants, payments, rifas, loans };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Inter', system-ui, sans-serif", color: C.text }}>
      {/* header */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "#0f1117", fontSize: 16, flexShrink: 0 }}>C</div>
        <div>
          <div style={{ color: C.text, fontWeight: 800, fontSize: 14, lineHeight: 1 }}>Caixinha 2026</div>
          <div style={{ color: C.muted, fontSize: 10 }}>Fani Xavier & Jonas Oliveira</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          {savedMsg && <span style={{ color: C.green, fontSize: 11, fontWeight: 600 }}>✓ Salvo</span>}
          <Badge color="gold">{fmt(totalCapital)}</Badge>
        </div>
      </div>

      {/* tabs */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 8px", display: "flex", overflowX: "auto" }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ background: "none", border: "none", cursor: "pointer", padding: "11px 10px", color: tab === t ? C.gold : C.muted, fontWeight: tab === t ? 700 : 500, fontSize: 12, borderBottom: `2px solid ${tab === t ? C.gold : "transparent"}`, whiteSpace: "nowrap" }}>{t}</button>
        ))}
      </div>

      {/* content */}
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "18px 12px" }}>
        {tab === "Dashboard"     && <Dashboard {...tabProps} />}
        {tab === "Participantes" && <Participantes {...tabProps} onAdd={() => setModal("addP")} onToggle={toggleParticipant} onSelect={setSelectedParticipantId} />}
        {tab === "Mensalidades"  && <Mensalidades {...tabProps} onAdd={() => setModal("addPay")} onDelete={handleDelete} />}
        {tab === "Rifas"         && <Rifas {...tabProps} onPay={() => setModal("payRifa")} onWinner={setWinner} onDelete={handleDelete} />}
        {tab === "Empréstimos"   && <Emprestimos {...tabProps} onAdd={() => setModal("addLoan")} onPaid={markLoanPaid} onPayInterest={openPayInterest} onPayPrincipal={openPayPrincipal} onDelete={handleDelete} />}
        {tab === "Ranking"       && <Ranking {...tabProps} />}
      </div>

      {/* modals */}
      {modal === "addP" && (
        <Modal title="Adicionar Participante" onClose={() => setModal(null)}>
          <FInput label="Nome" value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nome completo" />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={addParticipant}>Confirmar</Btn>
          </div>
        </Modal>
      )}

      {modal === "addPay" && (
        <Modal title="Registrar Mensalidade" onClose={() => setModal(null)}>
          <FSelect label="Participante" value={payForm.participantId} onChange={e => setPayForm(f => ({ ...f, participantId: e.target.value }))}>
            <option value="">Selecione...</option>
            {participants.filter(p => p.active).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </FSelect>
          <FSelect label="Mês" value={payForm.month} onChange={e => setPayForm(f => ({ ...f, month: e.target.value }))}>
            {MONTH_NAMES.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
          </FSelect>
          <FInput label="Dia do pagamento" type="number" min="1" max="29" value={payForm.day} onChange={e => setPayForm(f => ({ ...f, day: e.target.value }))} />
          <InfoBox>
            <div style={{ color: C.text }}>Mensalidade: {fmt(MONTHLY_FEE)}</div>
            <div style={{ color: calcFine(Number(payForm.day)) > 0 ? C.red : C.green }}>Multa: {fmt(calcFine(Number(payForm.day)))}</div>
            <div style={{ color: C.gold, fontWeight: 700 }}>Total: {fmt(MONTHLY_FEE + calcFine(Number(payForm.day)))}</div>
          </InfoBox>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={registerPayment}>Confirmar</Btn>
          </div>
        </Modal>
      )}

      {modal === "payRifa" && (
        <Modal title="Registrar Pagamento de Rifa" onClose={() => setModal(null)}>
          <FSelect label="Participante" value={rifaForm.participantId} onChange={e => setRifaForm(f => ({ ...f, participantId: e.target.value }))}>
            <option value="">Selecione...</option>
            {participants.filter(p => p.active).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </FSelect>
          <FSelect label="Mês da Rifa" value={rifaForm.month} onChange={e => setRifaForm(f => ({ ...f, month: e.target.value }))}>
            {RIFA_MONTHS.map(m => <option key={m} value={m}>{MONTH_NAMES[m-1]}</option>)}
          </FSelect>
          <FInput label="Dia do pagamento" type="number" min="1" max="31" value={rifaForm.day} onChange={e => setRifaForm(f => ({ ...f, day: e.target.value }))} />
          <InfoBox><div style={{ color: C.gold, fontWeight: 700 }}>Valor: {fmt(RIFA_VALUE)}</div></InfoBox>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={registerRifaPayment}>Confirmar</Btn>
          </div>
        </Modal>
      )}

      {modal === "addLoan" && (
        <Modal title="Novo Empréstimo" onClose={() => setModal(null)}>
          <FSelect label="Participante" value={loanForm.participantId} onChange={e => setLoanForm(f => ({ ...f, participantId: e.target.value }))}>
            <option value="">Selecione...</option>
            {participants.filter(p => p.active).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </FSelect>
          <FInput label="Valor (R$)" type="number" min="1" value={loanForm.amount} onChange={e => setLoanForm(f => ({ ...f, amount: e.target.value }))} />
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <FSelect label="Mês do empréstimo" value={loanForm.month} onChange={e => setLoanForm(f => ({ ...f, month: e.target.value }))}>
                {MONTH_NAMES.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
              </FSelect>
            </div>
            <div style={{ flex: 1 }}>
              <FInput label="Dia" type="number" min="1" max="31" value={loanForm.day} onChange={e => setLoanForm(f => ({ ...f, day: e.target.value }))} />
            </div>
          </div>
          {Number(loanForm.amount) > 0 && (
            <InfoBox>
              <div style={{ color: C.text }}>Principal: {fmt(Number(loanForm.amount))}</div>
              <div style={{ color: C.green }}>Juros (20%): {fmt(Number(loanForm.amount) * 0.2)}</div>
              <div style={{ color: C.gold, fontWeight: 700 }}>Total a receber: {fmt(Number(loanForm.amount) * 1.2)}</div>
              {Number(loanForm.amount) > 100 && <div style={{ color: C.red, fontSize: 12, marginTop: 4 }}>⚠️ Valor acima de R$100 exige garantia real.</div>}
            </InfoBox>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={addLoan}>Confirmar</Btn>
          </div>
        </Modal>
      )}

      {modal === "payInterest" && interestForm.loanId && (
        <Modal title="Registrar Pagamento de Juros" onClose={() => setModal(null)}>
          <FInput label="Valor pago de juros (R$)" type="number" min="1" value={interestForm.amount} onChange={e => setInterestForm(f => ({ ...f, amount: e.target.value }))} />
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <FSelect label="Mês" value={interestForm.month} onChange={e => setInterestForm(f => ({ ...f, month: e.target.value }))}>
                {MONTH_NAMES.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
              </FSelect>
            </div>
            <div style={{ flex: 1 }}>
              <FInput label="Dia" type="number" min="1" max="31" value={interestForm.day} onChange={e => setInterestForm(f => ({ ...f, day: e.target.value }))} />
            </div>
          </div>
          <div style={{ color: C.muted, fontSize: 11, marginTop: -8, marginBottom: 14 }}>Pode escolher qualquer mês, inclusive futuro, para pagamentos antecipados.</div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={payInterest}>Confirmar</Btn>
          </div>
        </Modal>
      )}

      {modal === "payPrincipal" && principalForm.loanId && (
        <Modal title="Pagamento Parcial do Principal" onClose={() => setModal(null)}>
          {(() => {
            const loan = loans.find(l => l.id === principalForm.loanId);
            const currentBalance = loan ? loan.amount - (loan.amountPaid || 0) : 0;
            return (
              <>
                <div style={{ color: C.muted, fontSize: 12, marginBottom: 12 }}>
                  Saldo devedor atual: <span style={{ color: C.gold, fontWeight: 700 }}>{fmt(currentBalance)}</span>
                </div>
                <FInput label="Valor devolvido do principal (R$)" type="number" min="1" value={principalForm.amount} onChange={e => setPrincipalForm(f => ({ ...f, amount: e.target.value }))} />
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <FSelect label="Mês" value={principalForm.month} onChange={e => setPrincipalForm(f => ({ ...f, month: e.target.value }))}>
                      {MONTH_NAMES.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
                    </FSelect>
                  </div>
                  <div style={{ flex: 1 }}>
                    <FInput label="Dia" type="number" min="1" max="31" value={principalForm.day} onChange={e => setPrincipalForm(f => ({ ...f, day: e.target.value }))} />
                  </div>
                </div>
                {Number(principalForm.amount) > 0 && (
                  <InfoBox>
                    Novo saldo devedor: <b style={{ color: C.gold }}>{fmt(Math.max(0, currentBalance - Number(principalForm.amount)))}</b>
                    <div style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>Lembre-se de ajustar os próximos pagamentos de juros para o novo saldo (20% sobre o valor restante).</div>
                  </InfoBox>
                )}
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
                  <Btn onClick={payPrincipal}>Confirmar</Btn>
                </div>
              </>
            );
          })()}
        </Modal>
      )}

      {selectedParticipantId && (
        <ParticipantDetail
          participant={participants.find(p => p.id === selectedParticipantId)}
          payments={payments}
          rifas={rifas}
          loans={loans}
          onClose={() => setSelectedParticipantId(null)}
        />
      )}

      {/* confirm delete */}
      {confirmDel && (
        <Modal title="Confirmar exclusão" onClose={() => setConfirmDel(null)}>
          <p style={{ color: C.text, marginBottom: 20 }}>Tem certeza que deseja remover este registro? Esta ação não pode ser desfeita.</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setConfirmDel(null)}>Cancelar</Btn>
            <Btn variant="danger" onClick={confirmDelete}>Confirmar exclusão</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}