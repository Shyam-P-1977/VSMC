const vehicle = { Vehicle_ID: 1, Registration_Number: 'MH12AB1234', Make: 'Tata', Model: 'Nexon', Year: 2023, Fuel_Type: 'Petrol', Color: 'Graphite' };
const advisor = { Mechanic_ID: 1, Name: 'Neel Patil', Specialization: 'Diagnostics', Is_Available: true, Is_Active: true };
const center = { id: 1, name: 'VSCMS Central Workshop', center_code: 'CTR-0001', city: 'Pune', area: 'Koregaon Park', state: 'Maharashtra', address: '42 North Main Road', working_hours: '09:00 – 18:00', working_days: 'Monday – Saturday', approval_status: 'Approved', is_active: true, avg_rating: 4.8, phone: '9876543210', distance_km: 2.4, latitude: 18.53, longitude: 73.89 };
const slot = { Slot_ID: 1, Date: '2026-12-03', Start_Time: '09:00', End_Time: '10:00', Capacity: 3, Booked_Count: 1, Available: 2 };
const service = { Service_ID: 1, service_id: 1, id: 1, name: 'General service', Name: 'General service', Price: 1499, price: 1499, Base_Price: 1499, is_active: true };
const booking = {
  Request_ID: 42, Status: 'Assigned', Urgency: 'Routine', Created_At: '2026-12-01T09:00:00',
  Problem_Description: 'Intermittent vibration while braking.', Problem_Categories: ['Brakes'],
  vehicle, Vehicle: vehicle, customer: { Name: 'Aarav Sharma', Email: 'preview@example.com' },
  mechanic: advisor, slot, center, center_id: 1, history: [{ History_ID: 1, Status: 'Accepted', Timestamp: '2026-12-01T09:00:00', Note: 'Appointment confirmed' }],
  service_items: [], parts_used: [], labour_entries: [], attachments: [],
};
const part = { Part_ID: 1, Name: 'Front brake pads', sku: 'BRK-101', category: 'Brakes', unit: 'set', Price: 1500, Quantity_In_Stock: 3, Min_Threshold: 5, is_active: true };
const invoice = { Invoice_ID: 12, Invoice_Number: 'INV-2026-0012', Total_Amount: 1768.82, Created_At: '2026-12-01T09:00:00', Status: 'Paid', Request_ID: 42 };
const summary = { total_bookings: 24, total_revenue: 18590, pending_requests: 3, jobs_in_progress: 5, low_stock_count: 1, total_customers: 16 };

export function userFor(role) {
  return { User_ID: 1, Name: { customer: 'Aarav Sharma', center: 'Riya Mehta', mechanic: 'Neel Patil', platform_admin: 'Anika Rao' }[role], Email: 'preview@example.com', Contact: '9876543210', Role: role, City: 'Pune', Area: 'Koregaon Park', State: 'Maharashtra', Latitude: 18.53, Longitude: 73.89, Center_Code: role === 'center' ? center.center_code : undefined };
}

export function fixtureFor(url, role) {
  const pathname = new URL(url).pathname.replace('/api', '');
  const user = userFor(role);
  const receipt = { receipt_id: 'REC-00012', payment_id: 12, transaction_id: 'TXN-00042', invoice_number: invoice.Invoice_Number, amount_paid: 1768.82, payment_method: 'UPI', status: 'PAID', items: [], customer: { name: user.Name }, center, vehicle: { make: 'Tata', model: 'Nexon', registration_number: 'MH12AB1234' }, totals: { total: 1768.82 } };
  const response = {
    '/auth/me': { user },
    '/notifications': { unread_count: 1, notifications: [{ Notification_ID: 1, Message: 'Appointment #42 was confirmed.', Is_Read: false, Created_At: '2026-12-01T09:00:00' }] },
    '/locations/cities': { cities: ['Pune', 'Mumbai'] },
    '/locations/areas': { areas: [{ name: 'Koregaon Park', lat: 18.53, lng: 73.89 }] },
    '/centers': { centers: [center] },
    '/centers/1': { center, services: [service] },
    '/centers/1/slots': { slots: [slot] },
    '/centers/1/slots/check': { available: true, slot },
    '/center/profile': { center },
    '/center/services': { services: [service] },
    '/center/slots': { slots: [slot] },
    '/center/reports/summary': { stats: summary, pending_requests: [booking] },
    '/services': { services: [service] },
    '/vehicles': { vehicles: [vehicle] },
    '/requests': { requests: [booking] },
    '/requests/42': { request: booking },
    '/parts': { parts: [part] },
    '/parts/summary': { summary: { total_parts: 1, low_stock_count: 1, total_value: 4500 } },
    '/parts/low-stock': { parts: [part] },
    '/admin/dashboard': { stats: summary, pending_list: [booking], low_stock: [part] },
    '/admin/customers': { customers: [user] },
    '/admin/mechanics': { mechanics: [advisor] },
    '/admin/mechanics/available': { mechanics: [advisor] },
    '/admin/contact-messages': { messages: [] },
    '/invoices': { invoices: [invoice] },
    '/receipts': { receipts: [receipt] },
    '/platform/stats': { stats: { total_centers: 2, pending_centers: 1, approved_centers: 1, total_customers: 16, total_bookings: 24 } },
    '/platform/centers': { centers: [center, { ...center, id: 2, name: 'Bandra Auto Care', city: 'Mumbai', approval_status: 'Pending', center_code: 'CTR-0002' }] },
    '/platform/customers': { customers: [] },
    '/platform/bookings': { bookings: [booking] },
  };
  if (pathname.startsWith('/payments/') && pathname.endsWith('/receipt')) return { receipt };
  return response[pathname] ?? {};
}
