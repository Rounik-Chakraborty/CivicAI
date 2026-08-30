"""
CivicAI Dataset V2 — Enhanced Synthetic Civic Complaint Dataset Generator
Generates 30,000 realistic civic complaints with 16 categories, 57 subcategories,
10 departments, realistic text variation, no duplicates, zero missing values,
and reproducible train/validation/test splits.
"""

import os
import random
import pandas as pd
import numpy as np

# Seed for absolute reproducibility
RANDOM_SEED = 42
random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
os.makedirs(DATA_DIR, exist_ok=True)

# 1. Load taxonomy reference
categories_df = pd.read_csv(os.path.join(DATA_DIR, "categories.csv"))
departments_df = pd.read_csv(os.path.join(DATA_DIR, "departments.csv"))

# Geographic data: States and key districts
GEO_DATA = {
    "Delhi": ["Central Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "New Delhi", "Dwarka"],
    "Maharashtra": ["Mumbai City", "Mumbai Suburban", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad"],
    "Karnataka": ["Bengaluru Urban", "Bengaluru Rural", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi"],
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli"],
    "Uttar Pradesh": ["Lucknow", "Kanpur Nagar", "Varanasi", "Agra", "Noida / Gautam Buddha Nagar", "Ghaziabad", "Prayagraj"],
    "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Bhavnagar"],
    "West Bengal": ["Kolkata", "Howrah", "North 24 Parganas", "South 24 Parganas", "Hooghly", "Siliguri"],
    "Telangana": ["Hyderabad", "Medchal-Malkajgiri", "Rangareddy", "Warangal", "Nizamabad", "Karimnagar"],
    "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur"],
    "Kerala": ["Thiruvananthapuram", "Ernakulam", "Kozhikode", "Thrissur", "Kollam", "Kannur"],
    "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
    "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Mohali / SAS Nagar"]
}

LOCATION_TYPES = [
    "Residential Area",
    "Commercial Market",
    "Highway / Main Road",
    "Public Park / Square",
    "Industrial Area",
    "Slum / Informal Settlement",
    "Hospital / School Zone",
    "Rural Village"
]

URBAN_RURAL_OPTIONS = ["Urban", "Semi-Urban", "Rural"]
URBAN_RURAL_WEIGHTS = [0.65, 0.22, 0.13]

STATUS_OPTIONS = ["Resolved", "In Progress", "Under Review", "Pending", "Escalated"]
STATUS_WEIGHTS = [0.48, 0.22, 0.15, 0.10, 0.05]

