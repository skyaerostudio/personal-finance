# Business Requirements Document (BRD)

**Project Name:** Personal Wealth & Credit Card Rewards Hub  
**Document Owner:** Project Manager / Product Owner  
**Version:** 1.0  
**Date:** July 2026  

---

## 1. Executive Summary & Strategic Objective

### 1.1 Business Context
The goal of this system is to manage a multi-account personal finance setup while maximizing credit card reward points. The user utilizes a **BCA Singapore Airlines KrisFlyer Visa Signature** credit card as their primary daily spend vehicle to earn airline miles at a conversion rate of **13,500 IDR = 1 KrisFlyer Mile**.

### 1.2 Core Objectives
* **Reward Optimization:** Consistently hit a **5,000,000 IDR/month** spend threshold on the primary credit card without overspending or incurring interest charges.
* **Cash Flow & Escrow Safeguard:** Utilize high-yield liquid banking (**Superbank**) as a "Virtual Escrow" to hold unbilled credit card liabilities, earning interest on cash that is committed to future credit card bill payments.
* **Unified Net Worth View:** Eliminate fragmentation across 5 distinct platforms (**myBCA, Superbank, Livin Mandiri, Pluang, Bareksa**) into a single, real-time dashboard.
* **Zero Double-Counting:** Implement strict double-entry logic so that internal transfers (e.g., salary move to Superbank) and bill payments (Superbank to BCA CC) do not falsely register as operational expenses.
* **15-Minute Weekly Audit Velocity:** Provide a structured, low-friction weekly review process.

---

## 2. Account Architecture & Ecosystem

The system manages six distinct account profiles grouped into three functional buckets:

| Account Name | Category | Primary Strategic Role |
| :--- | :--- | :--- |
| **myBCA** | Liquid Cash | Primary Transaction Hub & Monthly Salary Depot |
| **Superbank** | Liquid / Escrow | Credit Card Escrow Buffer (Earns yield on owed funds) |
| **Livin Mandiri** | Liquid Cash | Secondary Top-up Hub (E-Money / Tolls) |
| **Pluang** | Speculative Investment | High-Risk / Volatile Digital Assets |
| **Bareksa** | Core Investment | Fixed Income, Mutual Funds & Bonds Portfolio |
| **BCA KrisFlyer CC** | Credit Liability | Primary Spending Vehicle (Target: 5M IDR/month) |

---

## 3. Financial Logic & Business Rules

### 3.1 Real Net Worth Engine
$$\text{Real Net Worth} = (\text{myBCA} + \text{Superbank} + \text{Livin} + \text{Pluang} + \text{Bareksa}) - \text{KrisFlyer CC Debt}$$

* **Rule:** Investment accounts (Pluang & Bareksa) represent asset values that can fluctuate based on weekly market updates.
* **Rule:** Credit Card debt is subtracted as an active liability.

---

### 3.2 Credit Card Escrow Engine (Superbank Safety System)
To prevent accidental overspending, funds matching all outstanding credit card charges must be held inside Superbank until the statement payment date.

$$\text{Escrow Health Balance} = \text{Superbank Cash Balance} - \text{KrisFlyer Outstanding Debt}$$

* **Status - Healthy ($\ge 0$ IDR):** Superbank contains sufficient cash to pay off the outstanding credit card debt in full.
* **Status - Deficit ($< 0$ IDR):** Superbank cash is lower than current CC debt. The system must trigger an immediate action alert:  
  * `"Deficit Warning: Move [X] IDR from myBCA to Superbank to cover outstanding CC spend."`

---

### 3.3 KrisFlyer Miles & Pacing Engine
* **Target Threshold:** 5,000,000 IDR eligible spend per calendar month.
* **Conversion Rate:** 1 KrisFlyer Mile per 13,500 IDR spent.
* **Miles Calculation:** $\lfloor \text{Total Eligible Monthly CC Spend} / 13,500 \rfloor$
* **Weekly Pacing Milestones:**
  * **Week 1 (Days 1–7):** 1,250,000 IDR (25%)
  * **Week 2 (Days 8–14):** 2,500,000 IDR (50%)
  * **Week 3 (Days 15–21):** 3,750,000 IDR (75%)
  * **Week 4 (Days 22–EOM):** 5,000,000 IDR (100%)

