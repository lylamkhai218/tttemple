// Synthetic P3 design data only. Never use as production accounts or credentials.
// Labels and role values are placeholders pending product approval.
function freezeRows(rows) {
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}

export const syntheticCompanies = freezeRows([
  { companyId: 'synthetic-company-a', label: 'Synthetic Company A' },
  { companyId: 'synthetic-company-b', label: 'Synthetic Company B' },
]);

export const syntheticAccounts = freezeRows([
  {
    accountId: 'synthetic-account-player-a',
    username: 'synthetic-player-a',
    companyId: 'synthetic-company-a',
    role: 'synthetic-player',
    status: 'active',
  },
  {
    accountId: 'synthetic-account-player-b',
    username: 'synthetic-player-b',
    companyId: 'synthetic-company-b',
    role: 'synthetic-player',
    status: 'active',
  },
  {
    accountId: 'synthetic-account-locked',
    username: 'synthetic-locked-user',
    companyId: 'synthetic-company-a',
    role: 'synthetic-player',
    status: 'locked',
  },
  {
    accountId: 'synthetic-account-admin',
    username: 'synthetic-admin',
    companyId: null,
    role: 'synthetic-admin',
    status: 'active',
  },
]);
