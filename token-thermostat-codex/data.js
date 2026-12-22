// Artificial Analysis v5.1 free API, retrieved 2026-12-21 Pacific (2026-12-22 UTC).
// Score, cost, domains and API rates are from that capture. Output and reasoning token counts
// remain the Dec 14 historical benchmark measurements (prior index), not v5.1 observations.
const aaSnapshotDate = "2026-12-22";
const aaSnapshotVersion = "5.1";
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
        "score": 24,
        "cost": 0.27,
        "out": 75296,
        "thinking": 57562,
        "legal": 33,
        "engineering": 29,
        "strategyAndOps": 41,
        "financeAndAccounting": 35
      },
      "xhigh": {
        "score": 21,
        "cost": 0.16,
        "out": 43893,
        "thinking": 30020,
        "legal": 29,
        "engineering": 26,
        "strategyAndOps": 38,
        "financeAndAccounting": 31
      },
      "high": {
        "score": 19,
        "cost": 0.11,
        "out": 32839,
        "thinking": 21618,
        "legal": 27,
        "engineering": 24,
        "strategyAndOps": 35,
        "financeAndAccounting": 29
      },
      "medium": {
        "score": 16,
        "cost": 0.0524,
        "out": 19823,
        "thinking": 11043,
        "legal": 25,
        "engineering": 22,
        "strategyAndOps": 32,
        "financeAndAccounting": 27
      },
      "low": {
        "score": 9,
        "cost": 0.0048,
        "out": 3296,
        "thinking": 702,
        "legal": 17,
        "engineering": 18,
        "strategyAndOps": 18,
        "financeAndAccounting": 17
      },
      "none": {
        "score": 9,
        "cost": 0.16,
        "out": 10059,
        "thinking": 0,
        "legal": 17,
        "engineering": 16,
        "strategyAndOps": 17,
        "financeAndAccounting": 19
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
        "score": 47,
        "cost": 1.08,
        "out": 59883,
        "thinking": 39362,
        "legal": 48,
        "engineering": 49,
        "strategyAndOps": 50,
        "financeAndAccounting": 52
      },
      "xhigh": {
        "score": 41,
        "cost": 0.46,
        "out": 26200,
        "thinking": 14193,
        "legal": 46,
        "engineering": 44,
        "strategyAndOps": 49,
        "financeAndAccounting": 49
      },
      "high": {
        "score": 38,
        "cost": 0.31,
        "out": 16746,
        "thinking": 7618,
        "legal": 44,
        "engineering": 41,
        "strategyAndOps": 47,
        "financeAndAccounting": 47
      },
      "medium": {
        "score": 34,
        "cost": 0.2,
        "out": 10875,
        "thinking": 4055,
        "legal": 42,
        "engineering": 38,
        "strategyAndOps": 45,
        "financeAndAccounting": 44
      },
      "low": {
        "score": 25,
        "cost": 0.0783,
        "out": 4422,
        "thinking": 950,
        "legal": 38,
        "engineering": 30,
        "strategyAndOps": 41,
        "financeAndAccounting": 39
      },
      "none": {
        "score": 28,
        "cost": 0.27,
        "out": 9488,
        "thinking": 0,
        "legal": 29,
        "engineering": 30,
        "strategyAndOps": 40,
        "financeAndAccounting": 35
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
        "score": 54,
        "cost": 1.14,
        "out": 40360,
        "thinking": 22800,
        "legal": 56,
        "engineering": 57,
        "strategyAndOps": 59,
        "financeAndAccounting": 58
      },
      "xhigh": {
        "score": 52,
        "cost": 0.73,
        "out": 24323,
        "thinking": 11055,
        "legal": 54,
        "engineering": 55,
        "strategyAndOps": 58,
        "financeAndAccounting": 56
      },
      "high": {
        "score": 51,
        "cost": 0.65,
        "out": 20160,
        "thinking": 8116,
        "legal": 53,
        "engineering": 54,
        "strategyAndOps": 57,
        "financeAndAccounting": 56
      },
      "medium": {
        "score": 48,
        "cost": 0.47,
        "out": 13651,
        "thinking": 4402,
        "legal": 50,
        "engineering": 51,
        "strategyAndOps": 55,
        "financeAndAccounting": 52
      },
      "low": {
        "score": 36,
        "cost": 0.22,
        "out": 5980,
        "thinking": 1310,
        "legal": 41,
        "engineering": 40,
        "strategyAndOps": 46,
        "financeAndAccounting": 42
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
      "max": {
        "score": 61,
        "cost": 8.06,
        "out": 44633,
        "thinking": 24631,
        "legal": 60,
        "engineering": 65,
        "strategyAndOps": 65,
        "financeAndAccounting": 63
      },
      "xhigh": {
        "score": 59,
        "cost": 3.37,
        "out": 20164,
        "thinking": 7303,
        "legal": 59,
        "engineering": 62,
        "strategyAndOps": 64,
        "financeAndAccounting": 62
      },
      "high": {
        "score": 58,
        "cost": 2.39,
        "out": 13992,
        "thinking": 3654,
        "legal": 58,
        "engineering": 61,
        "strategyAndOps": 63,
        "financeAndAccounting": 61
      },
      "medium": {
        "score": 54,
        "cost": 1.2,
        "out": 7939,
        "thinking": 1164,
        "legal": 54,
        "engineering": 56,
        "strategyAndOps": 58,
        "financeAndAccounting": 56
      },
      "low": {
        "score": 39,
        "cost": 0.41,
        "out": 3128,
        "thinking": 191,
        "legal": 47,
        "engineering": 44,
        "strategyAndOps": 48,
        "financeAndAccounting": 48
      }
    }
  }
];
