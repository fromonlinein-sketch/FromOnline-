import { Enquiry } from './enquiry.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// Public: Submit enquiry
export const submitEnquiry = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !message) {
    throw new ApiError(400, 'Name, email, and message are required');
  }

  const enquiry = await Enquiry.create({
    name,
    email,
    phone: phone || '',
    subject: subject || 'General Enquiry',
    message,
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out to FORM. Our team will get back to you shortly.',
    data: enquiry,
  });
});

// Admin: Get all enquiries
export const getAllEnquiriesAdmin = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: enquiries });
});

// Admin: Update enquiry status & notes
export const updateEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');

  if (req.body.status) enquiry.status = req.body.status;
  if (req.body.notes !== undefined) enquiry.notes = req.body.notes;

  await enquiry.save();
  res.json({ success: true, message: 'Enquiry updated', data: enquiry });
});

// Admin: Delete enquiry
export const deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  res.json({ success: true, message: 'Enquiry deleted' });
});
