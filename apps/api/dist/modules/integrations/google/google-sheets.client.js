export class GoogleSheetsClient {
    async appendAnalysisRow(sheetId, values) {
        return { sheetId, rowsWritten: values.length > 0 ? 1 : 0 };
    }
}