# Rich sentence templates and vocabulary pools per subcategory for human-like diversity
TEMPLATES_PER_SUBCAT = {
    # Water Supply
    "No water supply": [
        "There has been absolutely no piped water supply in our locality for the past {days} days. {affected} residents are struggling without drinking water.",
        "Complete water supply shutdown in {location_name}. We have not received a single drop of water for {days} days now.",
        "Our apartment block and surrounding street have been facing total water disruption for {days} days. Request urgent water restoration.",
        "Zero water supply in our ward since {days} days. Tankers are charging exorbitant rates, please restore municipal connection.",
        "Water supply has completely ceased in the area for {days} days. Daily chores and drinking water needs are severely crippled."
    ],
    "Low water pressure": [
        "Water pressure is extremely weak in our street since the last {days} days. Water barely trickles into the ground floor storage.",
        "Facing severely low water pressure across the colony for {days} days. Upper floor residents cannot pump water into overhead tanks.",
        "Very low water pressure during the scheduled supply hours in {location_name}. It takes 3 hours just to fill one small bucket.",
        "The municipal water line pressure has dropped drastically since {days} days. We are unable to meet basic household needs."
    ],
    "Dirty water": [
        "Brown muddy water is coming from the municipal taps in our neighborhood for {days} days. It has a foul odor and is unfit for washing or cooking.",
        "Tap water supplied this morning in {location_name} is discolored and smelling foul. It contains visible silt and black particles.",
        "Contaminated and yellowish muddy water being received in our taps for {days} days. Multiple households are complaining.",
        "The tap water is murky with heavy sediment since {days} days. Using this water will surely cause skin irritation and health issues."
    ],
    "Water leakage": [
        "Major water pipeline leakage observed on the roadside near {location_name}. Thousands of liters of clean water are being wasted daily.",
        "Drinking water line has ruptured and is continuously leaking onto the sidewalk for {days} days. The road is turning into a puddle.",
        "Underground pipeline leak is gushing clean potable water onto the main street. Immediate repair is required to prevent water wastage.",
        "Substantial water leakage from the municipal joint near the market entrance for {days} days."
    ],
    "Pipeline damage": [
        "The main supply pipeline broke during road excavation work near {location_name}. High pressure water is flooding the street.",
        "Underground water main cracked {days} days ago. Water is seeping into the foundations of nearby houses.",
        "Heavy commercial vehicle ran over the exposed water conduit, causing severe pipeline damage and street flooding.",
        "Major pipeline fracture near the junction. Water supply to the entire sector has been cut off for {days} days."
    ],
    "Irregular supply": [
        "Water supply timings have become completely erratic for the last {days} days. Sometimes water comes at 2 AM for only 15 minutes.",
        "Inconsistent municipal water supply schedule in our ward. We receive water only once every three days without prior notice.",
        "Unpredictable water delivery in {location_name} for {days} days. Working families are unable to store water properly.",
        "Water supply schedule is irregular and duration has been reduced to barely 20 minutes."
    ],
    "Contaminated water": [
        "Extremely dangerous sewage contamination in the drinking water line. Tap water smells like sewage and has made {affected} people sick.",
        "Severe water contamination in our locality. Several children have developed gastroenteritis and stomach infections after drinking municipal water.",
        "The drinking water pipe has cross-connected with the sewer line. Black foul water is coming out of the taps. Urgent health emergency!",
        "Toxic chemical smell and severe discoloration in tap water since {days} days. Immediate water testing and pipeline isolation needed."
    ],

    # Roads & Potholes
    "Pothole": [
        "Multiple deep potholes on the main road near {location_name}. Two-wheelers are skidding frequently, especially during evening traffic.",
        "Massive pothole crater formed on the junction after the recent rains. It is causing severe traffic slow down and vehicular damage.",
        "Dangerous pothole measuring over 2 feet wide right in the middle of the road. It has already caused several bike accidents.",
        "The road in front of {location_name} is riddled with large potholes for {days} days. Daily commuters are facing extreme difficulty."
    ],
    "Damaged road surface": [
        "The entire asphalt surface on this 500m stretch has peeled off, exposing sharp gravel and loose stones for {days} days.",
        "Road surface is severely degraded with huge cracks, uneven patchwork, and loose debris, making driving hazardous.",
        "Deteriorated road condition in {location_name} causing severe dust pollution and constant vehicle breakdowns.",
        "The tar layer has completely eroded. The road has turned into a rough unpaved track causing back injuries to daily travelers."
    ],
    "Road cave-in": [
        "Major road cave-in and sinkhole has formed near {location_name}. The ground collapsed suddenly leaving a 6-foot deep trench.",
        "Critical road collapse near the main intersection. Half the carriageway has sunk into the storm drain underneath.",
        "Sudden road cave-in observed on the busy arterial road. Immediate barricading and structural repair required to prevent fatal crashes.",
        "Large section of the road has collapsed following underground utility burst. Risk of heavy trucks falling in."
    ],
    "Missing road markings": [
        "Zebra crossings, lane dividers, and speed breaker markings have completely faded on this high-speed stretch.",
        "No reflective road markings or center lane paint on the newly resurfaced road near {location_name}. Dangerous at night.",
        "Missing pedestrian crossing lines and warning signs near the school entrance. Vehicles are not slowing down.",
        "All lane markings and edge lines are invisible since {days} days, leading to lane chaos and minor collisions."
    ],

    # Garbage & Sanitation
    "Garbage not collected": [
        "Door-to-door municipal waste collection vehicle has not visited our street for {days} days. Household waste is piling up outside.",
        "Municipal sanitation workers have skipped garbage collection in {location_name} for the past {days} days.",
        "Garbage collection has stopped in our residential lane for {days} days. Stench is unbearable and stray dogs are tearing open bags.",
        "Trash has not been picked up from our society entrance for {days} days despite repeated reminders to local ward staff."
    ],
    "Overflowing garbage bin": [
        "Large community dustbin at {location_name} is overflowing onto the main sidewalk. Rotten food waste and plastic are scattered everywhere.",
        "The public garbage container has not been cleared for {days} days. Heaps of waste are spilling onto the roadway and blocking pedestrian path.",
        "Overflowing waste bin attracting flies, mosquitoes, and rodents in our commercial market area.",
        "Community waste dump bin is overflowing severely. Rotten garbage is causing intense foul smell and health hazard for {affected} people."
    ],
    "Illegal dumping": [
        "Commercial trucks and construction contractors are illegally dumping debris and industrial waste on the vacant public plot.",
        "Large-scale illegal dumping of commercial garbage and plastic waste on the roadside near {location_name}.",
        "Unchecked illegal waste dumping happening late at night along the service road for the past {days} days.",
        "Restaurant and hotel waste is being illegally discarded in open public area creating a breeding ground for pests."
    ],
    "Dead animal removal": [
        "A dead stray animal is lying on the roadside near {location_name} since {days} days. Severe stench and public health hazard.",
        "Urgent: Dead animal carcass lying unattended on the sidewalk in front of the residential gate. Immediate sanitary disposal required.",
        "Carcass of an animal rotting on the public road. Flies and intense foul odor are making it impossible for pedestrians to walk by.",
        "Dead animal on the central divider near the intersection. Please dispatch the sanitation van immediately."
    ],
    "Public toilet sanitation": [
        "Public toilet facility near {location_name} is in an atrocious, unhygienic state. Taps are broken and sewage is stagnant on the floor.",
        "Community sanitation block has no running water, clogged urinals, and zero cleaning for the past {days} days.",
        "The municipal public toilet complex is locked or completely filthy, forcing people into open defecation nearby.",
        "Extremely unsanitary public restroom with broken doors, choked drains, and overwhelming stench."
    ],

    # Drainage & Sewage
    "Blocked drain": [
        "Stormwater drain in our lane is completely choked with solid plastic waste and silt. Stagnant dirty water is accumulating on the street.",
        "Clogged roadside drainage channel near {location_name} for {days} days. Water cannot flow and creates foul smell.",
        "The main roadside drain is blocked by construction debris. Even a minor shower causes gutter water to spill onto the road.",
        "Heavy silt buildup has blocked the open drain outside residential houses for {days} days."
    ],
    "Sewage overflow": [
        "Underground sewage line is overflowing onto the residential street. Black dirty drainage water is flooding front gates and porches.",
        "Severe sewage backflow from the manhole near {location_name}. Stinking sewer water is covering the road for {days} days.",
        "Drainage manhole is continuously bubbling over with raw sewage. Pedestrians and schoolchildren have to wade through dirty wastewater.",
        "Raw sewage is overflowing across the entire market street, creating an acute public health hazard and unbearable stench."
    ],
    "Flooding": [
        "Severe waterlogging and urban flooding in our colony. Knee-deep storm water has entered ground floor homes for {days} days.",
        "Road completely submerged under 2 feet of stagnant water due to lack of drainage outlet near {location_name}.",
        "Waterlogging on the main underpass and connecting arterial road has paralyzed traffic and trapped multiple vehicles.",
        "Continuous water stagnation for {days} days following rainfall. Mosquito breeding is out of control and residents cannot leave homes."
    ],
    "Broken manhole cover": [
        "Heavy iron manhole cover is missing / broken on the pedestrian footpath near {location_name}. Open 10-foot drop is a death trap.",
        "Damaged concrete sewer lid has cracked open on the busy road. Vehicles and pedestrians are at extreme risk of falling inside.",
        "Open drainage pit without any safety barrier or warning sign on the corner of the street for {days} days.",
        "Broken manhole lid right outside the school gate. A child almost fell inside yesterday. Immediate emergency replacement required."
    ],

    # Street Lights
    "Street light not working": [
        "All street lights along the 300m stretch in {location_name} have been non-functional for {days} days. Area is pitch dark at night.",
        "Street light pole outside house #42 has fused bulb for the last {days} days, making the corner dark and unsafe for women and seniors.",
        "No street illumination on the main residential avenue since {days} days. Several incidents of chain snatching reported.",
        "Multiple sodium/LED street lamps along the colony entrance road are out of order for {days} days."
    ],
    "Flickering street light": [
        "Street light pole near {location_name} is continuously flickering rapidly like a strobe light for {days} days, causing visual disturbance.",
        "Faulty street lamp flashing on and off intermittently all night outside bedroom windows.",
        "Flickering LED luminaire on the pedestrian path creating irritating glare and unstable illumination.",
        "The street light on pole #14 has an electrical loose contact, blinking continuously for {days} days."
    ],
    "Damaged street light pole": [
        "Street light pole was hit by a truck and is leaning dangerously at a 45-degree angle over the road near {location_name}.",
        "Corroded and rusted iron street pole has cracked at the base and is about to collapse on passing vehicles.",
        "Severely bent lamp post with loose fixture hanging by a single wire over the sidewalk for {days} days.",
        "Damaged electrical pole leaning onto tree branches and overhead telephone wires. High risk of falling."
    ],

    # Electricity
    "Power outage": [
        "Complete blackout and power outage across the entire sector for the last {days} hours. No electricity supply to {affected} homes.",
        "Unscheduled power blackout since morning in {location_name}. Essential medical equipment and water pumps cannot operate.",
        "Total electricity failure in our colony for {days} days. Substation helpline is perpetually busy.",
        "Major transformer breakdown has caused widespread power outage in both residential and commercial zones."
    ],
    "Frequent power cuts": [
        "We are experiencing 6 to 8 unannounced power outages every day for the past {days} days in {location_name}.",
        "Erratic electricity tripping and fluctuating voltages every few minutes, damaging home appliances like refrigerators and ACs.",
        "Persistent daily load shedding lasting 5-6 hours without any prior timetable or notification from the power discom.",
        "Continuous voltage drops and frequent power supply interruptions disrupting work from home and online classes."
    ],
    "Damaged electrical pole": [
        "High voltage electricity utility pole is severely damaged with exposed concrete and bending precariously near {location_name}.",
        "Electrical distribution pole damaged after heavy storm, threatening to crash onto residential roofs.",
        "Bent electrical pole with cracked insulators and sparking connectors on the roadside.",
        "Utility pole snapped halfway and hanging on tension cables right above the busy bus stop."
    ],
    "Exposed electrical wires": [
        "High voltage electrical cables are hanging loose and touching the sidewalk near {location_name}. Sparks flying during breeze.",
        "Underground cable junction box left wide open with naked live wires within reach of children in the public park.",
        "Live high-tension wire snapped and lying on the waterlogged street. Extremely critical life safety hazard!",
        "Exposed uninsulated power cables dangling at eye level from the transformer fence for {days} days."
    ],

    # Public Transport
    "Bus service unavailable": [
        "No city buses have operated on Route #45 connecting {location_name} to the central station for {days} days.",
        "Scheduled bus service to our suburban area has been discontinued without warning, leaving daily office commuters stranded.",
        "Public transit feeder buses are non-operational in our sector for {days} days. Residents forced to pay high auto fares.",
        "Severe shortage of state transport buses on the arterial route during peak morning and evening rush hours."
    ],
    "Overcrowded public transport": [
        "Public buses on this corridor are dangerously overcrowded with passengers hanging off footboards and windows.",
        "Severe bus shortage causing stampede-like conditions at the transit interchange during rush hours.",
        "Passengers packed beyond double the rated capacity on route buses due to infrequent service.",
        "Overcrowding in suburban transit is causing safety hazards and pickpocketing incidents every day."
    ],
    "Bus stop infrastructure": [
        "The bus shelter at {location_name} is broken with missing roof panels, no benches, and shattered glass panels.",
        "No bus stop shelter or seating shed at this busy boarding point. Commuters have to stand in scorching heat and rain.",
        "Bus stop signboard and passenger information display are missing, damaged, and rusted for {days} days.",
        "Damaged concrete bus bay with broken pavement making boarding buses dangerous for senior citizens and disabled persons."
    ],

    # Traffic & Parking
    "Traffic signal not working": [
        "Major traffic signal at {location_name} junction has been completely dead for {days} days. Total traffic chaos and near collisions.",
        "Traffic light is stuck on blinking amber / black screen at the high-speed four-way intersection.",
        "Signal cycle is malfunctioning with all directions turning green simultaneously, creating severe hazard.",
        "Traffic lights out of order at the busy crossroads. No traffic warden present to regulate heavy flow."
    ],
    "Illegal parking": [
        "Unauthorized commercial vehicles and tourist buses are parking illegally on both sides of the narrow street, blocking traffic.",
        "Illegal double and triple parking by shoppers and valet operators outside commercial complex in {location_name}.",
        "Private cars parked permanently on pedestrian footpaths and emergency fire access lanes for {days} days.",
        "Illegal roadside parking of heavy trucks causing massive bottleneck and blind spots for turning vehicles."
    ],
    "Traffic congestion": [
        "Severe chronic traffic gridlock on the arterial corridor near {location_name}. Vehicles taking over 45 minutes to cross 500m.",
        "Bottleneck caused by uncoordinated construction diversion creating bumper-to-bumper traffic jams for {days} days.",
        "Massive peak hour congestion due to unauthorized street vendors occupying 2 full lanes of the carriage road.",
        "Unregulated junction flow causing constant gridlocks and emergency ambulances getting stuck in traffic."
    ],
    "Blocked pedestrian crossing": [
        "Commercial stalls, parked two-wheelers, and barricades are completely blocking the zebra crossing and pedestrian refuge island.",
        "Pedestrians are unable to cross the multi-lane road near {location_name} because the crossing is obstructed by illegal vendors.",
        "Pedestrian signal push buttons are broken and crossing path is blocked by construction material for {days} days.",
        "Zebra crossing permanently blocked by auto rickshaw stands and temporary hoardings."
    ],

    # Public Infrastructure
    "Damaged footpath": [
        "Sidewalk tiles and paving blocks are broken, missing, and uneven over a 200m stretch near {location_name}.",
        "Pedestrian walkway has collapsed with open gaps and protruding iron rods, causing multiple tripping injuries to elderly.",
        "Footpath has been completely dug up for cable laying {days} days ago and left abandoned without restoration.",
        "Broken paver blocks and gaping holes on the sidewalk forcing pedestrians to walk on the dangerous carriageway."
    ],
    "Broken public building facility": [
        "Public library / community center building has broken window panes, leaking roofs, and non-functional toilet facilities.",
        "Ceiling plaster is peeling and falling in the municipal administrative office waiting hall near {location_name}.",
        "Ramps and elevators in the civic service center have been out of order for {days} days, denying access to disabled citizens.",
        "Broken stairs and dilapidated railing in the public municipal building creating safety risk for visitors."
    ],
    "Unsafe bridge/structure": [
        "Visible structural cracks and spalling concrete observed on the support pillars of the flyover / pedestrian foot-overbridge.",
        "Expansion joint on the road bridge near {location_name} has widened dangerously with exposed rebar and shaking during heavy vehicle movement.",
        "Pedestrian footbridge railing has corroded away and bridge vibrates violently when walked upon. Immediate structural audit required.",
        "Old canal bridge is showing severe subsidence and cracked retaining walls. High risk of collapse under monsoon load."
    ],

    # Government Documents & Certificates
    "Certificate processing delay": [
        "Applied for Birth / Domicile certificate (Application #{app_num}) {days} days ago. Still showing under process beyond prescribed citizen charter SLA.",
        "Income / Caste certificate application is delayed by more than {days} days without any explanation or status update from the revenue desk.",
        "Property mutation and trade license application pending for {days} days despite submitting all verified documents.",
        "Death certificate issuance delayed for over a month, causing severe difficulties in insurance and banking settlement."
    ],
    "Incorrect document record": [
        "Municipal marriage / birth certificate issued contains severe spelling errors in applicant name and incorrect birth date.",
        "Digital property tax record shows incorrect owner name and wrong parcel survey number on the municipal portal.",
        "Wrong father's name and incorrect address printed on the officially issued caste certificate.",
        "Land record entry contains erroneous boundary demarcation in the digital revenue database."
    ],
    "Online service issue": [
        "Municipal online grievance portal payment gateway is failing repeatedly while paying property tax and water bills.",
        "Government document application portal giving constant 500 server errors and session timeouts for the past {days} days.",
        "Unable to download digitally signed certificate from the e-governance portal due to corrupt PDF signature generation.",
        "Citizen portal registration OTP not being delivered to mobile numbers, preventing new document applications."
    ],

    # Public Health Services
    "Hospital cleanliness": [
        "Government civil hospital emergency ward and corridors are extremely unhygienic with blood stains, used syringes, and overflowing bins.",
        "Hospital patient wards have unwashed bedsheets, stagnant washroom water, and strong stench for the past {days} days.",
        "Stray cats and dogs roaming inside the public healthcare center wards near {location_name}. Immediate sanitary inspection needed.",
        "Bio-medical waste is being stored openly near the patient recovery area in the municipal hospital."
    ],
    "Medicine unavailable": [
        "Essential life-saving medicines and insulin are out of stock at the government primary healthcare dispensary for {days} days.",
        "Hospital pharmacy has no basic antibiotics, fever syrups, or anti-rabies vaccines. Patients forced to purchase from private stores.",
        "Chronic shortage of hypertension and diabetes medications at the public health center for {days} days.",
        "Diagnostic lab at the community hospital has run out of reagents and blood test kits."
    ],
    "Staff shortage": [
        "Only one doctor present to attend to over 300 patients in the civil hospital OPD, resulting in 5-hour wait times.",
        "No emergency doctor or nurse on duty during night hours at the primary health center near {location_name}.",
        "Severe shortage of medical staff and lab technicians causing indefinite delays in critical diagnostic scans and treatment.",
        "Maternity ward operating with zero full-time gynecologist for the past {days} days."
    ],
    "Unsafe public health condition": [
        "Outbreak of dengue and malaria in our locality due to widespread open stagnant wastewater and lack of mosquito fogging.",
        "Hazardous medical waste and used syringes dumped openly in the public park behind the health center.",
        "Food poisoning outbreak reported from uninspected street food stalls operating without health safety licenses.",
        "Severe pest and rodent infestation in the community healthcare center patient quarters."
    ],

    # Municipal Services
    "Water tanker request": [
        "Colony has been without water supply for {days} days. We have urgently requested municipal emergency water tankers but none dispatched.",
        "Need emergency water tanker for our residential area as the borewell pump has burnt out.",
        "Municipal tanker delivery booked 3 days ago has not arrived. {affected} residents are stranded without cooking and drinking water.",
        "Requesting deployment of potable water tankers to our slum cluster following main pipe rupture."
    ],
    "Animal nuisance": [
        "A large pack of aggressive stray dogs has taken over the colony street near {location_name}, attacking cyclists and children.",
        "Stray cattle roaming freely and sitting in the middle of the main road, causing multiple two-wheeler accidents daily.",
        "Monkeys entering residential balconies, breaking water pipes, and biting residents in the neighborhood for {days} days.",
        "Stray dog menace has escalated severely. Over 6 bite cases reported in our ward this week. Immediate animal control action needed."
    ],
    "Encroachment": [
        "Illegal commercial kiosks and tin sheds have encroached onto the public footpath and stormwater drain in {location_name}.",
        "Public road width reduced by half due to unauthorized permanent extensions and vehicle parking ramps built by shop owners.",
        "Encroachment on public park boundary wall and green belt by illegal construction activities for {days} days.",
        "Hawkers and unauthorized vendors have completely taken over the pedestrian walking zone outside the railway station."
    ],

    # Public Safety
    "Unsafe abandoned structure": [
        "Dilapidated 3-story abandoned building is on the verge of collapse near {location_name}. Bricks falling onto pedestrian sidewalk.",
        "Derelict unsafe building has become a haven for anti-social elements, drug peddling, and illegal activities at night.",
        "Condemned civil structure with cracked supporting columns standing dangerously next to a children's school.",
        "Abandoned construction site filled with 15 feet of stagnant water without fencing, posing fatal drowning hazard."
    ],
    "Open hazard": [
        "Uncovered deep excavation trench left on the road without barricades, flashing lights, or warning boards near {location_name}.",
        "Exposed underground gas / fuel valve and open pits left open by contractors for {days} days. Extreme fire and injury hazard.",
        "Open high-voltage junction box and severed steel cables exposed on the public sidewalk.",
        "Unguarded sharp metal rebars sticking out of the unfinished road divider right at vehicle headlamp height."
    ],
    "Repeated nuisance hotspot": [
        "Unregulated open alcohol consumption and harassment of passersby occurring every evening at the dark corner of {location_name}.",
        "Loud high-decibel commercial loudspeakers playing throughout midnight in residential silence zone for {days} days.",
        "Gang fights and unruly behavior reported repeatedly near the abandoned bus terminal. Urgent patrolling needed.",
        "Public harassment hotspot developing near the unlit subway underpass. Citizens fear walking after sunset."
    ],

    # Parks & Public Spaces
    "Park maintenance": [
        "The municipal public park is completely overrun with 4-foot wild weeds, dry leaves, and broken irrigation pipes for {days} days.",
        "No lawn mowing, trimming, or basic garden upkeep in the community park for {days} months. Walkways are covered in mud.",
        "Park boundary fence is broken in several places allowing stray cattle and dogs to ruin the flowerbeds and lawns.",
        "Dead tree branches in the public park are hanging precariously over jogging tracks and benches."
    ],
    "Broken playground equipment": [
        "Children's swings and slides in the public park have sharp broken metal edges, rusted chains, and missing bolts.",
        "The see-saw and merry-go-round are broken and collapsed in the municipal playground, injuring two children this week.",
        "Damaged rubber flooring and broken swing sets in the community children's play area for {days} days.",
        "Unsafe rusted jungle gym with protruding nails. Playground needs urgent replacement of play equipment."
    ],
    "Public space cleanliness": [
        "Public plaza and recreational park benches are covered in bird droppings, cigarette butts, and plastic trash for {days} days.",
        "Fountain in the central public square has turned into a pool of green stagnant slimy water with foul odor.",
        "No trash bins available in the public waterfront promenade, resulting in heavy littering and plastic pollution.",
        "Municipal park walking track is littered with broken glass bottles and waste, making it unusable for morning walkers."
    ],

    # Housing & Civic Infrastructure
    "Damaged community facility": [
        "The municipal community hall / senior citizen club has damaged leaking roofs, broken doors, and faulty electrical fixtures.",
        "Public sports complex badminton court floor is damaged and floodlights have been non-functional for {days} days.",
        "Community center boundary wall collapsed {days} days ago and construction debris is blocking the public walkway.",
        "Rusted water storage tanks and non-working washrooms in the neighborhood civic facility."
    ],
    "Waterlogging in housing area": [
        "Severe water accumulation and sewage stagnation in the residential housing society compound for {days} days.",
        "Basement parking of the government housing complex is submerged in 3 feet of water following rain.",
        "Continuous waterlogging outside housing society gates preventing vehicles and school buses from entering.",
        "Stagnant water surrounding the apartment complex has become a breeding ground for swarms of mosquitoes."
    ],
    "Unsafe civic housing structure": [
        "Structural balcony slab of the municipal government staff quarters has developed major cracks and pieces of concrete are falling.",
        "Supporting pillars of the public housing tenement are severely corroded with spalled concrete and exposed rusted rebar.",
        "Severe structural tilt and foundation settlement observed in the multi-story civic housing block.",
        "Corridor ceiling collapsed on the 2nd floor of the civic housing building. Immediate evacuation and structural retrofitting needed."
    ],

    # Other
    "Unclassified civic issue": [
        "Facing general civic disturbance and administrative inaction regarding neighborhood civic services for the last {days} days.",
        "Public nuisance caused by unauthorized chemical spray and smoke emissions from adjacent small workshop in {location_name}.",
        "Civic dispute regarding right of way and boundary wall maintenance near the municipal alleyway.",
        "General municipal issue requiring cross-departmental inspection and resolution in {location_name}."
    ]
}

