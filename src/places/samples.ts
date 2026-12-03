import { LINCOLNSHIRE, SITE } from '../content/site';
import type { Place } from './index';

// Sample listings for the demo. Names, street addresses and listing coordinates are fictional.

export type SamplePlace = Omit<Place, 'distanceMiles'> & { at: [number, number] };

export const ZIP_CENTERS: Record<string, { name: string; center: [number, number] }> = {
  [LINCOLNSHIRE.zip]: { name: `${LINCOLNSHIRE.city}, ${LINCOLNSHIRE.state}`, center: [42.1959, -87.9244] },
  '60061': { name: 'Vernon Hills, IL', center: [42.2334, -87.9605] },
  '60015': { name: 'Deerfield, IL', center: [42.1712, -87.8917] },
  '60048': { name: 'Libertyville, IL', center: [42.2809, -87.9533] },
  '60089': { name: 'Buffalo Grove, IL', center: [42.1674, -87.9608] },
  '60062': { name: 'Northbrook, IL', center: [42.1254, -87.8465] },
  '60045': { name: 'Lake Forest, IL', center: [42.2374, -87.8743] },
  '60047': { name: 'Lake Zurich, IL', center: [42.2016, -88.0463] },
};

let i = 0;
const place = (category: Place['category'], name: string, address: string, hours: string, at: [number, number], specialty?: string): SamplePlace => ({
  id: `pl-${++i}`,
  category,
  name,
  address,
  phone: SITE.phone,
  hours,
  at,
  specialty,
});

