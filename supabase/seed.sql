-- ============================================================================
-- Deoghar Chamber of Commerce & Industries (DCCI)
-- Seed Data for Local Development & Initial Deployment
-- ============================================================================

insert into public.site_settings (key, value) values
  ('hero_headline', '"Voice of Trade, Commerce & Industry in Deoghar"'::jsonb),
  ('hero_subheadline', '"Empowering entrepreneurs, safeguarding merchant interests, and driving industrial & commercial growth across Baba Baidyanath Dham and Santhal Pargana."'::jsonb),
  ('official_phone', '"+91 94311 00199 / 06432-232199"'::jsonb),
  ('official_email', '"office@deogharchamber.org"'::jsonb),
  ('office_hours', '"Mon – Sat: 10:30 AM – 6:30 PM (Sunday Closed)"'::jsonb),
  ('announcement_banner', '"Annual Membership Renewal Open for FY 2026–27 | GST & Municipal Trade License Helpdesk every Wednesday 3:00 PM – 5:30 PM at Chamber Bhawan."'::jsonb),
  ('address', '"Bum Bum Baba Kutia Road, House of Advocate Vijay Shanker Jha, Deoghar – 814112, Jharkhand"'::jsonb),
  ('affiliation_no', '"DAF-99"'::jsonb),
  ('affiliation_body', '"Affiliated to Federation of Jharkhand Chamber of Commerce & Industries (FJCCI), Ranchi"'::jsonb)
on conflict (key) do update set value = excluded.value, updated_at = now();

insert into public.leadership (name, role, message, photo_url, display_order)
select * from (values
  (
    'Shri Rameshwar Prasad Barnwal',
    'President',
    'Deoghar is witnessing unprecedented commercial transformation fueled by pilgrimage tourism, AIIMS, airport connectivity, and MSME entrepreneurship. DCCI remains steadfast in representing every trader, retailer, hotelier, and industrialist before state and central authorities.',
    null::text,
    1
  ),
  (
    'Shri Vivek Kumar Keshri',
    'General Secretary',
    'Through transparent digital records, timely regulatory advisories, and structured dialogue with FJCCI Ranchi and district administration, our Secretariat ensures swift redressal of trade grievances and seamless member services.',
    null::text,
    2
  ),
  (
    'Shri Sanjay Kumar Tibrewal',
    'Treasurer',
    'Financial discipline and accountability form the bedrock of DCCI. We are upgrading our Chamber infrastructure and member welfare initiatives while keeping annual subscription processes simple and accessible for every business.',
    null::text,
    3
  )
) as v(name, role, message, photo_url, display_order)
where not exists (select 1 from public.leadership);

insert into public.notices (title, description, category, language, pdf_url, published_date, is_pinned)
select * from (values
  (
    'Annual General Meeting (AGM) & Membership Renewal Notice FY 2026–27',
    'All Life, General, Corporate, Patron, and Affiliated members are hereby notified that annual subscription renewal for FY 2026–27 is open. Kindly clear dues before 31st March to retain voting rights.',
    'Notice',
    'en',
    '/api/sample-pdf?doc=agm-renewal-2026',
    '2026-12-10'::date,
    true
  ),
  (
    'देवघर व्यापार एवं उद्योग हित में नगर निगम ट्रेड लाइसेंस शुल्क सरलीकरण हेतु ज्ञापन',
    'देवघर चैम्बर ऑफ कॉमर्स एंड इंडस्ट्रीज द्वारा माननीय नगर आयुक्त एवं जिला प्रशासन को शहरी क्षेत्र के खुदरा व्यापारियों के ट्रेड लाइसेंस नवीनीकरण एवं होल्डिंग टैक्स विसंगतियों के समाधान हेतु विस्तृत ज्ञापन सौंपा गया।',
    'Memorandum',
    'hi',
    '/api/sample-pdf?doc=trade-license-memorandum',
    '2026-12-04'::date,
    true
  ),
  (
    'Joint Representation to JBVNL Regarding Uninterrupted Commercial Power Supply',
    'Formal letter submitted to the Superintending Engineer, JBVNL Deoghar Circle requesting dedicated feeder maintenance ahead of peak commercial and Shravani Mela season.',
    'Letter',
    'en',
    '/api/sample-pdf?doc=jbvnl-power-representation',
    '2026-11-22'::date,
    false
  ),
  (
    'जीएसटी अनुपालन एवं इनपुट टैक्स क्रेडिट (ITC) कार्यशाला सूचना',
    'देवघर चैम्बर भवन में आगामी शनिवार को वाणिज्य कर विभाग एवं चार्टर्ड अकाउंटेंट्स के सहयोग से जीएसटी रिटर्न व ई-वे बिल पर निःशुल्क जागरूकता कार्यशाला का आयोजन किया जा रहा है।',
    'Event',
    'hi',
    '/api/sample-pdf?doc=gst-workshop-hi',
    '2026-11-15'::date,
    false
  ),
  (
    'DCCI Executive Committee Election Result Declaration (Term 2025–2027)',
    'Official certified notification of elected office bearers and executive committee members declared by the Election Officer at Chamber Office, Deoghar.',
    'Result',
    'en',
    '/api/sample-pdf?doc=election-result-2025-27',
    '2026-10-08'::date,
    false
  )
) as v(title, description, category, language, pdf_url, published_date, is_pinned)
where not exists (select 1 from public.notices);

