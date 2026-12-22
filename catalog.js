const REPO='https://github.com/Smriti2303/';
const RAW='https://raw.githubusercontent.com/Smriti2303/';
const PROJECTS=[
{name:'PolicyDesk',repo:'PolicyDesk',category:'AI & documents',desc:'Find policy answers, inspect original passages and open page-level citations.',stack:'Python · FastAPI · Document retrieval',kind:'Live demo',demo:'https://smriti2303.github.io/PolicyDesk/',image:RAW+'PolicyDesk/main/docs/images/policydesk-overview.png',feature:false},
{name:'SheetGate',repo:'SheetGate',category:'Data & automation',desc:'Validate spreadsheets, isolate defective records and reconcile totals before import.',stack:'Python · FastAPI · CSV/XLSX (local app)',kind:'Live browser edition',demo:'demos/sheetgate/',image:RAW+'SheetGate/main/docs/screenshots/overview.png',feature:false},
{name:'RuleShift',repo:'RuleShift',category:'Data & automation',desc:'Replay changing business rules on the same cases and review downstream impact.',stack:'FastAPI · JavaScript · Policy comparison',kind:'Live browser edition',demo:'demos/ruleshift/',image:RAW+'RuleShift/main/docs/screenshots/overview.png',feature:false},
{name:'FlowWitness',repo:'FlowWitness',category:'Data & automation',desc:'Compare reported automation success against record IDs, timeline and file evidence.',stack:'Python · FastAPI · SHA-256',kind:'Live browser edition',demo:'demos/flowwitness/',image:RAW+'FlowWitness/main/docs/screenshots/overview.png',feature:false},
{name:'IT Asset Management',repo:'IT-Asset-Management-system',category:'Database systems',desc:'Operate a sample asset register with lifecycle transitions, filters and CSV export.',stack:'PHP · Oracle · Asset workflows',kind:'Interactive workbench',lab:'assets',feature:false},
{name:'PDF Query Chatbot',repo:'pdf-query-chatbot',category:'AI & documents',desc:'Search editable local documents and inspect ranked source lines and exportable evidence.',stack:'Streamlit · FAISS · Local LLM',kind:'Interactive workbench',lab:'pdf',feature:false},
{name:'Offline PDF Chatbot',repo:'offline-pdf-chatbot',category:'AI & documents',desc:'Search local text without transmitting document content; export evidence.',stack:'FastAPI · ChromaDB · Ollama',kind:'Interactive workbench',lab:'offline'},
{name:'Tender Chatbot',repo:'chatpdf-trial',category:'AI & documents',desc:'Review eligibility, technical and commercial clauses with ranked line evidence.',stack:'Python · Retrieval experiment',kind:'Interactive workbench',lab:'tender'},
{name:'PDF Chatbot with Ollama',repo:'PDF_chatbot-ollama-',category:'AI & documents',desc:'Build an evidence-grounded prompt for a local model using editable source text.',stack:'Python · Ollama',kind:'Interactive workbench',lab:'ollama'},
{name:'Computer Vision Starter Kit',repo:'DS-vision-project',category:'Computer vision',desc:'Inspect public detection evidence and compute local image brightness and contrast diagnostics.',stack:'YOLO · OpenCV · Python',kind:'Interactive workbench',lab:'vision',image:RAW+'DS-vision-project/main/sample_detection_output.jpg',imageAlt:'Existing public sample detection output'},
{name:'Metro Navigation',repo:'Metro-Navigation-Application',category:'Algorithms & analytics',desc:'Find shortest journeys on a fictional station network using weighted Dijkstra search.',stack:'Python · Streamlit',kind:'Interactive workbench',lab:'metro'},
{name:'E-commerce',repo:'E-commerce-project',category:'Web & applications',desc:'Search and sort a fictional catalog, manage a cart and export calculated receipts.',stack:'HTML · CSS · JavaScript',kind:'Interactive workbench',lab:'shop'},
{name:'HealthcareHub',repo:'HealthcareHub',category:'Web & applications',desc:'Reserve and cancel fictional appointment slots and export a sample schedule.',stack:'HTML · CSS · JavaScript',kind:'Local simulation',lab:'health'},
{name:'Smiirestro',repo:'Smiirestro',category:'Web & applications',desc:'Explore a menu, adjust quantities and create a sample receipt.',stack:'HTML · CSS · JavaScript',kind:'Interactive workbench',lab:'restaurant'},
{name:'Explore Space',repo:'explore-space-app',category:'Algorithms & analytics',desc:'Compare planetary distances, mass and orbital periods with interactive charts.',stack:'Streamlit · Data visualization',kind:'Interactive workbench',lab:'space'},
{name:'AI Trends 2025',repo:'AITrends2025',category:'Web & applications',desc:'Explore a research-linked technology roadmap and track learning progress.',stack:'HTML · CSS · JavaScript',kind:'Interactive workbench',lab:'trends'},
{name:'Python YAML Project',repo:'Python-YAML-Project',category:'Data & automation',desc:'Validate a constrained YAML student dataset, filter by GPA and export clean records.',stack:'Python · YAML',kind:'Interactive workbench',lab:'yaml'},
{name:'DevOps FastAPI',repo:'Devops',category:'DevOps & testing',desc:'Exercise simulated REST CRUD requests and inspect validation codes and traces.',stack:'FastAPI · Docker',kind:'Local simulation',lab:'devops'},
{name:'Test Automation',repo:'test-automation-s',category:'DevOps & testing',desc:'Build arithmetic assertions, execute tests and export actual results.',stack:'Pytest · HTTP testing',kind:'Interactive workbench',lab:'tests'},
{name:'Docker Experiments',repo:'Docker',category:'DevOps & testing',desc:'Generate Dockerfiles and rehearse build, run and stop transitions.',stack:'Docker · Packer · Compose',kind:'Local simulation',lab:'docker'},
{name:'Bakery Docker Project',repo:'bakery-docker-project',category:'DevOps & testing',desc:'Process sample orders against stock, prevent overselling and export fulfillment records.',stack:'Node.js · Docker · SQL',kind:'Local simulation',lab:'bakery'},
{name:'LeetCode / DSA',repo:'leetcode-dsa',category:'Algorithms & analytics',desc:'Run vowel sorting and inspect character-by-character changes.',stack:'Java · C++ · Algorithms',kind:'Interactive workbench',lab:'dsa'},
{name:'FastAPI Learning',repo:'Fast-API',category:'DevOps & testing',desc:'Explore API CRUD and validation; run the new repository Python API starter locally.',stack:'FastAPI · Python · JavaScript',kind:'Local simulation',lab:'fastapi'}
];
function demoLink(p){return p.demo||'demos/lab/?project='+encodeURIComponent(p.lab);}

const FEATURE_ORDER=['PolicyDesk','DS-vision-project','IT-Asset-Management-system','E-commerce-project','SheetGate','Metro-Navigation-Application','Devops','leetcode-dsa'];
const DISCIPLINES=[
{category:'AI & documents',symbol:'AI',title:'AI & document intelligence',desc:'Retrieval, local models and citations'},
{category:'Computer vision',symbol:'CV',title:'Computer vision',desc:'Object detection and sample evidence'},
{category:'Database systems',symbol:'DB',title:'Database systems',desc:'Asset workflows and Oracle'},
{category:'Web & applications',symbol:'UI',title:'Web development',desc:'Commerce, healthcare and interfaces'},
{category:'Data & automation',symbol:'DA',title:'Data & automation',desc:'Validation, rules and reconciliation'},
{category:'DevOps & testing',symbol:'API',title:'DevOps & testing',desc:'APIs, containers and QA'},
{category:'Algorithms & analytics',symbol:'A',title:'Algorithms & analytics',desc:'Routes, data and problem solving'}
];