# Subcategory priority weights / profiles
PRIORITY_PROFILES = {
    # Critical subcategories
    "Contaminated water": ("Critical", 0.85),
    "Road cave-in": ("Critical", 0.90),
    "Exposed electrical wires": ("Critical", 0.95),
    "Damaged electrical pole": ("Critical", 0.80),
    "Unsafe bridge/structure": ("Critical", 0.90),
    "Unsafe public health condition": ("Critical", 0.80),
    "Open hazard": ("Critical", 0.90),
    "Unsafe civic housing structure": ("Critical", 0.90),
    "Unsafe abandoned structure": ("Critical", 0.80),

    # High subcategories
    "No water supply": ("High", 0.85),
    "Dirty water": ("High", 0.75),
    "Pipeline damage": ("High", 0.80),
    "Illegal dumping": ("High", 0.75),
    "Dead animal removal": ("High", 0.85),
    "Sewage overflow": ("High", 0.85),
    "Flooding": ("High", 0.85),
    "Broken manhole cover": ("High", 0.85),
    "Power outage": ("High", 0.85),
    "Damaged street light pole": ("High", 0.80),
    "Traffic signal not working": ("High", 0.85),
    "Incorrect document record": ("High", 0.75),
    "Hospital cleanliness": ("High", 0.80),
    "Medicine unavailable": ("High", 0.80),
    "Water tanker request": ("High", 0.80),
    "Repeated nuisance hotspot": ("High", 0.75),
    "Broken playground equipment": ("High", 0.75),
    "Waterlogging in housing area": ("High", 0.80),

    # Low subcategories
    "Missing road markings": ("Low", 0.80),
    "Flickering street light": ("Low", 0.80),
    "Bus stop infrastructure": ("Low", 0.80),
    "Online service issue": ("Low", 0.75),
    "Park maintenance": ("Low", 0.80),
    "Unclassified civic issue": ("Low", 0.75)
}

