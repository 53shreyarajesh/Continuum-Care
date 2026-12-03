import type { Place } from './index';

// Sample listings for the demo. Names, addresses and phone numbers are made up.

export type SamplePlace = Omit<Place, 'distanceMiles'> & { at: [number, number] };

export const ZIP_CENTERS: Record<string, { name: string; center: [number, number] }> = {
  '49116': { name: 'Lakeside, MI', center: [41.8459, -86.6648] },
  '49127': { name: 'Stevensville, MI', center: [42.0145, -86.5195] },
  '49085': { name: 'St. Joseph, MI', center: [42.0939, -86.4842] },
  '49022': { name: 'Benton Harbor, MI', center: [42.1167, -86.4542] },
  '49106': { name: 'Bridgman, MI', center: [41.9431, -86.5567] },
  '49117': { name: 'New Buffalo, MI', center: [41.7939, -86.7439] },
  '49125': { name: 'Sawyer, MI', center: [41.8834, -86.5937] },
  '49128': { name: 'Three Oaks, MI', center: [41.7987, -86.6106] },
};

let i = 0;
const place = (category: Place['category'], name: string, address: string, phone: string, hours: string, at: [number, number], specialty?: string): SamplePlace => ({
  id: `pl-${++i}`,
  category,
  name,
  address,
  phone,
  hours,
  at,
  specialty,
});