---

### 3.4 Transaction Categorization & Ledger Logic

The engine must distinguish between three fundamental transaction archetypes:

```
[Transaction Type] ───────► [Source Account] ───────► [Destination Account] ───────► [Accounting Effect]
1. CC Purchase            KrisFlyer CC            Category (e.g. Dining)       Increases CC Liability + Logs Expense
2. CC Settlement          Superbank               KrisFlyer CC                 Decreases Cash + Decreases CC Liability (No Expense)
3. Internal Transfer      myBCA                   Superbank                    Decreases Source Cash + Increases Dest Cash (No Expense)
```

1. **Expense Transaction:** Decreases asset or increases liability; classified under spending categories (e.g., Food, Utilities, Shopping).
2. **Transfer Transaction:** Moves balance between liquid accounts (e.g., `myBCA` $\rightarrow$ `Superbank`). Must **NOT** impact monthly spending metrics.
3. **Bill Settlement Transaction:** Clears credit card liability using cash from an escrow account (`Superbank` $\rightarrow$ `KrisFlyer CC`). Must **NOT** impact monthly spending metrics.

## 3.5 Target Asset Allocation Spread Engine

The system calculates asset distribution across all tracked accounts to prevent idle cash drag and enforce long-term wealth compounding. use pie chart to help visualize

### 1. Allocation Targets & Tolerances
* **myBCA Target:** `12.0%` (Target Range: `10.0% - 15.0%`)
* **Superbank Target:** `22.0%` (Target Range: `20.0% - 25.0%`)
* **Livin Mandiri Target:** `2.0%` (Target Range: `1.0% - 2.0%`)
* **Bareksa Target:** `54.0%` (Target Range: `50.0% - 60.0%`)
* **Pluang Target:** `10.0%` (Target Range: `5.0% - 10.0%`)

### 2. Mathematical Logic
$$\text{Total Gross Assets} = \text{myBCA} + \text{Superbank} + \text{Livin} + \text{Bareksa} + \text{Pluang}$$

$$\text{Current Allocation \%} = \left( \frac{\text{Account Balance}}{\text{Total Gross Assets}} \right) \times 100$$

$$\text{Variance \%} = \text{Current Allocation \%} - \text{Target Allocation \%}$$

### 3. Status Badges & Rebalancing UI
* **Balanced (`|Variance| ≤ 3%`):** Green Tag (`Balanced`)
* **Overallocated (`Variance > +3%`):** Amber Tag (`Overallocated` — Suggests rebalancing excess to Bareksa/Superbank)
* **Underallocated (`Variance < -3%`):** Blue/Yellow Tag (`Underallocated` — Needs funding allocation)

---

## 4. Functional Requirements & Screen Layouts

### 4.1 Screen 1: Executive Dashboard
* **Net Worth Overview Card:** Displays Real Net Worth, Total Liquid Cash, Total Investments, and Current Total CC Liabilities.
* **Escrow Safety Banner:** Real-time visual badge showing `Superbank vs. CC Debt` status (Green = Secure, Red = Deficit Action Required).
* **KrisFlyer Reward Tracker:**
  * Progress bar toward 5,000,000 IDR target.
  * Pacing badge (`Ahead of Pace`, `On Track`, `Behind Pace`).
  * Estimated Miles Earned counter (`X Miles`).
* **Account Summary Grid:** Cards listing all 6 account balances with fast-edit capabilities.

---

### 4.2 Screen 2: Transaction Management & Rapid Entry
* **Mobile-First Quick-Log Form:**
  * Date Picker (default: Today).
  * Source Account Dropdown.
  * Destination Account / Category Dropdown.
  * Amount Input (IDR).
  * Description / Merchant Name.
  * Toggle Switch: `Is KrisFlyer CC Spend?` (Automates reward calculation).
* **One-Tap Action Shortcuts:**
  * `Quick CC Spend`
  * `Fund Superbank Escrow`
  * `Settle CC Bill`

---

