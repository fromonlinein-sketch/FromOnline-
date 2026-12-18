import React, { useState, useEffect } from 'react';
import { X, QrCode, CreditCard, Landmark, Smartphone, Lock, ExternalLink, Plus, Trash2, Copy, Check, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';
import { formatPrice } from '@/utils/formatPrice';

const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank'];
const SAVED_CARDS_KEY = 'form_saved_cards';

const detectCardBrand = (num = '') => {
  const clean = num.replace(/\D/g, '');
  if (clean.startsWith('4')) return 'VISA';
  if (clean.startsWith('5') || clean.startsWith('2')) return 'MASTERCARD';
  if (clean.startsWith('6') || clean.startsWith('8')) return 'RUPAY';
  return 'CARD';
};

const loadSavedCards = () => {
  try {
    const raw = localStorage.getItem(SAVED_CARDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const OnlinePaymentModal = ({
  isOpen,
  onClose,
  order,
  onConfirmPayment,
  isProcessing,
}) => {
  const [tab, setTab] = useState('upi'); // 'upi' | 'card' | 'bank'
  const [upiId, setUpiId] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Saved Cards state (masked only — never store CVV)
  const [savedCards, setSavedCards] = useState(loadSavedCards);
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [useNewCard, setUseNewCard] = useState(savedCards.length === 0);
  const [makePrimaryCard, setMakePrimaryCard] = useState(false);

  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);

  useEffect(() => {
    if (isOpen) {
      const cards = loadSavedCards();
      setSavedCards(cards);
      if (cards.length > 0) {
        const primary = cards.find((c) => c.isPrimary) || cards[0];
        setSelectedCardId(primary.id);
        setUseNewCard(false);
      } else {
        setSelectedCardId(null);
        setUseNewCard(true);
      }
      setCardCvv('');
    }
  }, [isOpen]);

  if (!order) return null;

  const persistCards = (next) => {
    setSavedCards(next);
    try {
      localStorage.setItem(SAVED_CARDS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleSetPrimaryCard = (cardId) => {
    const next = savedCards.map((c) => ({ ...c, isPrimary: c.id === cardId }));
    persistCards(next);
    setSelectedCardId(cardId);
  };

  const handleDeleteCard = (cardId) => {
    const filtered = savedCards.filter((c) => c.id !== cardId);
    if (filtered.length > 0 && !filtered.some((c) => c.isPrimary)) {
      filtered[0].isPrimary = true;
    }
    persistCards(filtered);
    if (filtered.length === 0) {
      setUseNewCard(true);
      setSelectedCardId(null);
    } else if (selectedCardId === cardId) {
      setSelectedCardId(filtered[0].id);
    }
  };

  const amount = Number(order.total || 0);
  const upiParams = `pa=from.store@okaxis&pn=FROM&am=${amount}&cu=INR&tn=${encodeURIComponent(
    `Order ${order.orderNumber}`
  )}`;
  const upiUri = `upi://pay?${upiParams}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    upiUri
  )}`;

  const handlePaySubmit = (e) => {
    e.preventDefault();

    let detail = upiId || 'UPI';
    if (tab === 'bank') {
      detail = selectedBank;
    } else if (tab === 'card') {
      if (useNewCard) {
        const cleanDigits = cardNumber.replace(/\D/g, '');
        const last4 = cleanDigits.slice(-4) || '0000';
        const brand = detectCardBrand(cleanDigits);
        const alreadySaved = savedCards.some(
          (c) => c.last4 === last4 && c.expiry === cardExpiry
        );
        if (!alreadySaved) {
          const isFirst = savedCards.length === 0;
          const makePrim = isFirst || makePrimaryCard;
          const updated = makePrim
            ? savedCards.map((c) => ({ ...c, isPrimary: false }))
            : [...savedCards];
          updated.push({
            id: `card_${Date.now()}`,
            last4,
            brand,
            expiry: cardExpiry,
            cardName,
            isPrimary: makePrim,
          });
          persistCards(updated);
        }
        detail = `${brand}-${last4}`;
      } else {
        const chosen = savedCards.find((c) => c.id === selectedCardId);
        detail = chosen ? `${chosen.brand}-${chosen.last4}` : 'CARD';
      }
    }

    onConfirmPayment({ method: tab, detail });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative z-10 w-full md:max-w-md bg-white text-form-black border-t md:border border-form-border shadow-2xl overflow-hidden flex flex-col h-[75vh] md:h-auto md:max-h-[90vh] rounded-t-2xl md:rounded-xl"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#111111] via-[#1a1816] to-[#111111] text-white px-5 pt-2.5 pb-4 md:py-4">
              {/* Mobile Bottom-Sheet Drag Handle */}
              <div className="w-10 h-1 bg-white/30 rounded-full mx-auto mb-3 md:hidden" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-form-copper" />
                    <span className="font-mono text-[10px] uppercase tracking-widest text-form-copper font-bold">
                      FROM Secure Pay
                    </span>
                  </div>
                  <p className="font-display font-bold text-sm uppercase tracking-wider">
                    #{order.orderNumber} <span className="text-form-sand mx-1">•</span>{' '}
                    <span className="text-white">{formatPrice(amount)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-colors"
                  aria-label="Close payment"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Method Tabs */}
            <div className="grid grid-cols-3 border-b border-form-border bg-form-bone">
              {[
                { id: 'upi', label: 'QR / UPI', icon: QrCode },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'bank', label: 'NetBanking', icon: Landmark },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`py-3 flex items-center justify-center gap-1.5 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors ${
                      active
                        ? 'border-form-copper bg-white text-form-black font-bold'
                        : 'border-transparent text-form-muted hover:text-form-black'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Payment Body */}
            <form onSubmit={handlePaySubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
              {tab === 'upi' && (
                <motion.div
                  key="upi-panel"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-4"
                >
                  {/* DESKTOP / LAPTOP VIEW: Animated Premium QR-Only Card */}
                  <div className="hidden md:flex flex-col items-center text-center p-6 rounded-2xl bg-gradient-to-b from-[#faf8f4] via-white to-[#f7f4ee] border border-form-border shadow-sm space-y-4">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[10px] uppercase tracking-wider font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        Scan &amp; Pay via Any UPI App
                      </span>
                      <p className="text-[11px] font-sans text-form-muted pt-1">
                        Open GPay, PhonePe, Paytm or BHIM and scan the QR below
                      </p>
                    </div>

                    {/* Animated Framed QR Scanner */}
                    <div className="relative p-4 bg-white rounded-2xl border border-form-border shadow-md overflow-hidden">
                      <div className="w-4 h-4 border-t-2 border-l-2 border-form-copper absolute top-1.5 left-1.5 rounded-tl" />
                      <div className="w-4 h-4 border-t-2 border-r-2 border-form-copper absolute top-1.5 right-1.5 rounded-tr" />
                      <div className="w-4 h-4 border-b-2 border-l-2 border-form-copper absolute bottom-1.5 left-1.5 rounded-bl" />
                      <div className="w-4 h-4 border-b-2 border-r-2 border-form-copper absolute bottom-1.5 right-1.5 rounded-br" />
                      <motion.div
                        animate={{ y: [0, 168, 0] }}
                        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute inset-x-3 top-3 h-0.5 bg-gradient-to-r from-transparent via-form-copper to-transparent opacity-80 pointer-events-none"
                      />
                      <img
                        src={qrUrl}
                        alt="UPI Payment QR Code"
                        className="w-44 h-44 object-contain"
                      />
                    </div>

                    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-form-bone border border-form-border/80">
                      <span className="font-mono text-xs text-form-black">
                        UPI ID: <strong>from.store@okaxis</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText('from.store@okaxis');
                          setCopiedUpi(true);
                          setTimeout(() => setCopiedUpi(false), 1800);
                        }}
                        className="p-1 text-form-muted hover:text-form-copper transition-colors"
                        title="Copy UPI ID"
                      >
                        {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* MOBILE VIEW: Sleek Animated Single UPI Redirect CTA + Optional UPI ID */}
                  <div className="md:hidden space-y-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-b from-[#faf8f4] to-white border border-form-border text-center space-y-4">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[10px] uppercase font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                          Instant UPI Redirect
                        </span>
                        <p className="font-display font-bold text-lg text-form-black pt-1">
                          {formatPrice(amount)}
                        </p>
                      </div>

                      <motion.a
                        whileTap={{ scale: 0.97 }}
                        href={upiUri}
                        className="w-full py-3.5 px-4 rounded-xl bg-form-black hover:bg-form-copper text-white font-display uppercase tracking-widest text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-colors"
                      >
                        <Smartphone className="w-4 h-4 text-form-copper" />
                        <span>Open UPI App to Pay</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                      </motion.a>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-mono uppercase text-form-muted block">
                        Or Enter UPI ID
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="username@okicici / @ybl"
                        className="w-full px-3 py-2.5 rounded-xl border border-form-border text-xs font-mono focus:outline-none focus:border-form-black"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {tab === 'card' && (
                <div className="space-y-3.5">
                  {/* Saved Cards List */}
                  {savedCards.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-form-muted">
                          Saved Billing Cards
                        </span>
                        <button
                          type="button"
                          onClick={() => setUseNewCard((u) => !u)}
                          className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-form-copper font-bold hover:underline"
                        >
                          <Plus className="w-3 h-3" /> {useNewCard ? 'Use Saved Card' : 'Use New Card'}
                        </button>
                      </div>

                      {!useNewCard && (
                        <div className="space-y-2">
                          {savedCards.map((c) => {
                            const selected = selectedCardId === c.id;
                            return (
                              <div
                                key={c.id}
                                onClick={() => setSelectedCardId(c.id)}
                                className={`p-3 border cursor-pointer transition-colors ${
                                  selected
                                    ? 'border-form-black bg-form-bone/60'
                                    : 'border-form-border hover:border-form-black/50'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 font-mono text-xs font-bold">
                                    <span className="px-1.5 py-0.5 bg-white border border-form-border text-[9px]">
                                      {c.brand}
                                    </span>
                                    <span>•••• {c.last4}</span>
                                    {c.isPrimary && (
                                      <span className="px-1.5 py-0.5 bg-form-copper text-white text-[9px] uppercase">
                                        Primary
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {!c.isPrimary && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSetPrimaryCard(c.id);
                                        }}
                                        className="text-[9px] font-mono uppercase text-form-copper hover:underline"
                                      >
                                        Set Primary
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteCard(c.id);
                                      }}
                                      className="text-form-muted hover:text-rose-600"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                                <p className="text-[10px] font-mono text-form-muted mt-1">
                                  {c.cardName} • Exp {c.expiry}
                                </p>
                              </div>
                            );
                          })}

                          <div className="pt-1">
                            <label className="text-[11px] font-mono uppercase text-form-muted block mb-1">
                              Enter CVV to Pay *
                            </label>
                            <input
                              type="password"
                              required
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              placeholder="•••"
                              className="w-32 px-3 py-2 border border-form-border text-xs font-mono focus:outline-none focus:border-form-black"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* New Card Form */}
                  {useNewCard && (
                    <div className="space-y-3.5">
                      <div className="flex items-center gap-2 pb-1">
                        {['VISA', 'MASTERCARD', 'RUPAY'].map((brand) => (
                          <span
                            key={brand}
                            className="px-2 py-0.5 text-[9px] font-mono font-bold border border-form-border bg-form-bone"
                          >
                            {brand}
                          </span>
                        ))}
                      </div>
                      <div>
                        <label className="text-[11px] font-mono uppercase text-form-muted block mb-1">
                          Card Number
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4532 •••• •••• 8910"
                          className="w-full px-3 py-2.5 border border-form-border text-xs font-mono focus:outline-none focus:border-form-black"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-mono uppercase text-form-muted block mb-1">
                            Expiry (MM/YY)
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="09/29"
                            className="w-full px-3 py-2.5 border border-form-border text-xs font-mono focus:outline-none focus:border-form-black"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-mono uppercase text-form-muted block mb-1">
                            CVV
                          </label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="•••"
                            className="w-full px-3 py-2.5 border border-form-border text-xs font-mono focus:outline-none focus:border-form-black"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-mono uppercase text-form-muted block mb-1">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          required
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="Name on card"
                          className="w-full px-3 py-2.5 border border-form-border text-xs font-mono focus:outline-none focus:border-form-black"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-[11px] font-mono text-form-black/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={makePrimaryCard}
                          onChange={(e) => setMakePrimaryCard(e.target.checked)}
                          className="accent-form-copper"
                        />
                        <span>Save &amp; set as Primary billing card</span>
                      </label>
                    </div>
                  )}
                </div>
              )}

              {tab === 'bank' && (
                <div className="space-y-3">
                  <p className="text-[11px] font-mono uppercase text-form-muted">
                    Select Your Bank
                  </p>
                  <div className="space-y-2">
                    {BANKS.map((bank) => (
                      <label
                        key={bank}
                        className={`flex items-center justify-between p-3 border cursor-pointer transition-colors ${
                          selectedBank === bank
                            ? 'border-form-black bg-form-bone'
                            : 'border-form-border hover:border-form-black/50'
                        }`}
                      >
                        <span className="text-xs font-sans font-medium">{bank}</span>
                        <input
                          type="radio"
                          name="netbankingBank"
                          checked={selectedBank === bank}
                          onChange={() => setSelectedBank(bank)}
                          className="accent-form-copper"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 space-y-2">
                <Button
                  type="submit"
                  variant="copper"
                  size="lg"
                  className="w-full"
                  isLoading={isProcessing}
                >
                  <Lock className="w-3.5 h-3.5 mr-2" />
                  Pay {formatPrice(amount)} &amp; Confirm Order
                </Button>
                <p className="text-[10px] font-mono text-center text-form-muted">
                  256-bit Encrypted Payment • 5% Prepaid Discount Applied
                </p>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
