// In-memory sample data. Everything here is fake and resets on page reload.
// Values match the Figma file "Joyn Admin Panel" exactly.
const at = (m, d, h = 12, mi = 0) => new Date(2026, m - 1, d, h, mi).toISOString()
const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const db = {
  admins: [
    { id: 1, name: 'Admin', email: 'admin@joyn.in', twoFa: true, active: true, lastLogin: ago(5) },
  ],
  tenants: [
    { id: 1, name: 'Sharma Traders', owner: 'Rakesh Sharma', phone: '981258210', gst: '07AAB1589631Z5', joined: at(1, 12), status: 'ACTIVE', lastSync: ago(2), invoices: 842, sales: 612, purchases: 230, items: 418, parties: 96, storageMb: 48, device: 'Android 14, v2.3.1' },
    { id: 2, name: 'Gupta Electronics', owner: 'Anil Gupta', phone: '999812585210455', gst: '07AAB1589631Z5', joined: at(2, 3), status: 'ACTIVE', lastSync: ago(60), invoices: 317, sales: 240, purchases: 77, items: 205, parties: 44, storageMb: 22, device: 'iOS 17, v2.3.1' },
    { id: 3, name: 'Rana Medical Store', owner: 'S. Rana', phone: '9812585210', gst: '-', joined: at(3, 21), status: 'ACTIVE', lastSync: ago(7200), invoices: 58, sales: 46, purchases: 12, items: 80, parties: 15, storageMb: 6, device: 'Android 12, v2.2.4' },
    { id: 4, name: 'Verma Fabrics', owner: 'P. Verma', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(4, 9), status: 'BLOCKED', lastSync: ago(180), invoices: 1204, sales: 794, purchases: 410, items: 640, parties: 132, storageMb: 91, device: 'Android 13, v2.3.0' },
    { id: 5, name: 'Kapoor Stationers', owner: 'Vikram Kapoor', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(1, 5), status: 'ACTIVE', lastSync: ago(20), invoices: 120, sales: 80, purchases: 40, items: 60, parties: 12, storageMb: 5, device: 'Android 12, v2.3.1' },
    { id: 6, name: 'Mehta Hardware', owner: 'Jay Mehta', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(2, 7), status: 'ACTIVE', lastSync: ago(57), invoices: 181, sales: 118, purchases: 63, items: 89, parties: 19, storageMb: 9, device: 'Android 13, v2.3.2' },
    { id: 7, name: 'Singh Auto Parts', owner: 'Gurpreet Singh', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(3, 9), status: 'ACTIVE', lastSync: ago(94), invoices: 242, sales: 156, purchases: 86, items: 118, parties: 26, storageMb: 13, device: 'Android 14, v2.3.1' },
    { id: 8, name: 'Iyer Stores', owner: 'R. Iyer', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(4, 11), status: 'ACTIVE', lastSync: ago(131), invoices: 303, sales: 194, purchases: 109, items: 147, parties: 33, storageMb: 17, device: 'Android 12, v2.3.2' },
    { id: 9, name: 'Bansal Garments', owner: 'Neeraj Bansal', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(5, 13), status: 'ACTIVE', lastSync: ago(168), invoices: 364, sales: 232, purchases: 132, items: 176, parties: 40, storageMb: 21, device: 'Android 13, v2.3.1' },
    { id: 10, name: 'Khan Mobile Point', owner: 'Imran Khan', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(6, 15), status: 'ACTIVE', lastSync: ago(205), invoices: 425, sales: 270, purchases: 155, items: 205, parties: 47, storageMb: 25, device: 'Android 14, v2.3.2' },
    { id: 11, name: 'Joshi Sweets', owner: 'Meera Joshi', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(7, 17), status: 'ACTIVE', lastSync: ago(242), invoices: 486, sales: 308, purchases: 178, items: 234, parties: 54, storageMb: 29, device: 'Android 12, v2.3.1' },
    { id: 12, name: 'Reddy Pharma', owner: 'K. Reddy', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(8, 19), status: 'ACTIVE', lastSync: ago(279), invoices: 547, sales: 346, purchases: 201, items: 263, parties: 61, storageMb: 33, device: 'Android 13, v2.3.2' },
    { id: 13, name: 'Nair Traders', owner: 'Anand Nair', phone: '9812585210', gst: '07AAB1589631Z5', joined: at(9, 21), status: 'ACTIVE', lastSync: ago(316), invoices: 608, sales: 384, purchases: 224, items: 292, parties: 68, storageMb: 37, device: 'Android 14, v2.3.1' },
    { id: 14, name: 'Desai Textiles', owner: 'Hiren Desai', phone: '9812585210', gst: '07AAB1589631Z507AAB1589631Z5', joined: at(1, 23), status: 'ACTIVE', lastSync: ago(353), invoices: 669, sales: 422, purchases: 247, items: 321, parties: 75, storageMb: 41, device: 'Android 12, v2.3.2' },
  ],
  sync: [
    { id: 1, tenant: 'Verma Fabrics', device: 'Redmi Note 11', error: 'Invalid payload', records: '3 invoices', at: ago(10), resolved: false },
    { id: 2, tenant: 'Gupta Electronics', device: 'Samsung A14', error: 'Timeout', records: '12 items', at: ago(60), resolved: false },
    { id: 3, tenant: 'Rana Medical', device: 'Vivo Y20', error: 'Version mismatch', records: '1 party', at: ago(180), resolved: false },
  ],
  notifications: [
    { id: 1, title: 'Version 2.3.2 is live', segment: 'All users', sent: 1284, delivered: '97%', opened: '31%' },
    { id: 2, title: 'We miss you', segment: 'Inactive 30+ days', sent: 234, delivered: '100%', opened: '62%' },
  ],
  tickets: [
    { id: 211, tenant: 'Sharma Traders', subject: 'Invoice PDF not opening', status: 'OPEN',
      thread: [{ me: false, text: 'PDF share karte time app band ho jata hai.' }, { me: true, text: 'Please update to v2.3.2. The fix is in it.', short: 'Please update to v2.3.2.' }] },
    { id: 210, tenant: 'Rana Medical', subject: 'OTP not received', status: 'OPEN', thread: [{ me: false, text: 'Login OTP nahi aa raha.' }] },
    { id: 209, tenant: 'Gupta Electronics', subject: 'Barcode size issue', status: 'SOLVED', thread: [{ me: false, text: 'Label size chhota aa raha hai.' }, { me: true, text: 'Settings mein label size 50x25 chuniye.' }] },
  ],
  deletions: [
    { id: 112, business: 'Rana Medical', phone: '9712345902', tenantId: 3, source: 'WEB', at: at(10, 2), status: 'PENDING' },
    { id: 111, business: 'Test Traders', phone: '9185698118', source: 'APP', at: at(10, 1), status: 'PENDING' },
    { id: 110, business: 'Mehta Stores', phone: '9878945774', source: 'APP', at: at(9, 28), status: 'COMPLETED' },
  ],
  policies: [
    { id: 1, doc: 'Privacy policy', version: 'v1.3', at: at(10, 1), accepted: '96%' },
    { id: 2, doc: 'Terms of service', version: 'v1.2', at: at(9, 15), accepted: '94%' },
  ],
  exports: [
    { id: 31, tenant: 'Sharma Traders', at: at(10, 2), status: 'READY' },
    { id: 30, tenant: 'Gupta Electronics', at: at(9, 30), status: 'PREPARING' },
  ],
  config: { latest: '2.3.2', min: '2.2.0', forceUpdate: true, maintenance: false, maintenanceMsg: 'We will be back shortly.',
    flags: { barcode: true, whatsapp: true, multiUser: false, newReports: false } },
  demo: { business: 'Joyn Demo Traders', phone: '9000015923', otp: '••••••', sample: true, fixedOtp: true },
  audit: [
    { id: 4, at: at(10, 2, 18, 40), admin: 'admin@joyn.in', action: 'Blocked business', target: 'Verma Fabrics', ip: '103.•••.12' },
    { id: 3, at: at(10, 2, 17, 12), admin: 'admin@joyn.in', action: 'Replied to ticket', target: 'TK-211', ip: '49.•••.88' },
    { id: 2, at: at(10, 2, 15, 5), admin: 'admin@joyn.in', action: 'Updated feature flag', target: 'Barcode and QR', ip: '103.•••.12' },
    { id: 1, at: at(10, 1, 11, 20), admin: 'admin@joyn.in', action: 'Reset device', target: 'Gupta Electronics', ip: '49.•••.88' },
  ],
}