export const SAMPLE_PLACES: SamplePlace[] = [
  place('pharmacy', 'Harbor Street Pharmacy', '118 Harbor Street, Lincolnshire, IL 60069', 'Mon to Sat 8 am to 8 pm, Sun 10 am to 4 pm', [42.1965, -87.9226]),
  place('pharmacy', 'Lakeside General Outpatient Pharmacy', '2200 Harbor View Road, Lincolnshire, IL 60069', 'Every day 7 am to 10 pm', [42.1981, -87.9271]),
  place('pharmacy', 'Prairie Grove Family Pharmacy', '5240 Prairie Grove Lane, Vernon Hills, IL 60061', 'Mon to Fri 9 am to 7 pm, Sat 9 am to 2 pm', [42.2311, -87.9628]),
  place('pharmacy', 'Bluff Street Drug and Compounding', '402 Bluff Street, Deerfield, IL 60015', 'Mon to Fri 8:30 am to 6 pm', [42.1793, -87.8900]),
  place('pharmacy', 'Willow Bend Pharmacy', '9810 Willow Bend Drive, Buffalo Grove, IL 60089', 'Mon to Sat 9 am to 6 pm', [42.1671, -87.9619]),
  place('pharmacy', 'Lake Zurich Apothecary', '14 North Elm Street, Lake Zurich, IL 60047', 'Mon to Fri 9 am to 5:30 pm', [42.2017, -88.0469]),
  place('pharmacy', 'Libertyville Community Pharmacy', '1650 Meadow Ridge Road, Libertyville, IL 60048', 'Open 24 hours', [42.2709, -87.9468]),
  place('pharmacy', 'Meadow Lane Rx', '29 Meadow Lane, Northbrook, IL 60062', 'Mon to Sat 9 am to 7 pm', [42.1257, -87.8469]),

  place('hospital', 'Lakeside General Hospital', '2200 Harbor View Road, Lincolnshire, IL 60069', 'Emergency department open 24 hours', [42.1981, -87.9271]),
  place('hospital', 'Lakeside Urgent Care, Northside', '815 Maple Ridge Avenue, Lincolnshire, IL 60069', 'Every day 8 am to 9 pm', [42.2039, -87.9217]),
  place('hospital', 'Lakeshore Regional Medical Center', '1200 Lakeshore Drive, Deerfield, IL 60015', 'Emergency department open 24 hours', [42.1687, -87.8954]),
  place('hospital', 'Libertyville Community Hospital', '700 Oak Grove Road, Libertyville, IL 60048', 'Emergency department open 24 hours', [42.2805, -87.9479]),
  place('hospital', 'Prairie Grove Urgent Care', '3100 Prairie View Road, Vernon Hills, IL 60061', 'Every day 9 am to 7 pm', [42.2367, -87.9547]),

  place('doctor', 'Lakeside General Internal Medicine', '2200 Harbor View Road, Suite 310, Lincolnshire, IL 60069', 'Mon to Fri 8 am to 5 pm', [42.1981, -87.9271], 'Internal medicine'),
  place('doctor', 'Northside Family Medicine', '815 Maple Ridge Avenue, Lincolnshire, IL 60069', 'Mon to Fri 8 am to 6 pm, Sat 9 am to noon', [42.2039, -87.9217], 'Family medicine'),
  place('doctor', 'Harbor Point Family Health', '41 Prairie Grove Lane, Vernon Hills, IL 60061', 'Mon to Fri 7:30 am to 5 pm', [42.2337, -87.9614], 'Family medicine'),
  place('doctor', 'Prairie Pediatrics', '226 Prairie Lane, Buffalo Grove, IL 60089', 'Mon to Fri 8 am to 5 pm', [42.1652, -87.9645], 'Pediatrics'),
  place('doctor', 'Lakeside Children’s Clinic', '90 Orchard Lane, Lincolnshire, IL 60069', 'Mon to Fri 8 am to 4:30 pm', [42.1946, -87.9206], 'Pediatrics'),
  place('doctor', 'Heart and Vascular Center at Lakeside General', '2200 Harbor View Road, 4th floor, Lincolnshire, IL 60069', 'Mon to Fri 8 am to 4:30 pm', [42.1981, -87.9271], 'Cardiology'),
  place('doctor', 'Deerfield Cardiology Associates', '1310 Lakeshore Drive, Deerfield, IL 60015', 'Mon to Fri 8 am to 5 pm', [42.1678, -87.8957], 'Cardiology'),
  place('doctor', 'Lakeshore Skin and Dermatology', '3870 Timber Ridge Road, Deerfield, IL 60015', 'Mon to Thu 8 am to 5 pm, Fri 8 am to noon', [42.1598, -87.8845], 'Dermatology'),
  place('doctor', 'Lakeside Orthopedics and Sports Medicine', '2200 Harbor View Road, Building B, Lincolnshire, IL 60069', 'Mon to Fri 7:30 am to 5 pm', [42.1983, -87.9265], 'Orthopedics'),
  place('doctor', 'Lakeshore Foot and Ankle', '5100 Willow Lane, Vernon Hills, IL 60061', 'Mon to Fri 8 am to 4 pm', [42.2279, -87.9544], 'Podiatry'),
  place('doctor', 'Prairie Women’s Health', '4400 Prairie Grove Lane, Vernon Hills, IL 60061', 'Mon to Fri 8 am to 5 pm', [42.2356, -87.9658], 'Obstetrics and gynecology'),
  place('doctor', 'Northside Dental Clinic', '815 Maple Ridge Avenue, Room 4, Lincolnshire, IL 60069', 'Mon to Fri 7 am to 4 pm', [42.2039, -87.9217], 'Dentistry'),
  place('doctor', 'Lake Zurich Family Dentistry', '7 Ash Street, Lake Zurich, IL 60047', 'Tue to Sat 8 am to 4 pm', [42.2011, -88.0457], 'Dentistry'),
  place('doctor', 'Lakeside Behavioral Health', '2240 Harbor View Road, Lincolnshire, IL 60069', 'Mon to Fri 8 am to 7 pm', [42.1985, -87.9281], 'Mental health'),
  place('doctor', 'Harbor Counseling Collective', '310 State Street, Deerfield, IL 60015', 'Mon to Sat by appointment', [42.1789, -87.8904], 'Mental health'),
  place('doctor', 'Lakeshore Eye Center', '2905 Meadow Ridge Avenue, Deerfield, IL 60015', 'Mon to Fri 8 am to 5 pm', [42.1649, -87.8862], 'Eye care'),
  place('doctor', 'Lakeside Rehabilitation and Physical Therapy', '2200 Harbor View Road, Building B, lower level, Lincolnshire, IL 60069', 'Mon to Fri 7 am to 7 pm', [42.1983, -87.9265], 'Physical therapy'),
  place('doctor', 'Buffalo Grove Physical Therapy', '4380 Willow Grove Road, Buffalo Grove, IL 60089', 'Mon to Thu 7 am to 6 pm', [42.1683, -87.9586], 'Physical therapy'),
];
