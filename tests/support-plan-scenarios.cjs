// Synthetic structured-input acceptance tests. No real citizen or clinical data.
// Run from repository root: node tests/support-plan-scenarios.cjs
const fs=require("node:fs");
const html=fs.readFileSync("support-plan.html","utf8");
const data=JSON.parse(fs.readFileSync("data/guide-content.json","utf8"));
const script=html.split("<script>")[1].split("</script>")[0];
new Function(script);
const {needs,parishes,makePlan}=new Function(script.split("const $=id=>")[0]+";return {needs,parishes,makePlan};")();
const cases=[
  [
    "Unemployed single parent with two children",
    "Hanover",
    "family",
    "today",
    [
      "food",
      "work",
      "money"
    ],
    [
      1,
      3,
      54
    ]
  ],
  [
    "Homeless adult tonight",
    "Kingston",
    "adult-only",
    "today",
    [
      "housing",
      "food"
    ],
    [
      46,
      49
    ]
  ],
  [
    "Child with autism needs developmental support",
    "St. James",
    "family",
    "routine",
    [
      "child",
      "disability"
    ],
    [
      56,
      81
    ]
  ],
  [
    "Blind older adult needs daily support",
    "Westmoreland",
    "senior",
    "routine",
    [
      "blind",
      "senior"
    ],
    [
      182,
      16
    ]
  ],
  [
    "Deaf adult needs an interpreter",
    "St. Andrew",
    "adult-only",
    "routine",
    [
      "deaf"
    ],
    [
      130
    ]
  ],
  [
    "Cannot afford hypertension medicine",
    "St. Mary",
    "adult-only",
    "today",
    [
      "medicine"
    ],
    [
      4,
      104
    ]
  ],
  [
    "Pregnant teenager seeking help",
    "Clarendon",
    "family",
    "routine",
    [
      "pregnancy",
      "education"
    ],
    [
      15,
      104
    ]
  ],
  [
    "Survivor in immediate danger",
    "Portland",
    "adult-only",
    "danger",
    [
      "abuse"
    ],
    [
      17,
      14
    ],
    "police"
  ],
  [
    "Rural caregiver without reliable connectivity",
    "St. Elizabeth",
    "senior",
    "routine",
    [
      "senior",
      "transport"
    ],
    [
      16,
      49
    ]
  ],
  [
    "Caregiver arranging several services",
    "Trelawny",
    "family",
    "routine",
    [
      "child",
      "medicine",
      "money"
    ],
    [
      56,
      4,
      1
    ]
  ],
  [
    "Hurricane-displaced family",
    "St. Thomas",
    "family",
    "today",
    [
      "disaster",
      "housing",
      "food"
    ],
    [
      20,
      46,
      1
    ]
  ],
  [
    "Young adult seeking employment",
    "Manchester",
    "adult-only",
    "routine",
    [
      "work"
    ],
    [
      3,
      60
    ]
  ],
  [
    "Older adult with no money for meals",
    "St. Catherine",
    "senior",
    "today",
    [
      "food",
      "money"
    ],
    [
      49,
      1
    ]
  ],
  [
    "Child abuse concern",
    "St. Ann",
    "family",
    "danger",
    [
      "childSafety"
    ],
    [
      13
    ],
    "child-report"
  ],
  [
    "Adult experiencing mental health crisis",
    "Kingston",
    "adult-only",
    "danger",
    [
      "mental"
    ],
    [
      149
    ],
    "mental-health"
  ],
  [
    "Student seeking vocational training",
    "Hanover",
    "adult-only",
    "routine",
    [
      "education",
      "work"
    ],
    [
      3,
      58
    ]
  ],
  [
    "Adult needing birth certificate",
    "St. James",
    "adult-only",
    "routine",
    [
      "identity"
    ],
    [
      203
    ]
  ],
  [
    "Patient seeking HIV services",
    "Westmoreland",
    "adult-only",
    "routine",
    [
      "hiv",
      "medicine"
    ],
    [
      253,
      4
    ]
  ],
  [
    "Person seeking drug counselling",
    "St. Andrew",
    "adult-only",
    "routine",
    [
      "substance"
    ],
    [
      12,
      145
    ]
  ],
  [
    "Person needs legal guidance after crime",
    "St. Mary",
    "adult-only",
    "routine",
    [
      "legal"
    ],
    [
      68,
      14
    ]
  ],
  [
    "Household uncertain about support",
    "Clarendon",
    "unspecified",
    "routine",
    [
      "unsure"
    ],
    [
      49,
      104
    ]
  ],
  [
    "Adult with disability needs registration information",
    "Portland",
    "adult-only",
    "routine",
    [
      "disability"
    ],
    [
      81
    ]
  ],
  [
    "Parent concerned about hearing loss",
    "St. Elizabeth",
    "family",
    "routine",
    [
      "deaf",
      "child"
    ],
    [
      128,
      56
    ]
  ],
  [
    "Older resident needs a white cane",
    "Trelawny",
    "senior",
    "routine",
    [
      "blind"
    ],
    [
      185
    ]
  ],
  [
    "Family cannot afford school meals",
    "St. Thomas",
    "family",
    "today",
    [
      "food",
      "education"
    ],
    [
      54,
      3
    ]
  ],
  [
    "Recently unemployed adult facing housing loss",
    "Manchester",
    "adult-only",
    "today",
    [
      "work",
      "housing"
    ],
    [
      3,
      46
    ]
  ],
  [
    "Adult wants to return to school",
    "St. Catherine",
    "adult-only",
    "routine",
    [
      "education"
    ],
    [
      58
    ]
  ],
  [
    "Adult with missing civil registration",
    "St. Ann",
    "adult-only",
    "routine",
    [
      "identity",
      "legal"
    ],
    [
      205,
      68
    ]
  ],
  [
    "Mother needs antenatal care and income support",
    "Kingston",
    "family",
    "routine",
    [
      "pregnancy",
      "money"
    ],
    [
      104,
      1
    ]
  ],
  [
    "Older resident cannot afford medication",
    "Hanover",
    "senior",
    "today",
    [
      "medicine",
      "senior"
    ],
    [
      4,
      16
    ]
  ],
  [
    "Deaf resident seeking employment",
    "St. James",
    "adult-only",
    "routine",
    [
      "deaf",
      "work"
    ],
    [
      130,
      3
    ]
  ],
  [
    "Blind resident needs identity documents",
    "Westmoreland",
    "adult-only",
    "routine",
    [
      "blind",
      "identity"
    ],
    [
      182,
      203
    ]
  ],
  [
    "Displaced older resident after flooding",
    "St. Andrew",
    "senior",
    "today",
    [
      "disaster",
      "housing",
      "senior"
    ],
    [
      20,
      46,
      16
    ]
  ],
  [
    "Family seeking child development and food",
    "St. Mary",
    "family",
    "routine",
    [
      "child",
      "food"
    ],
    [
      56,
      54
    ]
  ],
  [
    "Adult seeking shelter and substance support",
    "Clarendon",
    "adult-only",
    "today",
    [
      "housing",
      "substance"
    ],
    [
      46,
      12
    ]
  ],
  [
    "Domestic violence survivor seeking legal support",
    "Portland",
    "adult-only",
    "today",
    [
      "abuse",
      "legal"
    ],
    [
      17,
      68
    ],
    "victim-services"
  ],
  [
    "Child needs mental health and education support",
    "St. Elizabeth",
    "family",
    "routine",
    [
      "mental",
      "education"
    ],
    [
      151,
      3
    ]
  ],
  [
    "Caregiver asking about older relative services",
    "Trelawny",
    "senior",
    "routine",
    [
      "senior"
    ],
    [
      16,
      250
    ]
  ],
  [
    "Adult needs accessible health support",
    "St. Thomas",
    "adult-only",
    "routine",
    [
      "disability",
      "medicine"
    ],
    [
      81,
      4
    ]
  ],
  [
    "Person needs transport but no confirmed transport benefit",
    "Manchester",
    "adult-only",
    "routine",
    [
      "transport"
    ],
    [
      49,
      104
    ]
  ],
  [
    "Household wants to find income assistance",
    "St. Catherine",
    "family",
    "routine",
    [
      "money"
    ],
    [
      1,
      19
    ]
  ],
  [
    "Citizen prefers not to give parish",
    "",
    "unspecified",
    "routine",
    [
      "unsure"
    ],
    [
      49
    ]
  ],
  [
    "Urgent medical emergency without selected needs",
    "",
    "adult-only",
    "danger",
    [],
    [],
    "ambulance"
  ],
  [
    "Immediate danger without selected needs",
    "",
    "unspecified",
    "danger",
    [],
    [],
    "police"
  ],
  [
    "Adult seeking mental health and work support",
    "St. Ann",
    "adult-only",
    "routine",
    [
      "mental",
      "work"
    ],
    [
      149,
      3
    ]
  ],
  [
    "Family needs public assistance and identity documents",
    "Kingston",
    "family",
    "routine",
    [
      "money",
      "identity"
    ],
    [
      1,
      203
    ]
  ],
  [
    "Young caregiver seeks food and employment support",
    "Hanover",
    "adult-only",
    "today",
    [
      "food",
      "work"
    ],
    [
      49,
      3
    ]
  ],
  [
    "Older resident with vision and hearing support needs",
    "St. James",
    "senior",
    "routine",
    [
      "blind",
      "deaf"
    ],
    [
      182,
      130
    ]
  ],
  [
    "Family needs disaster support and health care",
    "Westmoreland",
    "family",
    "today",
    [
      "disaster",
      "medicine"
    ],
    [
      20,
      4
    ]
  ],
  [
    "Frontline worker reviewing fictional multi-need discharge",
    "St. Andrew",
    "adult-only",
    "today",
    [
      "medicine",
      "housing",
      "transport"
    ],
    [
      4,
      46,
      49
    ]
  ]
];
function runCases(cases,data,needs,makePlan,today){const failures=[];for(const [label,parish,age,urgency,selected,expected,route] of cases){const p=makePlan(data,selected,parish,urgency,age,today,needs);const ids=new Set(p.entries.flatMap(e=>e.options.map(o=>o.id)));const missing=expected.filter(n=>!ids.has("jm-sp-"+String(n).padStart(4,"0")));if(missing.length||route&&!p.routes.some(r=>r.id===route)||p.entries.length!==selected.length)failures.push({label,missing,route,actual:[...ids]});}return {passed:cases.length-failures.length,total:cases.length,failures}}
const result=runCases(cases,data,needs,makePlan,process.argv[2]||new Date().toISOString().slice(0,10));
console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1;
