// Hackathon simulation rate card. Values are INR and intentionally configurable.
// Confirm/update these fictional rates against the organizer's original PDF before final submission.
export const RATE_CARD = {
  vm: {
    small:  { label: "IaaS VM Small (2 vCPU, 4 GB)", hourly: 4, capacity: 120 },
    medium: { label: "IaaS VM Medium (4 vCPU, 8 GB)", hourly: 8, capacity: 200 },
    large:  { label: "IaaS VM Large (8 vCPU, 16 GB)", hourly: 16, capacity: 420 }
  },
  serverless: { label: "Serverless", discount: 0.40, includedHours: 720 },
  paas: { label: "PaaS app instance", hourly: 6, capacity: 150 },
  saas: { label: "SaaS subscription", monthlyPerUser: 150 },
  storagePerGb: 2,
  transferPerGb: 5,
  onPrem: { setup: 200000, monthlyOps: 20000, capacity: 420 }
};
