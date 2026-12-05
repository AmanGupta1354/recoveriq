export function formatINR(amount) {
  if (amount == null || Number.isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function maskPhone(phone) {
  if (!phone) return '98XXXXXX00';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '98XXXXXX00';
  return `${digits.slice(0, 2)}XXXXXX${digits.slice(-2)}`;
}

export function maskName(name) {
  if (!name) return 'A*** B***';
  return name
    .split(' ')
    .map((part) => {
      if (part.length <= 2) return `${part[0]}*`;
      return `${part.slice(0, 2)}${'*'.repeat(Math.min(4, part.length - 2))}`;
    })
    .join(' ');
}

export function maskAccount(acc) {
  if (!acc) return 'LA-XXXX000';
  return `LA-XXXX${acc.slice(-3)}`;
}

export function formatTime(isoOrStr) {
  if (!isoOrStr) return '';
  const d = new Date(isoOrStr);
  if (Number.isNaN(d.getTime())) return isoOrStr;
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(isoOrStr) {
  if (!isoOrStr) return '';
  const d = new Date(isoOrStr);
  if (Number.isNaN(d.getTime())) return isoOrStr;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function shortHash(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `0x${(h >>> 0).toString(16).padStart(8, '0')}`;
}