insert into public.members (serial_no, name, firm_name, mobile, category, annual_fee_paid, joined_year)
select * from (values
  (1, 'Smt. Swati Suman', 'Pinakgen Apex Private Limited', '7992357352', 'General', true, 2024),
  (2, 'Sri Aanand Sah', 'Guru Prasad Sri Ramjeevan Sah', '9431188564', 'General', false, 2024),
  (3, 'Sri Abhishek Kumar Bharti', 'Baidynath Santary Emporium', '9431783391', 'General', true, 2024),
  (4, 'Sri Akhilesh Kumar Burnwal', 'Baidyanath Trading', '8271898785', 'General', true, 2024),
  (5, 'Sri Alok Agrwal', 'Tax Consultant', '7870938910', 'General', true, 2024),
  (6, 'Dr. Amit Keshri', 'Doctor', '9798135859', 'General', false, 2024),
  (7, 'Sri Anand Prakash', 'Drug House', '7004862822', 'General', true, 2024),
  (8, 'Sri Anup Kumar Singh', 'Shair Trading', '7362877778', 'General', true, 2024),
  (9, 'Sri Arjun Agrwal', 'Baba Baidynath Allo Bhandar', '9431132932', 'General', true, 2024),
  (10, 'Sri Arpit Modi', 'Trading', '8084880420', 'General', true, 2024),
  (11, 'Sri Ashok Kumar Shraff', 'Shakambari Traders', '8789741025', 'General', true, 2024),
  (12, 'Sri Ashok Sharma (Daima)', 'Advocet', '8051171301', 'General', true, 2024),
  (13, 'Sri Asish Kumar', 'Swami Ply', '7991133962', 'General', false, 2024),
  (14, 'Sri Atul Brahma', 'Aryubadik', '9199733427', 'General', true, 2024),
  (15, 'Sri Bikash Burnwal', 'P V C Bag Industries', '7033294591', 'General', true, 2024),
  (16, 'Sri Bikash Kumar Kejriwal', 'Maa Ambey Automobile', '8935970444', 'General', false, 2024),
  (17, 'Sri Bimal Newar', 'Newar Shop Fectory', '9431132480', 'General', true, 2024),
  (18, 'Sri Binod Kumar Gutgutia', 'Shyam Medical', '7004880885', 'General', true, 2024),
  (19, 'Sri Binod Newar', 'Newar Shop Fectory', '9431176992', 'General', false, 2024),
  (20, 'Sri Deepak Kr Bajaj', 'Aanchal', '9955921002', 'General', true, 2024),
  (21, 'Sri Deepak Kumar Raut', 'Anusthan Agro and Consultancy', '8757100328', 'General', false, 2024),
  (22, 'Sri Dilip Kumar Singh', 'Hotel Manorma Inn', '9955726215', 'General', true, 2024),
  (23, 'sri Dinesh Kumar Gupta', 'Tent House', '9431150521', 'General', false, 2024),
  (24, 'Sri Dinesh Kumar Poddar', 'Tirupati Enterprises', '9431158150', 'General', true, 2024),
  (25, 'Sri Hardik Khaitan', 'M/S Jupiter Trading Company', '7739132599', 'General', true, 2024),
  (26, 'Sri Hari Kishor Pd Burnwal', 'Baba Marbels', '9431369234', 'General', true, 2024),
  (27, 'Sri Jayprakash Keshri', 'Ganga and Company (Ghunghat Sindur)', '8757692500', 'General', true, 2024),
  (28, 'Sri Jeevan Prakash', 'Hotel Relax', '9431163612', 'General', false, 2024),
  (29, 'Sri Kamdeo Mandal', 'Satsangi Industri', '7004823649', 'General', true, 2024),
  (30, 'Sri Kameshwar Choudhary', 'Choudhary Agency', '9955599356', 'General', true, 2024),
  (31, 'Sri Keshav Chokhani', 'Hotel Lakhdatar', '9051150253', 'General', true, 2024),
  (32, 'Sri Krishnadeo Choudhary', 'Vikromatic Steel Pvt Ltd', '9431158078', 'General', false, 2024),
  (33, 'Sri Mahesh Kumar Burnwal', 'Maa Gyatri Printer', '8709682060', 'General', true, 2024),
  (34, 'Sri Manish Gupta', 'Nandi Bhawan', '9431132104', 'General', true, 2024),
  (35, 'Sri Manish Kumar Gupta', 'S K Infotech', '7004939944', 'General', false, 2024),
  (36, 'Sri Manish Kumar Khemka', 'Maa Jagdamba Tractors', '6200673049', 'General', true, 2024),
  (37, 'Sri Manish Sharma', 'Baidynath Grain Foods', '9430725538', 'General', true, 2024),
  (38, 'Sri Mithlesh Kumar', 'Pikasha', '9931085775', 'General', false, 2024),
  (39, 'Sri Nitesh Lakhmania', 'Contractor', '7488393613', 'General', false, 2024),
  (40, 'Sri Pankaj Bhalotia', 'Sri Sai Udyog', '9534024339', 'General', true, 2024),
  (41, 'Sri Pankaj Modi', 'Modi & Comp', '8210504040', 'General', true, 2024),
  (42, 'Sri Pankaj Sultania', 'Chartered Accountant', '9470928659', 'General', false, 2024),
  (43, 'Sri Pawan Kumar', 'Pawan Decorator', '9431176488', 'General', true, 2024),
  (44, 'Sri Pawan Kumar Keshri', 'Maa Tara Ispat', '9709149703', 'General', true, 2024),
  (45, 'Sri Pramod Kumar', 'Shivam Enterprises', '9431137940', 'General', true, 2024),
  (46, 'Sri Pramod Kumar Choudhary', '', '7979916630', 'General', false, 2024),
  (47, 'Sri Prashant Kejriwal', 'Prakash Electric', '9431951066', 'General', true, 2024),
  (48, 'Sri Praveen Singhania', 'Sri Balajee', '6201047677', 'General', false, 2024),
  (49, 'Sri Raj Kishor Choudhary', 'Choudhary Rice Mill', '9471715595', 'General', true, 2024),
  (50, 'Sri Rajeev Mundra', 'Sri Guru Agro Tec Pvt Ltd (Rice Mill)', '9430300000', 'General', true, 2024),
  (51, 'Sri Rajesh Agrwal', 'Empire Transport', '3431132079', 'General', false, 2024),
  (52, 'Sri Rajesh Mishra', 'B M Industries', '7033294592', 'General', false, 2024),
  (53, 'Sri Rajesh Pansari', 'Jay Laxmi Traders', '9007912595', 'General', true, 2024),
  (54, 'Sri Rajesh Tibriwal', 'Sugar Marchent', '9431158201', 'General', false, 2024),
  (55, 'Sri Rajiv Kumar Tekriwal', 'M P Mining', '8340251338', 'General', true, 2024),
  (56, 'Sri Rajkishor Gupta', 'Hotel Anjali', '9162503327', 'General', true, 2024),
  (57, 'Sri Rajkumar Burnwal', 'Mobile Care', '9431547948', 'General', false, 2024),
  (58, 'Sri Ramesh Kumar', 'Sidhi Marbels', '9955088861', 'General', false, 2024),
  (59, 'Sri Ramesh Sharma', 'Swastic Ply', '9199733936', 'General', true, 2024),
  (60, 'Sri Ranjeet Kumar Burnwal', 'Tiles Hut', '9431188591', 'General', true, 2024),
  (61, 'Sri Ravi Kumar Keshri', 'New Grand Hotel', '7903914963', 'General', true, 2024),
  (62, 'Sri Ravi Shankar Keshri', 'Keshri Plywood Center', '9631755411', 'General', true, 2024),
  (63, 'Sri Rawin Kumar', 'Swami Tiles & Décor', '7004499407', 'General', false, 2024),
  (64, 'Sri Rohit Sultania', 'Ply Center', '9155547379', 'General', true, 2024),
  (65, 'Sri Roshan Shraff', 'Beauty Centre', '7004114860', 'General', true, 2024),
  (66, 'Sri Sachin Sultania', 'Hotel Kiran Inn', '9708504159', 'General', true, 2024),
  (67, 'Sri Sandeep Barnwal', 'Swami Tiles & Décor', '7488133004', 'General', true, 2024),
  (68, 'Sri Sandeep Chand Bhalotia', 'Sandeep Khad Bhandar', '', 'General', true, 2024),
  (69, 'Sri Sanjay Kumar Burnwal', 'Maa Gayatri Printer', '7050756666', 'General', true, 2024),
  (70, 'Sri Sanjay Kumar Singhania', 'Krishna Trading', '9431782446', 'General', true, 2024),
  (71, 'Sri Shashank Sekhar Agrwal', 'Advocet', '9430797381', 'General', false, 2024),
  (72, 'Sri Shiv Kumar Shraff', 'S. Kumar Shraff', '8863835555', 'General', true, 2024),
  (73, 'Sri Shrad Chhawchharia', 'Chhawchharia Medical', '9431132194', 'General', true, 2024),
  (74, 'Sri Sidhart Gautam', 'Hotel Nirmala Kalash Inn', '7947119574', 'General', true, 2024),
  (75, 'Sri Srikant Prasad Gupta', 'Laxmi Traders', '9431631607', 'General', true, 2024),
  (76, 'Sri Sujjit Kumar', 'Jagdamba Moter', '9431132389', 'General', true, 2024),
  (77, 'Sri Sunil Modi', 'Shiv Traders', '9431132389', 'General', false, 2024),
  (78, 'Sri Uttam Shaw', 'Gold Marchent', '9955384498', 'General', true, 2024),
  (79, 'Sri Vijay Kausik', 'Kausik Consultency', '9431157937', 'General', false, 2024),
  (80, 'Sir Anil Jhunjhunwala', 'Cloth Marchant', '6200097367', 'General', true, 2024),
  (81, 'Sri Anjal Kedia', 'Hospital', '7003349996', 'General', true, 2024)
) as v(serial_no, name, firm_name, mobile, category, annual_fee_paid, joined_year)
where not exists (select 1 from public.members);

