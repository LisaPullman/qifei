/**
 * 赛事报名 Excel 导入解析（模板由后端生成下载，前端只负责解析回传）。
 * 列定义与后端 IMPORT_TEMPLATE_HEADERS 一致（spec 9.1）。
 */
export interface EventImportRow {
  name?: string;
  studentNo?: string;
  idNumber?: string;
  phone?: string;
  ageGroup?: string;
  subject1?: string;
  subject2?: string;
  subject3?: string;
  instructorName?: string;
  instructorNo?: string;
}

const HEADER_TO_FIELD: Array<[string, keyof EventImportRow]> = [
  ['姓名*', 'name'],
  ['学员ID号', 'studentNo'],
  ['身份证号*', 'idNumber'],
  ['联系电话', 'phone'],
  ['组别*', 'ageGroup'],
  ['科目1*', 'subject1'],
  ['科目2', 'subject2'],
  ['科目3', 'subject3'],
  ['教官姓名*', 'instructorName'],
  ['教官ID号', 'instructorNo'],
];

const toCellString = (value: unknown): string => {
  if (value instanceof Date) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, '0');
    const day = String(value.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return value === null || value === undefined ? '' : String(value).trim();
};

/** 解析上传的 xlsx（read-excel-file 动态加载，与 Admin.tsx 批量导入一致） */
export const parseEventImportFile = async (file: File): Promise<EventImportRow[]> => {
  const { default: readXlsxFile } = await import('read-excel-file');
  const sheetRows = await readXlsxFile(file);
  if (sheetRows.length < 2) throw new Error('模板中没有可导入的学员数据');

  const headers = sheetRows[0].map((cell) => toCellString(cell));
  const indexes = new Map(HEADER_TO_FIELD.map(([header]) => [header, headers.indexOf(header)]));
  const missing = HEADER_TO_FIELD.filter(
    ([header]) => header.endsWith('*') && indexes.get(header) === -1
  ).map(([header]) => header);
  if (missing.length) throw new Error(`导入文件缺少必填列：${missing.join('、')}，请使用官方模板`);

  return sheetRows
    .slice(1)
    .filter((row) => row.some((cell) => cell !== null && cell !== ''))
    .map((row) => {
      const record: EventImportRow = {};
      for (const [header, field] of HEADER_TO_FIELD) {
        const index = indexes.get(header) ?? -1;
        record[field] = toCellString(row[index]) || undefined;
      }
      return record;
    });
};

export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};
