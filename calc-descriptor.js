'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "th-import-duty",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D",
    "F",
    "G"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "TH",
    "jurisdiction": "Thailand",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Thai Customs Department & Revenue Department of Thailand — Customs Tariff Decree B.E. 2530 Part 4 Heading 12, Customs Department Notification No. 219/2568 (eff. 2026-01-01), Notifications No. 16/2561 & No. 223/2564, Thai Customs e-Import Manual pp. 131–135, Revenue Code §§ 79/2(1), 80, 81(1)(ฉ), 81(2)(ก), 81(2)(ค), 83/10, Royal Decrees No. 799 & No. 807, Royal Decree No. 10 § 5, and Rulings กค 0811/6268 & 0811/พ.1503",
    "officialUrl": "https://old-ccc.customs.go.th/data_files/bda1fd37fafedcc1055daafac2e3c48f.pdf",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Bangkok",
    "sources": [
      "Thai Customs Department Notification No. 219/2568 (dated 2025-12-04, eff. 2026-01-01): revokes Notification No. 191/2561 and restricts Part 4 Heading 12 de minimis duty exemption to CIF <= THB 1.00.",
      "Revenue Department Royal Decrees No. 799 (2025-10-01 to 2026-09-30) & No. 807 (2026-10-01 to 2027-09-30): 7% effective VAT (6.3% VAT + 0.7% local tax) throughout 2026.",
      "Revenue Code §§ 79/2(1), 80, 81(1)(ฉ), 81(2)(ก), 81(2)(ค), Ruling กค 0811/6268 (whole-Baht downward truncation at collection), and Ruling 0811/พ.1503 (statutory VAT exemption for qualifying imported books/publications).",
      "Thai Customs e-Import Manual pp. 131–135 (2-decimal satang duty retained in VAT base, whole-Baht truncation at collection) & International Postal Parcel Tax Guide p. 17 (Notifications No. 16/2561 & No. 223/2564: deemed 1% insurance & 10% postal freight when undocumented)."
    ],
    "exclusions": [
      "Excludes Excise Tax and 10% Interior/Municipal Tax on excisable goods (alcohol, tobacco, excisable perfumes/luxury goods, motor vehicles, sugary beverages, batteries), anti-dumping/countervailing/safeguard duties, specific-rate (per-unit/per-kg) and compound-duty tariff lines, and mixed-tariff multi-HS parcels.",
      "Excludes goods requiring special import licenses/permits, diplomatic/BOI/returning-resident/no-commercial-value-sample exemptions, accompanied passenger baggage THB 20,000 personal allowance, air express undocumented Customs Freight Zone tables, FTA certificate verification, and FX conversion (inputs in THB).",
      "Representative MFN category presets are illustrative examples only; verify exact 8-digit HS tariff subheading at Thai Customs Tariff Classification Portal. Custom duty rate estimator cap is 0.00%–80.00%; optional carrier/postal fee (e.g., Thailand Post THB 20) is a non-statutory user-entered reference."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt Thai satang (THB 1.00 = 100n satang; zero IEEE-754 floats) and basis points (1% = 100n bps).",
      "Half-up satang rounding is used for deemed 1% insurance, deemed 10% postal freight, and 2-decimal computed import duty retained in the VAT base per Thai Customs e-Import Manual pp. 131–135; both payable Import Duty and payable Import VAT are floored to whole THB at collection.",
      "Deemed 1% insurance and deemed 10% postal freight enter CIF for customs valuation only and are excluded from actual cash landed cost."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "th-customs-parcel-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "th2026"
    }
  ],
  "format": {
    "currency": "THB",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "category",
      "type": "enum",
      "options": [
        "apparel",
        "footwear",
        "cosmetics",
        "bags",
        "toys",
        "supplements",
        "watches",
        "electronics_it",
        "books",
        "custom"
      ],
      "default": "apparel",
      "privacy": "public",
      "required": true
    },
    {
      "id": "customDutyRatePct",
      "type": "money",
      "min": "0",
      "max": "8000",
      "default": "30.00",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "vatTreatment",
      "type": "enum",
      "options": [
        "standard_vat_7",
        "books_vat_exempt"
      ],
      "default": "standard_vat_7",
      "privacy": "public",
      "required": true
    },
    {
      "id": "costThb",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "1000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "freightMode",
      "type": "enum",
      "options": [
        "actual_documented",
        "postal_deemed_10pct"
      ],
      "default": "actual_documented",
      "privacy": "public",
      "required": true
    },
    {
      "id": "freightThb",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "150.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "insuranceMode",
      "type": "enum",
      "options": [
        "deemed_1pct",
        "actual_documented"
      ],
      "default": "deemed_1pct",
      "privacy": "public",
      "required": true
    },
    {
      "id": "actualInsuranceThb",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "carrierFeeThb",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "apparelPost2026",
      "kind": "official",
      "values": {
        "category": "apparel",
        "customDutyRatePct": "30.00",
        "vatTreatment": "standard_vat_7",
        "costThb": "1000.00",
        "freightMode": "actual_documented",
        "freightThb": "150.00",
        "insuranceMode": "deemed_1pct",
        "actualInsuranceThb": "0.00",
        "carrierFeeThb": "0.00"
      }
    },
    {
      "id": "watchEImportOrder",
      "kind": "official",
      "values": {
        "category": "watches",
        "customDutyRatePct": "5.00",
        "vatTreatment": "standard_vat_7",
        "costThb": "25000.00",
        "freightMode": "actual_documented",
        "freightThb": "800.00",
        "insuranceMode": "actual_documented",
        "actualInsuranceThb": "350.00",
        "carrierFeeThb": "0.00"
      }
    },
    {
      "id": "booksVatExempt",
      "kind": "official",
      "values": {
        "category": "books",
        "customDutyRatePct": "0.00",
        "vatTreatment": "books_vat_exempt",
        "costThb": "1000.00",
        "freightMode": "actual_documented",
        "freightThb": "150.00",
        "insuranceMode": "deemed_1pct",
        "actualInsuranceThb": "0.00",
        "carrierFeeThb": "0.00"
      }
    },
    {
      "id": "postalDeemedFreight",
      "kind": "official",
      "values": {
        "category": "bags",
        "customDutyRatePct": "20.00",
        "vatTreatment": "standard_vat_7",
        "costThb": "2000.00",
        "freightMode": "postal_deemed_10pct",
        "freightThb": "0.00",
        "insuranceMode": "deemed_1pct",
        "actualInsuranceThb": "0.00",
        "carrierFeeThb": "20.00"
      }
    }
  ],
  "params": {
    "th2026": {
      "deMinimisCifSatang": "100",
      "vatRatePct": "7",
      "deemedInsurancePct": "1",
      "deemedPostalFreightPct": "10",
      "rate3000": "3000",
      "rate2000": "2000",
      "rate1000": "1000",
      "rate500": "500"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "tenThousand",
      "op": "const",
      "value": {
        "int": "10000"
      }
    },
    {
      "id": "costPositive",
      "op": "logic.gt",
      "args": [
        "$in.costThb",
        "$n.zero"
      ]
    },
    {
      "id": "g1Num",
      "op": "logic.if",
      "args": [
        "$n.costPositive",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardCostPositive",
      "op": "round.clamp",
      "args": [
        "$n.g1Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "costThb"
    },
    {
      "id": "isActualIns",
      "op": "logic.eq",
      "args": [
        "$in.insuranceMode",
        "actual_documented"
      ]
    },
    {
      "id": "notActualIns",
      "op": "logic.not",
      "args": [
        "$n.isActualIns"
      ]
    },
    {
      "id": "insPositive",
      "op": "logic.gt",
      "args": [
        "$in.actualInsuranceThb",
        "$n.zero"
      ]
    },
    {
      "id": "g2Bool",
      "op": "logic.or",
      "args": [
        "$n.notActualIns",
        "$n.insPositive"
      ]
    },
    {
      "id": "g2Num",
      "op": "logic.if",
      "args": [
        "$n.g2Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardActualInsurance",
      "op": "round.clamp",
      "args": [
        "$n.g2Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "actualInsuranceThb"
    },
    {
      "id": "isBooksVatExempt",
      "op": "logic.eq",
      "args": [
        "$in.vatTreatment",
        "books_vat_exempt"
      ]
    },
    {
      "id": "notBooksVatExempt",
      "op": "logic.not",
      "args": [
        "$n.isBooksVatExempt"
      ]
    },
    {
      "id": "isCatBooks",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "books"
      ]
    },
    {
      "id": "isCatCustom",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "custom"
      ]
    },
    {
      "id": "isBookOrCustom",
      "op": "logic.or",
      "args": [
        "$n.isCatBooks",
        "$n.isCatCustom"
      ]
    },
    {
      "id": "g3Bool",
      "op": "logic.or",
      "args": [
        "$n.notBooksVatExempt",
        "$n.isBookOrCustom"
      ]
    },
    {
      "id": "g3Num",
      "op": "logic.if",
      "args": [
        "$n.g3Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardBooksVatExempt",
      "op": "round.clamp",
      "args": [
        "$n.g3Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "vatTreatment"
    },
    {
      "id": "isApparel",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "apparel"
      ]
    },
    {
      "id": "isFootwear",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "footwear"
      ]
    },
    {
      "id": "isCosmetics",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "cosmetics"
      ]
    },
    {
      "id": "is30a",
      "op": "logic.or",
      "args": [
        "$n.isApparel",
        "$n.isFootwear"
      ]
    },
    {
      "id": "is30",
      "op": "logic.or",
      "args": [
        "$n.is30a",
        "$n.isCosmetics"
      ]
    },
    {
      "id": "isBags",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "bags"
      ]
    },
    {
      "id": "isToys",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "toys"
      ]
    },
    {
      "id": "isSupp",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "supplements"
      ]
    },
    {
      "id": "is10",
      "op": "logic.or",
      "args": [
        "$n.isToys",
        "$n.isSupp"
      ]
    },
    {
      "id": "isWatches",
      "op": "logic.eq",
      "args": [
        "$in.category",
        "watches"
      ]
    },
    {
      "id": "rWatch",
      "op": "logic.if",
      "args": [
        "$n.isWatches",
        "$p.rate500",
        "$n.zero"
      ]
    },
    {
      "id": "r10",
      "op": "logic.if",
      "args": [
        "$n.is10",
        "$p.rate1000",
        "$n.rWatch"
      ]
    },
    {
      "id": "r20",
      "op": "logic.if",
      "args": [
        "$n.isBags",
        "$p.rate2000",
        "$n.r10"
      ]
    },
    {
      "id": "catDutyBps",
      "op": "logic.if",
      "args": [
        "$n.is30",
        "$p.rate3000",
        "$n.r20"
      ]
    },
    {
      "id": "dutyRateBps",
      "op": "logic.if",
      "args": [
        "$n.isCatCustom",
        "$in.customDutyRatePct",
        "$n.catDutyBps"
      ]
    },
    {
      "id": "isPostalDeemed",
      "op": "logic.eq",
      "args": [
        "$in.freightMode",
        "postal_deemed_10pct"
      ]
    },
    {
      "id": "deemedFreightSatang",
      "op": "math.mulDivRound",
      "args": [
        "$in.costThb",
        "$p.deemedPostalFreightPct",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "customsFreightSatang",
      "op": "logic.if",
      "args": [
        "$n.isPostalDeemed",
        "$n.deemedFreightSatang",
        "$in.freightThb"
      ]
    },
    {
      "id": "actualFreightPaidSatang",
      "op": "logic.if",
      "args": [
        "$n.isPostalDeemed",
        "$n.zero",
        "$in.freightThb"
      ]
    },
    {
      "id": "deemedInsSatang",
      "op": "math.mulDivRound",
      "args": [
        "$in.costThb",
        "$p.deemedInsurancePct",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "customsInsuranceSatang",
      "op": "logic.if",
      "args": [
        "$n.isActualIns",
        "$in.actualInsuranceThb",
        "$n.deemedInsSatang"
      ]
    },
    {
      "id": "actualInsurancePaidSatang",
      "op": "logic.if",
      "args": [
        "$n.isActualIns",
        "$in.actualInsuranceThb",
        "$n.zero"
      ]
    },
    {
      "id": "costPlusIns",
      "op": "math.add",
      "args": [
        "$in.costThb",
        "$n.customsInsuranceSatang"
      ]
    },
    {
      "id": "cifSatang",
      "op": "math.add",
      "args": [
        "$n.costPlusIns",
        "$n.customsFreightSatang"
      ]
    },
    {
      "id": "isDeMinimisExemptBool",
      "op": "logic.lte",
      "args": [
        "$n.cifSatang",
        "$p.deMinimisCifSatang"
      ]
    },
    {
      "id": "isDeMinimisExempt",
      "op": "logic.if",
      "args": [
        "$n.isDeMinimisExemptBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "rawComputedDutySatang",
      "op": "math.mulDivRound",
      "args": [
        "$n.cifSatang",
        "$n.dutyRateBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "computedDutySatang",
      "op": "logic.if",
      "args": [
        "$n.isDeMinimisExemptBool",
        "$n.zero",
        "$n.rawComputedDutySatang"
      ]
    },
    {
      "id": "payableDutyBaht",
      "op": "math.divRound",
      "args": [
        "$n.computedDutySatang",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "payableDutySatang",
      "op": "math.mul",
      "args": [
        "$n.payableDutyBaht",
        "$n.hundred"
      ]
    },
    {
      "id": "vatSkipped",
      "op": "logic.or",
      "args": [
        "$n.isDeMinimisExemptBool",
        "$n.isBooksVatExempt"
      ]
    },
    {
      "id": "rawVatBaseSatang",
      "op": "math.add",
      "args": [
        "$n.cifSatang",
        "$n.computedDutySatang"
      ]
    },
    {
      "id": "vatBaseSatang",
      "op": "logic.if",
      "args": [
        "$n.vatSkipped",
        "$n.zero",
        "$n.rawVatBaseSatang"
      ]
    },
    {
      "id": "payableVatBaht",
      "op": "math.mulDivRound",
      "args": [
        "$n.vatBaseSatang",
        "$p.vatRatePct",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "payableVatSatang",
      "op": "math.mul",
      "args": [
        "$n.payableVatBaht",
        "$n.hundred"
      ]
    },
    {
      "id": "totalCustomsTaxSatang",
      "op": "math.add",
      "args": [
        "$n.payableDutySatang",
        "$n.payableVatSatang"
      ]
    },
    {
      "id": "totalPayableAtDeliverySatang",
      "op": "math.add",
      "args": [
        "$n.totalCustomsTaxSatang",
        "$in.carrierFeeThb"
      ]
    },
    {
      "id": "actualCostPlusIns",
      "op": "math.add",
      "args": [
        "$in.costThb",
        "$n.actualInsurancePaidSatang"
      ]
    },
    {
      "id": "actualMerchAndShipSatang",
      "op": "math.add",
      "args": [
        "$n.actualCostPlusIns",
        "$n.actualFreightPaidSatang"
      ]
    },
    {
      "id": "totalLandedCostSatang",
      "op": "math.add",
      "args": [
        "$n.actualMerchAndShipSatang",
        "$n.totalPayableAtDeliverySatang"
      ]
    },
    {
      "id": "effectiveTaxRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalCustomsTaxSatang",
        "$n.tenThousand",
        "$n.cifSatang"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "allGuardsOk",
      "op": "agg.sum",
      "args": [
        "$n.guardCostPositive",
        "$n.guardActualInsurance",
        "$n.guardBooksVatExempt"
      ]
    }
  ],
  "outputs": [
    {
      "id": "allGuardsOk",
      "ref": "$n.allGuardsOk",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "dutyRateBps",
      "ref": "$n.dutyRateBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "customsFreightSatang",
      "ref": "$n.customsFreightSatang",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "customsInsuranceSatang",
      "ref": "$n.customsInsuranceSatang",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "cifSatang",
      "ref": "$n.cifSatang",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "isDeMinimisExempt",
      "ref": "$n.isDeMinimisExempt",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "computedDutySatang",
      "ref": "$n.computedDutySatang",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "payableDutySatang",
      "ref": "$n.payableDutySatang",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "vatBaseSatang",
      "ref": "$n.vatBaseSatang",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "payableVatSatang",
      "ref": "$n.payableVatSatang",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "totalCustomsTaxSatang",
      "ref": "$n.totalCustomsTaxSatang",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "totalPayableAtDeliverySatang",
      "ref": "$n.totalPayableAtDeliverySatang",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "totalLandedCostSatang",
      "ref": "$n.totalLandedCostSatang",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "effectiveTaxRateBps",
      "ref": "$n.effectiveTaxRateBps",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalCustomsTaxSatang",
          "payableDutySatang",
          "payableVatSatang",
          "totalLandedCostSatang"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "th-01-apparel-30-post2026-abolition",
      "th-02-truncation-exact-satang-vat-base",
      "th-03-de-minimis-exact-1thb-exempt",
      "th-04-de-minimis-101thb-taxable-trunc0",
      "th-05-electronics-0pct-actual-ins-vat7",
      "th-06-bags-20pct-carrier-fee-separated",
      "th-07-p0-eimport-watch-5pct-vat-1922",
      "th-08-p0-books-statutory-vat-exempt",
      "th-09-p1-postal-deemed-10pct-freight",
      "th-10-half-up-deemed-1pct-boundary",
      "th-11-books-taxable-printed-matter-7pct",
      "th-12-footwear-30pct-actual-ins-high",
      "th-13-cosmetics-30pct-small-parcel",
      "th-14-toys-10pct-postal-deemed-freight",
      "th-15-supplements-10pct-carrier-fee",
      "th-16-custom-0pct-fta-form-d",
      "th-17-custom-15pct-mid-tier",
      "th-18-custom-80pct-max-estimator-cap",
      "th-19-custom-fractional-bps-1250",
      "th-20-custom-books-vat-exempt-with-duty",
      "th-21-de-minimis-actual-ins-100-exempt",
      "th-22-de-minimis-actual-ins-101-taxable",
      "th-23-vat-exact-baht-no-truncation",
      "th-24-duty-099-satang-truncates-to-0-vat-uses-099",
      "th-25-postal-deemed-10pct-half-up-odd-cost",
      "th-26-zero-freight-actual-documented",
      "th-27-large-luxury-watch-high-value",
      "th-28-carrier-fee-on-exempt-parcel",
      "th-29-jan01-2026-window-start",
      "th-30-dec31-2026-window-end",
      "th-31-sep30-rd799-boundary",
      "th-32-oct01-rd807-boundary"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
