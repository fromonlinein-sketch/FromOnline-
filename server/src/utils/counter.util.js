import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

/**
 * Atomically increments sequence for an identifier and returns the formatted sequence.
 * @param {string} name e.g. "PRODUCT_TS", "ORDER"
 * @param {number} padLength e.g. 6 -> "000124"
 */
export const getNextSequence = async (name, padLength = 6) => {
  const counter = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return String(counter.seq).padStart(padLength, '0');
};
