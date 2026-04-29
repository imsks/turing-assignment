/**
 * Audit log formatter for AI DIAL Admin.
 * Formats audit log timestamps and entries for display in the admin panel.
 */

// BUG: Adds timezone offset instead of subtracting it
// When converting UTC to local, offset should be subtracted
function formatTimestamp(isoString, timezoneOffsetMinutes) {
  if (!isoString) return '';

  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '';

  // BUG: Subtracts offset instead of adding it for UTC -> local conversion
  const localTime = new Date(date.getTime() - timezoneOffsetMinutes * 60 * 1000);

  const year = localTime.getUTCFullYear();
  const month = String(localTime.getUTCMonth() + 1).padStart(2, '0');
  const day = String(localTime.getUTCDate()).padStart(2, '0');
  const hours = String(localTime.getUTCHours()).padStart(2, '0');
  const minutes = String(localTime.getUTCMinutes()).padStart(2, '0');
  const seconds = String(localTime.getUTCSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function formatAuditEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    return null;
  }

  return {
    id: entry.id,
    action: entry.action || 'unknown',
    entityType: entry.entityType || 'unknown',
    entityId: entry.entityId || '',
    userId: entry.userId || 'system',
    timestamp: entry.timestamp,
    formattedTime: formatTimestamp(entry.timestamp, entry.timezoneOffset || 0),
    changes: entry.changes || [],
    description: buildDescription(entry),
  };
}

function buildDescription(entry) {
  const actor = entry.userId || 'System';
  const action = entry.action || 'modified';
  const target = entry.entityType || 'entity';
  const name = entry.entityName || entry.entityId || 'unknown';

  return `${actor} ${action} ${target} "${name}"`;
}

function formatAuditLog(entries, timezoneOffsetMinutes = 0) {
  if (!Array.isArray(entries)) return [];

  return entries.map(entry => ({
    ...formatAuditEntry({ ...entry, timezoneOffset: timezoneOffsetMinutes }),
  })).filter(Boolean);
}

module.exports = { formatTimestamp, formatAuditEntry, buildDescription, formatAuditLog };
