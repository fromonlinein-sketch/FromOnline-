import { SiteSettings } from './siteSettings.model.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// Public: Get site settings
export const getSiteSettings = asyncHandler(async (req, res) => {
  let settings = await SiteSettings.findOne();
  if (!settings) {
    settings = await SiteSettings.create({});
  }
  res.json({ success: true, data: settings });
});

// Admin: Update site settings
export const updateSiteSettings = asyncHandler(async (req, res) => {
  let settings = await SiteSettings.findOne();
  if (!settings) {
    settings = await SiteSettings.create(req.body);
  } else {
    Object.assign(settings, req.body);
    await settings.save();
  }
  res.json({ success: true, message: 'Site settings updated successfully', data: settings });
});