### 4.3 Screen 3: Sunday Audit Guided Workflow
A step-by-step wizard designed for a 15-minute weekly review:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       SUNDAY AUDIT WIZARD STEPS                             │
├─────────────────────────────────────────────────────────────────────────────┤
│ Step 1: Reconcile CC Balance  ──► Match myBCA unbilled CC balance           │
│ Step 2: Escrow Health Check   ──► Prompt transfer if Superbank is low       │
│ Step 3: Portfolio Update      ──► Mark-to-market for Pluang & Bareksa       │
│ Step 4: Spend Pace Review     ──► Verify progress vs. 5M IDR milestone      │
└─────────────────────────────────────────────────────────────────────────────┘
```

1. **Step 1: Reconcile CC Balance:** Input actual unbilled statement balance from myBCA app; auto-adjust ledger discrepancies.
2. **Step 2: Check Escrow Health:** System checks `Superbank` vs `CC Debt` and generates a one-click transfer prompt if rebalancing is required.
3. **Step 3: Update Investment Portfolios:** Input current portfolio values for Pluang and Bareksa to record unrealized market gains/losses.
4. **Step 4: Pacing & Target Review:** Displays week-by-week progress chart against the 5M IDR spend target.

## 4.4 Payday Disbursal Wizard Engine

The Payday Disbursal Wizard automates salary routing on Day 1 to enforce consistent portfolio allocation, maintain credit card escrow health, and eliminate idle cash drag.

### 1. Disbursal Rule Engine (Percentage Allocation Rules)

The engine calculates recommended transfers from the salary receiving account (`myBCA`) based on the incoming income amount:

* **Core Investments (`Bareksa`):** `31.0%` 
* **CC Escrow & Operating Buffer (`Superbank`):** `59.0%`
* **Speculative Investments (`Pluang`):** `3.5%`
* **Liquid Reserve (`myBCA`):** `6.5%` (Retained in primary operational account)

### 2. Wizard Workflow & Execution
1. **Trigger:** User clicks "Process Payday" on the Executive Dashboard and inputs income amount (e.g., `14,500,000 IDR`).
2. **Calculation:** System generates exact transfer amounts based on the target percentage spread:
   * `myBCA` $\rightarrow$ `Bareksa`: **31.0%**
   * `myBCA` $\rightarrow$ `Superbank`: **59.0%**
   * `myBCA` $\rightarrow$ `Pluang`: **3.5%**
   * `myBCA` Retention: **6.5%**
3. **Execution:** User clicks a single "Execute Transfers" action.
4. **Ledger Posting:** System posts corresponding double-entry `Transfer` records to automatically update account balances without skewing monthly operational expense metrics.

### 3. Payday Reminder Banner (Dynamic Trigger)
* **Logic Engine:** The app dynamically calculates the last working day of the current month (Monday–Friday, adjusting for weekends).
* **UI Behavior:** 
  * On non-paydays: Banner remains hidden.
  * On the last working day of the month (and 1 day prior as an upcoming alert): A non-intrusive top banner appears on the Executive Dashboard.
* **Copy:** *"💰 Payday Detected! Ready to disburse your salary using your 14.5M allocation rules?"*
* **Action:** Clicking the banner directly launches the Payday Disbursal Wizard modal.

---

## 5. Non-Functional Requirements & Performance Targets

* **UX Efficiency:** Transaction logging must take less than 10 seconds on mobile devices.
* **Audit Velocity:** Complete weekly reconciliation workflow within 15 minutes.
* **Data Integrity:** Strict enforcement of zero-based balance transfers to eliminate double-counting of expenses.
* **Responsiveness:** Designed primary for mobile/handheld screens (375px–430px layout width) with desktop scalability.

---

## 6. Appendix: Sample Data Dictionary

| Field Name | Data Type | Constraint / Validation | Example |
| :--- | :--- | :--- | :--- |
| `transaction_id` | UUID | Primary Key | `f81d4fae-7dec-11d0-a765...` |
| `date` | Date | Required | `2026-07-28` |
| `source_account` | Enum | myBCA, Superbank, Livin, Pluang, Bareksa, KrisFlyer_CC | `KrisFlyer_CC` |
| `dest_account` | Enum / String | Account Enum OR Category String | `Dining` |
| `amount` | Numeric (20,2) | $> 0$ | `250000.00` |
| `is_cc_spend` | Boolean | True if eligible for KrisFlyer spend target | `True` |
| `notes` | String | Optional | `Lunch with team` |