import React from 'react';
import { X, ExternalLink, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const formatFullDate = (d) => {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
};

const formatDateTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  const datePart = date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
  const timePart = date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} - ${timePart.toLowerCase()}`;
};

const STAGE_ORDER = ['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

export const TrackingUpdatesModal = ({ isOpen, onClose, order }) => {
  if (!order) return null;

  const updates = order.tracking?.statusUpdates || [];
  const currentIdx = STAGE_ORDER.indexOf(order.orderStatus);
  const isCancelledOrReturned = ['cancelled', 'returned'].includes(order.orderStatus);

  const findUpdate = (statuses) =>
    updates.find((u) => statuses.includes(u.status));

  const placedUpd = findUpdate(['placed']);
  const packedUpd = findUpdate(['packed']);
  const shippedUpd = findUpdate(['shipped']);
  const outUpd = findUpdate(['out_for_delivery']);
  const deliveredUpd = findUpdate(['delivered']);

  const stages = [
    {
      key: 'placed',
      title: 'Order Confirmed',
      done: currentIdx >= 0 || !!placedUpd,
      date: placedUpd?.timestamp || (currentIdx >= 0 ? order.createdAt : null),
      subEntries: [
        {
          text: placedUpd?.message || 'Your Order has been placed.',
          time: placedUpd?.timestamp || order.createdAt,
        },
        ...(packedUpd || currentIdx >= 1
          ? [
              {
                text: packedUpd?.message || 'Seller has processed and packed your order.',
                time: packedUpd?.timestamp,
              },
            ]
          : []),
      ],
    },
    {
      key: 'shipped',
      title: 'Shipped',
      done: currentIdx >= 2 || !!shippedUpd,
      date: shippedUpd?.timestamp,
      carrierLine:
        (currentIdx >= 2 || !!shippedUpd) && order.tracking?.trackingNumber
          ? `${order.tracking.carrier || 'Courier'} - ${order.tracking.trackingNumber}`
          : null,
      subEntries: [
        {
          text:
            shippedUpd?.message ||
            (currentIdx >= 2 ? 'Your item has been shipped.' : 'Awaiting dispatch from atelier.'),
          time: shippedUpd?.timestamp,
        },
      ],
    },
    {
      key: 'out_for_delivery',
      title: 'Out For Delivery',
      done: currentIdx >= 3 || !!outUpd,
      date: outUpd?.timestamp,
      subEntries: [
        {
          text:
            outUpd?.message ||
            (currentIdx >= 3 ? 'Your item is out for delivery.' : 'Pending courier delivery.'),
          time: outUpd?.timestamp,
        },
      ],
    },
    {
      key: 'delivered',
      title: 'Delivered',
      done: currentIdx >= 4 || !!deliveredUpd,
      date: deliveredUpd?.timestamp,
      subEntries: [
        {
          text:
            deliveredUpd?.message ||
            (currentIdx >= 4 ? 'Your item has been delivered.' : 'Not delivered yet.'),
          time: deliveredUpd?.timestamp,
        },
      ],
    },
  ];

  // Append terminal Cancelled / Returned stage if applicable
  if (isCancelledOrReturned) {
    const termUpd = findUpdate(['cancelled', 'returned']);
    stages.push({
      key: order.orderStatus,
      title: order.orderStatus === 'cancelled' ? 'Cancelled' : 'Return Requested',
      done: true,
      isTerminalError: true,
      date: termUpd?.timestamp || order.updatedAt,
      subEntries: [
        {
          text:
            termUpd?.message ||
            (order.orderStatus === 'cancelled'
              ? order.cancellationReason || 'Order was cancelled.'
              : order.returnDetails?.reason || 'Return pickup scheduled.'),
          time: termUpd?.timestamp || order.updatedAt,
        },
      ],
    });
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg bg-white text-form-black border border-form-border shadow-2xl max-h-[85vh] flex flex-col"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 p-1 text-form-muted hover:text-form-black transition-colors z-10"
              aria-label="Close updates"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-8 overflow-y-auto">
              <div className="relative pl-8 space-y-6">
                {stages.map((stage, idx) => {
                  const isLast = idx === stages.length - 1;
                  const nextDone = !isLast && stages[idx + 1]?.done;
                  return (
                    <div key={stage.key} className="relative space-y-1.5">
                      {/* Connector Line to next stage */}
                      {!isLast && (
                        <div
                          className={`absolute -left-[22px] top-4 bottom-[-24px] w-0.5 ${
                            stage.done && nextDone ? 'bg-form-copper' : 'bg-neutral-200'
                          }`}
                        />
                      )}

                      {/* Stage Dot */}
                      <span
                        className={`w-4 h-4 rounded-full -left-8 top-0.5 absolute flex items-center justify-center ${
                          stage.isTerminalError
                            ? 'bg-rose-500 text-white'
                            : stage.done
                            ? 'bg-form-copper text-white'
                            : 'bg-neutral-200 border border-neutral-300'
                        }`}
                      >
                        {stage.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>

                      <div className="flex flex-wrap items-baseline gap-2">
                        <span
                          className={`font-display text-sm font-bold uppercase tracking-wide ${
                            stage.done ? 'text-form-black' : 'text-form-muted'
                          }`}
                        >
                          {stage.title}
                        </span>
                        {stage.done && stage.date ? (
                          <span className="font-mono text-xs text-form-muted">
                            {formatFullDate(stage.date)}
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] uppercase text-neutral-400">
                            Pending
                          </span>
                        )}
                      </div>

                      {stage.carrierLine && (
                        <div className="text-xs font-mono text-form-black font-semibold flex flex-wrap items-center gap-2">
                          <span>{stage.carrierLine}</span>
                          {order.tracking?.trackingUrl && (
                            <a
                              href={order.tracking.trackingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-form-copper hover:underline"
                            >
                              Track <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}

                      <div className="space-y-2 pt-0.5">
                        {stage.subEntries.map((sub, sIdx) => (
                          <div key={sIdx} className="space-y-0.5">
                            <p
                              className={`text-xs font-sans ${
                                stage.done ? 'text-form-black/85' : 'text-neutral-400'
                              }`}
                            >
                              {sub.text}
                            </p>
                            {stage.done && sub.time && (
                              <p className="text-[11px] font-mono text-form-muted">
                                {formatDateTime(sub.time)}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
