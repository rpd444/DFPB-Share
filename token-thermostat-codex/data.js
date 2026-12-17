const models = [
 {
  "id": "gpt-6-luna",
  "name": "GPT-6 Luna",
  "rates": [
   0.1,
   0.01,
   0.5
  ],
  "rows": {
   "max": {
    "score": 27.9,
    "cost": 0.2038,
    "out": 75296,
    "thinking": 57562,
    "financeAndAccounting": 33.9,
    "strategyAndOps": 43.2,
    "legal": 32.2,
    "engineering": 33.3,
    "bl": 61.2,
    "ci": 1.8
   },
   "xhigh": {
    "score": 23.5,
    "cost": 0.135,
    "out": 43893,
    "thinking": 30020,
    "financeAndAccounting": 30.6,
    "strategyAndOps": 39.4,
    "legal": 28.4,
    "engineering": 29,
    "bl": 59.4,
    "ci": 3
   },
   "high": {
    "score": 21.5,
    "cost": 0.0845,
    "out": 32839,
    "thinking": 21618,
    "financeAndAccounting": 29.3,
    "strategyAndOps": 37.8,
    "legal": 26.7,
    "engineering": 27.3,
    "bl": 58,
    "ci": 3
   },
   "medium": {
    "score": 18.5,
    "cost": 0.0459,
    "out": 19823,
    "thinking": 11043,
    "financeAndAccounting": 26.3,
    "strategyAndOps": 33.8,
    "legal": 24.5,
    "engineering": 24.9,
    "bl": 56.7,
    "ci": 3.1
   },
   "low": {
    "score": 9.7,
    "cost": 0.0056,
    "out": 3296,
    "thinking": 702,
    "financeAndAccounting": 17.2,
    "strategyAndOps": 16.8,
    "legal": 16.3,
    "engineering": 18.7,
    "bl": 52,
    "ci": 4.2
   },
   "none": {
    "score": 9.4,
    "cost": 0.0985,
    "out": 10059,
    "thinking": 0,
    "financeAndAccounting": 19,
    "strategyAndOps": 17,
    "legal": 16.6,
    "engineering": 16.6,
    "bl": 43.7,
    "ci": 3.8
   }
  }
 },
 {
  "id": "gpt-6-1-terra",
  "name": "GPT-6.1 Terra",
  "rates": [
   1,
   0.05,
   5
  ],
  "rows": {
   "max": {
    "score": 51.4,
    "cost": 0.9611,
    "out": 59883,
    "thinking": 39362,
    "financeAndAccounting": 49,
    "strategyAndOps": 50,
    "legal": 46.4,
    "engineering": 54.8,
    "bl": 71.4,
    "ci": 3.1
   },
   "xhigh": {
    "score": 45.3,
    "cost": 0.4007,
    "out": 26200,
    "thinking": 14193,
    "financeAndAccounting": 47.6,
    "strategyAndOps": 48.7,
    "legal": 43.8,
    "engineering": 49.4,
    "bl": 68.4,
    "ci": 6.1
   },
   "high": {
    "score": 42.5,
    "cost": 0.2593,
    "out": 16746,
    "thinking": 7618,
    "financeAndAccounting": 44.2,
    "strategyAndOps": 47.4,
    "legal": 42.5,
    "engineering": 46.5,
    "bl": 70.4,
    "ci": 3.6
   },
   "medium": {
    "score": 38.1,
    "cost": 0.1688,
    "out": 10875,
    "thinking": 4055,
    "financeAndAccounting": 42.5,
    "strategyAndOps": 45.4,
    "legal": 40.5,
    "engineering": 42.6,
    "bl": 69.4,
    "ci": 3.6
   },
   "low": {
    "score": 29.4,
    "cost": 0.0713,
    "out": 4422,
    "thinking": 950,
    "financeAndAccounting": 37.9,
    "strategyAndOps": 42.2,
    "legal": 37.3,
    "engineering": 35.2
   },
   "none": {
    "score": 30.5,
    "cost": 0.2259,
    "out": 9488,
    "thinking": 0,
    "financeAndAccounting": 33.5,
    "strategyAndOps": 40,
    "legal": 28.2,
    "engineering": 32.8
   }
  }
 },
 {
  "id": "gpt-6-2-sol",
  "name": "GPT-6.2 Sol",
  "rates": [
   2,
   0.1,
   10
  ],
  "rows": {
   "max": {
    "score": 57.3,
    "cost": 1.0144,
    "out": 40360,
    "thinking": 22800,
    "financeAndAccounting": 57.2,
    "strategyAndOps": 59.4,
    "legal": 55,
    "engineering": 61.2,
    "bl": 75.6,
    "ci": 3.7
   },
   "xhigh": {
    "score": 55.6,
    "cost": 0.648,
    "out": 24323,
    "thinking": 11055,
    "financeAndAccounting": 55.5,
    "strategyAndOps": 57.9,
    "legal": 52.8,
    "engineering": 59.8,
    "bl": 76.4,
    "ci": 6.7
   },
   "high": {
    "score": 54.8,
    "cost": 0.5636,
    "out": 20160,
    "thinking": 8116,
    "financeAndAccounting": 54.8,
    "strategyAndOps": 58,
    "legal": 51.4,
    "engineering": 58.7,
    "bl": 76.7,
    "ci": 3.1
   },
   "medium": {
    "score": 52.4,
    "cost": 0.4061,
    "out": 13651,
    "thinking": 4402,
    "financeAndAccounting": 51.6,
    "strategyAndOps": 56.3,
    "legal": 48.8,
    "engineering": 56,
    "bl": 76.9,
    "ci": 3.1
   },
   "low": {
    "score": 40.6,
    "cost": 0.1836,
    "out": 5980,
    "thinking": 1310,
    "financeAndAccounting": 42.3,
    "strategyAndOps": 48.4,
    "legal": 40.2,
    "engineering": 44.4,
    "bl": 68.3,
    "ci": 2.7
   }
  }
 },
 {
  "id": "gpt-6-2-astra",
  "name": "GPT-6.2 Astra",
  "rates": [
   8,
   0.4,
   40
  ],
  "rows": {
   "max": {
    "score": 62.2,
    "cost": 3.9979,
    "out": 41029,
    "thinking": 26150,
    "financeAndAccounting": 60.9,
    "strategyAndOps": 63.3,
    "legal": 58.7,
    "engineering": 66.7,
    "bl": 78,
    "ci": 4
   },
   "xhigh": {
    "score": 61.8,
    "cost": 2.5211,
    "out": 22238,
    "thinking": 11095,
    "financeAndAccounting": 60.2,
    "strategyAndOps": 62,
    "legal": 56.9,
    "engineering": 65.3,
    "bl": 79.7,
    "ci": 7.4
   },
   "high": {
    "score": 60.3,
    "cost": 2.0739,
    "out": 17828,
    "thinking": 7931,
    "financeAndAccounting": 59,
    "strategyAndOps": 61.6,
    "legal": 56.1,
    "engineering": 63.7,
    "bl": 79.3,
    "ci": 3.5
   },
   "medium": {
    "score": 57,
    "cost": 1.6177,
    "out": 13165,
    "thinking": 5547,
    "financeAndAccounting": 54.5,
    "strategyAndOps": 57.3,
    "legal": 52.7,
    "engineering": 59.9,
    "bl": 80.6,
    "ci": 3.8
   },
   "low": {
    "score": 45.7,
    "cost": 0.6617,
    "out": 5216,
    "thinking": 1476,
    "financeAndAccounting": 45.1,
    "strategyAndOps": 48.6,
    "legal": 45.6,
    "engineering": 50.5,
    "bl": 73.9,
    "ci": 1.8
   }
  }
 },
 {
  "id": "gpt-6-3-astra",
  "name": "GPT-6.3 Astra",
  "rates": [
   8,
   0.4,
   40
  ],
  "rows": {
   "persistent": {
    "score": 63,
    "cost": 18.534,
    "out": 83469,
    "thinking": 47251,
    "financeAndAccounting": 60.4,
    "strategyAndOps": 62.9,
    "legal": 59.3,
    "engineering": 66.8
   },
   "max": {
    "score": 64,
    "cost": 6.1309,
    "out": 44633,
    "thinking": 24631,
    "financeAndAccounting": 60.7,
    "strategyAndOps": 63.4,
    "legal": 58.1,
    "engineering": 68.3,
    "bl": 83.4,
    "ci": 5.3
   },
   "xhigh": {
    "score": 62.2,
    "cost": 2.7371,
    "out": 20164,
    "thinking": 7303,
    "financeAndAccounting": 60.2,
    "strategyAndOps": 62.6,
    "legal": 57.8,
    "engineering": 65.8
   },
   "high": {
    "score": 61.1,
    "cost": 1.951,
    "out": 13992,
    "thinking": 3654,
    "financeAndAccounting": 59.6,
    "strategyAndOps": 61.7,
    "legal": 56.9,
    "engineering": 64.9
   },
   "medium": {
    "score": 57.2,
    "cost": 1.0136,
    "out": 7939,
    "thinking": 1164,
    "financeAndAccounting": 54.8,
    "strategyAndOps": 58,
    "legal": 53.3,
    "engineering": 59.7
   },
   "low": {
    "score": 43.2,
    "cost": 0.3854,
    "out": 3128,
    "thinking": 191,
    "financeAndAccounting": 46.9,
    "strategyAndOps": 50,
    "legal": 46.2,
    "engineering": 48.8
   }
  }
 }
];

