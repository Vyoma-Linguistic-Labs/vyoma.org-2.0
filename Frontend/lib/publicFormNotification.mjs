// The effective recipient of every public website form notification, as
// shown in Admin Settings. Delivery itself is decided only by the Backend
// (Backend/src/modules/forms/publicFormRouting.js, PUBLIC_FORM_RECIPIENT);
// publicFormNotification.test.mjs keeps the two in step.
//
// Settings.contactInboxEmail is still stored (and still returned to the
// roles that could read it before), but it no longer routes any mail, so the
// admin screens display this value read-only and never submit or request a
// change to that field.
export const PUBLIC_FORM_NOTIFICATION_EMAIL = 'support@vyomalabs.in';

export const PUBLIC_FORM_NOTIFICATION_LABEL = 'Public form notification email';

export const PUBLIC_FORM_NOTIFICATION_HELP =
  'All public website form notifications are sent to this official support email address. This recipient is centrally managed and cannot be changed through Admin Settings.';