export const SAMPLE_PLACES: SamplePlace[] = [
  place('pharmacy', 'Harbor Street Pharmacy', '118 Harbor Street, Lakeside, MI 49116', '(269) 555-0110', 'Mon to Sat 8 am to 8 pm, Sun 10 am to 4 pm', [41.8471, -86.6611]),
  place('pharmacy', 'Lakeside General Outpatient Pharmacy', '2200 Harbor View Road, Lakeside, MI 49116', '(269) 555-0145', 'Every day 7 am to 10 pm', [41.8502, -86.6702]),
  place('pharmacy', 'Dunes Family Pharmacy', '5240 Red Arrow Highway, Stevensville, MI 49127', '(269) 555-0113', 'Mon to Fri 9 am to 7 pm, Sat 9 am to 2 pm', [42.0098, -86.5241]),
  place('pharmacy', 'Bluff Street Drug and Compounding', '402 Bluff Street, St. Joseph, MI 49085', '(269) 555-0114', 'Mon to Fri 8:30 am to 6 pm', [42.1102, -86.4808]),
  place('pharmacy', 'Red Arrow Pharmacy', '9810 Red Arrow Highway, Bridgman, MI 49106', '(269) 555-0115', 'Mon to Sat 9 am to 6 pm', [41.9426, -86.5589]),
  place('pharmacy', 'Three Oaks Apothecary', '14 North Elm Street, Three Oaks, MI 49128', '(269) 555-0116', 'Mon to Fri 9 am to 5:30 pm', [41.7989, -86.6118]),
  place('pharmacy', 'Pipestone Community Pharmacy', '1650 Pipestone Road, Benton Harbor, MI 49022', '(269) 555-0117', 'Open 24 hours', [42.0968, -86.4412]),
  place('pharmacy', 'Whittaker Street Rx', '29 Whittaker Street, New Buffalo, MI 49117', '(269) 555-0120', 'Mon to Sat 9 am to 7 pm', [41.7944, -86.7447]),

  place('hospital', 'Lakeside General Hospital', '2200 Harbor View Road, Lakeside, MI 49116', '(269) 555-0140', 'Emergency department open 24 hours', [41.8502, -86.6702]),
  place('hospital', 'Lakeside Urgent Care, Northside', '815 Maple Ridge Avenue, Lakeside, MI 49116', '(269) 555-0168', 'Every day 8 am to 9 pm', [41.8618, -86.6594]),
  place('hospital', 'Lakeshore Regional Medical Center', '1200 Lakeshore Drive, St. Joseph, MI 49085', '(269) 555-0121', 'Emergency department open 24 hours', [42.0889, -86.4917]),
  place('hospital', 'Benton Harbor Community Hospital', '700 Territorial Road, Benton Harbor, MI 49022', '(269) 555-0122', 'Emergency department open 24 hours', [42.1158, -86.4434]),
  place('hospital', 'Dunes Urgent Care', '3100 John Beers Road, Stevensville, MI 49127', '(269) 555-0123', 'Every day 9 am to 7 pm', [42.0211, -86.5079]),

  place('doctor', 'Lakeside General Internal Medicine', '2200 Harbor View Road, Suite 310, Lakeside, MI 49116', '(269) 555-0143', 'Mon to Fri 8 am to 5 pm', [41.8502, -86.6702], 'Internal medicine'),
  place('doctor', 'Northside Family Medicine', '815 Maple Ridge Avenue, Lakeside, MI 49116', '(269) 555-0167', 'Mon to Fri 8 am to 6 pm, Sat 9 am to noon', [41.8618, -86.6594], 'Family medicine'),
  place('doctor', 'Harbor Point Family Health', '41 Dune Street, Stevensville, MI 49127', '(269) 555-0183', 'Mon to Fri 7:30 am to 5 pm', [42.0151, -86.5213], 'Family medicine'),
  place('doctor', 'Little Dunes Pediatrics', '226 Shore Acres Road, Bridgman, MI 49106', '(269) 555-0126', 'Mon to Fri 8 am to 5 pm', [41.9387, -86.5641], 'Pediatrics'),
  place('doctor', 'Lakeside Children’s Clinic', '90 Orchard Lane, Lakeside, MI 49116', '(269) 555-0127', 'Mon to Fri 8 am to 4:30 pm', [41.8433, -86.6571], 'Pediatrics'),
  place('doctor', 'Heart and Vascular Center at Lakeside General', '2200 Harbor View Road, 4th floor, Lakeside, MI 49116', '(269) 555-0148', 'Mon to Fri 8 am to 4:30 pm', [41.8502, -86.6702], 'Cardiology'),
  place('doctor', 'St. Joseph Cardiology Associates', '1310 Lakeshore Drive, St. Joseph, MI 49085', '(269) 555-0128', 'Mon to Fri 8 am to 5 pm', [42.0871, -86.4922], 'Cardiology'),
  place('doctor', 'Lakeshore Skin and Dermatology', '3870 Niles Road, St. Joseph, MI 49085', '(269) 555-0130', 'Mon to Thu 8 am to 5 pm, Fri 8 am to noon', [42.0711, -86.4699], 'Dermatology'),
  place('doctor', 'Lakeside Orthopedics and Sports Medicine', '2200 Harbor View Road, Building B, Lakeside, MI 49116', '(269) 555-0150', 'Mon to Fri 7:30 am to 5 pm', [41.8507, -86.6689], 'Orthopedics'),
  place('doctor', 'Lakeshore Foot and Ankle', '5100 Cleveland Avenue, Stevensville, MI 49127', '(269) 555-0129', 'Mon to Fri 8 am to 4 pm', [42.0035, -86.5072], 'Podiatry'),
  place('doctor', 'Dunes Women’s Health', '4400 Red Arrow Highway, Stevensville, MI 49127', '(269) 555-0133', 'Mon to Fri 8 am to 5 pm', [42.0189, -86.5302], 'Obstetrics and gynecology'),
  place('doctor', 'Northside Dental Clinic', '815 Maple Ridge Avenue, Room 4, Lakeside, MI 49116', '(269) 555-0169', 'Mon to Fri 7 am to 4 pm', [41.8618, -86.6594], 'Dentistry'),
  place('doctor', 'Three Oaks Family Dentistry', '7 Ash Street, Three Oaks, MI 49128', '(269) 555-0134', 'Tue to Sat 8 am to 4 pm', [41.7978, -86.6094], 'Dentistry'),
  place('doctor', 'Lakeside Behavioral Health', '2240 Harbor View Road, Lakeside, MI 49116', '(269) 555-0153', 'Mon to Fri 8 am to 7 pm', [41.8511, -86.6721], 'Mental health'),
  place('doctor', 'Harbor Counseling Collective', '310 State Street, St. Joseph, MI 49085', '(269) 555-0135', 'Mon to Sat by appointment', [42.1093, -86.4816], 'Mental health'),
  place('doctor', 'Lakeshore Eye Center', '2905 Niles Avenue, St. Joseph, MI 49085', '(269) 555-0138', 'Mon to Fri 8 am to 5 pm', [42.0812, -86.4733], 'Eye care'),
  place('doctor', 'Lakeside Rehabilitation and Physical Therapy', '2200 Harbor View Road, Building B, lower level, Lakeside, MI 49116', '(269) 555-0158', 'Mon to Fri 7 am to 7 pm', [41.8507, -86.6689], 'Physical therapy'),
  place('doctor', 'Bridgman Physical Therapy', '4380 Lake Street, Bridgman, MI 49106', '(269) 555-0139', 'Mon to Thu 7 am to 6 pm', [41.9449, -86.5523], 'Physical therapy'),
];