// Artificial Analysis API snapshot, December 14, 2026 (Pacific).
const aaSnapshot = {
  "gpt-6-3-astra@low": {
    "score": 43,
    "cost": 0.39
  },
  "gpt-6-1-terra@none": {
    "score": 30,
    "cost": 0.23
  },
  "gpt-6-luna@xhigh": {
    "score": 23,
    "cost": 0.14
  },
  "gpt-6-3-astra@max": {
    "score": 64,
    "cost": 6.13
  },
  "gpt-6-3-astra@xhigh": {
    "score": 62,
    "cost": 2.74
  },
  "gpt-6-2-sol@xhigh": {
    "score": 56,
    "cost": 0.65
  },
  "gpt-6-luna@medium": {
    "score": 18,
    "cost": 0.0459
  },
  "gpt-6-3-astra@persistent": {
    "score": 63,
    "cost": 18.53
  },
  "gpt-6-2-astra@xhigh": {
    "score": 62,
    "cost": 2.52
  },
  "gpt-6-luna@none": {
    "score": 9,
    "cost": 0.0985
  },
  "gpt-6-luna@max": {
    "score": 28,
    "cost": 0.2
  },
  "gpt-6-2-astra@max": {
    "score": 62,
    "cost": 4
  },
  "gpt-6-3-astra@high": {
    "score": 61,
    "cost": 1.95
  },
  "gpt-6-luna@high": {
    "score": 21,
    "cost": 0.0845
  },
  "gpt-6-2-sol@medium": {
    "score": 52,
    "cost": 0.41
  },
  "gpt-6-3-astra@medium": {
    "score": 57,
    "cost": 1.01
  },
  "gpt-6-2-astra@medium": {
    "score": 57,
    "cost": 1.62
  },
  "gpt-6-2-sol@max": {
    "score": 57,
    "cost": 1.01
  },
  "gpt-6-2-sol@low": {
    "score": 41,
    "cost": 0.18
  },
  "gpt-6-1-terra@max": {
    "score": 51,
    "cost": 0.96
  },
  "gpt-6-luna@low": {
    "score": 10,
    "cost": 0.0056
  },
  "gpt-6-1-terra@medium": {
    "score": 38,
    "cost": 0.17
  },
  "gpt-6-1-terra@low": {
    "score": 29,
    "cost": 0.0713
  },
  "gpt-6-2-astra@low": {
    "score": 46,
    "cost": 0.66
  },
  "gpt-6-2-sol@high": {
    "score": 55,
    "cost": 0.56
  },
  "gpt-6-1-terra@xhigh": {
    "score": 45,
    "cost": 0.4
  },
  "gpt-6-1-terra@high": {
    "score": 43,
    "cost": 0.26
  },
  "gpt-6-2-astra@high": {
    "score": 60,
    "cost": 2.07
  }
};
for (const m of models) for (const [e, row] of Object.entries(m.rows)) {
  Object.assign(row, aaSnapshot[m.id + "@" + e]);
}
