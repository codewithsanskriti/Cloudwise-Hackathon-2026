import { RATE_CARD as R } from "./pricing.js";

const money = n => Math.round(n * 100) / 100;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function estimateScenario(input) {
  const traffic = clamp(Number(input.traffic || 80), 1, 100000);
  const storage = clamp(Number(input.storage || 50), 1, 100000);
  const transfer = clamp(Number(input.transfer || 20), 0, 100000);
  const users = clamp(Number(input.users || 10), 1, 100000);
  const uptime = clamp(Number(input.uptime || 24), 1, 24);
  const hours = uptime * 30;
  const workloadType = input.workloadType || "web";
  const budget = Number(input.budget || 10000);

  const candidates = [];
  for (const [size, vm] of Object.entries(R.vm)) {
    const count = Math.max(1, Math.ceil(traffic / vm.capacity));
    const compute = count * vm.hourly * hours;
    candidates.push({
      provider: "ABES Cloud", model: `IaaS ${size}`, compute,
      capacity: count * vm.capacity, instances: count,
      notes: `${count} ${size} VM instance(s)`
    });
  }

  const paasCount = Math.max(1, Math.ceil(traffic / R.paas.capacity));
  candidates.push({
    provider: "ABES Cloud", model: "PaaS",
    compute: paasCount * R.paas.hourly * hours,
    capacity: paasCount * R.paas.capacity, instances: paasCount,
    notes: `${paasCount} managed app instance(s)`
  });

  // Serverless estimate uses the small-VM baseline as a transparent proxy,
  // then applies the fictional 40% discount in the supplied rate card.
  const baselineCount = Math.max(1, Math.ceil(traffic / R.vm.small.capacity));
  candidates.push({
    provider: "ABES Cloud", model: "Serverless",
    compute: baselineCount * R.vm.small.hourly * hours * (1 - R.serverless.discount),
    capacity: baselineCount * R.vm.small.capacity, instances: baselineCount,
    notes: "Usage-based estimate; 40% simulation discount applied"
  });

  candidates.push({
    provider: "ABES Cloud", model: "SaaS",
    compute: users * R.saas.monthlyPerUser * 1,
    capacity: traffic, instances: users,
    notes: `${users} user subscription(s)`
  });

  const shared = storage * R.storagePerGb + transfer * R.transferPerGb;
  const scored = candidates.map(c => {
    const monthly = money(c.compute + shared);
    const capacityFit = c.capacity >= traffic;
    const budgetFit = monthly <= budget;
    const score = Math.round(
      (capacityFit ? 45 : 0) +
      (budgetFit ? 25 : Math.max(0, 25 - ((monthly - budget) / Math.max(budget, 1)) * 25)) +
      (c.model === "Serverless" ? 15 : c.model === "PaaS" ? 13 : 10) +
      (workloadType === "event" && c.model === "Serverless" ? 15 : 0)
    );
    return { ...c, shared, monthlyCost: monthly, capacityFit, budgetFit, readinessScore: clamp(score, 0, 100) };
  }).sort((a, b) => a.monthlyCost - b.monthlyCost);

  const recommendation = scored.find(c => c.capacityFit) || scored[0];
  const risks = [];
  if (!recommendation.capacityFit) risks.push("Estimated peak traffic exceeds the selected model capacity.");
  if (!recommendation.budgetFit) risks.push("Estimated monthly cost is above the stated budget.");
  if (storage > 500) risks.push("Review storage growth and backup/retention requirements.");
  if (transfer > 500) risks.push("Review outbound data-transfer costs.");

  return {
    input: { traffic, storage, transfer, users, uptime, workloadType, budget },
    recommendation,
    alternatives: scored,
    monthlyCost: recommendation.monthlyCost,
    annualCost: money(recommendation.monthlyCost * 12),
    readinessScore: recommendation.readinessScore,
    risks,
    rateCardNote: "Simulation only: ABES Cloud prices are fictional hackathon rates, not live provider quotations.",
    generatedAt: new Date().toISOString()
  };
}

export function compareScenarios(a, b) {
  const first = estimateScenario(a);
  const second = estimateScenario(b);
  const difference = money(second.monthlyCost - first.monthlyCost);
  return {
    first, second, difference,
    cheaper: difference === 0 ? "Same estimated cost" : difference > 0 ? "Scenario A" : "Scenario B",
    percentageDifference: first.monthlyCost ? money(Math.abs(difference) / first.monthlyCost * 100) : 0
  };
}
