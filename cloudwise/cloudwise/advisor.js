// Illustrative monthly rates in INR. Not real provider prices.
const RATES = {
  IaaS: { base: 400, per1k: 8, perGB: 7, ops: 'You manage the OS, runtime, scaling and patches.' },
  PaaS: { base: 700, per1k: 12, perGB: 10, ops: 'You manage only code and data.' },
  SaaS: { base: 300, perUser: 150, perGB: 3, ops: 'You only configure and use the product.' }
};
function advise({ users, storage, control, custom }) {
  const costs = {
    IaaS: RATES.IaaS.base + (users / 1000) * RATES.IaaS.per1k * 30 + storage * RATES.IaaS.perGB,
    PaaS: RATES.PaaS.base + (users / 1000) * RATES.PaaS.per1k * 30 + storage * RATES.PaaS.perGB,
    SaaS: RATES.SaaS.base + users * RATES.SaaS.perUser + storage * RATES.SaaS.perGB
  };
  let model, reason;
  if (control === 'high') { model = 'IaaS'; reason = 'You need control over servers and the operating system.'; }
  else if (custom === 'no') { model = 'SaaS'; reason = 'A ready-made product fits, since you need no custom code.'; }
  else { model = 'PaaS'; reason = 'You have custom code but do not need to manage servers.'; }
  for (const k in costs) costs[k] = Math.round(costs[k]);
  return { model, reason, ops: RATES[model].ops, costs };
}
module.exports = { advise };
