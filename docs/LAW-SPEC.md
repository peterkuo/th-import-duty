# LAW-SPEC — `th-import-duty` (`Thailand` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `th-import-duty`
- **Primary Model / Region**: `M10` (L1) · `TH` (`timeZone`: `Asia/Bangkok`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Single-Year Statutory Reference (`2026`)*: Evaluates Thailand's 2026 cross-border postal and express parcel **Import Duty** (*อากรขาเข้า*) and **7% Value Added Tax (VAT)** (*ภาษีมูลค่าเพิ่ม*) following the abolition of the THB 1,500 customs duty de minimis exemption effective `2026-01-01`.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `th-customs-parcel-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, Customs Tariff Decree B.E. 2530 Part 4 Heading 12 + Customs Department Notification No. 219/2568 [dated `2025-12-04`, Royal Gazette Vol. 142 Special Part 386 Ngor p. 44 dated `2025-12-11`, eff. `2026-01-01`], Customs Department Notifications No. 16/2561 & No. 223/2564 on deemed insurance/freight, Thai Customs e-Import Manual pp. 131–135, Revenue Code §§ 79/2(1), 80, 81(1)(ฉ), 81(2)(ก), 81(2)(ค), 83/10, Royal Decree No. 799 B.E. 2568 [eff. `2025-10-01`–`2026-09-30`], Royal Decree No. 807 B.E. 2569 [eff. `2026-10-01`–`2027-09-30`], Royal Decree No. 10 B.E. 2500 § 5 [as amended by Royal Decree No. 238 B.E. 2534], Revenue Department Rulings `กค 0811/6268` and `0811/พ.1503`):
    - **Abolition of THB 1,500 De Minimis Exemption (`2026-01-01`)**: Under **Customs Department Notification No. 219/2568** (*ประกาศกรมศุลกากร ที่ 219/2568*, revoking Notification No. 191/2561, Part 4 Heading 12 of the Customs Tariff Decree B.E. 2530), only consignments with a determined customs value (**CIF**) **not exceeding THB 1.00** (`CIF <= THB 1.00`) remain exempt under the general de minimis heading. For parcels with **`CIF > THB 1.00`**, the general de minimis exemption no longer applies; applicable MFN Import Duty (which may be `0%` for duty-free tariff lines) and `7%` Import VAT (unless statutorily VAT-exempt, such as qualifying books/textbooks/newspapers/magazines, or covered by another specific statutory exemption such as no-commercial-value samples) are assessed. (Supersedes the temporary Ministry of Finance duty exemption for `THB 1 < CIF <= THB 1,500` that expired `2025-12-31`.)
    - **7% Effective VAT Rate Throughout 2026 & Statutory Book Exemption**: Statutory 10% rate under Revenue Code § 80 is reduced to **7%** (`6.3%` VAT + `0.7%` local municipal tax) for the entire 2026 calendar year via **Royal Decree No. 799 (B.E. 2568)** (`2025-10-01`–`2026-09-30`) and **Royal Decree No. 807 (B.E. 2569)** (`2026-10-01`–`2027-09-30`). Under **Revenue Code § 81(1)(ฉ) & § 81(2)(ก)** and **Revenue Department Ruling `0811/พ.1503`**, qualifying newspapers, magazines, textbooks, and books are **statutorily exempt from Import VAT (`0%`)**. The calculator provides an explicit `vatTreatment` control (`standard_vat_7` vs `books_vat_exempt`) so qualifying books are not erroneously taxed at 7% while taxable printed matter can select 7% VAT.
    - **CIF Customs Valuation — Deemed Freight & Deemed Insurance (Notifications No. 16/2561 & No. 223/2564)**:
      - `CIF = Cost (FOB) + Customs Insurance + Customs Freight` (all in THB).
      - **Freight (`freightMode`)**: When documented (`actual_documented`), actual freight is used. When international postal freight is undocumented (`postal_deemed_10pct`), Thai Customs assesses deemed freight at **10% of FOB** (`roundHalfUpSatang(Cost × 10%)`). Air express shipments without documented freight use official Customs Freight Zone tables (out of scope for flat 10% estimation; enter the applicable zone freight under `actual_documented`).
      - **Insurance (`insuranceMode`)**: When documented (`actual_documented`), strictly positive documented insurance (`> THB 0.00`) is used. When uninsured or undocumented (`deemed_1pct`), Thai Customs assesses deemed insurance at **1% of FOB** (`roundHalfUpSatang(Cost × 1%)`). Zero actual insurance cannot bypass the 1% deemed insurance rule.
      - **Deemed Valuation vs Cash Outlay**: Deemed insurance (`1%`) and deemed postal freight (`10%`) enter `CIF` for customs tax assessment ONLY and are NOT added to the shopper's actual cash landed cost.
    - **Thai Customs e-Import Calculation Order & Whole-Baht Collection Truncation (e-Import Manual pp. 131–135 & Ruling `กค 0811/6268`)**:
      1. `Computed Import Duty (exact satang)` = `roundHalfUpSatang(CIF × Duty Rate)` (2-decimal satang precision retained for VAT tax base per Thai Customs e-Import Manual pp. 131–135).
      2. `VAT Tax Base` (Revenue Code § 79/2(1)) = `CIF + Computed Import Duty (exact satang)` (when `vatTreatment === 'standard_vat_7'`; `0` when `books_vat_exempt` or `CIF <= THB 1.00`).
      3. `Payable Import Duty` = `floor(Computed Import Duty)` to whole THB (`ปัดเศษของบาททิ้ง` at collection).
      4. `Payable Import VAT (7%)` = `floor(VAT Tax Base × 7%)` to whole THB (`ปัดเศษของบาททิ้ง` per Royal Decree No. 10 B.E. 2500 § 5 & Ruling `กค 0811/6268`; `0` when `books_vat_exempt`).
    - **Optional User-Entered Carrier / Postal Fee Separation**: Optional carrier handling or postal presentation fee (e.g., Thailand Post THB 20 reference, user-entered and not a statutory tax) is kept strictly separate from Thai Customs taxes and is never included in CIF or the VAT tax base.
  - **Scope Exclusions**: Excise Tax (*ภาษีสรรพสามิต*) and Interior/Municipal Tax (10% of excise) on excisable goods (alcohol, tobacco, excisable perfumes/luxury goods, motor vehicles, sugary beverages, batteries, etc.), anti-dumping/countervailing/safeguard special duties, specific-rate (per-unit/per-kg) and compound-duty tariff lines, mixed-tariff parcels containing multiple HS headings, goods requiring special import licenses/permits, diplomatic/BOI/returning-resident/no-commercial-value-sample exemptions, accompanied passenger baggage THB 20,000 personal allowance, air express undocumented Customs Freight Zone tables, FTA preferential origin certificate verification (users with valid Form D/E/AK/JTEPA may enter `0%` or preferential rate via Custom Rate, estimator cap `0%–80%`), and foreign-currency Bank of Thailand / Thai Customs exchange rate conversion (inputs are in THB).
  - **Input Validation**: Refuse calculation and retract outputs on negative/non-numeric amounts (`costThb`, `freightThb`, `actualInsuranceThb`, `carrierFeeThb`, `customDutyRatePct`), `costThb <= 0`, `insuranceMode === 'actual_documented'` with `actualInsuranceThb <= 0`, `vatTreatment === 'books_vat_exempt'` on non-book/non-custom categories, `customDutyRatePct < 0` or `> 80` (estimator cap), or invalid enum keys.
- **Review**: Verified via Codex Phase R0 independent legal audit (`session 01a2c7cb-dfef-77a2-a4fa-562854539559`, all P0/P1/P2 findings resolved and reconciled `2026-12-30`).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Thai Customs Department — **Customs Department Notification No. 219/2568** (*ประกาศกรมศุลกากร ที่ 219/2568*, dated `2025-12-04`, Royal Gazette Vol. 142 Special Part 386 Ngor p. 44 `2025-12-11`, eff. `2026-01-01`): Revokes Notification No. 191/2561 and restricts Part 4 Heading 12 duty exemption to consignments with customs value `≤ THB 1.00` | `2026-01-01` – `2026-12-31` | `in-force` | https://old-ccc.customs.go.th/data_files/bda1fd37fafedcc1055daafac2e3c48f.pdf |
| S2 | Revenue Department — **Royal Decree No. 799 (B.E. 2568)** (*พระราชกฤษฎีกา ฉบับที่ 799 พ.ศ. 2568*, amending Royal Decree No. 646): Extends reduced **7% VAT** rate (`6.3%` VAT + `0.7%` local tax) for sales, services, and imports from `2025-10-01` to `2026-09-30` | `2025-10-01` – `2026-09-30` | `in-force` | https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dc799.pdf |
| S3 | Revenue Department — **Royal Decree No. 807 (B.E. 2569)** (*พระราชกฤษฎีกา ฉบับที่ 807 พ.ศ. 2569*, amending Royal Decree No. 646): Extends reduced **7% VAT** rate (`6.3%` VAT + `0.7%` local tax) for imports from `2026-10-01` to `2027-09-30` | `2026-10-01` – `2027-09-30` | `in-force` | https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dc807.pdf |
| S4 | Revenue Department — **Revenue Code § 79/2(1)** (*ประมวลรัษฎากร มาตรา 79/2*): Import VAT tax base (`CIF + Import Duty + Excise/Other Fees`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.rd.go.th/5205.html |
| S5 | Revenue Department — **Revenue Code §§ 80, 81(1)(ฉ), 81(2)(ก), 81(2)(ค)** (*ประมวลรัษฎากร มาตรา 80–81*): Statutory VAT rate, statutory VAT exemption for qualifying newspapers/magazines/textbooks/books, and linkage of Part 4 customs duty exemption to import VAT exemption | `2026-01-01` – `2026-12-31` | `in-force` | https://www.rd.go.th/5206.html |
| S6 | Revenue Department — **Ruling `กค 0811/6268`** (applying Royal Decree No. 10 B.E. 2500 § 5 as amended by Royal Decree No. 238 B.E. 2534): Confirms exemption of fractional Baht (`เฉพาะเศษของบาท`) — whole-Baht downward truncation at VAT collection | `2026-01-01` – `2026-12-31` | `in-force` | https://www.rd.go.th/25395.html |
| S7 | Revenue Department — **Ruling `0811/พ.1503`**: Confirms statutory Import VAT exemption under Revenue Code § 81(1)(ฉ) & § 81(2)(ก) for qualifying imported books/publications | `2026-01-01` – `2026-12-31` | `in-force` | https://www.rd.go.th/23409.html |
| S8 | Thai Customs Department — **e-Import Manual (pp. 131–135)**: Prescribes retaining 2-decimal satang `Duty Amount` when computing `VAT Base = CIF + Duty Amount`, with fractional-Baht handling at collection | `2026-01-01` – `2026-12-31` | `in-force` | https://old-kantang.customs.go.th/data_files/1e0fd4f7bb08b65e7ba7e5998fd968b6.pdf#page=131 |
| S9 | Thai Customs Department — **International Postal Parcel Tax Guide (p. 17)** (citing Notifications No. 16/2561 & No. 223/2564) & **Express Consignment Valuation Rules**: Undocumented insurance assessed at `FOB × 1%`; undocumented postal freight at `FOB × 10%`; undocumented air express freight per Customs Freight Zone tables | `2026-01-01` – `2026-12-31` | `in-force` | https://ccc.customs.go.th/data_files/230ff13c2ddc0faa889b6227e366eac9.pdf#page=17 |
| S10 | Thai Customs Department — **Representative Tariff Examples & Official Tariff Classification Portal** (HS 9102.11.00 watches `5%`, HS 6402.19.90 footwear `30%`, handbags `20%`, apparel `30%`, phones/tablets `0%`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.customs.go.th/th/tariff-classification |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Representative Category Duty Rate Presets (`2026`)

| Parameter / Preset Category | `2026` Statutory / Representative Value | Exact `BigInt` Representation | Basis / Note |
|---|---|---|---|
| **Effective Calendar Year** | `2026-01-01` to `2026-12-31` | — | S1, S2, S3 |
| **General De Minimis Threshold** | **`CIF ≤ THB 1.00`** exempt; **`CIF > THB 1.00`** exits general de minimis *(old THB 1,500 exemption expired `2025-12-31`)* | `100n` satang (`1.00 THB`) | S1 |
| **Effective Import VAT Rate (`standard_vat_7`)** | **`7%`** (`6.3%` core VAT + `0.7%` local tax) | `7n / 100n` | S2, S3, S4, S5 |
| **Statutory Book VAT Exemption (`books_vat_exempt`)** | **`0%`** *(qualifying newspapers, magazines, textbooks, books)* | `0n` | S5, S7 |
| **Deemed Insurance Rate (`deemed_1pct`)** | **`1%`** of Goods Cost (`FOB`) when uninsured/undocumented | `1n / 100n` | S9 |
| **Deemed Postal Freight Rate (`postal_deemed_10pct`)** | **`10%`** of Goods Cost (`FOB`) when postal freight undocumented | `10n / 100n` | S9 |
| **Duty for VAT Base (`computedDutySatang`)** | **2-decimal satang** (`roundHalfUpSatang`) per e-Import Manual pp. 131–135 | exact `BigInt` satang | S8 |
| **Payable Duty & Payable VAT Truncation** | **Drop fraction of a Baht** (`ปัดเศษของบาททิ้ง` — floor to integer THB) | `(x / 100n) * 100n` satang | S6, S8 |
| **Preset: Apparel / Clothing (`apparel`)** | **`30%`** *(representative MFN example, HS 61–62)* | `3000n` bps | S10 |
| **Preset: Footwear / Shoes (`footwear`)** | **`30%`** *(representative MFN example, HS 6402.19.90)* | `3000n` bps | S10 |
| **Preset: Cosmetics & Skincare (`cosmetics`)** | **`30%`** *(representative MFN example, HS 3304; excl. excisable perfumes)* | `3000n` bps | S10 |
| **Preset: Handbags & Backpacks (`bags`)** | **`20%`** *(representative MFN example, HS 4202)* | `2000n` bps | S10 |
| **Preset: Toys & Games (`toys`)** | **`10%`** *(illustrative example — verify exact HS 9503 subheading)* | `1000n` bps | S10 |
| **Preset: Vitamins & Supplements (`supplements`)** | **`10%`** *(illustrative example — HS 2106.90 varies 5%–30% by subheading)* | `1000n` bps | S10 |
| **Preset: Wristwatches (`watches`)** | **`5%`** *(representative MFN example, HS 9102.11.00)* | `500n` bps | S10 |
| **Preset: Smartphones / Tablets / Computers (`electronics_it`)** | **`0%`** *(representative MFN example, HS 8471 / 8517; not all electronics)* | `0n` bps | S10 |
| **Preset: Qualifying Printed Books (`books`)** | **`0%`** *(illustrative example, HS 4901; pair with `books_vat_exempt` when qualifying under § 81)* | `0n` bps | S5, S7, S10 |
| **Custom HS / FTA Tariff Rate (`custom`)** | User-specified **`0.00%`–`80.00%`** *(estimator cap; verify exact HS subheading at S10)* | `0n` .. `8000n` bps | Model cap / S10 |
| **Optional Carrier / Postal Fee (`carrierFeeThb`)** | User-entered reference fee *(e.g. Thailand Post THB 20; non-statutory, excluded from CIF & VAT base)* | exact `BigInt` satang | Reference only |

### 3.2 Formula, Calculation Order & Exact BigInt Rational Arithmetic

All monetary values are represented in **exact `BigInt` satang** (`THB 1.00 = 100n satang`; zero IEEE-754 floats). Duty rates are represented in **exact `BigInt` basis points** (`1% = 100n bps`; `30% = 3000n bps`).

1. **Exact Rounding Primitives**:
   - **Half-Up Satang Rounding** *(modeling convention for 2-decimal deemed valuation & computed duty)*: `roundHalfUpSatang(num, den) = (num * 2n + den) / (den * 2n)` for `num >= 0n, den > 0n`.
   - **Whole-Baht Downward Truncation (`ปัดเศษของบาททิ้ง`)**: For satang value `x >= 0n`, `floorBahtSatang(x) = (x / 100n) * 100n`; for rational satang `num / den`, `((num / (den * 100n)) * 100n)`.
2. **Step 1 — Customs Value (`CIF`, in satang)**:
   - **Freight**:
     - If `freightMode === 'actual_documented'`: `customsFreightSatang = freightSatang`, `actualFreightPaidSatang = freightSatang`.
     - If `freightMode === 'postal_deemed_10pct'`: `customsFreightSatang = roundHalfUpSatang(costSatang * 10n, 100n)`, `actualFreightPaidSatang = 0n` (deemed for valuation only; not paid out-of-pocket).
   - **Insurance**:
     - If `insuranceMode === 'actual_documented'`: requires `actualInsuranceSatang > 0n`; `customsInsuranceSatang = actualInsuranceSatang`, `actualInsurancePaidSatang = actualInsuranceSatang`.
     - If `insuranceMode === 'deemed_1pct'`: `customsInsuranceSatang = roundHalfUpSatang(costSatang * 1n, 100n)`, `actualInsurancePaidSatang = 0n` (deemed for valuation only).
   - `cifSatang = costSatang + customsInsuranceSatang + customsFreightSatang`.
3. **Step 2 — 2026 De Minimis Gate (Notification No. 219/2568)**:
   - `isDeMinimisExempt = cifSatang <= 100n` (`≤ THB 1.00`).
   - If `isDeMinimisExempt === true`:
     - `computedDutySatang = 0n`, `payableDutySatang = 0n`, `vatBaseSatang = 0n`, `payableVatSatang = 0n`, `totalCustomsTaxSatang = 0n`.
4. **Step 3 — Thai Customs e-Import Calculation Order (when `cifSatang > 100n`)**:
   - **Computed Import Duty (2-decimal satang, per e-Import Manual pp. 131–135)**:
     - `computedDutySatang = roundHalfUpSatang(cifSatang * dutyRateBps, 10000n)`.
   - **Payable Import Duty (whole-Baht truncated at collection)**:
     - `payableDutySatang = (computedDutySatang / 100n) * 100n`.
   - **VAT Tax Base (Revenue Code § 79/2(1) + e-Import Manual pp. 131–135)**:
     - If `vatTreatment === 'books_vat_exempt'`: `vatBaseSatang = 0n`, `payableVatSatang = 0n`.
     - If `vatTreatment === 'standard_vat_7'`:
       - `vatBaseSatang = cifSatang + computedDutySatang` *(uses exact 2-decimal `computedDutySatang`, NOT pre-truncated `payableDutySatang`)*.
       - `payableVatSatang = ((vatBaseSatang * 7n) / 10000n) * 100n` *(whole-Baht truncated per Royal Decree No. 10 § 5 & Ruling `กค 0811/6268`)*.
   - **Total Statutory Customs Tax**:
     - `totalCustomsTaxSatang = payableDutySatang + payableVatSatang`.
5. **Step 4 — Separated Carrier Fee & Cash Landed Cost**:
   - `totalPayableAtDeliverySatang = totalCustomsTaxSatang + carrierFeeSatang`.
   - `actualMerchandiseAndShippingSatang = costSatang + actualInsurancePaidSatang + actualFreightPaidSatang`.
   - `totalLandedCostSatang = actualMerchandiseAndShippingSatang + totalPayableAtDeliverySatang`.
   - `effectiveTaxRateBps` (informational, against `cifSatang`): `cifSatang > 0n ? roundHalfUpSatang(totalCustomsTaxSatang * 10000n, cifSatang) : 0n`.

### 3.3 Eligibility, Exceptions & Exclusions

- **Historical Context (2024–2026)**: Before `2024-07-05`, parcels with `CIF ≤ THB 1,500` were exempt from both Import Duty and VAT. From `2024-07-05` through `2025-12-31`, 7% VAT applied from THB 1 while temporary Ministry of Finance duty exemption remained up to THB 1,500. Effective **`2026-01-01`** under Notification No. 219/2568, general de minimis exemption is restricted to `CIF ≤ THB 1.00`.
- **Preserved Exemptions**: `0%` MFN tariff lines (e.g., WTO ITA computers/smartphones), statutory VAT exemptions under Revenue Code § 81 (e.g., qualifying books/textbooks/newspapers/magazines), no-commercial-value samples, and specific statutory/FTA exemptions.
- **Representative Preset Limitation**: Category presets — especially Toys (`10%`), Vitamins & Supplements (`10%`, where HS 2106.90 subheadings span `5%–30%`), and Printed Books (`0%`) — are **illustrative examples only**. Users must verify the exact 8-digit HS tariff subheading and current MFN/FTA rate via the official [Thai Customs Tariff Classification Portal](https://www.customs.go.th/th/tariff-classification) (S10) and use the Custom Rate (`0%–80%`) option when an item's subheading differs.
- **Exclusions**: Excise Tax + 10% Interior Tax, anti-dumping/countervailing/safeguard duties, specific/compound duty rates, mixed-tariff parcels, permit-controlled goods, BOI/diplomatic/accompanied-baggage (THB 20,000) exemptions, air express undocumented Freight Zone tables, and FX conversion.

---

## 4. Independent Ground-Truth Spot Checks（10 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory rules (reconciled with Codex R0 findings):

1. **Case 1 (Post-2026 Abolition of THB 1,500 Exemption — Apparel 30%, Deemed 1% Insurance)**: `cost = THB 1,000.00`, `freightMode = actual_documented` (`THB 150.00`), `insuranceMode = deemed_1pct` (`THB 10.00` deemed), `dutyRate = 30%`, `vatTreatment = standard_vat_7`, `carrierFee = THB 0.00` → `CIF = THB 1,160.00`; `computedDuty = THB 348.00`; `payableDuty = THB 348.00`; `VAT Base = THB 1,508.00`; `payableVAT = floor(105.56) = THB 105.00`; `Total Customs Tax = THB 453.00`; `Landed Cost = THB 1,603.00`.
2. **Case 2 (Whole-Baht Truncation with Exact Satang Duty in VAT Base)**: `cost = THB 11,500.00`, `freightMode = actual_documented` (`THB 930.50`), `insuranceMode = deemed_1pct` (`THB 115.00`), `dutyRate = 30%`, `vatTreatment = standard_vat_7`, `carrierFee = THB 0.00` → `CIF = THB 12,545.50`; `computedDuty = THB 3,763.65`; `payableDuty = THB 3,763.00`; `VAT Base = 12,545.50 + 3,763.65 = THB 16,309.15`; `payableVAT = floor(1,141.6405) = THB 1,141.00`; `Total Customs Tax = THB 4,904.00`; `Landed Cost = THB 17,334.50`.
3. **Case 3 (Exact 2026 De Minimis Boundary — Determined `CIF = THB 1.00` Exempt)**: `cost = THB 0.99`, `freightMode = actual_documented` (`THB 0.00`), `insuranceMode = deemed_1pct` (`roundHalfUp(0.0099) = THB 0.01`), `dutyRate = 30%`, `vatTreatment = standard_vat_7` → `CIF = THB 1.00` (`<= THB 1.00`, `isDeMinimisExempt = true`); `computedDuty = THB 0.00`; `payableDuty = THB 0.00`; `VAT Base = THB 0.00`; `payableVAT = THB 0.00`; `Total Customs Tax = THB 0.00`; `Landed Cost = THB 0.99`.
4. **Case 4 (Just Above De Minimis Boundary — Determined `CIF = THB 1.01` Legally Taxable, Truncates to THB 0)**: `cost = THB 1.00`, `freightMode = actual_documented` (`THB 0.00`), `insuranceMode = deemed_1pct` (`THB 0.01`), `dutyRate = 30%`, `vatTreatment = standard_vat_7` → `CIF = THB 1.01` (`> THB 1.00`, `isDeMinimisExempt = false`); `computedDuty = THB 0.30`; `payableDuty = THB 0.00`; `VAT Base = THB 1.31`; `payableVAT = floor(0.0917) = THB 0.00`; `Total Customs Tax = THB 0.00`; `Landed Cost = THB 1.00`.
5. **Case 5 (0% Duty Smartphones/IT with Documented Insurance — 7% VAT Applies)**: `cost = THB 15,000.00`, `freightMode = actual_documented` (`THB 500.00`), `insuranceMode = actual_documented` (`THB 200.00`), `dutyRate = 0%`, `vatTreatment = standard_vat_7` → `CIF = THB 15,700.00`; `computedDuty = THB 0.00`; `payableDuty = THB 0.00`; `VAT Base = THB 15,700.00`; `payableVAT = THB 1,099.00`; `Total Customs Tax = THB 1,099.00`; `Landed Cost = THB 16,799.00`.
6. **Case 6 (Handbag 20% Duty + Separated Optional Thailand Post THB 20 Reference Fee)**: `cost = THB 8,000.00`, `freightMode = actual_documented` (`THB 600.00`), `insuranceMode = deemed_1pct` (`THB 80.00`), `dutyRate = 20%`, `vatTreatment = standard_vat_7`, `carrierFee = THB 20.00` → `CIF = THB 8,680.00`; `computedDuty = THB 1,736.00`; `payableDuty = THB 1,736.00`; `VAT Base = THB 10,416.00`; `payableVAT = floor(729.12) = THB 729.00`; `Total Customs Tax = THB 2,465.00`; `Payable at Delivery = THB 2,485.00`; `Landed Cost = THB 11,085.00`.
7. **Case 7 (P0-01 e-Import Order Verification — Wristwatch 5% Duty, Exact Satang Duty Shifts VAT from 1,921 to 1,922)**: `cost = THB 25,000.00`, `freightMode = actual_documented` (`THB 800.00`), `insuranceMode = actual_documented` (`THB 350.00`), `dutyRate = 5%`, `vatTreatment = standard_vat_7`, `carrierFee = THB 0.00` → `CIF = THB 26,150.00`; `computedDuty = THB 1,307.50`; `payableDuty = THB 1,307.00`; `VAT Base = 26,150.00 + 1,307.50 = THB 27,457.50`; `rawVAT = 1,922.025` → `payableVAT = THB 1,922.00`; `Total Customs Tax = THB 3,229.00`; `Landed Cost = THB 29,379.00`.
8. **Case 8 (P0-02 Statutory Books VAT Exemption — Revenue Code § 81(1)(ฉ) & § 81(2)(ก) + Ruling `0811/พ.1503`)**: `cost = THB 1,000.00`, `freightMode = actual_documented` (`THB 150.00`), `insuranceMode = deemed_1pct` (`THB 10.00`), `category = books` (`0%`), `vatTreatment = books_vat_exempt`, `carrierFee = THB 0.00` → `CIF = THB 1,160.00`; `computedDuty = THB 0.00`; `payableDuty = THB 0.00`; `VAT Base = THB 0.00`; `payableVAT = THB 0.00`; `Total Customs Tax = THB 0.00`; `Landed Cost = THB 1,150.00`.
9. **Case 9 (P1-01 Undocumented International Postal Freight `FOB × 10%` + Deemed Insurance `FOB × 1%`)**: `cost = THB 2,000.00`, `freightMode = postal_deemed_10pct` (`THB 200.00` deemed), `insuranceMode = deemed_1pct` (`THB 20.00` deemed), `dutyRate = 30%`, `vatTreatment = standard_vat_7`, `carrierFee = THB 0.00` → `CIF = THB 2,220.00`; `computedDuty = THB 666.00`; `payableDuty = THB 666.00`; `VAT Base = THB 2,886.00`; `payableVAT = floor(202.02) = THB 202.00`; `Total Customs Tax = THB 868.00`; `Landed Cost = THB 2,868.00` *(both deemed freight THB 200 and deemed insurance THB 20 excluded from cash landed cost)*.
10. **Case 10 (Half-Up Deemed 1% Insurance Satang Boundary — Toys/Supplements 10% Duty)**: `cost = THB 350.50`, `freightMode = actual_documented` (`THB 49.50`), `insuranceMode = deemed_1pct` (`roundHalfUp(3.505) = THB 3.51`), `dutyRate = 10%`, `vatTreatment = standard_vat_7` → `CIF = THB 403.51`; `computedDuty = roundHalfUp(40.351) = THB 40.35`; `payableDuty = THB 40.00`; `VAT Base = 403.51 + 40.35 = THB 443.86`; `payableVAT = floor(31.0702) = THB 31.00`; `Total Customs Tax = THB 71.00`; `Landed Cost = THB 471.00`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex Phase R0 audit (`session 01a2c7cb-dfef-77a2-a4fa-562854539559`): resolved P0-01 (Thai Customs e-Import exact 2-decimal satang duty in VAT base, whole-Baht truncation at collection — Case 7 = `3,229` tax / `29,379` landed), P0-02 (statutory books VAT exemption under Revenue Code § 81(1)(ฉ) & § 81(2)(ก) + Ruling `0811/พ.1503`), P1-01/P1-02 (deemed postal freight `FOB × 10%` & strictly positive `actual_documented` insurance), P1-03/P1-04 (representative HS codes & `CIF > 1` preserved exemptions), and P2 direct official URLs | `verified-enacted-in-force` | S1–S10 | Updated `docs/LAW-SPEC.md` to `R0-VERIFIED` with 10 hand-calculated ground-truth spot checks; cleared for `calculator-kit v1.1.0` build |
