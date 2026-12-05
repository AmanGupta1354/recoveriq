import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BrainCircuit,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Eye,
  LogOut,
  MapPin,
  MessageSquarePlus,
  Mic,
  PauseCircle,
  QrCode,
  Receipt,
  RefreshCw,
  Send,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ExplainabilityModal } from '../components/ExplainabilityModal';
import { GlassCard } from '../components/GlassCard';
import { RiskBadge } from '../components/RiskBadge';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { Timeline } from '../components/Timeline';
import { VOICE_MOCK_SCRIPTS } from '../data/mockData';
import { useRecoverStore } from '../store/useRecoverStore';
import { formatDateTime, formatINR, maskAccount, maskName, maskPhone } from '../utils/formatters';

export function AgentApp() {
  const navigate = useNavigate();
  const {
    cases,
    currentAgentId,
    loading,
    offlineMode,
    syncingCount,
    revealedCaseIds,
    toggleOffline,
    revealPII,
    checkInAtLocation,
    addCaseNote,
    recordPromise,
    initiatePayment,
    confirmPaymentWebhook,
    logout,
  } = useRecoverStore();

  const [tab, setTab] = useState('worklist');
  const [filter, setFilter] = useState('all');
  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [activeAction, setActiveAction] = useState(null);
  const [explainCase, setExplainCase] = useState(null);

  const [gpsPreview, setGpsPreview] = useState(null);
  const [noteLang, setNoteLang] = useState('Hindi');
  const [noteText, setNoteText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceResult, setVoiceResult] = useState(null);
  const [promiseDate, setPromiseDate] = useState('2026-12-08');
  const [promiseAmount, setPromiseAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Payment Link');
  const [payAmount, setPayAmount] = useState('');
  const [receiptData, setReceiptData] = useState(null);

  const agentCases = useMemo(() => {
    return cases
      .filter((c) => c.assignedAgentId === currentAgentId)
      .sort((a, b) => b.score - a.score);
  }, [cases, currentAgentId]);

  const filteredCases = useMemo(() => {
    if (filter === 'today') return agentCases.filter((c) => c.dueToday);
    if (filter === 'high') return agentCases.filter((c) => c.risk === 'High');
    return agentCases;
  }, [agentCases, filter]);

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) || null,
    [cases, selectedCaseId]
  );

  useEffect(() => {
    if (selectedCase) {
      revealPII(selectedCase.id);
      setPromiseAmount(String(selectedCase.emiAmount || selectedCase.amountDue));
      setPayAmount(String(selectedCase.emiAmount || selectedCase.amountDue));
      setActiveAction(null);
      setGpsPreview(null);
      setVoiceResult(null);
      setNoteText('');
      setReceiptData(null);
    }
  }, [selectedCase?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSimulateGps = () => {
    if (!selectedCase) return;
    const lat = selectedCase.lat + (Math.random() - 0.5) * 0.0006;
    const lng = selectedCase.lng + (Math.random() - 0.5) * 0.0006;
    const accuracy = Math.floor(8 + Math.random() * 9);
    const time = new Date().toISOString();
    setGpsPreview({ lat, lng, accuracy, time });
    checkInAtLocation(selectedCase.id, { lat, lng, accuracy });
  };

  const handleStartVoice = () => {
    setIsRecording(true);
    setVoiceResult(null);
    setTimeout(() => {
      const script = VOICE_MOCK_SCRIPTS[noteLang] || VOICE_MOCK_SCRIPTS.Hindi;
      setIsRecording(false);
      setVoiceResult({
        ...script,
        language: noteLang,
        timestamp: new Date().toISOString(),
      });
      setNoteText(script.translated);
    }, 1700);
  };

  const handleConfirmNote = () => {
    if (!selectedCase) return;
    if (voiceResult) {
      addCaseNote(selectedCase.id, {
        originalText: voiceResult.original,
        translatedText: voiceResult.translated,
        language: voiceResult.language,
        sentiment: voiceResult.sentiment,
      });
    } else if (noteText.trim()) {
      addCaseNote(selectedCase.id, {
        originalText: noteText.trim(),
        translatedText: noteText.trim(),
        language: noteLang,
      });
    }
    setNoteText('');
    setVoiceResult(null);
    setActiveAction(null);
  };

  const handleSavePromise = (e) => {
    e.preventDefault();
    if (!selectedCase || !promiseAmount || !promiseDate) return;
    recordPromise(selectedCase.id, { date: promiseDate, amount: Number(promiseAmount) });
    setActiveAction(null);
  };

  const handleStartPayment = (method) => {
    if (!selectedCase || !payAmount) return;
    setPayMethod(method);
    setReceiptData(null);
    initiatePayment(selectedCase.id, { method, amount: Number(payAmount) });
  };

  const handleVerifyWebhook = () => {
    if (!selectedCase || !payAmount) return;
    const gatewayRef = `RZP-${Math.floor(100000 + Math.random() * 899999)}`;
    const amt = Number(payAmount);
    confirmPaymentWebhook(selectedCase.id, { amount: amt, gatewayRef });
    setReceiptData({
      caseId: selectedCase.id,
      amount: amt,
      gatewayRef,
      method: payMethod,
      verifiedAt: new Date().toISOString(),
    });
  };

  if (loading) {
    return (
      <div className="relative z-10 min-h-screen py-6">
        <SkeletonLoader rows={4} layout="mobile" />
      </div>
    );
  }

  const isPaused = selectedCase && (selectedCase.tag === 'hardship' || selectedCase.tag === 'dispute');

  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col pb-24">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#F5F3EE]/90 px-4 py-3 backdrop-blur-lg">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              RecoverIQ Field
            </p>
            <h1 className="text-lg font-bold text-stone-900">Sunil Deshmukh · Mumbai</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleOffline}
              aria-pressed={offlineMode}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                offlineMode
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
              }`}
            >
              {offlineMode ? (
                <>
                  <WifiOff className="h-4 w-4 text-amber-700" aria-hidden="true" />
                  Offline
                </>
              ) : (
                <>
                  <Wifi className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  Online
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              aria-label="Switch role"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>

        {syncingCount > 0 && (
          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-teal-300 bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-900">
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-teal-700" aria-hidden="true" />
            Syncing {syncingCount} items...
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 pt-4">
        {selectedCase ? (
          <motion.div
            key={selectedCase.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <button
              type="button"
              onClick={() => setSelectedCaseId(null)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-base font-medium text-stone-800 hover:bg-stone-100"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              Back to Worklist
            </button>

            <GlassCard className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-teal-800">{selectedCase.id}</span>
                    {revealedCaseIds[selectedCase.id] && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-teal-300 bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-900">
                        <Eye className="h-3 w-3" aria-hidden="true" /> PII Viewed
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 font-display text-3xl text-stone-900">{selectedCase.name}</h2>
                  <p className="text-base text-stone-700">
                    {selectedCase.phone} · {selectedCase.accountNo}
                  </p>
                </div>
                <RiskBadge risk={selectedCase.risk} tag={selectedCase.tag} />
              </div>

              <p className="mt-3 text-sm text-stone-600">
                <MapPin className="mr-1 inline h-4 w-4 text-teal-700" aria-hidden="true" />
                {selectedCase.address} ({selectedCase.distanceKm} km)
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-stone-200 bg-[#F8F6F1] p-3.5">
                <div>
                  <p className="text-xs text-stone-600">Amount Due</p>
                  <p className="mt-0.5 text-lg font-bold text-stone-900 tabular-nums">
                    {formatINR(selectedCase.amountDue)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-600">DPD</p>
                  <p className="mt-0.5 text-lg font-bold text-amber-800 tabular-nums">{selectedCase.dpd}d</p>
                </div>
                <div>
                  <p className="text-xs text-stone-600">Payment</p>
                  <p
                    className={`mt-0.5 text-lg font-bold ${
                      selectedCase.paymentStatus === 'Paid'
                        ? 'text-teal-800'
                        : selectedCase.paymentStatus === 'Pending'
                        ? 'text-amber-700'
                        : 'text-stone-800'
                    }`}
                  >
                    {selectedCase.paymentStatus}
                  </p>
                </div>
              </div>

              {selectedCase.promise && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm">
                  <span className="text-stone-600">Promise Status</span>
                  <span className="font-semibold capitalize text-stone-900">
                    {selectedCase.promise.status.replace('_', ' ')} ·{' '}
                    {formatINR(selectedCase.promise.amount)} ({selectedCase.promise.date})
                  </span>
                </div>
              )}
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-stone-900">Why this score ({selectedCase.score}/100)</h3>
                <button
                  type="button"
                  onClick={() => setExplainCase(selectedCase)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-900 hover:bg-teal-100"
                >
                  <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                  Details
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedCase.reasons.map((r) => (
                  <span
                    key={r.label}
                    className="rounded-xl border border-stone-200 bg-stone-100 px-3 py-1.5 text-sm font-medium text-stone-800"
                  >
                    {r.label} ({r.contribution}%)
                  </span>
                ))}
              </div>
            </GlassCard>

            {isPaused ? (
              <GlassCard className="border-amber-300 bg-amber-50 p-5">
                <div className="flex items-start gap-3">
                  <PauseCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" aria-hidden="true" />
                  <div>
                    <h3 className="text-lg font-bold text-amber-950">
                      Collection Paused ({selectedCase.tag})
                    </h3>
                    <p className="mt-1 text-base text-stone-800">
                      Outbound collection actions are disabled while this case is under{' '}
                      {selectedCase.tag} review.
                    </p>
                  </div>
                </div>
              </GlassCard>
            ) : (
              <GlassCard className="p-4">
                <h3 className="mb-3 text-base font-bold text-stone-900">Field Actions</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveAction(activeAction === 'checkin' ? null : 'checkin')}
                    className={`min-h-[48px] rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                      activeAction === 'checkin'
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    <MapPin className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                    Check-in
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAction(activeAction === 'note' ? null : 'note')}
                    className={`min-h-[48px] rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                      activeAction === 'note'
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    <MessageSquarePlus className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                    Add Note
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAction(activeAction === 'promise' ? null : 'promise')}
                    className={`min-h-[48px] rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                      activeAction === 'promise'
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    <CalendarCheck2 className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                    Promise
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAction(activeAction === 'pay' ? null : 'pay')}
                    className={`min-h-[48px] rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                      activeAction === 'pay'
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    <CreditCard className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                    Collect Pay
                  </button>
                </div>

                {activeAction === 'checkin' && (
                  <div className="mt-4 rounded-2xl border border-stone-200 bg-[#F8F6F1] p-4">
                    <button type="button" onClick={handleSimulateGps} className="btn-primary w-full">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                      Check in at location
                    </button>
                    {gpsPreview && (
                      <div className="mt-3 rounded-xl border border-teal-300 bg-teal-50 p-3 text-sm text-teal-950">
                        <p className="font-semibold">
                          <CheckCircle2 className="mr-1 inline h-4 w-4 text-teal-700" />
                          GPS Verified
                        </p>
                        <p className="mt-1">
                          Coords: {gpsPreview.lat.toFixed(5)}, {gpsPreview.lng.toFixed(5)}
                        </p>
                        <p>
                          Accuracy: ±{gpsPreview.accuracy}m · {formatDateTime(gpsPreview.time)}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeAction === 'note' && (
                  <div className="mt-4 space-y-3 rounded-2xl border border-stone-200 bg-[#F8F6F1] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="note-lang" className="text-sm font-semibold text-stone-800">
                        Language
                      </label>
                      <select
                        id="note-lang"
                        value={noteLang}
                        onChange={(e) => setNoteLang(e.target.value)}
                        className="glass-input min-h-[40px] py-1 text-sm"
                      >
                        <option value="Hindi">Hindi</option>
                        <option value="Marathi">Marathi</option>
                        <option value="English">English</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleStartVoice}
                      disabled={isRecording}
                      className="btn-secondary w-full"
                    >
                      <Mic className={`h-5 w-5 ${isRecording ? 'animate-pulse text-rose-600' : 'text-teal-700'}`} />
                      {isRecording ? 'Listening...' : 'Tap to Speak'}
                    </button>

                    {isRecording && (
                      <div className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-4" aria-label="Recording waveform">
                        {[18, 32, 22, 38, 26, 36, 16, 30, 24, 34, 20].map((h, idx) => (
                          <span
                            key={idx}
                            className="w-1.5 animate-pulse rounded-full bg-teal-700"
                            style={{ height: `${h}px`, animationDelay: `${idx * 70}ms` }}
                          />
                        ))}
                      </div>
                    )}

                    {voiceResult && (
                      <div className="space-y-2 rounded-xl border border-teal-300 bg-teal-50 p-3 text-sm">
                        <p className="font-semibold text-teal-900">
                          Original ({voiceResult.language}) · {formatDateTime(voiceResult.timestamp)}
                        </p>
                        <p className="text-stone-900">{voiceResult.original}</p>
                        <p className="font-semibold text-teal-900">Translated</p>
                        <p className="text-stone-800">{voiceResult.translated}</p>
                      </div>
                    )}

                    <textarea
                      rows={3}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Or type field note here..."
                      className="glass-input w-full"
                    />

                    <button
                      type="button"
                      onClick={handleConfirmNote}
                      disabled={!noteText.trim() && !voiceResult}
                      className="btn-primary w-full"
                    >
                      Confirm &amp; Save Note
                    </button>
                  </div>
                )}

                {activeAction === 'promise' && (
                  <form onSubmit={handleSavePromise} className="mt-4 space-y-3 rounded-2xl border border-stone-200 bg-[#F8F6F1] p-4">
                    <div>
                      <label htmlFor="promise-date" className="block text-sm font-semibold text-stone-800">
                        Promise Date
                      </label>
                      <input
                        id="promise-date"
                        type="date"
                        value={promiseDate}
                        onChange={(e) => setPromiseDate(e.target.value)}
                        className="glass-input mt-1 w-full"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="promise-amount" className="block text-sm font-semibold text-stone-800">
                        Promised Amount (₹)
                      </label>
                      <input
                        id="promise-amount"
                        type="number"
                        min="100"
                        value={promiseAmount}
                        onChange={(e) => setPromiseAmount(e.target.value)}
                        className="glass-input mt-1 w-full"
                        required
                      />
                    </div>
                    <button type="submit" className="btn-primary w-full">
                      Save Promise to Trail
                    </button>
                  </form>
                )}

                {activeAction === 'pay' && (
                  <div className="mt-4 space-y-3 rounded-2xl border border-stone-200 bg-[#F8F6F1] p-4">
                    <div>
                      <label htmlFor="pay-amount" className="block text-sm font-semibold text-stone-800">
                        Collection Amount (₹)
                      </label>
                      <input
                        id="pay-amount"
                        type="number"
                        min="100"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="glass-input mt-1 w-full"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartPayment('Payment Link')}
                        className="btn-secondary text-sm"
                      >
                        <Send className="h-4 w-4 text-teal-700" />
                        Send link
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartPayment('UPI QR')}
                        className="btn-secondary text-sm"
                      >
                        <QrCode className="h-4 w-4 text-teal-700" />
                        Show QR
                      </button>
                    </div>

                    {selectedCase.paymentStatus === 'Pending' && (
                      <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-amber-950">
                            Status: Pending Gateway Webhook
                          </span>
                          <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-950">
                            Not Paid Yet
                          </span>
                        </div>
                        {payMethod === 'UPI QR' && (
                          <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-xl border border-stone-200 bg-white p-2 text-stone-900">
                            <QrCode className="h-20 w-20" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={handleVerifyWebhook}
                          className="btn-primary w-full"
                        >
                          <ShieldCheck className="h-5 w-5" />
                          Confirm Gateway Webhook
                        </button>
                      </div>
                    )}

                    {receiptData && (
                      <div className="rounded-xl border border-teal-300 bg-teal-50 p-3.5 text-sm">
                        <div className="flex items-center gap-2 font-bold text-teal-900">
                          <Receipt className="h-4 w-4" />
                          Payment Confirmed — Receipt
                        </div>
                        <p className="mt-1 text-stone-900">
                          Amount: {formatINR(receiptData.amount)} · Ref: {receiptData.gatewayRef}
                        </p>
                        <p className="text-stone-600">
                          Verified at {formatDateTime(receiptData.verifiedAt)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </GlassCard>
            )}

            <GlassCard className="p-5">
              <h3 className="mb-3 text-lg font-bold text-stone-900">Case Trail</h3>
              <Timeline items={selectedCase.timeline} />
            </GlassCard>
          </motion.div>
        ) : tab === 'worklist' ? (
          <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter worklist">
              {[
                { id: 'all', label: `All (${agentCases.length})` },
                { id: 'today', label: 'Due Today' },
                { id: 'high', label: 'High Risk' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`min-h-[44px] shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
                    filter === pill.id
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {filteredCases.length === 0 ? (
              <GlassCard className="p-6 text-center text-base text-stone-600">
                No cases match this filter.
              </GlassCard>
            ) : (
              <div className="space-y-3">
                {filteredCases.map((c, idx) => (
                  <GlassCard
                    key={c.id}
                    hover
                    onClick={() => setSelectedCaseId(c.id)}
                    className="p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-teal-800">
                          #{idx + 1} Priority · {maskAccount(c.accountNo)}
                        </span>
                        <h2 className="mt-0.5 text-lg font-bold text-stone-900">{maskName(c.name)}</h2>
                        <p className="text-sm text-stone-600">{maskPhone(c.phone)}</p>
                      </div>
                      <RiskBadge risk={c.risk} tag={c.tag} />
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-3 text-base">
                      <span className="font-bold text-stone-900 tabular-nums">{formatINR(c.amountDue)}</span>
                      <span className="text-sm font-semibold text-amber-800 tabular-nums">{c.dpd} DPD</span>
                      <span className="text-sm text-stone-600">{c.distanceKm} km away</span>
                    </div>

                    <p className="mt-2 text-sm text-stone-600">{c.topReason}</p>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <GlassCard className="p-5">
              <h2 className="text-lg font-bold text-stone-900">Today&apos;s Field Summary</h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-stone-200 bg-[#F8F6F1] p-3">
                  <p className="text-sm text-stone-600">Assigned Cases</p>
                  <p className="text-2xl font-bold text-stone-900 tabular-nums">{agentCases.length}</p>
                </div>
                <div className="rounded-xl border border-stone-200 bg-[#F8F6F1] p-3">
                  <p className="text-sm text-stone-600">Recovered</p>
                  <p className="text-2xl font-bold text-teal-800 tabular-nums">
                    {agentCases.filter((c) => c.paymentStatus === 'Paid').length}
                  </p>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <h3 className="mb-3 text-lg font-bold text-stone-900">Recent Case Events</h3>
              <Timeline items={agentCases.flatMap((c) => c.timeline).slice(0, 6)} />
            </GlassCard>
          </div>
        )}
      </main>

      <nav
        aria-label="Agent navigation"
        className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-md -translate-x-1/2 border-t border-stone-200 bg-white/95 px-4 py-2 backdrop-blur-lg"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedCaseId(null);
            setTab('worklist');
          }}
          className={`flex min-h-[48px] flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold ${
            tab === 'worklist' ? 'text-teal-800' : 'text-stone-500'
          }`}
        >
          <ClipboardList className="h-5 w-5" aria-hidden="true" />
          Worklist
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedCaseId(null);
            setTab('activity');
          }}
          className={`flex min-h-[48px] flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold ${
            tab === 'activity' ? 'text-teal-800' : 'text-stone-500'
          }`}
        >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          My Activity
        </button>
      </nav>

      <ExplainabilityModal caseItem={explainCase} onClose={() => setExplainCase(null)} />
    </div>
  );
}
