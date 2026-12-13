-- Application ownership only. user_id must come from the verified Clerk session.
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id TEXT NOT NULL PRIMARY KEY,
  current_step INTEGER NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 6),
  completed_through INTEGER NOT NULL DEFAULT 0 CHECK (completed_through BETWEEN 0 AND 6),
  investing_percent REAL NOT NULL DEFAULT 0 CHECK (investing_percent BETWEEN 0 AND 100),
  goal_target REAL NOT NULL DEFAULT 0 CHECK (goal_target >= 0),
  goal_monthly REAL NOT NULL DEFAULT 0 CHECK (goal_monthly >= 0),
  check_in_day INTEGER NOT NULL DEFAULT 0 CHECK (check_in_day BETWEEN 0 AND 28),
  shield_mode TEXT NOT NULL DEFAULT 'Active' CHECK (shield_mode IN ('Active', 'Recharge Mode')),
  monthly_take_home REAL NOT NULL DEFAULT 0 CHECK (monthly_take_home >= 0),
  pay_frequency TEXT NOT NULL DEFAULT 'monthly' CHECK (pay_frequency IN ('weekly', 'biweekly', 'monthly')),
  take_home_per_pay REAL CHECK (take_home_per_pay >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cash_accounts (
  id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id) ON DELETE CASCADE,
  nickname TEXT NOT NULL CHECK (nickname IN ('Main Checking', 'Bills Checking', 'Spending Checking', 'Crash Pad', 'Backup Cash', 'Rainy Day', 'Savings', 'Future Fund', 'Cash Reserve')),
  account_type TEXT NOT NULL CHECK (account_type IN ('Checking', 'Crash Pad', 'HYSA')),
  balance REAL NOT NULL CHECK (balance >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS budget_buckets (
  user_id TEXT NOT NULL PRIMARY KEY REFERENCES user_profiles(user_id) ON DELETE CASCADE,
  survival REAL NOT NULL DEFAULT 0 CHECK (survival >= 0),
  shield_debt REAL NOT NULL DEFAULT 0 CHECK (shield_debt >= 0),
  planned_fun REAL NOT NULL DEFAULT 0 CHECK (planned_fun >= 0),
  sinking_future REAL NOT NULL DEFAULT 0 CHECK (sinking_future >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS leaks (
  id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id) ON DELETE CASCADE,
  nickname TEXT NOT NULL CHECK (nickname IN ('Coffee Runs', 'Takeout', 'Delivery Fees', 'Work Lunches', 'Streaming', 'Subscriptions', 'Memberships', 'Shopping', 'Convenience Fees', 'Other Leak')),
  monthly_cost REAL NOT NULL CHECK (monthly_cost > 0),
  status TEXT NOT NULL CHECK (status IN ('Cut', 'Keep', 'Downgrade')),
  downgraded_cost REAL NOT NULL DEFAULT 0 CHECK (
    (status = 'Downgrade' AND downgraded_cost >= 0 AND downgraded_cost < monthly_cost)
    OR (status <> 'Downgrade' AND downgraded_cost = 0)
  ),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS debts (
  id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id) ON DELETE CASCADE,
  nickname TEXT NOT NULL CHECK (nickname IN ('Blue Card', 'Green Card', 'Red Card', 'Credit Card', 'Car Loan', 'Student Loan', 'Personal Loan', 'Medical Debt', 'Other Debt')),
  starting_balance REAL NOT NULL CHECK (starting_balance > 0),
  current_balance REAL NOT NULL CHECK (current_balance >= 0),
  apr REAL NOT NULL CHECK (apr >= 0),
  min_payment REAL NOT NULL CHECK (min_payment >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS monthly_checkins (
  id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id) ON DELETE CASCADE,
  month_key TEXT NOT NULL CHECK (month_key GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]' AND substr(month_key, 6, 2) BETWEEN '01' AND '12'),
  crash_pad_snapshot REAL CHECK (crash_pad_snapshot >= 0),
  total_debt_snapshot REAL CHECK (total_debt_snapshot >= 0),
  leaks_saved_snapshot REAL CHECK (leaks_saved_snapshot >= 0),
  leaks_cut_snapshot INTEGER CHECK (leaks_cut_snapshot >= 0),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, month_key)
);

CREATE INDEX IF NOT EXISTS cash_accounts_by_user ON cash_accounts (user_id);
CREATE INDEX IF NOT EXISTS leaks_by_user ON leaks (user_id);
CREATE INDEX IF NOT EXISTS debts_by_user_balance ON debts (user_id, current_balance);

CREATE TABLE IF NOT EXISTS monthly_step_reviews (
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id) ON DELETE CASCADE,
  month_key TEXT NOT NULL CHECK (month_key GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]' AND substr(month_key, 6, 2) BETWEEN '01' AND '12'),
  step INTEGER NOT NULL CHECK (step BETWEEN 1 AND 6),
  PRIMARY KEY (user_id, month_key, step)
);

CREATE TABLE IF NOT EXISTS budget_plan_items (
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id) ON DELETE CASCADE,
  category_key TEXT NOT NULL,
  planned_amount REAL NOT NULL CHECK (planned_amount >= 0),
  PRIMARY KEY (user_id, category_key)
);

CREATE TABLE IF NOT EXISTS monthly_budget_audits (
  user_id TEXT NOT NULL REFERENCES user_profiles(user_id) ON DELETE CASCADE,
  month_key TEXT NOT NULL CHECK (month_key GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]' AND substr(month_key, 6, 2) BETWEEN '01' AND '12'),
  planned_at TEXT NOT NULL,
  reviewed_at TEXT,
  planned_income REAL NOT NULL CHECK (planned_income >= 0),
  actual_income REAL CHECK (actual_income >= 0),
  crash_pad_balance REAL CHECK (crash_pad_balance >= 0),
  debt_balance REAL CHECK (debt_balance >= 0),
  hysa_balance REAL CHECK (hysa_balance >= 0),
  PRIMARY KEY (user_id, month_key)
);

CREATE TABLE IF NOT EXISTS monthly_budget_audit_items (
  user_id TEXT NOT NULL,
  month_key TEXT NOT NULL,
  category_key TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('spending', 'savings')),
  planned_amount REAL NOT NULL CHECK (planned_amount >= 0),
  actual_amount REAL CHECK (actual_amount >= 0),
  PRIMARY KEY (user_id, month_key, category_key),
  FOREIGN KEY (user_id, month_key) REFERENCES monthly_budget_audits(user_id, month_key) ON DELETE CASCADE
);
