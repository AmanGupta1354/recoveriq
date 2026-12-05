import { create } from 'zustand';
import { AGENTS, INITIAL_AUDIT_LOGS, INITIAL_CASES } from '../data/mockData';
import { formatINR, shortHash } from '../utils/formatters';

let toastCounter = 1;

export const useRecoverStore = create((set, get) => ({
  role: null,
  currentAgentId: 'ag-sunil',
  cases: INITIAL_CASES,
  agents: AGENTS,
  auditLogs: INITIAL_AUDIT_LOGS,
  contactWindow: { start: '08:00', end: '19:00' },
  offlineMode: false,
  syncingCount: 0,
  offlineQueue: [],
  revealedCaseIds: {},
  loading: false,
  toasts: [],

  addToast: (message, type = 'info') => {
    const id = `toast-${Date.now()}-${toastCounter++}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { id, message, type }],
    }));
    setTimeout(() => {
      get().removeToast(id);
    }, 3600);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  appendAudit: (who, role, what, caseId, status = 'Allowed') => {
    const when = new Date().toISOString();
    const id = `AUD-${Math.floor(1000 + Math.random() * 9000)}`;
    const hash = shortHash(`${id}-${who}-${what}-${when}`);
    set((state) => ({
      auditLogs: [{ id, who, role, what, caseId, when, status, hash }, ...state.auditLogs],
    }));
  },

  loginAs: (role) => {
    set({ loading: true, role });
    const roleNames = {
      agent: 'Field Agent (Sunil Deshmukh)',
      manager: 'L2 Manager',
      executive: 'Executive',
    };
    get().appendAudit(roleNames[role] || role, role, `Signed in to ${role} workspace`, 'SYSTEM');
    setTimeout(() => {
      set({ loading: false });
      get().addToast(`Signed in as ${roleNames[role]}`, 'success');
    }, 450);
  },

  logout: () => {
    set({ role: null, loading: false, offlineMode: false, syncingCount: 0 });
  },

  toggleOffline: () => {
    const { offlineMode, offlineQueue, addToast } = get();
    if (!offlineMode) {
      set({ offlineMode: true });
      addToast('Offline mode enabled. Actions will queue locally.', 'warning');
    } else {
      const count = offlineQueue.length > 0 ? offlineQueue.length : 3;
      set({ offlineMode: false, syncingCount: count });
      addToast(`Back online — syncing ${count} items...`, 'info');
      setTimeout(() => {
        set({ syncingCount: 0, offlineQueue: [] });
        get().addToast(`Synced ${count} offline items to RecoverIQ`, 'success');
      }, 2200);
    }
  },

  revealPII: (caseId) => {
    const { revealedCaseIds, addToast, appendAudit } = get();
    if (revealedCaseIds[caseId]) return;
    set((state) => ({
      revealedCaseIds: { ...state.revealedCaseIds, [caseId]: true },
    }));
    appendAudit('Sunil Deshmukh', 'Field Agent', `Viewed unmasked borrower PII for ${caseId}`, caseId);
    addToast('Customer details viewed — logged to audit', 'info');
  },

  checkInAtLocation: (caseId, { lat, lng, accuracy }) => {
    const now = new Date().toISOString();
    const { offlineMode, addToast, appendAudit } = get();
    const event = {
      id: `t-${Date.now()}`,
      type: 'visit',
      title: 'GPS Check-in Verified',
      detail: `Checked in at ${lat.toFixed(4)}, ${lng.toFixed(4)} (±${accuracy}m accuracy)`,
      at: now,
      actor: 'Sunil Deshmukh',
    };

    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId ? { ...c, timeline: [event, ...c.timeline] } : c
      ),
      offlineQueue: offlineMode ? [...state.offlineQueue, { type: 'visit', caseId, now }] : state.offlineQueue,
    }));

    appendAudit(
      'Sunil Deshmukh',
      'Field Agent',
      `GPS check-in at ${caseId} (${lat.toFixed(4)}, ${lng.toFixed(4)}, ±${accuracy}m)`,
      caseId
    );
    addToast(
      offlineMode ? 'Check-in saved to offline outbox' : 'Location check-in verified & logged',
      'success'
    );
  },

  addCaseNote: (caseId, { originalText, translatedText, language, sentiment }) => {
    const now = new Date().toISOString();
    const { offlineMode, addToast, appendAudit } = get();
    const detail =
      language && language !== 'English' && translatedText && translatedText !== originalText
        ? `[${language}] "${originalText}" → "${translatedText}"`
        : originalText;

    const event = {
      id: `t-${Date.now()}`,
      type: 'note',
      title: `Field Note (${language || 'English'})`,
      detail,
      at: now,
      actor: 'Sunil Deshmukh',
    };

    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              sentiment: sentiment || c.sentiment,
              timeline: [event, ...c.timeline],
            }
          : c
      ),
      offlineQueue: offlineMode ? [...state.offlineQueue, { type: 'note', caseId, now }] : state.offlineQueue,
    }));

    appendAudit('Sunil Deshmukh', 'Field Agent', `Added ${language || 'English'} field note on ${caseId}`, caseId);
    addToast(offlineMode ? 'Note queued in offline outbox' : 'Field note saved to case trail', 'success');
  },

  recordPromise: (caseId, { date, amount }) => {
    const now = new Date().toISOString();
    const numericAmount = Number(amount);
    const { offlineMode, addToast, appendAudit } = get();
    const isToday = date === '2026-12-05' || date === new Date().toISOString().slice(0, 10);

    const event = {
      id: `t-${Date.now()}`,
      type: 'promise',
      title: 'Promise Recorded',
      detail: `Promised ${formatINR(numericAmount)} on ${date}`,
      at: now,
      actor: 'Sunil Deshmukh',
    };

    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              promise: { status: isToday ? 'due_today' : 'open', date, amount: numericAmount },
              timeline: [event, ...c.timeline],
            }
          : c
      ),
      offlineQueue: offlineMode ? [...state.offlineQueue, { type: 'promise', caseId, now }] : state.offlineQueue,
    }));

    appendAudit(
      'Sunil Deshmukh',
      'Field Agent',
      `Recorded promise of ${formatINR(numericAmount)} for ${date} on ${caseId}`,
      caseId
    );
    addToast(`Promise of ${formatINR(numericAmount)} recorded`, 'success');
  },

  initiatePayment: (caseId, { method, amount }) => {
    const now = new Date().toISOString();
    const { addToast, appendAudit } = get();
    const event = {
      id: `t-${Date.now()}`,
      type: 'payment',
      title: `Payment Pending (${method})`,
      detail: `${method} initiated for ${formatINR(amount)} — awaiting gateway webhook`,
      at: now,
      actor: 'Sunil Deshmukh',
    };

    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? { ...c, paymentStatus: 'Pending', timeline: [event, ...c.timeline] }
          : c
      ),
    }));

    appendAudit('Sunil Deshmukh', 'Field Agent', `Initiated ${method} payment (${formatINR(amount)}) for ${caseId}`, caseId);
    addToast(`${method} created — awaiting gateway confirmation`, 'info');
  },

  confirmPaymentWebhook: (caseId, { amount, gatewayRef }) => {
    const now = new Date().toISOString();
    const numericAmount = Number(amount);
    const { addToast, appendAudit } = get();

    const event = {
      id: `t-${Date.now()}`,
      type: 'payment',
      title: 'Payment Confirmed',
      detail: `${formatINR(numericAmount)} verified via gateway webhook (${gatewayRef})`,
      at: now,
      actor: 'Payment Gateway',
    };

    set((state) => ({
      cases: state.cases.map((c) => {
        if (c.id !== caseId) return c;
        const remaining = Math.max(0, c.amountDue - numericAmount);
        return {
          ...c,
          amountDue: remaining,
          paymentStatus: 'Paid',
          status: remaining === 0 ? 'Recovered' : 'Open',
          promise: c.promise ? { ...c.promise, status: 'kept' } : { status: 'kept', date: now.slice(0, 10), amount: numericAmount },
          timeline: [event, ...c.timeline],
        };
      }),
    }));

    appendAudit(
      'Payment Gateway',
      'Webhook Verifier',
      `Verified payment ${formatINR(numericAmount)} (${gatewayRef}) for ${caseId}`,
      caseId
    );
    addToast(`Payment of ${formatINR(numericAmount)} confirmed!`, 'success');
  },

  reassignCase: (caseId, newAgentId) => {
    const now = new Date().toISOString();
    const { agents, addToast, appendAudit } = get();
    const agent = agents.find((a) => a.id === newAgentId);
    if (!agent) return;

    const event = {
      id: `t-${Date.now()}`,
      type: 'note',
      title: 'Case Reassigned',
      detail: `Reassigned to ${agent.name} (${agent.city}) by L2 Manager`,
      at: now,
      actor: 'L2 Manager',
    };

    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? { ...c, assignedAgentId: newAgentId, timeline: [event, ...c.timeline] }
          : c
      ),
    }));

    appendAudit('L2 Manager', 'Manager', `Reassigned ${caseId} to ${agent.name}`, caseId);
    addToast(`Reassigned ${caseId} to ${agent.name}`, 'success');
  },

  escalateBrokenPromise: (caseId) => {
    const now = new Date().toISOString();
    const { addToast, appendAudit } = get();
    const event = {
      id: `t-${Date.now()}`,
      type: 'promise',
      title: 'Escalated to L2 Queue',
      detail: 'Broken promise escalated for priority field intervention',
      at: now,
      actor: 'L2 Manager',
    };

    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? { ...c, escalated: true, risk: 'High', timeline: [event, ...c.timeline] }
          : c
      ),
    }));

    appendAudit('L2 Manager', 'Manager', `Escalated broken promise on ${caseId}`, caseId);
    addToast(`Escalated ${caseId} for priority intervention`, 'warning');
  },

  updateContactWindow: (start, end) => {
    set({ contactWindow: { start, end } });
    get().appendAudit('L2 Manager', 'Manager', `Updated contact-window policy to ${start}–${end}`, 'POLICY');
    get().addToast(`Contact window updated to ${start}–${end}`, 'success');
  },

  simulateComplianceBlock: (caseId = 'CASE-1041') => {
    const { contactWindow, appendAudit, addToast } = get();
    appendAudit(
      'Compliance Firewall',
      'Policy Engine',
      `Blocked by compliance: Outbound nudge for ${caseId} attempted at 20:15 (outside ${contactWindow.start}–${contactWindow.end}). Held until 09:00 AM.`,
      caseId,
      'Blocked'
    );
    addToast(`Blocked by compliance: 8:15 PM send held until next morning`, 'warning');
  },
}));
