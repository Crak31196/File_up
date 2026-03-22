export class GoogleSheetsClient {
  async appendAnalysisRow(sheetId: string, values: string[]): Promise<{ sheetId: string; rowsWritten: number }> {
    return { sheetId, rowsWritten: values.length > 0 ? 1 : 0 };
  }
}