insert into public.grievances (ticket_id, member_name, firm_name, mobile, email, subject, description, status, admin_notes)
select * from (values
  (
    'DCCI-2026-1041',
    'Shri Pradeep Kumar Modi',
    'Modi Electricals & Cables',
    '9431590814',
    'modi.electricals@example.com',
    'Frequent voltage fluctuation in Tower Chowk commercial feeder',
    'Commercial establishments near Tower Chowk have been facing severe voltage drops between 6 PM and 10 PM affecting billing systems and equipment.',
    'In Review',
    'Forwarded to JBVNL Executive Engineer on 12 Dec 2026; joint inspection scheduled.'
  ),
  (
    'DCCI-2026-1038',
    'Shri Rajesh Kumar Jaiswal',
    'Shree Ganesh Pharmaceuticals',
    '9835521044',
    'ganesh.pharma@example.com',
    'Delay in Municipal Trade License online renewal portal',
    'Payment deducted twice on the municipal portal while renewing trade license for FY 2026-27.',
    'Resolved',
    'Coordinated with Deoghar Municipal Corporation IT cell; duplicate fee adjusted and certificate issued.'
  ),
  (
    'DCCI-2026-1045',
    'Shri Arvind Kumar Jha',
    'Vaidyanath Travels & Logistics',
    '9931088776',
    'vaidyanath.travels@example.com',
    'No-entry timing relaxation for commercial goods loading near Castairs Town',
    'Requesting DCCI intervention with Traffic DSP for 1-hour morning loading window for essential wholesale supplies.',
    'Pending',
    ''
  )
) as v(ticket_id, member_name, firm_name, mobile, email, subject, description, status, admin_notes)
on conflict (ticket_id) do nothing;

insert into public.gallery_items (title, category, media_url, media_type, event_date)
select * from (values
  (
    'FJCCI Regional Conclave & Trade Dialogue at Deoghar',
    'Events',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
    'image',
    '2026-11-28'::date
  ),
  (
    'DCCI Delegation Meeting with Deputy Commissioner on Industrial Corridor',
    'Delegations',
    'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?auto=format&fit=crop&w=1000&q=80',
    'image',
    '2026-11-12'::date
  ),
  (
    'MSME & GST Awareness Seminar for Santhal Pargana Traders',
    'Events',
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=80',
    'image',
    '2026-10-25'::date
  ),
  (
    'Dainik Press Coverage: Chamber Demands Improved Rail & Air Cargo Connectivity',
    'Press',
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80',
    'image',
    '2026-10-14'::date
  ),
  (
    'Deoghar Trade & Tourism Infrastructure Roundtable Highlight',
    'Video',
    'https://www.youtube.com/embed/aqz-KE-bpKQ',
    'video',
    '2026-09-30'::date
  )
) as v(title, category, media_url, media_type, event_date)
where not exists (select 1 from public.gallery_items);
