globalThis.equipmentCatalog = [
  {
    "id": "beaker",
    "name": "Beaker",
    "description": "Straight-sided vessel with a flat base and pouring spout for holding, mixing, and heating liquids.",
    "sizes": [
      "50 mL",
      "100 mL",
      "250 mL",
      "500 mL",
      "1000 mL"
    ],
    "category": "Glassware & Transfer",
    "variations": [
      "Low-form",
      "Tall-form"
    ],
    "art": {
      "src": "beaker.png"
    },
    "variants": [
      {
        "name": "Low-form",
        "art": {
          "src": "beaker.png"
        },
        "description": "Wide, low vessel for holding, mixing, and heating liquids."
      },
      {
        "name": "Tall-form",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            1
          ],
          "ratio": 1
        },
        "description": "Taller, narrower shape provides headroom for stirring."
      }
    ]
  },
  {
    "id": "erlenmeyer-flask",
    "name": "Erlenmeyer flask",
    "description": "Flat-bottomed conical flask with a narrow neck that helps limit splashing when swirling.",
    "sizes": [
      "50 mL",
      "125 mL",
      "250 mL",
      "500 mL",
      "1000 mL"
    ],
    "category": "Glassware & Transfer",
    "variations": [
      "Standard Erlenmeyer Flask",
      "Fernbach Flask",
      "Filtering Flask",
      "Baffled Erlenmeyer Flask",
      "Wide Neck Erlenmeyer Flask"
    ],
    "art": {
      "src": "erlenmeyer-flask.png"
    },
    "variants": [
      {
        "name": "Standard Erlenmeyer Flask",
        "art": {
          "src": "erlenmeyer-flask.png"
        },
        "description": "A flat-bottomed conical flask with a narrow neck for mixing liquids by swirling."
      },
      {
        "name": "Fernbach Flask",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            2
          ],
          "ratio": 1
        },
        "description": "Broad base increases the liquid surface for aeration."
      },
      {
        "name": "Filtering Flask",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            3
          ],
          "ratio": 1
        },
        "description": "Sidearm connects to a vacuum source for filtration."
      },
      {
        "name": "Baffled Erlenmeyer Flask",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            4
          ],
          "ratio": 1
        },
        "description": "Bottom indentations increase agitation during shaking."
      },
      {
        "name": "Wide Neck Erlenmeyer Flask",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            5
          ],
          "ratio": 1
        },
        "description": "Wide opening makes it easier to add solids."
      }
    ]
  },
  {
    "id": "boiling-flask",
    "name": "Boiling Flask",
    "description": "Round-bodied flask for heating liquids. Base shapes, neck configurations, and sidearms vary by design.",
    "sizes": [
      "100 mL",
      "250 mL",
      "500 mL",
      "1000 mL"
    ],
    "category": "Glassware & Transfer",
    "variations": [
      "Round-Bottom Boiling Flask",
      "Florence Flask (Flat-Bottom Boiling Flask)",
      "Distillation Flask",
      "Claisen Flask",
      "2-Neck",
      "3-Neck",
      "4-Neck"
    ],
    "art": {
      "src": "variation-previews/flasks.png",
      "tile": [4, 3, 6],
      "ratio": 1
    },
    "variants": [
      {
        "name": "Round-Bottom Boiling Flask",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            6
          ],
          "ratio": 1
        },
        "description": "Round base distributes heat around the vessel and requires support."
      },
      {
        "name": "Florence Flask (Flat-Bottom Boiling Flask)",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            7
          ],
          "ratio": 1
        },
        "description": "Flat base sits upright on the bench."
      },
      {
        "name": "Distillation Flask",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            8
          ],
          "ratio": 1
        },
        "description": "Sidearm directs vapor to a condenser."
      },
      {
        "name": "Claisen Flask",
        "art": {
          "src": "claisen-flask-v2.png"
        },
        "description": "Forked neck and sidearm provide separate connections for distillation."
      },
      {
        "name": "2-Neck",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            10
          ],
          "ratio": 1
        },
        "description": "Two necks accept two separate fittings."
      },
      {
        "name": "3-Neck",
        "art": {
          "src": "variation-previews/flasks.png",
          "tile": [
            4,
            3,
            11
          ],
          "ratio": 1
        },
        "description": "Three necks accept three separate fittings."
      },
      {
        "name": "4-Neck",
        "art": {
          "src": "four-neck-flask-v2.png"
        },
        "description": "Four upright necks accommodate four fittings."
      }
    ]
  },
  {
    "id": "test-tube",
    "name": "Test tube",
    "description": "Standard open laboratory tube with a rounded bottom for holding or mixing small samples.",
    "sizes": [
      "13 × 100 mm; 16 × 150 mm; 18 × 150 mm"
    ],
    "category": "Glassware & Transfer",
    "variations": [],
    "art": {
      "src": "test-tube.png"
    },
    "variants": []
  },
  {
    "id": "volumetric-flask",
    "name": "Volumetric flask",
    "description": "Flask with a narrow, marked neck for preparing a solution to one fixed volume.",
    "sizes": [
      "25 mL",
      "50 mL",
      "100 mL",
      "250 mL",
      "500 mL",
      "1000 mL"
    ],
    "category": "Glassware & Transfer",
    "variations": [],
    "art": {
      "src": "volumetric-flask.png"
    },
    "variants": []
  },
  {
    "id": "watch-glass",
    "name": "Watch glass",
    "description": "Shallow concave glass disk for holding small samples, covering beakers, or evaporating small amounts of liquid.",
    "sizes": [
      "50 mm",
      "75 mm",
      "100 mm"
    ],
    "category": "Glassware & Transfer",
    "variations": [],
    "art": {
      "src": "watch-glass.png"
    },
    "variants": []
  },
  {
    "id": "glass-stirring-rod",
    "name": "Glass stirring rod",
    "description": "Solid glass rod with smooth ends for stirring liquids or guiding a pour.",
    "sizes": [
      "150 mm",
      "200 mm",
      "250 mm"
    ],
    "category": "Glassware & Transfer",
    "variations": [],
    "art": {
      "src": "glass-stirring-rod.png"
    },
    "variants": []
  },
  {
    "id": "dropper",
    "name": "Dropper",
    "description": "Graduated glass or plastic tube with a squeeze bulb for dispensing drops or transferring approximate liquid volumes.",
    "sizes": [
      "1 mL",
      "3 mL",
      "5 mL"
    ],
    "category": "Glassware & Transfer",
    "variations": [
      "Glass Dropper",
      "Plastic Dropper"
    ],
    "art": {
      "src": "dropper.png"
    },
    "variants": [
      {
        "name": "Glass Dropper",
        "art": {
          "src": "variation-previews/transfer.png",
          "tile": [
            4,
            3,
            1
          ],
          "ratio": 1
        },
        "description": "Graduated glass stem dispenses drops or approximate volumes."
      },
      {
        "name": "Plastic Dropper",
        "art": {
          "src": "plastic-dropper-v2.png"
        },
        "description": "Molded plastic bulb and graduated stem transfer small volumes."
      }
    ]
  },
  {
    "id": "funnel",
    "name": "Funnel",
    "description": "Cone with a narrow stem for directing liquids into a container or supporting filter paper.",
    "sizes": [
      "50 mm",
      "75 mm",
      "100 mm"
    ],
    "category": "Glassware & Transfer",
    "variations": [
      "Short stem",
      "Long stem"
    ],
    "art": {
      "src": "funnel.png"
    },
    "variants": [
      {
        "name": "Short stem",
        "art": {
          "src": "variation-previews/transfer.png",
          "tile": [
            4,
            3,
            3
          ],
          "ratio": 1
        },
        "description": "Short stem fits shallow receivers."
      },
      {
        "name": "Long stem",
        "art": {
          "src": "variation-previews/transfer.png",
          "tile": [
            4,
            3,
            4
          ],
          "ratio": 1
        },
        "description": "Long stem reaches farther into a receiving vessel."
      }
    ]
  },
  {
    "id": "wash-bottle",
    "name": "Wash bottle",
    "description": "Squeezable bottle with a bent nozzle for directing a stream of rinse liquid.",
    "sizes": [
      "250 mL",
      "500 mL",
      "1000 mL"
    ],
    "category": "Glassware & Transfer",
    "variations": [],
    "art": {
      "src": "wash-bottle.png"
    },
    "variants": []
  },
  {
    "id": "lab-spatula",
    "name": "Lab spatula",
    "description": "Small hand tool for lifting, scraping, or transferring solids. Its working end can be a flat blade, a scoop, a rounded or tapered tip, or a long scoopula trough.",
    "category": "Glassware & Transfer",
    "variations": [
      "Flat Blade",
      "Scoop",
      "Round",
      "Tapered",
      "Scoopula"
    ],
    "art": {
      "src": "lab-spatula.png"
    },
    "variants": [
      {
        "name": "Flat Blade",
        "art": {
          "src": "variation-previews/transfer.png",
          "tile": [
            4,
            3,
            5
          ],
          "ratio": 1
        },
        "description": "Flat blade lifts or scrapes solids."
      },
      {
        "name": "Scoop",
        "art": {
          "src": "variation-previews/transfer.png",
          "tile": [
            4,
            3,
            6
          ],
          "ratio": 1
        },
        "description": "Concave tip picks up loose powders."
      },
      {
        "name": "Round",
        "art": {
          "src": "variation-previews/transfer.png",
          "tile": [
            4,
            3,
            7
          ],
          "ratio": 1
        },
        "description": "Rounded paddle transfers material with a smooth edge."
      },
      {
        "name": "Tapered",
        "art": {
          "src": "variation-previews/transfer.png",
          "tile": [
            4,
            3,
            8
          ],
          "ratio": 1
        },
        "description": "Tapered tip reaches into narrow openings."
      },
      {
        "name": "Scoopula",
        "art": {
          "src": "scoopula-v2.png"
        },
        "description": "Long open trough scoops and directs granular solids."
      }
    ]
  },
  {
    "id": "tubing",
    "name": "Tubing",
    "description": "Carries gas or liquid between parts of a lab setup.",
    "category": "Glassware & Transfer",
    "variations": [
      "Straight glass delivery tube",
      "90° bent glass delivery tube",
      "Offset glass delivery tube",
      "Flexible tubing"
    ],
    "art": {
      "src": "variation-previews/tubing-1.png"
    },
    "variants": [
      {
        "name": "Straight glass delivery tube",
        "description": "Carries gas or liquid in a straight line.",
        "art": {
          "src": "variation-previews/tubing-1.png"
        }
      },
      {
        "name": "90° bent glass delivery tube",
        "description": "Turns a rigid line through a right angle.",
        "art": {
          "src": "variation-previews/tubing-2.png"
        }
      },
      {
        "name": "Offset glass delivery tube",
        "description": "Uses two bends to connect openings at different heights.",
        "art": {
          "src": "variation-previews/tubing-3.png"
        }
      },
      {
        "name": "Flexible tubing",
        "description": "Bends around equipment and connects fittings that need an adjustable path.",
        "art": {
          "src": "variation-previews/tubing-4.png"
        }
      }
    ]
  },
  {
    "id": "connectors",
    "name": "Connectors",
    "description": "Fittings that join, branch, or control flow through tubing.",
    "category": "Glassware & Transfer",
    "variations": [
      "Straight connector",
      "Elbow connector",
      "Y-connector",
      "T-connector",
      "Reducing connector",
      "Inline stopcock"
    ],
    "art": {
      "src": "variation-previews/connectors-1.png"
    },
    "variants": [
      {
        "name": "Straight connector",
        "description": "Joins two lengths of tubing end to end.",
        "art": {
          "src": "variation-previews/connectors-1.png"
        }
      },
      {
        "name": "Elbow connector",
        "description": "Joins two lengths of tubing at a right angle.",
        "art": {
          "src": "variation-previews/connectors-2.png"
        }
      },
      {
        "name": "Y-connector",
        "description": "Splits or joins flow through two angled branches.",
        "art": {
          "src": "variation-previews/connectors-3.png"
        }
      },
      {
        "name": "T-connector",
        "description": "Adds a perpendicular branch to a straight run.",
        "art": {
          "src": "variation-previews/connectors-4.png"
        }
      },
      {
        "name": "Reducing connector",
        "description": "Joins tubing with different diameters.",
        "art": {
          "src": "variation-previews/connectors-5.png"
        }
      },
      {
        "name": "Inline stopcock",
        "description": "Opens or closes the flow path through a line.",
        "art": {
          "src": "variation-previews/connectors-6.png"
        }
      }
    ]
  },
  {
    "id": "graduated-cylinder",
    "name": "Graduated cylinder",
    "description": "Tall, narrow vessel with a stable base and a marked scale for measuring liquid volume.",
    "sizes": [
      "10 mL",
      "25 mL",
      "50 mL",
      "100 mL",
      "250 mL",
      "500 mL"
    ],
    "category": "Measuring & Testing",
    "variations": [],
    "art": {
      "src": "graduated-cylinder-v2.png"
    },
    "variants": []
  },
  {
    "id": "digital-balance",
    "name": "Digital balance",
    "description": "Electronic instrument with a weighing platform and display for measuring mass.",
    "category": "Measuring & Testing",
    "variations": [
      "Top-loading balance",
      "Analytical balance"
    ],
    "art": {
      "src": "digital-balance.png"
    },
    "variants": [
      {
        "name": "Top-loading balance",
        "art": {
          "src": "variation-previews/instruments.png",
          "tile": [
            3,
            2,
            0
          ],
          "ratio": 1
        },
        "description": "Open platform is convenient for routine mass readings."
      },
      {
        "name": "Analytical balance",
        "art": {
          "src": "variation-previews/instruments.png",
          "tile": [
            3,
            2,
            1
          ],
          "ratio": 1
        },
        "description": "Draft shield reduces air movement for precise measurements."
      }
    ]
  },
  {
    "id": "weighing-boat",
    "name": "Weighing boat",
    "description": "Shallow plastic tray that holds a sample on a balance and helps transfer it afterward.",
    "category": "Measuring & Testing",
    "variations": [],
    "art": {
      "src": "weighing-boat.png"
    },
    "variants": []
  },
  {
    "id": "thermometer",
    "name": "Thermometer",
    "description": "Instrument for measuring temperature. Liquid-in-glass models use a marked scale, digital probes use a sensor and readout, and infrared models measure surface temperature without contact.",
    "category": "Measuring & Testing",
    "variations": [
      "Liquid-in-Glass",
      "Digital Probe",
      "Infrared"
    ],
    "art": {
      "src": "lab-thermometer.png"
    },
    "variants": [
      {
        "name": "Liquid-in-Glass",
        "art": {
          "src": "lab-thermometer.png"
        },
        "description": "Temperature is read from the top of the liquid column."
      },
      {
        "name": "Digital Probe",
        "art": {
          "src": "temperature-probe-with-readout.png"
        },
        "description": "Immersion probe sends readings to a digital display."
      },
      {
        "name": "Infrared",
        "art": {
          "src": "variation-previews/instruments.png",
          "tile": [
            3,
            2,
            4
          ],
          "ratio": 1
        },
        "description": "Reads surface temperature without direct contact."
      }
    ]
  },
  {
    "id": "pipette",
    "name": "Pipette",
    "description": "Calibrated liquid-transfer tube. A volumetric pipette delivers one fixed volume, while a graduated pipette has a scale for transferring different volumes.",
    "sizes": [
      "1 mL",
      "5 mL",
      "10 mL",
      "25 mL"
    ],
    "category": "Measuring & Testing",
    "variations": [
      "Volumetric",
      "Graduated"
    ],
    "art": {
      "src": "volumetric-pipette-and-filler-v2.png"
    },
    "variants": [
      {
        "name": "Volumetric",
        "art": {
          "src": "volumetric-pipette-and-filler-v2.png"
        },
        "description": "A single calibration line marks one fixed delivery volume."
      },
      {
        "name": "Graduated",
        "art": {
          "src": "variation-previews/testing.png",
          "tile": [
            3,
            3,
            0
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Multiple graduations let you choose a delivery volume."
      }
    ]
  },
  {
    "id": "burette",
    "name": "Burette",
    "description": "Long graduated tube with a stopcock near its tip for dispensing a measured volume, often during titration.",
    "sizes": [
      "10 mL",
      "25 mL",
      "50 mL"
    ],
    "category": "Measuring & Testing",
    "variations": [],
    "art": {
      "src": "burette-v2.png"
    },
    "variants": []
  },
  {
    "id": "ph-paper",
    "name": "pH paper",
    "description": "Paper that changes color on contact with a sample and is read against a chart to estimate pH.",
    "category": "Measuring & Testing",
    "variations": [],
    "art": {
      "src": "ph-paper.png"
    },
    "variants": []
  },
  {
    "id": "indicator-solution",
    "name": "Indicator solution",
    "description": "Liquid reagent that changes color over a characteristic pH range.",
    "category": "Measuring & Testing",
    "variations": [
      "Methyl Orange",
      "Methyl Red",
      "Bromothymol Blue",
      "Phenol Red",
      "Phenolphthalein",
      "Universal Indicator",
      "Red Cabbage Juice"
    ],
    "art": {
      "src": "indicator-solution.png"
    },
    "variants": [
      {
        "name": "Methyl Orange",
        "art": {
          "src": "variation-previews/testing.png",
          "tile": [
            3,
            3,
            1
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Changes from red toward yellow across an acidic range."
      },
      {
        "name": "Methyl Red",
        "art": {
          "src": "variation-previews/testing.png",
          "tile": [
            3,
            3,
            2
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Changes from red to yellow in a mildly acidic range."
      },
      {
        "name": "Bromothymol Blue",
        "art": {
          "src": "variation-previews/testing.png",
          "tile": [
            3,
            3,
            3
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Changes from yellow through green to blue around neutral pH."
      },
      {
        "name": "Phenol Red",
        "art": {
          "src": "variation-previews/testing.png",
          "tile": [
            3,
            3,
            4
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Changes from yellow toward red around neutral to mildly basic pH."
      },
      {
        "name": "Phenolphthalein",
        "art": {
          "src": "variation-previews/testing.png",
          "tile": [
            3,
            3,
            5
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Turns pink in moderately basic solutions."
      },
      {
        "name": "Universal Indicator",
        "art": {
          "src": "variation-previews/testing.png",
          "tile": [
            3,
            3,
            6
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Mixture of dyes shows a range of colors across the pH scale."
      },
      {
        "name": "Red Cabbage Juice",
        "art": {
          "src": "variation-previews/handling.png",
          "tile": [
            4,
            2,
            0
          ],
          "ratio": 1
        },
        "description": "Plant pigments change color in acidic and basic solutions."
      }
    ]
  },
  {
    "id": "matches",
    "name": "Matches",
    "description": "Short wooden sticks with coated tips, used to light a lab burner or alcohol lamp.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "matches-v2.png"
    },
    "variants": []
  },
  {
    "id": "wooden-splint",
    "name": "Wooden splint",
    "description": "Thin strip of wood used as a burning or glowing splint in gas tests.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "wooden-splint.png"
    },
    "variants": []
  },
  {
    "id": "alcohol-lamp",
    "name": "Alcohol lamp",
    "description": "Small fuel reservoir with a wick that provides a flame and a cap that covers the wick.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "alcohol-lamp.png"
    },
    "variants": []
  },
  {
    "id": "hot-plate",
    "name": "Hot plate",
    "description": "Electric benchtop heater with a flat surface for warming suitable vessels.",
    "category": "Heating & Handling",
    "variations": [
      "Heating only",
      "Heating with magnetic stirring"
    ],
    "art": {
      "src": "hot-plate.png"
    },
    "variants": [
      {
        "name": "Heating only",
        "art": {
          "src": "variation-previews/handling.png",
          "tile": [
            4,
            2,
            1
          ],
          "ratio": 1
        },
        "description": "Flat electric surface heats suitable lab vessels."
      },
      {
        "name": "Heating with magnetic stirring",
        "art": {
          "src": "variation-previews/handling.png",
          "tile": [
            4,
            2,
            2
          ],
          "ratio": 1
        },
        "description": "Heats a vessel while a magnetic bar stirs its contents."
      }
    ]
  },
  {
    "id": "bunsen-burner",
    "name": "Bunsen burner",
    "description": "Gas burner with an adjustable air inlet that changes the character of its flame.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "bunsen-burner.png"
    },
    "variants": []
  },
  {
    "id": "crucible-with-lid",
    "name": "Crucible with lid",
    "description": "Small porcelain cup with a fitted lid for heating solids at high temperatures.",
    "sizes": [
      "15 mL",
      "30 mL",
      "50 mL"
    ],
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "crucible-with-lid.png"
    },
    "variants": []
  },
  {
    "id": "evaporating-dish",
    "name": "Evaporating dish",
    "description": "Shallow porcelain dish, often with a pouring lip, used to evaporate solvent from a solution.",
    "sizes": [
      "35 mL",
      "75 mL",
      "150 mL"
    ],
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "evaporating-dish.png"
    },
    "variants": []
  },
  {
    "id": "beaker-tongs",
    "name": "Beaker tongs",
    "description": "Tongs with broad curved jaws shaped to grip the sides of a beaker.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "beaker-tongs.png"
    },
    "variants": []
  },
  {
    "id": "crucible-tongs",
    "name": "Crucible tongs",
    "description": "Metal tongs with narrow tips for gripping a crucible or lifting its lid.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "crucible-tongs.png"
    },
    "variants": []
  },
  {
    "id": "test-tube-holder",
    "name": "Test tube holder",
    "description": "Handheld spring-wire clamp that grips a test tube while it is moved or held.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "test-tube-holder-v2.png"
    },
    "variants": []
  },
  {
    "id": "tweezer",
    "name": "Tweezer",
    "description": "Small hand tool with two opposing tips for picking up and positioning small objects or solid samples.",
    "category": "Heating & Handling",
    "variations": [
      "Blunt",
      "Point",
      "Curved Blunt",
      "Curved Point",
      "Flat"
    ],
    "art": {
      "src": "variation-previews/handling.png",
      "tile": [
        4,
        2,
        3
      ],
      "ratio": 1
    },
    "variants": [
      {
        "name": "Blunt",
        "art": {
          "src": "variation-previews/handling.png",
          "tile": [
            4,
            2,
            3
          ],
          "ratio": 1
        },
        "description": "Straight rounded tips grip small pieces."
      },
      {
        "name": "Point",
        "art": {
          "src": "variation-previews/handling.png",
          "tile": [
            4,
            2,
            4
          ],
          "ratio": 1
        },
        "description": "Fine straight tips pick up very small pieces."
      },
      {
        "name": "Curved Blunt",
        "art": {
          "src": "variation-previews/handling.png",
          "tile": [
            4,
            2,
            5
          ],
          "ratio": 1
        },
        "description": "Bent rounded tips reach around obstructions."
      },
      {
        "name": "Curved Point",
        "art": {
          "src": "variation-previews/handling.png",
          "tile": [
            4,
            2,
            6
          ],
          "ratio": 1
        },
        "description": "Curved pointed tips reach small pieces at an angle."
      },
      {
        "name": "Flat",
        "art": {
          "src": "variation-previews/handling.png",
          "tile": [
            4,
            2,
            7
          ],
          "ratio": 1
        },
        "description": "Wide flat tips grip thin pieces over a larger area."
      }
    ]
  },
  {
    "id": "wire-gauze",
    "name": "Wire gauze",
    "description": "Square metal mesh with a ceramic center that supports glassware on a ring and helps spread heat.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "wire-gauze.png"
    },
    "variants": []
  },
  {
    "id": "clay-triangle",
    "name": "Clay triangle",
    "description": "Triangular wire frame with ceramic sleeves that supports a crucible on an iron ring.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "clay-triangle.png"
    },
    "variants": []
  },
  {
    "id": "tripod-stand",
    "name": "Tripod Stand",
    "description": "Three-legged metal stand with an open circular top for supporting wire gauze or a clay triangle above a burner.",
    "category": "Heating & Handling",
    "variations": [],
    "art": {
      "src": "tripod-stand.png"
    },
    "variants": []
  },
  {
    "id": "test-tube-rack",
    "name": "Test tube rack",
    "description": "Stand with openings that keep several test tubes upright.",
    "sizes": [
      "6 positions",
      "12 positions",
      "24 positions"
    ],
    "category": "Setup, Separation & Cleanup",
    "variations": [],
    "art": {
      "src": "test-tube-rack.png"
    },
    "variants": []
  },
  {
    "id": "ring-stand",
    "name": "Ring stand",
    "description": "Heavy base with a vertical metal rod that supports rings and clamps for lab setups.",
    "sizes": [
      "45 cm",
      "60 cm",
      "75 cm"
    ],
    "category": "Setup, Separation & Cleanup",
    "variations": [
      "Rectangular base",
      "Tripod base"
    ],
    "art": {
      "src": "rectangular-ring-stand-v4.png"
    },
    "variants": [
      {
        "name": "Rectangular base",
        "art": {
          "src": "rectangular-ring-stand-v4.png"
        },
        "description": "Offset upright leaves open space over the rectangular base."
      },
      {
        "name": "Tripod base",
        "art": {
          "src": "variation-previews/tripod-ring-stand.png"
        },
        "description": "Three-footed base supports an upright for rings and clamps."
      }
    ]
  },
  {
    "id": "iron-ring",
    "name": "Iron ring",
    "description": "Metal ring that mounts on a stand to support a funnel, gauze, or clay triangle.",
    "sizes": [
      "50 mm",
      "75 mm",
      "100 mm"
    ],
    "category": "Setup, Separation & Cleanup",
    "variations": [],
    "art": {
      "src": "iron-ring.png"
    },
    "variants": []
  },
  {
    "id": "utility-clamp",
    "name": "Utility clamp",
    "description": "Adjustable clamp with padded jaws that holds equipment on a ring stand.",
    "category": "Setup, Separation & Cleanup",
    "variations": [
      "Two-prong",
      "Three-prong"
    ],
    "art": {
      "src": "utility-clamp.png"
    },
    "variants": [
      {
        "name": "Two-prong",
        "art": {
          "src": "variation-previews/supports.png",
          "tile": [
            3,
            3,
            2
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Two padded prongs grip suitable apparatus."
      },
      {
        "name": "Three-prong",
        "art": {
          "src": "variation-previews/supports.png",
          "tile": [
            3,
            3,
            3
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Three padded prongs contact rounded glassware at multiple points."
      }
    ]
  },
  {
    "id": "burette-clamp",
    "name": "Burette clamp",
    "description": "Stand-mounted clamp designed to hold one or two burettes upright.",
    "category": "Setup, Separation & Cleanup",
    "variations": [
      "Single",
      "Double"
    ],
    "art": {
      "src": "burette-clamp.png"
    },
    "variants": [
      {
        "name": "Single",
        "art": {
          "src": "variation-previews/supports.png",
          "tile": [
            3,
            3,
            4
          ],
          "ratio": 1.0942452043369473
        },
        "description": "One pair of jaws holds one burette upright."
      },
      {
        "name": "Double",
        "art": {
          "src": "variation-previews/supports.png",
          "tile": [
            3,
            3,
            5
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Two sets of jaws hold two burettes upright."
      }
    ]
  },
  {
    "id": "rubber-stopper",
    "name": "Rubber stopper",
    "description": "Tapered rubber plug that fits a vessel opening. Bored versions have holes for tubing or a probe.",
    "sizes": [
      "Small",
      "Medium",
      "Large"
    ],
    "category": "Setup, Separation & Cleanup",
    "variations": [
      "Solid",
      "One-hole",
      "Two-hole"
    ],
    "art": {
      "src": "rubber-stoppers.png"
    },
    "variants": [
      {
        "name": "Solid",
        "art": {
          "src": "variation-previews/supports.png",
          "tile": [
            3,
            3,
            6
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Solid plug closes the vessel opening."
      },
      {
        "name": "One-hole",
        "art": {
          "src": "variation-previews/supports.png",
          "tile": [
            3,
            3,
            7
          ],
          "ratio": 1.0942452043369473
        },
        "description": "One hole accepts a tube or probe."
      },
      {
        "name": "Two-hole",
        "art": {
          "src": "variation-previews/supports.png",
          "tile": [
            3,
            3,
            8
          ],
          "ratio": 1.0942452043369473
        },
        "description": "Two holes allow separate fittings through the same plug."
      }
    ]
  },
  {
    "id": "filter-paper",
    "name": "Filter paper",
    "description": "Porous qualitative filter paper that holds back suspended solids as liquid passes through.",
    "category": "Setup, Separation & Cleanup",
    "variations": [],
    "art": {
      "src": "filter-paper.png"
    },
    "variants": []
  },
  {
    "id": "condenser",
    "name": "Condenser",
    "description": "Jacketed glassware that removes heat from vapor so it condenses into liquid.",
    "category": "Setup, Separation & Cleanup",
    "variations": [
      "Liebig",
      "Allihn",
      "Graham"
    ],
    "art": {
      "src": "liebig-condenser.png"
    },
    "variants": [
      {
        "name": "Liebig",
        "art": {
          "src": "liebig-condenser.png"
        },
        "description": "Straight vapor tube runs through the cooling jacket."
      },
      {
        "name": "Allihn",
        "art": {
          "src": "variation-previews/condensers.png",
          "tile": [
            3,
            1,
            1
          ],
          "ratio": 1
        },
        "description": "Bulbed vapor tube provides more surface area for condensation."
      },
      {
        "name": "Graham",
        "art": {
          "src": "variation-previews/condensers.png",
          "tile": [
            3,
            1,
            2
          ],
          "ratio": 1
        },
        "description": "Helical vapor tube provides a long path through the cooling jacket."
      }
    ]
  },
  {
    "id": "mortar-and-pestle",
    "name": "Mortar and pestle",
    "description": "Porcelain bowl and handheld grinding tool used together to crush or blend solids.",
    "sizes": [
      "60 mm",
      "100 mm",
      "150 mm"
    ],
    "category": "Setup, Separation & Cleanup",
    "variations": [],
    "art": {
      "src": "mortar-and-pestle.png"
    },
    "variants": []
  },
  {
    "id": "test-tube-brush",
    "name": "Test tube brush",
    "description": "Slender brush with bristles at one end for cleaning the inside of test tubes.",
    "category": "Setup, Separation & Cleanup",
    "variations": [],
    "art": {
      "src": "test-tube-brush.png"
    },
    "variants": []
  }
];