# Modifiers to add realistic natural language diversity
LOCALITY_NAMES = [
    "Sector 14 Main Market", "MG Road Junction", "Gandhi Nagar Colony", "Nehru Enclave",
    "Shivaji Nagar 4th Cross", "Indira Layout", "Shastri Nagar Ward 8", "Green Park Extension",
    "Railway Station Road", "Subhash Chowk", "Kasturba Road", "Sarojini Nagar Market",
    "Model Town Phase 2", "Civil Lines", "Laxmi Bai Nagar", "Rajendra Place",
    "Patel Chowk", "Ambedkar Nagar", "Tagore Garden", "Vivekananda Marg"
]

PREFIXES = [
    "Respected Sir/Madam,",
    "Urgent Attention Required:",
    "Grievance regarding civic issue:",
    "Dear Municipal Commissioner,",
    "Complaint regarding municipal services:",
    "Please look into this serious matter:",
    "High priority civic issue:",
    "Notice for immediate action:"
]

SUFFIXES = [
    "Kindly take strict and prompt action at the earliest.",
    "Request the concerned department to inspect and resolve this immediately.",
    "Multiple residents have already lodged complaints with local ward office without any relief.",
    "Hoping for a quick resolution before the situation deteriorates further.",
    "Please send an inspection team today to look into this issue.",
    "We request immediate intervention to prevent any untoward incident or health hazard.",
    "Thank you. Expecting speedy redressal."
]

