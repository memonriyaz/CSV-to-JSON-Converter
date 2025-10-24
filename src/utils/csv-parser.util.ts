export class CsvParser {
  static parse(csvContent: string): any[] {
    const lines = this.splitLines(csvContent);

    if (lines.length === 0) {
      return [];
    }

    const headers = this.parseCSVLine(lines[0]);
    const records: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim() === '') {
        continue;
      }

      const values = this.parseCSVLine(lines[i]);

      if (values.length !== headers.length) {
        console.warn(
          `Row ${i + 1} has ${values.length} values but expected ${headers.length}. Skipping.`,
        );
        continue;
      }

      const record = this.buildNestedObject(headers, values);
      records.push(record);
    }

    return records;
  }

  private static splitLines(content: string): string[] {
    return content.split(/\r?\n/);
  }

  private static parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"' && inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());

    return result;
  }

  private static buildNestedObject(headers: string[], values: string[]): any {
    const result: any = {};

    for (let i = 0; i < headers.length; i++) {
      const path = headers[i].split('.').map((part) => part.trim());
      const value = values[i];

      this.setNestedProperty(result, path, value);
    }

    return result;
  }

  private static setNestedProperty(obj: any, path: string[], value: any): void {
    let current = obj;

    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];

      if (!current[key] || typeof current[key] !== 'object') {
        current[key] = {};
      }

      current = current[key];
    }

    const lastKey = path[path.length - 1];
    current[lastKey] = this.parseValue(value);
  }

  private static parseValue(value: string): any {
    if (value === '' || value === null || value === undefined) {
      return null;
    }

    const num = Number(value);
    if (!isNaN(num) && value.trim() !== '') {
      return num;
    }

    const lowerValue = value.toLowerCase();
    if (lowerValue === 'true') return true;
    if (lowerValue === 'false') return false;

    return value;
  }
}
