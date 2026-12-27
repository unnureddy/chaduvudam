// REAL THINGS: boards, bills and screens she sees every day
// ## id | title | picture | advice shown at the end
// > look | what is printed. [WORD] can be tapped. ~ pushes the rest to the right side.
// WORD | how to say it | meaning
// ? question | the word that answers it
var SCENES = `
## bus|బస్సు బోర్డు|🚌|బస్సు ఎక్కే ముందు బోర్డు చదవండి.
> board big|[GUNTUR] → [VIJAYAWADA]
> board|[VIA] [MANGALAGIRI] ~ [EXPRESS]
> glass|
> doors|[ENTRY] ~ [EXIT]
> lights|
GUNTUR|గుంటూర్|గుంటూరు
VIJAYAWADA|విజయవాడ|విజయవాడ
VIA|వయా|మీదుగా
MANGALAGIRI|మంగళగిరి|మంగళగిరి
EXPRESS|ఎక్స్‌ప్రెస్|త్వరగా వెళ్ళే బస్సు
ENTRY|ఎంట్రీ|లోపలికి దారి
EXIT|ఎగ్జిట్|బయటకు దారి
? ఈ బస్సు ఎక్కడ బయలుదేరుతుంది?|GUNTUR
? ఈ బస్సు ఎక్కడికి వెళ్తుంది?|VIJAYAWADA
? మధ్యలో ఏ ఊరు వస్తుంది?|MANGALAGIRI
? బస్సు ఎక్కడానికి ఏ తలుపు?|ENTRY
? బస్సు దిగడానికి ఏ తలుపు?|EXIT

## toilet|టాయిలెట్ బోర్డులు|🚻|PUSH అంటే తొయ్యండి. PULL అంటే లాగండి.
> head|[TOILETS]
> doors|[LADIES] ~ [GENTS]
> doors low|[PUSH] ~ [PULL]
> caution|⚠️ [WET] [FLOOR]
TOILETS|టాయిలెట్స్|మరుగుదొడ్లు
LADIES|లేడీస్|ఆడవాళ్ళు
GENTS|జెంట్స్|మగవాళ్ళు
PUSH|పుష్|తొయ్యండి
PULL|పుల్|లాగండి
WET|వెట్|తడి
FLOOR|ఫ్లోర్|నేల
? ఆడవాళ్ళు ఏ తలుపులోకి వెళ్ళాలి?|LADIES
? మగవాళ్ళ తలుపు ఏది?|GENTS
? "తొయ్యండి" అని ఎక్కడ ఉంది?|PUSH
? "లాగండి" అని ఎక్కడ ఉంది?|PULL
? నేల జారుతుంది, జాగ్రత్త. "తడి" అనే పదం ఏది?|WET

## hospital|ఆసుపత్రి బోర్డు|🏥|దారి తెలియకపోతే బోర్డు మీద బాణం చూడండి.
> head|[HOSPITAL]
> red|[EMERGENCY] ~ ➡️
> row|[DOCTOR] [ROOM] ~ ⬅️
> row|[PHARMACY] ~ ➡️
> row|[BLOOD] [TEST] ~ ⬆️
> foot|🤫 [KEEP] [SILENCE]
HOSPITAL|హాస్పిటల్|ఆసుపత్రి
EMERGENCY|ఎమర్జెన్సీ|అత్యవసరం
DOCTOR|డాక్టర్|డాక్టరు
ROOM|రూమ్|గది
PHARMACY|ఫార్మసీ|మందుల షాపు
BLOOD|బ్లడ్|రక్తం
TEST|టెస్ట్|పరీక్ష
KEEP|కీప్|ఉంచండి, పాటించండి
SILENCE|సైలెన్స్|నిశ్శబ్దం
? ప్రమాదం జరిగితే ఎటు వెళ్ళాలి?|EMERGENCY
? డాక్టర్ ఎక్కడ ఉంటారు?|DOCTOR
? మందులు ఎక్కడ కొనాలి?|PHARMACY
? రక్త పరీక్ష చేయించాలి. "రక్తం" అనే పదం ఏది?|BLOOD
? మాట్లాడకూడదని చెప్పే పదం ఏది?|SILENCE

## medicine|మందుల షీటు|💊|గడువు దాటిన మందు వాడకండి. డాక్టర్ చెప్పినట్టే వేసుకోండి.
> pills|
> big|[PARACETAMOL]
> row|[TABLETS] ~ [500 mg]
> row|[EXPIRY] ~ [MARCH] [2028]
> row|[PRICE] ~ [₹20]
> foot|[KEEP] [AWAY] [FROM] [CHILDREN]
> pills|
PARACETAMOL|ప్యారాసెటమాల్|మందు పేరు
TABLETS|టాబ్లెట్స్|మాత్రలు
500 mg|ఫైవ్ హండ్రెడ్ మిల్లీగ్రామ్స్|ఒక్కో మాత్రలో ఉన్న మందు
EXPIRY|ఎక్స్‌పైరీ|గడువు ముగిసే తేదీ
MARCH|మార్చ్|మార్చి
2028|ట్వంటీ ట్వంటీ ఎయిట్|2028వ సంవత్సరం
PRICE|ప్రైస్|ధర
₹20|ట్వంటీ రుపీస్|20 రూపాయలు
KEEP|కీప్|ఉంచండి
AWAY|అవే|దూరంగా
FROM|ఫ్రమ్|నుండి
CHILDREN|చిల్డ్రన్|పిల్లలు
? మందు పేరు ఏమిటి?|PARACETAMOL
? "గడువు ముగిసే తేదీ" అని చెప్పే పదం ఏది?|EXPIRY
? ఏ సంవత్సరం వరకు వాడవచ్చు?|2028
? ధర ఎంత?|₹20
? దీన్ని ఎవరికి అందకుండా పెట్టాలి?|CHILDREN

## bill|కొట్టు బిల్లు|🧾|డబ్బు ఇచ్చే ముందు TOTAL చూడండి.
> head|[STORE] [BILL]
> row|[RICE] ~ [₹300]
> row|[SUGAR] ~ [₹45]
> row|[OIL] ~ [₹150]
> row|[SOAP] ~ [₹60]
> row total|[TOTAL] ~ [₹555]
> foot|[THANK] [YOU]
STORE|స్టోర్|కొట్టు
BILL|బిల్|బిల్లు
RICE|రైస్|బియ్యం
₹300|థ్రీ హండ్రెడ్ రుపీస్|300 రూపాయలు
SUGAR|షుగర్|పంచదార
₹45|ఫోర్టీ ఫైవ్ రుపీస్|45 రూపాయలు
OIL|ఆయిల్|నూనె
₹150|వన్ ఫిఫ్టీ రుపీస్|150 రూపాయలు
SOAP|సోప్|సబ్బు
₹60|సిక్స్‌టీ రుపీస్|60 రూపాయలు
TOTAL|టోటల్|మొత్తం
₹555|ఫైవ్ ఫిఫ్టీ ఫైవ్ రుపీస్|555 రూపాయలు
THANK|థ్యాంక్|ధన్యవాదం
YOU|యు|మీకు
? "నూనె" ఎక్కడ రాసి ఉంది?|OIL
? పంచదార ధర ఎంత?|₹45
? దేనికి ఎక్కువ డబ్బు అయింది?|RICE
? "మొత్తం" అని చెప్పే పదం ఏది?|TOTAL
? మొత్తం ఎంత ఇవ్వాలి?|₹555

## otp|ఫోన్ మెసేజి|📱|OTP ఎవరికీ చెప్పకండి. బ్యాంకు వాళ్ళు ఫోన్ చేసి OTP అడగరు.
> bar|[Messages]
> from|[BANK]
> bubble|[Your] [OTP] [is] [482913]. [Do] [not] [share] [it] [with] [anyone].
> from|[UNKNOWN]
> bubble bad|[Send] [your] [OTP] [and] [win] [a] [prize]!
Messages|మెసేజెస్|మెసేజీలు
BANK|బ్యాంక్|బ్యాంకు
Your|యువర్|మీ
OTP|ఓటీపీ|ఒకసారి వాడే రహస్య నంబరు
is|ఇజ్|ఉంది
482913|ఫోర్ ఎయిట్ టూ నైన్ వన్ థ్రీ|రహస్య నంబరు
Do|డూ|చేయండి
not|నాట్|వద్దు
share|షేర్|ఇతరులకి చెప్పడం
it|ఇట్|అది
with|విథ్|తో
anyone|ఎనీవన్|ఎవరైనా
UNKNOWN|అన్‌నోన్|తెలియని వాళ్ళు
Send|సెండ్|పంపండి
your|యువర్|మీ
and|యాండ్|మరియు
win|విన్|గెలవండి
a|అ|ఒక
prize|ప్రైజ్|బహుమతి
? రహస్య నంబరు ఏది?|482913
? "ఇతరులకి చెప్పడం" అనే పదం ఏది?|share
? "వద్దు" అని చెప్పే పదం ఏది?|not
? రెండో మెసేజి మోసం. అది ఎవరు పంపారు?|UNKNOWN
? మోసగాళ్ళు ఏ ఆశ చూపిస్తున్నారు?|prize

## school|బడి నోటీసు|🏫|నోటీసులో ముందు రోజు, సమయం చూడండి.
> head|[SCHOOL] [NOTICE]
> big|[PARENTS] [MEETING]
> row|[DAY] ~ [SATURDAY]
> row|[TIME] ~ [10 AM]
> row|[PLACE] ~ [HALL]
> foot|[HOLIDAY] [ON] [MONDAY]
SCHOOL|స్కూల్|బడి
NOTICE|నోటీస్|నోటీసు
PARENTS|పేరెంట్స్|తల్లిదండ్రులు
MEETING|మీటింగ్|సమావేశం
DAY|డే|రోజు
SATURDAY|సాటర్‌డే|శనివారం
TIME|టైమ్|సమయం
10 AM|టెన్ ఏ ఎమ్|ఉదయం 10 గంటలు
PLACE|ప్లేస్|చోటు
HALL|హాల్|హాలు
HOLIDAY|హాలిడే|సెలవు
ON|ఆన్|ఆ రోజున
MONDAY|మండే|సోమవారం
? మీటింగ్‌కి ఎవరు రావాలి?|PARENTS
? మీటింగ్ ఏ రోజు?|SATURDAY
? ఎన్ని గంటలకి?|10 AM
? మీటింగ్ ఎక్కడ?|HALL
? సెలవు ఏ రోజు?|MONDAY

## atm|ఏటీఎం స్క్రీన్|🏧|PIN నొక్కేటప్పుడు చేత్తో దాచండి. ఎవరికీ చెప్పకండి.
> head|[WELCOME]
> line|[INSERT] [YOUR] [CARD]
> keys|[WITHDRAW] ~ [BALANCE]
> keys|[DEPOSIT] ~ [PIN CHANGE]
> pad|[CANCEL] ~ [ENTER]
WELCOME|వెల్‌కమ్|స్వాగతం
INSERT|ఇన్‌సర్ట్|లోపల పెట్టండి
YOUR|యువర్|మీ
CARD|కార్డ్|కార్డు
WITHDRAW|విత్‌డ్రా|డబ్బు తీయడం
BALANCE|బ్యాలెన్స్|ఖాతాలో ఉన్న డబ్బు
DEPOSIT|డిపాజిట్|డబ్బు వేయడం
PIN CHANGE|పిన్ చేంజ్|పిన్ మార్చడం
CANCEL|క్యాన్సిల్|రద్దు, వద్దు
ENTER|ఎంటర్|సరే, ముందుకు
? ముందుగా ఏం పెట్టాలి?|CARD
? డబ్బు తీయాలంటే ఏది నొక్కాలి?|WITHDRAW
? ఖాతాలో ఎంత ఉందో చూడాలంటే?|BALANCE
? డబ్బు వేయాలంటే?|DEPOSIT
? వద్దు, ఆపేయాలంటే?|CANCEL

## packet|పసుపు ప్యాకెట్|🛍️|కొనే ముందు ప్యాక్ చేసిన తేదీ, ధర చూడండి.
> seal|
> big|[TURMERIC] [POWDER]
> veg|[VEG]
> row|[WEIGHT] ~ [200 g]
> row|[PRICE] ~ [₹60]
> row|[PACKED] ~ [JANUARY]
> foot|[USE] [BEFORE] [12] [MONTHS]
> seal|
TURMERIC|టర్మరిక్|పసుపు
POWDER|పౌడర్|పొడి
VEG|వెజ్|శాకాహారం
WEIGHT|వెయిట్|బరువు
200 g|టూ హండ్రెడ్ గ్రామ్స్|200 గ్రాములు
PRICE|ప్రైస్|ధర
₹60|సిక్స్‌టీ రుపీస్|60 రూపాయలు
PACKED|ప్యాక్డ్|ప్యాక్ చేసిన తేదీ
JANUARY|జాన్యుఅరీ|జనవరి
USE|యూజ్|వాడండి
BEFORE|బిఫోర్|లోపు, ముందు
12|ట్వెల్వ్|పన్నెండు
MONTHS|మంథ్స్|నెలలు
? ప్యాకెట్‌లో ఏముంది?|TURMERIC
? బరువు ఎంత?|200 g
? ధర ఎంత?|₹60
? ఏ నెలలో ప్యాక్ చేశారు?|JANUARY
? ఎన్ని నెలల లోపు వాడాలి?|12

## gas|గ్యాస్ బిల్లు|🔥|సంతకం పెట్టే ముందు పేరు, డబ్బు సరిచూడండి.
> head|[GAS] [BILL]
> row|[NAME] ~ [LAKSHMI]
> row|[CYLINDER] ~ [1]
> row|[DELIVERY] ~ [FRIDAY]
> row total|[AMOUNT] ~ [₹900]
> stamp|[PAID]
> foot|✍️ [SIGN] [HERE]
GAS|గ్యాస్|గ్యాస్
BILL|బిల్|బిల్లు
NAME|నేమ్|పేరు
LAKSHMI|లక్ష్మి|లక్ష్మి
CYLINDER|సిలిండర్|సిలిండరు
1|వన్|ఒకటి
DELIVERY|డెలివరీ|ఇంటికి తెచ్చి ఇవ్వడం
FRIDAY|ఫ్రైడే|శుక్రవారం
AMOUNT|అమౌంట్|మొత్తం డబ్బు
₹900|నైన్ హండ్రెడ్ రుపీస్|900 రూపాయలు
PAID|పెయిడ్|డబ్బు కట్టేశారు
SIGN|సైన్|సంతకం
HERE|హియర్|ఇక్కడ
? బిల్లు ఎవరి పేరు మీద ఉంది?|LAKSHMI
? సిలిండరు ఏ రోజు వస్తుంది?|FRIDAY
? ఎంత డబ్బు?|₹900
? డబ్బు కట్టేశారని చెప్పే పదం ఏది?|PAID
? "సంతకం" అనే పదం ఏది?|SIGN
`;