def generate_complaints(target_count=30000):
    print(f"Generating {target_count} synthetic civic complaints...")
    
    # Pre-build subcategory to category and department mappings
    subcat_map = {}
    for _, row in categories_df.iterrows():
        subcat_map[row["subcategory"]] = {
            "category": row["category"],
            "department": row["responsible_department"],
            "typical_priority": row["typical_priority"],
            "typical_resolution_days": int(row["typical_resolution_days"])
        }

    subcategories_list = list(subcat_map.keys())
    
    # Weight subcategories realistically (Roads, Water, Garbage, Electricity have slightly higher frequency)
    weights = []
    for s in subcategories_list:
        cat = subcat_map[s]["category"]
        if cat in ["Roads & Potholes", "Garbage & Sanitation", "Water Supply", "Electricity", "Drainage & Sewage"]:
            weights.append(3.0)
        elif cat in ["Street Lights", "Traffic & Parking", "Public Health Services", "Municipal Services"]:
            weights.append(2.0)
        elif cat in ["Public Infrastructure", "Public Safety", "Parks & Public Spaces", "Housing & Civic Infrastructure"]:
            weights.append(1.5)
        else:
            weights.append(1.0)
    
    total_w = sum(weights)
    weights = [w / total_w for w in weights]
    
    records = []
    used_texts = set()
    
    id_counter = 1
    state_names = list(GEO_DATA.keys())
    
    while len(records) < target_count:
        subcat = np.random.choice(subcategories_list, p=weights)
        info = subcat_map[subcat]
        category = info["category"]
        department = info["department"]
        typical_prio = info["typical_priority"]
        typical_days = info["typical_resolution_days"]
        
        # State and District
        state = random.choice(state_names)
        district = random.choice(GEO_DATA[state])
        
        # Location type & urban/rural
        urban_rural = np.random.choice(URBAN_RURAL_OPTIONS, p=URBAN_RURAL_WEIGHTS)
        if urban_rural == "Rural":
            location_type = random.choice(["Rural Village", "Highway / Main Road", "Residential Area"])
        else:
            location_type = random.choice(LOCATION_TYPES)
        
        # Numerical features
        days_reported = int(np.random.choice(
            [1, 2, 3, 4, 5, 6, 7, 10, 14, 21, 30, 45, 60],
            p=[0.15, 0.18, 0.18, 0.12, 0.12, 0.08, 0.06, 0.04, 0.03, 0.02, 0.01, 0.005, 0.005]
        ))
        
        # Affected people estimate based on location and subcategory
        if location_type in ["Highway / Main Road", "Commercial Market"]:
            affected_people = int(np.random.choice([200, 500, 1000, 2500, 5000, 10000, 25000]))
        elif location_type in ["Hospital / School Zone", "Public Park / Square"]:
            affected_people = int(np.random.choice([100, 300, 800, 1500, 3000]))
        else:
            affected_people = int(np.random.choice([15, 30, 50, 100, 250, 500, 1200]))
            
        # Safety risk & service outage
        safety_prob = 0.85 if typical_prio in ["Critical", "High"] or "hazard" in subcat.lower() or "damaged" in subcat.lower() or "exposed" in subcat.lower() or "cave-in" in subcat.lower() or "contaminated" in subcat.lower() else 0.20
        has_safety_risk = 1 if random.random() < safety_prob else 0
        
        outage_prob = 0.80 if subcat in ["No water supply", "Power outage", "Traffic signal not working", "Bus service unavailable"] else 0.15
        has_service_outage = 1 if random.random() < outage_prob else 0
        
        # Priority resolution
        if subcat in PRIORITY_PROFILES:
            base_prio, base_prob = PRIORITY_PROFILES[subcat]
            if random.random() < base_prob:
                priority = base_prio
            else:
                priority = random.choice(["Medium", "High"]) if base_prio == "Critical" else ("Medium" if base_prio == "High" else "Low")
        else:
            priority = typical_prio
            # Modify priority if safety risk / outage / long delay
            if has_safety_risk and priority in ["Low", "Medium"]:
                priority = "High"
            if days_reported > 14 and priority == "Low":
                priority = "Medium"
                
        # Severity Score calculation (1.0 to 10.0 scale)
        prio_weight = {"Low": 2.2, "Medium": 4.8, "High": 7.4, "Critical": 9.4}[priority]
        safety_addon = 0.8 if has_safety_risk else -0.2
        outage_addon = 0.6 if has_service_outage else 0.0
        people_addon = min(0.8, np.log10(max(10, affected_people)) * 0.2)
        days_addon = min(0.6, (days_reported / 30.0) * 0.6)
        noise = random.uniform(-0.35, 0.35)
        
        severity_score = round(float(np.clip(prio_weight + safety_addon + outage_addon + people_addon + days_addon + noise, 1.0, 10.0)), 1)
        
        # Resolution Days
        prio_res_mult = {"Critical": 0.6, "High": 0.85, "Medium": 1.1, "Low": 1.4}[priority]
        base_res = typical_days * prio_res_mult
        resolution_days = int(max(1, round(base_res + random.uniform(-2.0, 3.5) + (days_reported * 0.1))))
        
        # Status
        status = np.random.choice(STATUS_OPTIONS, p=STATUS_WEIGHTS)
        
        # Generate varied, realistic natural language complaint text
        templates = TEMPLATES_PER_SUBCAT.get(subcat, [
            "We are reporting a significant issue regarding {subcat} in our area. It has been persistent for {days} days."
        ])
        tmpl = random.choice(templates)
        loc_name = random.choice(LOCALITY_NAMES)
        app_num = random.randint(100000, 999999)
        
        body = tmpl.format(
            days=days_reported,
            affected=affected_people,
            location_name=loc_name,
            subcat=subcat,
            app_num=app_num
        )
        
        # Assemble with optional greeting or closing for natural human style variation
        text_parts = []
        if random.random() < 0.35:
            text_parts.append(random.choice(PREFIXES))
        text_parts.append(body)
        if random.random() < 0.45:
            text_parts.append(random.choice(SUFFIXES))
            
        complaint_text = " ".join(text_parts).strip()
        
        # Ensure strict 100% uniqueness
        counter_suffix = 1
        original_text = complaint_text
        while complaint_text in used_texts:
            complaint_text = f"{original_text} [Ref: {loc_name}, Locality Code #{counter_suffix}-{random.randint(100, 9999)}]"
            counter_suffix += 1
            
        used_texts.add(complaint_text)
        
        complaint_id = f"CIVIC-2026-{id_counter:05d}"
        id_counter += 1
        
        records.append({
            "complaint_id": complaint_id,
            "complaint_text": complaint_text,
            "category": category,
            "subcategory": subcat,
            "department": department,
            "priority": priority,
            "severity_score": severity_score,
            "location_type": location_type,
            "state": state,
            "district": district,
            "urban_rural": urban_rural,
            "days_reported": days_reported,
            "affected_people_estimate": affected_people,
            "has_safety_risk": has_safety_risk,
            "has_service_outage": has_service_outage,
            "resolution_days": resolution_days,
            "status": status,
            "data_source": "synthetic"
        })
        
    df = pd.DataFrame(records)
    
    # Save master complaints.csv
    complaints_path = os.path.join(DATA_DIR, "complaints.csv")
    df.to_csv(complaints_path, index=False)
    print(f"Saved master dataset: {complaints_path} ({len(df)} rows)")
    
    # Shuffle for train/validation/test split (70 / 15 / 15)
    df_shuffled = df.sample(frac=1.0, random_state=RANDOM_SEED).reset_index(drop=True)
    n_total = len(df_shuffled)
    n_train = int(n_total * 0.70)
    n_val = int(n_total * 0.15)
    
    train_df = df_shuffled.iloc[:n_train]
    val_df = df_shuffled.iloc[n_train:n_train + n_val]
    test_df = df_shuffled.iloc[n_train + n_val:]
    
    train_path = os.path.join(DATA_DIR, "train.csv")
    val_path = os.path.join(DATA_DIR, "validation.csv")
    test_path = os.path.join(DATA_DIR, "test.csv")
    
    train_df.to_csv(train_path, index=False)
    val_df.to_csv(val_path, index=False)
    test_df.to_csv(test_path, index=False)
    
    print(f"Train split saved: {train_path} ({len(train_df)} rows)")
    print(f"Validation split saved: {val_path} ({len(val_df)} rows)")
    print(f"Test split saved: {test_path} ({len(test_df)} rows)")
    
    return df

if __name__ == "__main__":
    generate_complaints(30000)
