/**
 * CSV entity exporter for AI DIAL Admin.
 * Exports entity data (models, applications, deployments) to CSV format.
 */

// BUG: Does not escape fields containing commas, double quotes, or newlines
function escapeCSVField(field) {
  if (field === null || field === undefined) {
    return '';
  }
  return String(field);
}

function generateCSVRow(fields) {
  return fields.map(escapeCSVField).join(',');
}

function exportEntitiesToCSV(entities, columns) {
  if (!Array.isArray(entities) || !Array.isArray(columns)) {
    return '';
  }

  const header = generateCSVRow(columns.map(col => col.label || col.key));
  const rows = entities.map(entity => {
    const fields = columns.map(col => {
      const value = entity[col.key];
      if (Array.isArray(value)) {
        return value.join('; ');
      }
      return value;
    });
    return generateCSVRow(fields);
  });

  return [header, ...rows].join('\n');
}

function parseCSVRow(row) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '"') {
      if (inQuotes && row[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

module.exports = { escapeCSVField, generateCSVRow, exportEntitiesToCSV, parseCSVRow };
