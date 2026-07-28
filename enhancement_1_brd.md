# Business Requirements Document (BRD)

**Project Name:** Personal Wealth & Credit Card Rewards Hub  
**Document Title:** Core Engine Specifications — Payday Disbursal & Algorithmic Spread Tracker  
**Document Owner:** Lead Systems Architect / Product Owner  
**Version:** 3.1  
**Status:** Ready for Implementation  

---

## 1. Executive Summary & Core Intent

### 1.1 Objective
To construct a web-based financial hub that automates multi-platform asset allocation, maintains credit card escrow liquidity, and eliminates idle cash drag without requiring manual spreadsheet tracking.

### 1.2 System Scope
The system manages cash flows across 6 core accounts:
- **myBCA:** Primary salary receiving and operational cash account.
- **Superbank:** High-yield escrow account for credit card bill backing.
- **Livin Mandiri:** Micro-float account (e-money, tolls, transit).
- **Bareksa:** Primary wealth compounding and fixed-income engine.
- **Pluang:** High-risk / volatile speculative asset portfolio.
- **KrisFlyer Credit Card:** Operational expense driver (8M–10M IDR target spend).

---

## 2. Dynamic Algorithmic Allocation Spread Engine (BRD 3.5)

### 2.1 Problem Statement
Static target percentages (e.g., hardcoding Bareksa at 56%) fail over time. As long-term compounding assets (Bareksa) grow while liquid operational cash (Superbank, myBCA) remains capped relative to living expenses, static engines incorrectly raise "OVERALLOCATED" alerts on growth assets.

### 2.2 Mathematical Model & Formulae
The Allocation Engine uses a continuous formulaic model. Liquid operational accounts are assigned nominal ceilings (caps). Any total portfolio growth beyond these nominal caps automatically spills over into Bareksa.

#### A. Constants & Absolute Ceilings (IDR)
- $\text{CAP}_{\text{myBCA}} = 7,500,000 \text{ IDR}$ (Primary operational buffer)
- $\text{CAP}_{\text{Superbank}} = 15,000,000 \text{ IDR}$ (CC Escrow + 1.5 months living expenses)
- $\text{CAP}_{\text{Livin}} = 1,500,000 \text{ IDR}$ (Transit / Micro-float)
- $\text{PCT}_{\text{Pluang}} = 0.05$ (Speculative assets locked at 5.0% of total Net Worth)

#### B. Dynamic Target Calculation Engine
Given $NW = \text{Total Gross Assets}$ (sum of all 5 asset accounts):

$$\text{Target}_{\text{myBCA}} = \min(0.12 \times NW,\ \text{CAP}_{\text{myBCA}})$$

$$\text{Target}_{\text{Superbank}} = \min(0.25 \times NW,\ \text{CAP}_{\text{Superbank}})$$

$$\text{Target}_{\text{Livin}} = \min(0.02 \times NW,\ \text{CAP}_{\text{Livin}})$$

$$\text{Target}_{\text{Pluang}} = 0.05 \times NW$$

$$\text{Target}_{\text{Bareksa}} = NW - \left( \text{Target}_{\text{myBCA}} + \text{Target}_{\text{Superbank}} + \text{Target}_{\text{Livin}} + \text{Target}_{\text{Pluang}} \right)$$

#### C. Continuous Target Percentages
$$\%_{\text{myBCA}} = \left( \frac{\text{Target}_{\text{myBCA}}}{NW} \right) \times 100$$

$$\%_{\text{Superbank}} = \left( \frac{\text{Target}_{\text{Superbank}}}{NW} \right) \times 100$$

$$\%_{\text{Livin}} = \left( \frac{\text{Target}_{\text{Livin}}}{NW} \right) \times 100$$

$$\%_{\text{Pluang}} = 5.0\%$$

$$\%_{\text{Bareksa}} = \left( \frac{\text{Target}_{\text{Bareksa}}}{NW} \right) \times 100$$

---

## 3. Payday Disbursal Wizard Engine (BRD 4.4)

### 3.1 Disbursal Rule Engine
On Day 1 (Payday), incoming monthly salary received in myBCA is distributed using strict percentage routing:

| Target Platform | Asset Role | Percentage Allocation | Example (14.5M IDR Base) |
| :--- | :--- | :--- | :--- |
| **Bareksa** | Core Investment | 31.0% | 4,495,000 IDR |
| **Superbank** | CC Escrow & Buffer | 59.0% | 8,555,000 IDR |
| **Pluang** | Speculative Asset | 3.5% | 507,500 IDR |
| **myBCA** | Liquid Retention | 6.5% | 942,500 IDR |

### 3.2 Dynamic Payday Reminder Trigger
- **Logic:** The engine calculates the last working day of the current month (Monday through Friday, automatically adjusting backward for weekends).
- **UI Banner Specification:**
  - **Default State:** Hidden / dormant.
  - **Active State:** Appears on the last working day of the month (and 1 day prior).
  - **UI Copy:** `"💰 Payday Detected! Ready to disburse your salary using your allocation rules?"`
  - **Primary Action:** Clicking launches the Payday Disbursal Wizard modal.

---

## 4. UI Status & Rebalancing Logic

### 4.1 Status Variance Thresholds
For each account, variance is computed as $\text{Current \%} - \text{Engine Target \%}$:
- **BALANCED:** Variance within $\pm 2.0\%$ of the calculated target.
- **OVERALLOCATED:** Variance $> +2.0\%$.
- **UNDERALLOCATED:** Variance $< -2.0\%$.

### 4.2 Rebalancing Banners
Rebalancing alerts only trigger if an account falls outside its $\pm 2.0\%$ variance band. Transfers logged via the Payday Disbursal Wizard are posted as double-entry ledger records (Transfer), preserving operational expense metrics.

---

## 5. Technical Implementation Prompt for Antigravity

```plaintext
Act as a Full-Stack Engineer. Implement the following core specifications into our Next.js / Supabase financial app.

1. PAYDAY REMINDER BANNER (Header.tsx):
   - Add a helper function `isLastWorkingDayOfMonth(date)` that detects if today is the last weekday (Mon-Fri) of the month.
   - Show a sleek, non-intrusive top banner when active: "💰 Payday Detected! Ready to disburse your salary using your allocation rules?"
   - Banner action triggers the Payday Disbursal Wizard modal.

2. ALGORITHMIC SPREAD ENGINE (SpreadTracker.tsx / AccountManager.tsx):
   - Constants: MYBCA_CAP = 7500000, SUPERBANK_CAP = 15000000, LIVIN_CAP = 1500000, PLUANG_PCT = 0.05.
   - Calculate netWorth = sum of all account balances.
   - Compute dynamic target amounts:
       myBcaTarget = Math.min(netWorth * 0.12, MYBCA_CAP)
       superbankTarget = Math.min(netWorth * 0.25, SUPERBANK_CAP)
       livinTarget = Math.min(netWorth * 0.02, LIVIN_CAP)
       pluangTarget = netWorth * PLUANG_PCT
       bareksaTarget = netWorth - (myBcaTarget + superbankTarget + livinTarget + pluangTarget)
   - Derive target percentages and calculate variance against current balance percentages.
   - Set status badges (BALANCED, OVERALLOCATED, UNDERALLOCATED) using a ±2.0% variance threshold.

Please apply these updates and ensure clean TypeScript typing throughout.
```