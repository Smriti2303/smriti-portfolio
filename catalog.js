const REPO='https://github.com/Smriti2303/';
const RAW='https://raw.githubusercontent.com/Smriti2303/';
const PROJECTS=[
{name:'PolicyDesk',repo:'PolicyDesk',category:'AI & documents',desc:'Find policy answers, inspect original passages and open page-level citations.',stack:'Python · FastAPI · Document retrieval',kind:'Live demo',demo:'https://smriti2303.github.io/PolicyDesk/',image:RAW+'PolicyDesk/main/docs/images/policydesk-overview.png',feature:false},
{name:'SheetGate',repo:'SheetGate',category:'Data & automation',desc:'Validate spreadsheets, isolate defective records and reconcile totals before import.',stack:'Python · FastAPI · CSV/XLSX (local app)',kind:'Live browser edition',demo:'demos/sheetgate/',image:RAW+'SheetGate/main/docs/screenshots/overview.png',feature:false},
{name:'RuleShift',repo:'RuleShift',category:'Data & automation',desc:'Replay changing business rules on the same cases and review downstream impact.',stack:'FastAPI · JavaScript · Policy comparison',kind:'Live browser edition',demo:'demos/ruleshift/',image:RAW+'RuleShift/main/docs/screenshots/overview.png',feature:false},
{name:'FlowWitness',repo:'FlowWitness',category:'Data & automation',desc:'Compare reported automation success against record IDs, timeline and file evidence.',stack:'Python · FastAPI · SHA-256',kind:'Live browser edition',demo:'demos/flowwitness/',image:RAW+'FlowWitness/main/docs/screenshots/overview.png',feature:false},
{name:'IT Asset Management',repo:'IT-Asset-Management-system',category:'Database systems',desc:'Explore an asset register, allocations and maintenance complaints. Original project uses PHP and Oracle.',stack:'PHP · Oracle · Asset workflows',kind:'Interactive adaptation',lab:'assets',feature:false},
{name:'PDF Query Chatbot',repo:'pdf-query-chatbot',category:'AI & documents',desc:'Explore local document search with evidence from a fictional document corpus. Full app uses Streamlit and FAISS.',stack:'Streamlit · FAISS · Local LLM',kind:'Interactive adaptation',lab:'pdf',feature:false},
{name:'Offline PDF Chatbot',repo:'offline-pdf-chatbot',category:'AI & documents',desc:'Search fictional excerpts by relevance; original project experiments with FastAPI, ChromaDB and Ollama.',stack:'FastAPI · ChromaDB · Ollama',kind:'Interactive adaptation',lab:'offline'},
{name:'Tender Chatbot',repo:'chatpdf-trial',category:'AI & documents',desc:'Inspect evidence in sample tender clauses; no external model calls.',stack:'Python · Retrieval experiment',kind:'Interactive adaptation',lab:'tender'},
{name:'PDF Chatbot with Ollama',repo:'PDF_chatbot-ollama-',category:'AI & documents',desc:'Run a browser-only document retrieval example; original model environment remains local.',stack:'Python · Ollama',kind:'Interactive adaptation',lab:'ollama'},
{name:'Computer Vision Starter Kit',repo:'DS-vision-project',category:'Computer vision',desc:'Inspect existing sample detection output and the source image. Live inference needs the local models.',stack:'YOLO · OpenCV · Python',kind:'Evidence viewer',lab:'vision',image:RAW+'DS-vision-project/main/sample_detection_output.jpg',imageAlt:'Existing public sample detection output'},
{name:'Metro Navigation',repo:'Metro-Navigation-Application',category:'Algorithms & analytics',desc:'Compare routes using a fictional station graph. Original Streamlit data paths require repair.',stack:'Python · Streamlit',kind:'Interactive adaptation',lab:'metro'},
{name:'E-commerce',repo:'E-commerce-project',category:'Web & applications',desc:'Browse fictional products and use a working local-only cart without any payment or personal data.',stack:'HTML · CSS · JavaScript',kind:'Interactive adaptation',lab:'shop'},
{name:'HealthcareHub',repo:'HealthcareHub',category:'Web & applications',desc:'Explore fictional appointment slots in a safe UI prototype, with no real healthcare submissions.',stack:'HTML · CSS · JavaScript',kind:'Interactive adaptation',lab:'health'},
{name:'Smiirestro',repo:'Smiirestro',category:'Web & applications',desc:'Explore a fictional menu and cart with no real ordering or payment.',stack:'HTML · CSS · JavaScript',kind:'Interactive adaptation',lab:'restaurant'},
{name:'Explore Space',repo:'explore-space-app',category:'Algorithms & analytics',desc:'Filter and sort the archived planet data used in the original Streamlit project.',stack:'Streamlit · Data visualization',kind:'Interactive adaptation',lab:'space'},
{name:'AI Trends 2025',repo:'AITrends2025',category:'Web & applications',desc:'Explore the original topics as a dated study archive with a theme control.',stack:'HTML · CSS · JavaScript',kind:'Interactive adaptation',lab:'trends'},
{name:'Python YAML Project',repo:'Python-YAML-Project',category:'Data & automation',desc:'Filter the original sample YAML student records by GPA.',stack:'Python · YAML',kind:'Interactive adaptation',lab:'yaml'},
{name:'DevOps FastAPI',repo:'Devops',category:'DevOps & testing',desc:'Explore a deterministic browser simulation of the original sample API routes.',stack:'FastAPI · Docker',kind:'Interactive adaptation',lab:'devops'},
{name:'Test Automation',repo:'test-automation-s',category:'DevOps & testing',desc:'Execute the original arithmetic test cases in a browser-local test runner.',stack:'Pytest · HTTP testing',kind:'Interactive adaptation',lab:'tests'},
{name:'Docker Experiments',repo:'Docker',category:'DevOps & testing',desc:'Step through a container build/run lifecycle simulation; no actual containers are launched.',stack:'Docker · Packer · Compose',kind:'Interactive simulation',lab:'docker'},
{name:'Bakery Docker Project',repo:'bakery-docker-project',category:'DevOps & testing',desc:'Explore a fictional order queue and inventory worker. No backend or order submission.',stack:'Node.js · Docker · SQL',kind:'Interactive simulation',lab:'bakery'},
{name:'LeetCode / DSA',repo:'leetcode-dsa',category:'Algorithms & analytics',desc:'Execute a JavaScript port of the repository’s vowel-sorting algorithm.',stack:'Java · C++ · Algorithms',kind:'Interactive adaptation',lab:'dsa'},
{name:'FastAPI Learning',repo:'Fast-API',category:'DevOps & testing',desc:'Documentation-only learning repository; open a related FastAPI route exercise.',stack:'Learning exercise',kind:'Related exercise',lab:'fastapi'}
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
