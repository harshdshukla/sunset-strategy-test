import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureTableAndSeed } from "@/lib/schema";
import ExcelJS from "exceljs";

export const dynamic = "force-dynamic";

// ExcelJS runtime supports theme+tint and indexed colors but the TS types don't declare them.
// Use a loose fill type to avoid `as any` on every fill assignment.
type Fill = ExcelJS.Fill & Record<string, unknown>;

export async function GET() {
  await ensureTableAndSeed();
  const sql = getDb();
  const rows = await sql`SELECT * FROM capabilities ORDER BY sort_order ASC`;

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Sunset Strategy");

  sheet.views = [
    {
      state: "frozen",
      xSplit: 2,
      ySplit: 6,
      topLeftCell: "C7",
      showGridLines: false,
    },
  ];

  // Column widths: A is narrow spacer, B–O are data columns
  const colWidths = [7.09, 54.45, 18.45, 74.27, 26.82, 20.73, 26.45, 25.91, 26.45, 26.45, 26.45, 26.45, 25.91, 25.91, 39.73];
  colWidths.forEach((w, i) => { sheet.getColumn(i + 1).width = w; });

  // Row heights
  sheet.getRow(2).height = 23.5;
  sheet.getRow(3).height = 23.5;
  sheet.getRow(4).height = 64;
  sheet.getRow(6).height = 33.5;

  // --- Row 2: Title in B2 ---
  const titleCell = sheet.getCell("B2");
  titleCell.value = "Sunset Strategy";
  titleCell.font = { bold: true, size: 18, color: { theme: 1 }, name: "Aptos" };
  titleCell.alignment = { horizontal: "left" };

  // --- Row 4: Instruction notes (D4–O4) ---
  const instructions: [string, string][] = [
    ["D4", "Please validate/add a one-line description of the capability"],
    ["E4", "Is there an older app which will get replaced due to this"],
    ["F4", "What is the name of the Legacy app to be replaced"],
    ["G4", "Number of clients the legacy app has"],
    ["H4", "The Annual Revenue generated through the legacy product"],
    ["I4", "Number of weeks it would take an average client to implement change on their end"],
    ["J4", "Cost attributed to technology cost including any software licensing costs"],
    ["K4", "Cost attributed to the resources maintaining it"],
    ["M4", "To be completed after roadmap"],
    ["N4", "To be completed after roadmap"],
    ["O4", "Please add any comments and revert to a few existing comments here"],
  ];

  for (const [ref, text] of instructions) {
    const cell = sheet.getCell(ref);
    cell.value = text;
    const isDateCol = ref === "M4" || ref === "N4";
    cell.font = {
      size: 12,
      italic: isDateCol ? true : undefined,
      color: isDateCol ? { theme: 4 } : { argb: "FFFF0000" },
      name: "Aptos",
    };
    cell.alignment = { wrapText: true };
  }

  // --- Row 5: Merged band J5:L5 ---
  sheet.mergeCells("J5:L5");
  const bandCell = sheet.getCell("J5");
  bandCell.value = "Cost of running the Products";
  bandCell.font = { bold: true, size: 12, name: "Aptos" };
  bandCell.fill = { type: "pattern", pattern: "solid", fgColor: { theme: 8, tint: 0.5999938962981048 }, bgColor: { indexed: 64 } } as Fill;
  bandCell.alignment = { horizontal: "center", wrapText: true };

  // --- Row 6: Column headers (B6–O6) ---
  const headers = [
    "Capabilities",
    "Type",
    "Description",
    "Legacy App Exists?\n(Yes/No)",
    "Legacy App Replaced",
    "Number of Clients on Legacy Product",
    "Revenue",
    "Client Impl. Duration (Weeks)",
    "Platfrom Spend",
    "Resources",
    "Total",
    "Expected Start Date",
    "Expected Start Date",
    "Commentary",
  ];

  const headerFill = { type: "pattern", pattern: "solid", fgColor: { theme: 4 }, bgColor: { indexed: 64 } } as Fill;
  const headerFont: Partial<ExcelJS.Font> = { bold: true, size: 12, color: { theme: 0 }, name: "Aptos" };

  const headerRow = sheet.getRow(6);
  headers.forEach((header, idx) => {
    const cell = headerRow.getCell(idx + 2);
    if (idx === 3) {
      cell.value = {
        richText: [
          { text: "Legacy App Exists?\n", font: { ...headerFont } },
          { text: "(Yes/No)", font: { ...headerFont, italic: true } },
        ],
      } as ExcelJS.CellRichTextValue;
    } else {
      cell.value = header;
    }
    cell.font = headerFont as ExcelJS.Font;
    cell.fill = headerFill;
    cell.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
  });

  // --- Data rows starting at row 7 (columns B–O) ---
  const capFill = { type: "pattern", pattern: "solid", fgColor: { theme: 9, tint: 0.7999816888943144 }, bgColor: { indexed: 64 } } as Fill;
  const descFill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFF00" }, bgColor: { indexed: 64 } } as Fill;
  const dataFont: Partial<ExcelJS.Font> = { size: 12, color: { theme: 1 }, name: "Aptos" };
  const centerAlign: Partial<ExcelJS.Alignment> = { horizontal: "center", vertical: "middle" };
  const leftWrapAlign: Partial<ExcelJS.Alignment> = { horizontal: "left", vertical: "middle", wrapText: true };

  rows.forEach((row, idx) => {
    const dataRow = sheet.getRow(7 + idx);
    dataRow.height = 45;

    // B: Capability
    const capCell = dataRow.getCell(2);
    capCell.value = row.capability;
    capCell.font = { bold: true, size: 12, color: { theme: 1 }, name: "Aptos" };
    capCell.fill = capFill;
    capCell.alignment = { horizontal: "left", vertical: "middle", wrapText: true };

    // C: Type
    const typeCell = dataRow.getCell(3);
    typeCell.value = row.type;
    typeCell.font = dataFont as ExcelJS.Font;
    typeCell.alignment = leftWrapAlign;

    // D: Description
    const descCell = dataRow.getCell(4);
    descCell.value = row.description;
    descCell.font = { size: 11, color: { theme: 1 }, name: "Aptos" };
    descCell.fill = descFill;
    descCell.alignment = leftWrapAlign;

    // E: Legacy Exists
    const eCell = dataRow.getCell(5);
    eCell.value = row.legacy_exists;
    eCell.font = dataFont as ExcelJS.Font;
    eCell.alignment = centerAlign;

    // F: Legacy Replaced
    const fCell = dataRow.getCell(6);
    fCell.value = row.legacy_replaced;
    fCell.font = dataFont as ExcelJS.Font;
    fCell.alignment = leftWrapAlign;

    // G: Num Clients
    const gCell = dataRow.getCell(7);
    const numClientsVal = parseInt(row.num_clients, 10);
    gCell.value = isNaN(numClientsVal) ? row.num_clients : numClientsVal;
    gCell.font = dataFont as ExcelJS.Font;
    gCell.alignment = centerAlign;

    // H: Revenue
    const hCell = dataRow.getCell(8);
    hCell.value = row.revenue;
    hCell.font = dataFont as ExcelJS.Font;
    hCell.alignment = centerAlign;

    // I: Impl Weeks
    const iCell = dataRow.getCell(9);
    const implVal = parseInt(row.impl_weeks, 10);
    iCell.value = isNaN(implVal) ? row.impl_weeks : implVal;
    iCell.font = dataFont as ExcelJS.Font;
    iCell.alignment = centerAlign;

    // J: Platform Spend
    const jCell = dataRow.getCell(10);
    jCell.value = row.platform_spend;
    jCell.font = dataFont as ExcelJS.Font;
    jCell.alignment = centerAlign;

    // K: Resources
    const kCell = dataRow.getCell(11);
    kCell.value = row.resources;
    kCell.font = dataFont as ExcelJS.Font;
    kCell.alignment = centerAlign;

    // L: Total (formula)
    const lCell = dataRow.getCell(12);
    const rowNum = 7 + idx;
    lCell.value = { formula: `IFERROR((J${rowNum}+K${rowNum}),"")` } as ExcelJS.CellFormulaValue;
    lCell.font = dataFont as ExcelJS.Font;
    lCell.alignment = centerAlign;

    // M: Expected Start Date
    dataRow.getCell(13).font = dataFont as ExcelJS.Font;
    dataRow.getCell(13).alignment = centerAlign;

    // N: Expected Start Date
    dataRow.getCell(14).font = dataFont as ExcelJS.Font;
    dataRow.getCell(14).alignment = centerAlign;

    // O: Commentary
    const oCell = dataRow.getCell(15);
    oCell.value = row.commentary || undefined;
    oCell.font = dataFont as ExcelJS.Font;
    oCell.alignment = leftWrapAlign;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const uint8 = new Uint8Array(buffer);

  return new NextResponse(uint8, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": "attachment; filename=FIS_Sunset_Strategy_export.xlsx",
    },
  });
}
