import { strToU8, zipSync } from "npm:fflate@0.8.4";

type Cell = string | number | boolean | null;
export type Sheet = { name: string; headers: string[]; rows: Cell[][] };
const spreadsheet = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const links = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const packageLinks = "http://schemas.openxmlformats.org/package/2006/relationships";
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

function escapeXml(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function column(index: number): string {
  const letter = String.fromCharCode(65 + (index % 26));
  return index < 26 ? letter : column(Math.floor(index / 26) - 1) + letter;
}

function worksheet(sheet: Sheet) {
  const data = [sheet.headers, ...sheet.rows]
    .map((row, index) => {
      const number = index + 1;
      const cells = row
        .map((value, cellIndex) => {
          if (value === null) return "";
          const ref = column(cellIndex) + number;
          if (typeof value === "number" && Number.isSafeInteger(value))
            return `<c r="${ref}"><v>${value}</v></c>`;
          // Strings stay strings. User-entered values beginning with '=' are never formulas.
          return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(String(value).slice(0, 32767))}</t></is></c>`;
        })
        .join("");
      return `<row r="${number}">${cells}</row>`;
    })
    .join("");
  return `<worksheet xmlns="${spreadsheet}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetData>${data}</sheetData><autoFilter ref="A1:${column(sheet.headers.length - 1)}${sheet.rows.length + 1}"/></worksheet>`;
}

export function workbook(sheets: Sheet[]) {
  const parts: Record<string, Uint8Array> = {};
  const write = (name: string, xml: string) => {
    parts[name] = strToU8(declaration + xml);
  };
  const sheetTypes = sheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
    )
    .join("");
  write(
    "[Content_Types].xml",
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheetTypes}</Types>`,
  );
  write(
    "_rels/.rels",
    `<Relationships xmlns="${packageLinks}"><Relationship Id="rId1" Type="${links}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  );
  const relations = sheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="${links}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
    )
    .join("");
  write(
    "xl/_rels/workbook.xml.rels",
    `<Relationships xmlns="${packageLinks}">${relations}</Relationships>`,
  );
  const sheetList = sheets
    .map(
      (sheet, i) =>
        `<sheet name="${escapeXml(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`,
    )
    .join("");
  write(
    "xl/workbook.xml",
    `<workbook xmlns="${spreadsheet}" xmlns:r="${links}"><bookViews><workbookView/></bookViews><sheets>${sheetList}</sheets></workbook>`,
  );
  sheets.forEach((sheet, i) => write(`xl/worksheets/sheet${i + 1}.xml`, worksheet(sheet)));
  return zipSync(parts, { level: 3 });
}
