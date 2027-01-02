'use strict';

const messages = {
  th: {
    appTitle: 'คำนวณภาษีนำเข้าและ VAT 7% ประเทศไทย',
    regionBadge: 'TH · 2026 ศุลกากร + VAT 7%',
    langToggleLabel: 'EN',
    ariaLangToggle: 'เปลี่ยนภาษาเป็นภาษาอังกฤษ',
    ariaUndo: 'เลิกทำ',
    ariaRedo: 'ทำซ้ำ',
    ariaShare: 'แชร์ลิงก์แอป',
    ariaHelp: 'ช่วยเหลือและตั้งค่า',
    ariaMobileTabs: 'หมวดหมู่เครื่องคำนวณ',
    ariaPresets: 'ตัวอย่างสถานการณ์',

    lawReviewText: 'หมายเหตุ: พ้นช่วงปีภาษีอ้างอิง 2026 แล้ว โปรดตรวจสอบอัตราอากรขาเข้าและประกาศกรมศุลกากรล่าสุดที่ customs.go.th',
    storageRecoveryMsg: 'ไม่สามารถอ่านข้อมูลที่บันทึกไว้หรือข้อมูลมาจากเวอร์ชันใหม่กว่า กำลังใช้ค่าเริ่มต้น',
    storageConflictMsg: 'แท็บอื่นได้เปลี่ยนสถานะการบันทึกแล้ว แท็บนี้จะไม่เขียนทับข้อมูลที่บันทึกไว้',
    storageRecoverBtn: 'รีเซ็ตข้อมูลบันทึก',
    storageDismissBtn: 'ปิดแจ้งเตือน',
    errorRecovery: 'เกิดข้อผิดพลาดที่ไม่คาดคิด โปรดรีเซ็ตค่าหรือโหลดหน้าใหม่',

    tabResult: 'ผลลัพธ์',
    tabInput: 'กรอกข้อมูล',
    tabDetail: 'รายละเอียด',

    heroLabel: 'ภาษีศุลกากรและ VAT 7% รวมที่ต้องชำระ (2026)',
    statusTaxable: 'ต้องเสียภาษีนำเข้า (CIF > ฿1.00)',
    statusExemptDeMinimis: 'ได้รับยกเว้น (CIF ≤ ฿1.00)',
    statusBooksExempt: 'หนังสือได้รับยกเว้น VAT 7%',
    statusZeroDutyVatOnly: 'อากร 0% · ชำระเฉพาะ VAT 7%',
    statusInvalid: 'ข้อมูลไม่ถูกต้อง',

    barCifLabel: 'ราคาประเมิน CIF',
    barDutyLabel: 'อากรขาเข้า',
    barVatLabel: 'VAT 7%',
    barLandedLabel: 'ต้นทุนรวมสุทธิ',

    kpiDutyLabel: 'อากรขาเข้า (ปัดเศษบาท)',
    kpiVatLabel: 'ภาษีมูลค่าเพิ่ม VAT 7%',
    kpiDeliveryLabel: 'ยอดชำระวันรับพัสดุ',
    kpiLandedLabel: 'ต้นทุนรวมสุทธิ (เงินสดจริง)',

    compareTitle: 'รายละเอียดการคำนวณแบบ e-Import ศุลกากร (2026)',
    traceLabel: 'เกณฑ์ที่ใช้งาน',
    rowCifLabel: 'ราคาประเมิน CIF (สินค้า + ประกัน + ค่าขนส่ง)',
    rowCompDutyLabel: 'อากรขาเข้าก่อนปัดเศษ (ทศนิยม 2 ตำแหน่งสำหรับฐาน VAT)',
    rowVatBaseLabel: 'ฐานภาษี VAT (CIF + อากรขาเข้า 2 ตำแหน่ง)',
    rowCarrierFeeLabel: 'ค่าธรรมเนียมนำจ่าย/ไปรษณีย์ (แยกจากภาษี)',
    rowEffRateLabel: 'อัตราภาษีที่แท้จริงเทียบ CIF',

    copySummary: 'คัดลอกสรุป',
    exportCsv: 'ส่งออก CSV',
    printBtn: 'พิมพ์ A4',
    shareBtn: 'แชร์',
    shareIncludeLabel: 'รวมค่าที่กรอก',

    inputsTitle: 'ข้อมูลพัสดุ พิกัดสินค้า และเงื่อนไขประเมิน CIF',
    reset: 'รีเซ็ต',
    presetApparel: 'เสื้อผ้า 30% (฿1,000)',
    presetWatch: 'นาฬิกา 5% (e-Import)',
    presetBooks: 'หนังสือ (ยกเว้น VAT)',
    presetPostal: 'ไปรษณีย์ (ค่าส่ง 10%)',

    categoryLabel: 'หมวดสินค้า (อัตรา MFN ตัวอย่าง)',
    catApparel: 'เสื้อผ้า / เครื่องแต่งกาย (30% · HS 61–62)',
    catFootwear: 'รองเท้า (30% · HS 6402.19.90)',
    catCosmetics: 'เครื่องสำอาง / สกินแคร์ (30% · HS 3304)',
    catBags: 'กระเป๋าถือ / เป้สะพายหลัง (20% · HS 4202)',
    catToys: 'ของเล่น / เกม (10% · ตัวอย่าง HS 9503)',
    catSupplements: 'วิตามิน / อาหารเสริม (10% · ตัวอย่าง HS 2106.90)',
    catWatches: 'นาฬิกาข้อมือ (5% · HS 9102.11.00)',
    catElectronics: 'สมาร์ทโฟน / แท็บเล็ต / คอมพิวเตอร์ (0% · HS 8471/8517)',
    catBooks: 'หนังสือสิ่งพิมพ์ (0% · HS 4901)',
    catCustom: 'กำหนดอัตราอากรเอง (0%–80% · HS/FTA)',

    customDutyLabel: 'อัตราอากรขาเข้ากำหนดเอง (%, สูงสุด 80%)',
    vatTreatmentLabel: 'สถานะภาษีมูลค่าเพิ่ม (VAT)',
    vatStandardOpt: 'VAT มาตรฐาน 7% (พ.ร.ฎ. 799 & 807)',
    vatBooksExemptOpt: 'ยกเว้น VAT 0% — หนังสือ/ตำราเรียน (มาตรา 81(1)(ฉ))',

    valuationSectionTitle: 'ราคาสินค้า ค่าขนส่ง และประกันภัย (CIF)',
    costLabel: 'ราคาสินค้า FOB (บาท)',
    freightModeLabel: 'วิธีคิดค่าขนส่ง (ประกาศ 16/2561 & 223/2564)',
    freightActualOpt: 'มีหลักฐานค่าขนส่งจริง (บาท)',
    freightDeemedOpt: 'ไปรษณีย์ไม่มีหลักฐาน (ประเมิน 10% ของ FOB)',
    freightLabel: 'ค่าขนส่งจริงตามหลักฐาน (บาท)',
    insuranceModeLabel: 'วิธีคิดค่าประกันภัย',
    insDeemedOpt: 'ไม่มีประกัน/ไม่มีหลักฐาน (ประเมิน 1% ของ FOB)',
    insActualOpt: 'มีหลักฐานเบี้ยประกันภัยจริง (> ฿0)',
    actualInsLabel: 'ค่าประกันภัยจริงตามหลักฐาน (บาท)',

    feesSectionTitle: 'ค่าธรรมเนียมผู้ขนส่งเพิ่มเติม (ไม่ใช่ภาษี)',
    carrierFeeLabel: 'ค่าดำเนินการไปรษณีย์/ขนส่ง (บาท เช่น ไปรษณีย์ไทย ฿20)',

    policyNoticePost2026: 'ตั้งแต่ 1 ม.ค. 2026 ยกเลิกเกณฑ์ยกเว้น ฿1,500 แล้ว พัสดุที่ CIF เกิน ฿1.00 จะถูกประเมินอากรขาเข้าและ VAT 7% ตามลำดับ e-Import (คงอากร 2 ตำแหน่งในฐาน VAT แล้วปัดเศษบาททิ้งตอนจัดเก็บ)',
    policyNoticeExempt: 'ราคาประเมิน CIF ไม่เกิน ฿1.00 ได้รับยกเว้นอากรขาเข้าและ VAT ตามประกาศกรมศุลกากร ที่ 219/2568',
    policyNoticeBooks: 'หนังสือ/ตำราเรียน/นิตยสารที่เข้าเงื่อนไขตามประมวลรัษฎากร มาตรา 81(1)(ฉ) & 81(2)(ก) (กค 0811/พ.1503) ได้รับยกเว้น VAT นำเข้า',

    errInvalidInput: 'โปรดกรอกจำนวนเงินที่ไม่ติดลบ (ทศนิยมไม่เกิน 2 ตำแหน่ง ไม่มีเครื่องหมายจุลภาค)',
    errCostPositive: 'ราคาสินค้า (FOB) ต้องมากกว่า 0.00 บาท',
    errInsPositive: 'เมื่อเลือกเบี้ยประกันจริง ต้องระบุยอดมากกว่า 0.00 บาท มิฉะนั้นให้ใช้แบบประเมิน 1%',
    errVatExemptBooks: 'การยกเว้น VAT 0% ตามมาตรา 81(1)(ฉ) ใช้ได้เฉพาะหมวดหนังสือหรือกำหนดเองเท่านั้น',
    errOutOfWindow: 'วันที่ปัจจุบันอยู่นอกกรอบปีอ้างอิง 2026 (2026-01-01 ถึง 2026-12-31)',
    errCorruptStorage: 'ข้อมูลที่บันทึกไว้เสียหายหรือไม่รองรับ โปรดกดรีเซ็ตข้อมูลบันทึกเพื่อใช้งานต่อ',
    errInvalidHash: 'ลิงก์สถานการณ์ที่เปิดไม่ถูกต้องหรือมีพารามิเตอร์ซ้ำซ้อน โปรดปรับค่าหรือกดรีเซ็ต',

    helpTitle: 'ช่วยเหลือ แหล่งอ้างอิงกฎหมาย และการบันทึกในเครื่อง',
    closeBtn: 'ปิด',
    saveLocalLabel: 'บันทึกค่าที่กรอกไว้ในเบราว์เซอร์นี้',
    clearSavedBtn: 'ล้างข้อมูลที่บันทึก',
    sourcesTitle: 'แหล่งอ้างอิงกฎหมายหลักปี 2026 และข้อจำกัด',
    sourcesBody: 'อ้างอิงประกาศกรมศุลกากร ที่ 219/2568 (ยกเลิกเกณฑ์ ฿1,500 เหลือ CIF ≤ ฿1.00 มีผล 1 ม.ค. 2026), พ.ร.ฎ. ฉบับที่ 799 & 807 (VAT 7% ตลอดปี 2026), คู่มือ e-Import หน้า 131–135 (ใช้อากรทศนิยม 2 ตำแหน่งในฐาน VAT และปัดเศษบาททิ้งเมื่อเก็บจริง ตาม กค 0811/6268), ประกาศ 16/2561 & 223/2564 (ประเมินประกัน 1% และค่าส่งไปรษณีย์ 10% เมื่อไม่มีหลักฐาน โดยไม่นับเป็นเงินสดที่จ่ายจริง) และ กค 0811/พ.1503 (ยกเว้น VAT หนังสือ) ไม่รวมภาษีสรรพสามิต อากรตามสภาพ สินค้าควบคุม หรือสัมภาระผู้โดยสาร ฿20,000',

    updates: 'อัปเดตและไฟล์ใช้งานออฟไลน์',
    updateBtn: 'ตรวจสอบอัปเดต',
    browserUpdates: 'เว็บแอปนี้แคชไฟล์อัตโนมัติเพื่อใช้งานออฟไลน์ได้ทันที',
    offlineLink: 'ดาวน์โหลดไฟล์ HTML ออฟไลน์',
    downloadHelp: 'ไฟล์เดี่ยวใช้งานออฟไลน์พร้อม SHA-256 CSP (ไม่ต้องต่ออินเทอร์เน็ต)',
    checking: 'กำลังตรวจสอบอัปเดต…',
    latest: 'เป็นเวอร์ชันล่าสุดแล้ว',
    updated: 'พบเวอร์ชันใหม่และเตรียมพร้อมแล้ว',
    updateFailed: 'ไม่สามารถตรวจสอบอัปเดตได้ในขณะนี้',

    summaryRulePrefix: 'เกณฑ์',
    summaryComputedPrefix: 'คำนวณ',
    summaryBasePrefix: 'ฐาน',
    undoBtn: 'เลิกทำ',
    toastReset: 'รีเซ็ตเป็นค่าเริ่มต้นแล้ว',
    copied: 'คัดลอกสรุปแล้ว',
    csvDownloaded: 'ดาวน์โหลดไฟล์ CSV แล้ว',
    shareCopied: 'คัดลอกลิงก์แชร์แล้ว',
    shareFailed: 'ไม่สามารถแชร์หรือคัดลอกได้',
    toastSavedClear: 'ล้างข้อมูลที่บันทึกแล้ว',
    toastClearFailed: 'ไม่สามารถล้างข้อมูลบันทึกได้ โปรดลองใหม่',
    toastSaveFailed: 'ไม่สามารถบันทึกในเครื่องได้',
    toastQuotaFail: 'พื้นที่จัดเก็บเต็มหรือถูกบล็อก ไม่สามารถบันทึกได้',
    author: "TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย"
  },
  en: {
    appTitle: 'Thailand Import Duty & 7% VAT Calculator',
    regionBadge: 'TH · 2026 Customs + 7% VAT',
    langToggleLabel: 'ไทย',
    ariaLangToggle: 'Switch language to Thai',
    ariaUndo: 'Undo',
    ariaRedo: 'Redo',
    ariaShare: 'Share app link',
    ariaHelp: 'Help and settings',
    ariaMobileTabs: 'Calculator sections',
    ariaPresets: 'Scenario presets',

    lawReviewText: 'Note: The 2026 reference tax year window is due/past. Verify current Thai Customs tariff notifications on customs.go.th.',
    storageRecoveryMsg: 'Saved data could not be read or came from a newer version. Default values are active.',
    storageConflictMsg: 'Another tab changed saved data. This tab will not overwrite your saved settings.',
    storageRecoverBtn: 'Reset storage',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',

    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',

    heroLabel: 'Total Thai Customs Duty & 7% VAT (2026)',
    statusTaxable: 'Taxable Parcel (CIF > THB 1.00)',
    statusExemptDeMinimis: 'De Minimis Exempt (CIF ≤ THB 1.00)',
    statusBooksExempt: 'Qualifying Books · VAT Exempt',
    statusZeroDutyVatOnly: '0% Duty · 7% VAT Only',
    statusInvalid: 'Invalid Input',

    barCifLabel: 'CIF value',
    barDutyLabel: 'Import duty',
    barVatLabel: '7% VAT',
    barLandedLabel: 'Landed cost',

    kpiDutyLabel: 'Payable Import Duty',
    kpiVatLabel: 'Payable Import VAT (7%)',
    kpiDeliveryLabel: 'Payable at Delivery',
    kpiLandedLabel: 'Actual Cash Landed Cost',

    compareTitle: 'Thai Customs e-Import Calculation Breakdown (2026)',
    traceLabel: 'Active rule',
    rowCifLabel: 'Customs Value CIF (Cost + Insurance + Freight)',
    rowCompDutyLabel: 'Computed Duty (2-dec satang retained for VAT base)',
    rowVatBaseLabel: 'Import VAT Base (CIF + Computed Duty)',
    rowCarrierFeeLabel: 'Optional Carrier / Postal Fee (Non-Statutory)',
    rowEffRateLabel: 'Effective Customs Tax Rate (vs CIF)',

    copySummary: 'Copy summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',

    inputsTitle: 'Parcel Value, Tariff Category & CIF Rules',
    reset: 'Reset',
    presetApparel: 'Apparel 30% (฿1,000)',
    presetWatch: 'Watch 5% (e-Import)',
    presetBooks: 'Books (VAT Exempt)',
    presetPostal: 'Postal (10% Deemed)',

    categoryLabel: 'Product Category (Representative MFN Rate)',
    catApparel: 'Apparel / Clothing (30% · HS 61–62)',
    catFootwear: 'Footwear / Shoes (30% · HS 6402.19.90)',
    catCosmetics: 'Cosmetics & Skincare (30% · HS 3304)',
    catBags: 'Handbags & Backpacks (20% · HS 4202)',
    catToys: 'Toys & Games (10% · illustrative HS 9503)',
    catSupplements: 'Vitamins & Supplements (10% · illustrative HS 2106.90)',
    catWatches: 'Wristwatches (5% · HS 9102.11.00)',
    catElectronics: 'Smartphones / Tablets / IT (0% · HS 8471/8517)',
    catBooks: 'Printed Books (0% · HS 4901)',
    catCustom: 'Custom HS / FTA Rate (0%–80%)',

    customDutyLabel: 'Custom Import Duty Rate (%, max 80%)',
    vatTreatmentLabel: 'Import VAT Treatment',
    vatStandardOpt: 'Standard 7% VAT (Royal Decrees 799 & 807)',
    vatBooksExemptOpt: '0% Statutory VAT Exempt — Qualifying Books (§ 81(1)(ฉ))',

    valuationSectionTitle: 'Merchandise Cost, Freight & Insurance (CIF)',
    costLabel: 'Goods Cost / FOB (THB)',
    freightModeLabel: 'Freight Valuation (Notifications 16/2561 & 223/2564)',
    freightActualOpt: 'Documented Actual Freight (THB)',
    freightDeemedOpt: 'Undocumented International Post (Deemed 10% FOB)',
    freightLabel: 'Documented Freight Paid (THB)',
    insuranceModeLabel: 'Insurance Valuation',
    insDeemedOpt: 'Uninsured / Undocumented (Deemed 1% FOB)',
    insActualOpt: 'Documented Actual Insurance (> THB 0)',
    actualInsLabel: 'Documented Insurance Paid (THB)',

    feesSectionTitle: 'Optional Carrier / Postal Presentation Fee (Non-Tax)',
    carrierFeeLabel: 'Carrier / Postal Fee (THB, e.g. Thailand Post 20)',

    policyNoticePost2026: 'Effective 2026-01-01, Thailand abolished the THB 1,500 de minimis exemption (CIF ≤ THB 1.00 only). Following the Thai Customs e-Import Manual, 2-decimal satang duty enters the VAT base before both payable Duty and VAT are floored to whole THB.',
    policyNoticeExempt: 'Determined CIF ≤ THB 1.00 qualifies for general de minimis exemption under Customs Notification No. 219/2568.',
    policyNoticeBooks: 'Qualifying books, textbooks, newspapers, and magazines are statutorily exempt from Import VAT under Revenue Code § 81(1)(ฉ) & § 81(2)(ก) (Ruling 0811/พ.1503).',

    errInvalidInput: 'Enter a valid non-negative amount (up to 2 decimal places, no commas).',
    errCostPositive: 'Goods cost (FOB) must be greater than 0.00 THB.',
    errInsPositive: 'Documented actual insurance must be greater than 0.00 THB; otherwise select Deemed 1%.',
    errVatExemptBooks: 'Statutory 0% book VAT exemption applies only to Printed Books or Custom category.',
    errOutOfWindow: 'Evaluation date is outside the 2026 statutory window (2026-01-01 to 2026-12-31).',
    errCorruptStorage: 'Saved browser data is corrupted or unsupported. Reset storage to continue.',
    errInvalidHash: 'The shared scenario link is invalid or malformed. Edit inputs or click Reset.',

    helpTitle: 'Help, Sources & Local Storage',
    closeBtn: 'Close',
    saveLocalLabel: 'Save inputs in this browser',
    clearSavedBtn: 'Clear saved data',
    sourcesTitle: 'Official 2026 Primary Sources & Scope Limits',
    sourcesBody: 'Based on Thai Customs Notification No. 219/2568 (abolishing THB 1,500 de minimis to CIF ≤ THB 1.00 eff. 2026-01-01), Royal Decrees No. 799 & No. 807 (7% VAT across all of 2026), Thai Customs e-Import Manual pp. 131–135 (2-decimal satang duty in VAT base, whole-Baht truncation at collection per Ruling กค 0811/6268), Notifications 16/2561 & 223/2564 (deemed 1% insurance & 10% postal freight excluded from cash landed cost), and Ruling 0811/พ.1503 (books VAT exemption). Excludes Excise/Interior tax, specific/compound duties, permit-controlled goods, air express Freight Zone tables, and passenger baggage THB 20,000 allowance.',

    updates: 'Updates & Offline Copy',
    updateBtn: 'Check for update',
    browserUpdates: 'This web app caches updates automatically for offline use.',
    offlineLink: 'Download offline HTML',
    downloadHelp: 'Single-file offline copy with SHA-256 CSP (no internet needed).',
    checking: 'Checking for update…',
    latest: 'Already up to date.',
    updated: 'Update cached and ready.',
    updateFailed: 'Unable to check for update right now.',

    summaryRulePrefix: 'Rule',
    summaryComputedPrefix: 'computed',
    summaryBasePrefix: 'base',
    undoBtn: 'Undo',
    toastReset: 'Reset to defaults',
    copied: 'Summary copied',
    csvDownloaded: 'CSV downloaded',
    shareCopied: 'Share link copied',
    shareFailed: 'Could not share or copy',
    toastSavedClear: 'Saved data cleared',
    toastClearFailed: 'Could not clear saved data. Please retry.',
    toastSaveFailed: 'Could not save locally',
    toastQuotaFail: 'Storage full or blocked — could not save',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart."
  }
};

function matchLanguage(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const lower = tag.trim().toLowerCase();
  if (lower === 'th' || lower.startsWith('th-')) return 'th';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  const arr = Array.isArray(list) ? list : [list];
  for (const tag of arr) {
    const m = matchLanguage(tag);
    if (m) return m;
  }
  return 'th';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
