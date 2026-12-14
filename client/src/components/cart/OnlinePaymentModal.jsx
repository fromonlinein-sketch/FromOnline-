import React, { useState, useEffect } from 'react';
import { X, QrCode, CreditCard, Landmark, Smartphone, Lock, ExternalLink, Plus, Trash2 } from 'lucide-react';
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

  const mobileApps = [
    { name: 'Google Pay', href: `tez://upi/pay?${upiParams}`, color: 'bg-[#1a73e8] text-white' },
    { name: 'PhonePe', href: `phonepe://pay?${upiParams}`, color: 'bg-[#5f259f] text-white' },
    { name: 'Paytm', href: `paytmmp://pay?${upiParams}`, color: 'bg-[#00baf2] text-white' },
    { name: 'Any UPI App', href: upiUri, color: 'bg-form-black text-white' },
  ];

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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-md bg-white text-form-black border border-form-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="bg-form-black text-white px-5 py-4 flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-form-copper block">
                  FROM Secure Checkout
                </span>
                <p className="font-display font-bold text-sm uppercase tracking-wider">
                  Order #{order.orderNumber} — {formatPrice(amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-white/70 hover:text-white"
                aria-label="Close payment"
              >
                <X className="w-5 h-5" />
              </button>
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
                <div className="space-y-4">
                  <div className="p-4 bg-form-bone/60 border border-form-border flex flex-col items-center text-center space-y-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-form-muted">
                      Scan QR with any UPI App
                    </span>
                    <div className="p-2 bg-white border border-form-border">
                      <img
                        src={qrUrl}
                        alt="UPI Payment QR Code"
                        className="w-36 h-36 object-contain"
                      />
                    </div>
                    <p className="font-mono text-[11px] text-form-black">
                      UPI ID: <strong>from.store@okaxis</strong>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-form-black font-bold">
                      <Smartphone className="w-3.5 h-3.5 text-form-copper" />
                      <span>Pay via Mobile UPI App (Instant Redirect)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {mobileApps.map((app) => (
                        <a
                          key={app.name}
                          href={app.href}
                          className={`px-3 py-2.5 text-xs font-sans font-semibold flex items-center justify-between rounded-sm transition-opacity hover:opacity-90 ${app.color}`}
                        >
                          <span>{app.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-form-muted block">
                      Or Enter UPI ID
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="username@okicici / @ybl"
                      className="w-full px-3 py-2 border border-form-border text-xs font-mono focus:outline-none focus:border-form-black"
                    />
                  </div>
                </div>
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
