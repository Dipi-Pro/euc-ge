/* ==========================================================================
   ZIPI.GE-ის კატალოგი: მოდელები, ნაწილები, აქსესუარები, ფასები.

   ამ ფაილს ჩვეულებრივ ადმინ პანელი ცვლის: https://zipi.ge/admin/
   ხელით რედაქტირებაც შეიძლება, მაგრამ ქვემოთ მონაცემები JSON-ის წესით უნდა
   დარჩეს (ორმაგი ბრჭყალები, მძიმეები, კომენტარების გარეშე), თორემ ადმინ
   პანელი და საიტის აწყობა ფაილს ვერ წაიკითხავს. ეს თავსართი რჩება ხელუხლებელი.

   meta: მაღაზიის მონაცემები
     whatsapp: ნომერი საერთაშორისო ფორმატში, მხოლოდ ციფრები (995598666111)
     warrantyMonths: გარანტია ძრავზე, კონტროლერზე და ელემენტებზე, თვეებში
     hoursOpen / hoursClose: საკონტაქტო საათები, ყოველდღე ("12:00")
     availability: მარაგის სტატუსი Google-ისთვის: null, "InStock", "PreOrder"
       ან "BackOrder". მოდელს შეიძლება საკუთარი "availability" ჰქონდეს.
   categories: განყოფილებები (ნაწილები, აქსესუარები, დამცავები, 3D ბეჭდვა) და
     მათი ქვეკატეგორიები { "id", "name": { "ka", "en" }, "children" }.
     id: მხოლოდ ლათინური ასოები, ციფრები და "-".
   extras: ნაწილები, აქსესუარები, დამცავები, 3D ბეჭდვა
     id, cat (განყოფილების გზა: "accessories/pads"), name, blurb (მოკლე),
     desc (ვრცელი აღწერა), specs ([{ "k": {ka,en}, "v": {ka,en} ან ტექსტი }]),
     priceGel (null = ფასი WhatsApp-ზე)
   brands: id, name, tagline, blurb
   wheels: მონობორბლები
     id (ბმულის ნაწილი: /monoborblebi/<id>/), brand, model, priceGel,
     oldPriceGel (გადახაზული ძველი ფასი ან null), blurb, features ({ka:[],en:[]}),
     specs:
       motorW / peakW: ძრავის ნომინალური / პიკური სიმძლავრე, ვატი
       batteryWh: ბატარეა, ვატ-საათი      voltage: ძაბვა, ვოლტი
       cells: ელემენტები (ტექსტი)          topSpeedKmh: მაქს. სიჩქარე, კმ/სთ
       rangeKm: მაქსიმალური გარბენი, კმ   tire: საბურავი (ტექსტი)
       suspensionMm: ამორტიზაციის სვლა, მმ (0 = არ აქვს)
       suspType: air, coil, hydraulic, hydraulicAir ან none
       weightKg: წონა, კგ                 maxLoadKg: რაიდერის მაქს. წონა, კგ
       chargerA / chargeH: კომპლექტის დამტენის დენი, ამპერი / დატენვის დრო, სთ
       fastA / fastH: მაქს. რეკომენდებული დენი / დატენვის დრო ამ დენით
       climbDeg: მაქს. აღმართი, გრადუსი    ip: წყალგამძლეობა (ტექსტი)
     უცნობი მნიშვნელობა: null (საიტზე "—").

   ფოტოები: assets/wheels/<id>/ საქაღალდეში, მთავარი ფოტო "1" (1.jpg), დანარჩენი
   2, 3, 4... ამ რიგით ჩანს გალერეაში. ადმინ პანელი ამას თავად აკეთებს.
   მონობორბალს ერთი ფოტო მაინც უნდა ჰქონდეს, თორემ საიტი არ აეწყობა.

   calcModels: მხოლოდ გარბენის კალკულატორისთვის, მოდელები, რომლებიც მაღაზიაში არ იყიდება
     (brand, model, wh, kg, range = მწარმოებლის მაქსიმალური გარბენი, კმ). საიტზე გვერდი არ აქვთ.
   ========================================================================== */
window.CATALOG = {
  "meta": {
    "shop": "ZIPI.GE",
    "currency": "GEL",
    "updated": "2026-12-27",
    "whatsapp": "995598666111",
    "warrantyMonths": 12,
    "hoursOpen": "12:00",
    "hoursClose": "20:00",
    "availability": null
  },
  "categories": [
    {
      "id": "parts",
      "name": {
        "ka": "ნაწილები",
        "en": "Parts"
      },
      "children": [
        {
          "id": "tires",
          "name": {
            "ka": "საბურავი",
            "en": "Tyres"
          }
        },
        {
          "id": "lubricants",
          "name": {
            "ka": "საპოხი მასალები",
            "en": "Lubricants"
          }
        }
      ]
    },
    {
      "id": "accessories",
      "name": {
        "ka": "აქსესუარები",
        "en": "Accessories"
      },
      "children": [
        {
          "id": "pads",
          "name": {
            "ka": "პადები",
            "en": "Pads"
          }
        },
        {
          "id": "seats",
          "name": {
            "ka": "დასაჯდომი",
            "en": "Seats"
          }
        },
        {
          "id": "alarms",
          "name": {
            "ka": "სიგნალი/სიგნალიზაცია",
            "en": "Horns & alarms"
          }
        },
        {
          "id": "lights",
          "name": {
            "ka": "ციმციმა",
            "en": "Flashing lights"
          }
        },
        {
          "id": "locks",
          "name": {
            "ka": "საკეტი",
            "en": "Locks"
          },
          "hidden": true
        },
        {
          "id": "mirrors",
          "name": {
            "ka": "სარკე",
            "en": "Mirrors"
          }
        },
        {
          "id": "air-pump",
          "name": {
            "ka": "ნასოსი",
            "en": "Air Pump"
          }
        }
      ]
    },
    {
      "id": "protection",
      "name": {
        "ka": "დამცავები",
        "en": "Protective gear"
      },
      "children": [
        {
          "id": "helmets",
          "name": {
            "ka": "ჩაფხუტი",
            "en": "Helmets"
          },
          "hidden": true
        },
        {
          "id": "knee",
          "name": {
            "ka": "მუხლის დამცავი",
            "en": "Knee guards"
          }
        },
        {
          "id": "elbow",
          "name": {
            "ka": "იდაყვის დამცავი",
            "en": "Elbow guards"
          }
        },
        {
          "id": "wrist",
          "name": {
            "ka": "მაჯის დამცავი",
            "en": "Wrist guards"
          }
        },
        {
          "id": "body",
          "name": {
            "ka": "სხეულის დამცავი",
            "en": "Body armour"
          }
        },
        {
          "id": "shorts",
          "name": {
            "ka": "შორტი",
            "en": "Padded shorts"
          },
          "hidden": true
        },
        {
          "id": "shoes",
          "name": {
            "ka": "ფეხსაცმელი",
            "en": "Shoes"
          },
          "hidden": true
        }
      ]
    },
    {
      "id": "print3d",
      "name": {
        "ka": "3D ბეჭდვა",
        "en": "3D printing"
      },
      "children": [
        {
          "id": "leaperkim",
          "name": {
            "ka": "LEAPERKIM",
            "en": "LEAPERKIM"
          },
          "children": [
            {
              "id": "sherman-p",
              "name": {
                "ka": "Sherman-P",
                "en": "Sherman-P"
              }
            },
            {
              "id": "lynx-s",
              "name": {
                "ka": "Lynx-S",
                "en": "Lynx-S"
              }
            },
            {
              "id": "patton-s",
              "name": {
                "ka": "Patton-S",
                "en": "Patton-S"
              }
            }
          ]
        },
        {
          "id": "nosfet",
          "name": {
            "ka": "NOSFET",
            "en": "NOSFET"
          },
          "children": [
            {
              "id": "aero",
              "name": {
                "ka": "Aero",
                "en": "Aero"
              }
            },
            {
              "id": "aeon",
              "name": {
                "ka": "Aeon",
                "en": "Aeon"
              }
            },
            {
              "id": "xeno",
              "name": {
                "ka": "Xeno",
                "en": "Xeno"
              }
            },
            {
              "id": "apex",
              "name": {
                "ka": "Apex",
                "en": "Apex"
              }
            }
          ]
        }
      ]
    }
  ],
  "extras": [
    {
      "id": "pads-universal-2",
      "cat": "accessories/pads",
      "name": {
        "ka": "2 ნაწილიანი უნივერსალი პადები",
        "en": "2-piece universal pads"
      },
      "priceGel": 150
    },
    {
      "id": "pads-universal-3",
      "cat": "accessories/pads",
      "name": {
        "ka": "3 ნაწილიანი უნივერსალი პადები",
        "en": "3-piece universal pads"
      },
      "priceGel": 250
    },
    {
      "id": "pads-nosfet-aeon",
      "cat": "accessories/pads",
      "name": {
        "ka": "პადები NOSFET Aeon-სთვის",
        "en": "Pads For NOSFET Aeon"
      },
      "priceGel": 250
    },
    {
      "id": "pads-nosfet-xeno",
      "cat": "accessories/pads",
      "name": {
        "ka": "პადები NOSFET Xeno-სთვის",
        "en": "Pads For NOSFET Xeno"
      },
      "priceGel": 260
    },
    {
      "id": "pads-leaperkim-all",
      "cat": "accessories/pads",
      "name": {
        "ka": "უნივერსალი პადები LEAPERKIM-სთვის",
        "en": "Universal pads for LEAPERKIM"
      },
      "priceGel": 250
    },
    {
      "id": "seat-lynx-s",
      "cat": "accessories/seats",
      "name": {
        "ka": "დასაჯდომი Lynx-S-სთვის",
        "en": "Sear For Lynx-S"
      },
      "priceGel": 240
    },
    {
      "id": "seat-nosfet-aeon-aero",
      "cat": "accessories/seats",
      "name": {
        "ka": "დასაჯდომი Aeon და Aero-სთვის",
        "en": "Seat For Aeon and Aero"
      },
      "priceGel": 220
    },
    {
      "id": "seat-sherman-p",
      "cat": "accessories/seats",
      "name": {
        "ka": "დასაჯდომი Sherman-P-სთვის",
        "en": "Seat For Sherman-P"
      },
      "priceGel": 240
    },
    {
      "id": "seat-nosfet-xeno",
      "cat": "accessories/seats",
      "name": {
        "ka": "დასაჯდომი Xeno-სთვის",
        "en": "Seat For Xeno"
      },
      "priceGel": 200
    },
    {
      "id": "alarm-pidzoom-fh60",
      "cat": "accessories/alarms",
      "priceGel": 180,
      "name": {
        "ka": "სიგნალი Pidzoom FH60",
        "en": "Horn Pidzoom FH60"
      },
      "blurb": {
        "ka": "120 dB უსადენო საყვირი თითის პულტით და მოძრაობის სიგნალიზაციით.",
        "en": "120 dB wireless horn with a finger remote and a motion alarm."
      },
      "desc": {
        "ka": "PIDZOOM Finger Horn FH60: უფრო ხმამაღალი უსადენო საყვირი ქალაქგარეთ და მანქანების ნაკადში სასიარულოდ. პულტი თითზე იკეთება: ცენტრალურ ღილაკზე დაჭერით საყვირი ირთვება, დანარჩენი ღილაკებით კი მოძრაობის სიგნალიზაცია ირთვება და ითიშება. თუ ჩართული სიგნალიზაციისას ბორბალს ვინმე შეეხება, საყვირი ხმას გამოსცემს. განკუთვნილია მონობორბლის, OneWheel-ის, სკეიტბორდის, სკუტერის და ველოსიპედის რაიდერებისთვის.",
        "en": "PIDZOOM Finger Horn FH60: a louder wireless horn for suburban roads and traffic. The remote is worn on a finger: the centre button sounds the horn, the other buttons arm and disarm the motion alarm. If someone moves the wheel while the alarm is armed, the horn sounds. Made for riders of electric unicycles, OneWheels, skateboards, scooters and bikes."
      },
      "specs": [
        {
          "k": {
            "ka": "ხმის სიძლიერე",
            "en": "Sound level"
          },
          "v": "120 dB"
        },
        {
          "k": {
            "ka": "საყვირის დიამეტრი",
            "en": "Horn diameter"
          },
          "v": {
            "ka": "70 მმ",
            "en": "70 mm"
          }
        },
        {
          "k": {
            "ka": "წონა",
            "en": "Weight"
          },
          "v": {
            "ka": "250 გ",
            "en": "250 g"
          }
        },
        {
          "k": {
            "ka": "ბატარეა",
            "en": "Battery"
          },
          "v": "780 mAh (7.4 V)"
        },
        {
          "k": {
            "ka": "ხმა",
            "en": "Sound"
          },
          "v": {
            "ka": "ელექტრონული საყვირი",
            "en": "Electronic horn"
          }
        },
        {
          "k": {
            "ka": "სიგნალიზაცია",
            "en": "Alarm"
          },
          "v": {
            "ka": "მოძრაობის სენსორი, ირთვება პულტით",
            "en": "Motion sensor, armed from the remote"
          }
        }
      ]
    },
    {
      "id": "alarm-pidzoom-fh30",
      "cat": "accessories/alarms",
      "priceGel": 110,
      "name": {
        "ka": "სიგნალი Pidzoom FH30",
        "en": "Horn Pidzoom FH30"
      },
      "blurb": {
        "ka": "115 dB კომპაქტური საყვირი თითის პულტით, სიგნალიზაციით და Type-C დატენვით.",
        "en": "Compact 115 dB horn with a finger remote, motion alarm and Type-C charging."
      },
      "desc": {
        "ka": "PIDZOOM Finger Horn FH30: პატარა და მსუბუქი (66 გ) უსადენო საყვირი ველობილიკებისთვის და ქალაქისთვის. პულტი თითზე ან საჭეზე მაგრდება: ცენტრალური ღილაკით საყვირი ირთვება, ზედა და ქვედა ღილაკებით მოძრაობის სიგნალიზაცია ირთვება და ითიშება. ერთი დატენვა 3–6 თვე ყოფნის. დამაგრება შეიძლება სამაგრით, Velcro-თი ან წებოვანი ფირფიტით. განკუთვნილია მონობორბლის, OneWheel-ის, სკეიტბორდის, სკუტერის და ველოსიპედის რაიდერებისთვის.",
        "en": "PIDZOOM Finger Horn FH30: a small, light (66 g) wireless horn for bike paths and the city. The remote goes on a finger or the handlebar: the centre button sounds the horn, the top and bottom buttons arm and disarm the motion alarm. One charge lasts 3–6 months. Mounts with a clamp base, Velcro or an adhesive pad. Made for riders of electric unicycles, OneWheels, skateboards, scooters and bikes."
      },
      "specs": [
        {
          "k": {
            "ka": "ხმის სიძლიერე",
            "en": "Sound level"
          },
          "v": "115 dB"
        },
        {
          "k": {
            "ka": "ზომა",
            "en": "Size"
          },
          "v": {
            "ka": "46 × 43 × 41 მმ",
            "en": "46 × 43 × 41 mm"
          }
        },
        {
          "k": {
            "ka": "წონა",
            "en": "Weight"
          },
          "v": {
            "ka": "66 გ",
            "en": "66 g"
          }
        },
        {
          "k": {
            "ka": "ბატარეა",
            "en": "Battery"
          },
          "v": "400 mAh (3.7 V)"
        },
        {
          "k": {
            "ka": "ერთი დატენვა",
            "en": "One charge lasts"
          },
          "v": {
            "ka": "3–6 თვე",
            "en": "3–6 months"
          }
        },
        {
          "k": {
            "ka": "დატენვა",
            "en": "Charging"
          },
          "v": {
            "ka": "USB Type-C, სრულად ~4 სთ (5 V, 2 A-მდე)",
            "en": "USB Type-C, full in ~4 h (5 V, up to 2 A)"
          }
        },
        {
          "k": {
            "ka": "წყალგამძლეობა",
            "en": "Water resistance"
          },
          "v": "IPX5"
        },
        {
          "k": {
            "ka": "ხმა",
            "en": "Sound"
          },
          "v": {
            "ka": "ელექტრონული საყვირი და ზარის ხმა",
            "en": "Electronic horn and bell sound"
          }
        },
        {
          "k": {
            "ka": "პულტი",
            "en": "Remote"
          },
          "v": {
            "ka": "Ø31 × 15 მმ, 2 × CR2016 ელემენტი",
            "en": "Ø31 × 15 mm, 2 × CR2016 cells"
          }
        },
        {
          "k": {
            "ka": "პულტის რადიუსი",
            "en": "Remote range"
          },
          "v": {
            "ka": "4 მ-მდე",
            "en": "Up to 4 m"
          }
        }
      ]
    },
    {
      "id": "mirror-pidzoom-helmet",
      "cat": "accessories/mirrors",
      "priceGel": 130,
      "name": {
        "ka": "ჩაფხუტის სარკე Pidzoom",
        "en": "Helmet Mirror Pidzoom"
      },
      "blurb": {
        "ka": "ჩაფხუტზე სამაგრი უკანა ხედის სარკე: ამოზნექილი და ბრტყელი სარკე, სამი სიგრძის ღერო.",
        "en": "Helmet-mounted rear-view mirror: convex and flat mirrors, three arm lengths."
      },
      "desc": {
        "ka": "PIDZOOM Helmet Mirror: უკანა ხედის სარკე ჩაფხუტზე, შექმნილი ელექტრო ტრანსპორტის რაიდერების საზოგადოებასთან ერთად. კომპლექტში ორი სარკეა: ამოზნექილი ფართო ხედისთვის და ბრტყელი უფრო ზუსტი, დეტალური ხედისთვის. ღეროს სამი სიგრძე და ოთხი სახის საძირე ნებისმიერ ჩაფხუტზე დამაგრების საშუალებას იძლევა. ორი სფერული სახსარი და ხელით მოსაჭერი ხრახნი კუთხეს მარტივად აწყობს და მყარად აფიქსირებს. სტაბილურია ~100 კმ/სთ-მდე სიჩქარეზე და ნახტომებზეც; ღეროს მომრგვალებული კიდეები ბასრი კუთხეების გარეშეა. განკუთვნილია მონობორბლის, სკუტერის და ველოსიპედის რაიდერებისთვის.",
        "en": "PIDZOOM Helmet Mirror: a rear-view mirror for your helmet, designed with input from the electric-vehicle riding community. It comes with two mirrors: convex for a wider view and flat for a more focused, detailed one. Three arm lengths and four base types fit any helmet. Two ball joints and thumb nuts make it easy to set the angle and lock it. Stable at up to ~100 km/h (62 mph) and over trail jumps; the arm has rounded edges with no sharp corners. Made for electric unicycle, scooter and bike riders."
      },
      "specs": [
        {
          "k": {
            "ka": "სარკეები",
            "en": "Mirrors"
          },
          "v": {
            "ka": "ამოზნექილი და ბრტყელი",
            "en": "Convex and flat"
          }
        },
        {
          "k": {
            "ka": "ღერო",
            "en": "Arm"
          },
          "v": {
            "ka": "3 სიგრძე, მომრგვალებული კიდეები",
            "en": "3 lengths, rounded edges"
          }
        },
        {
          "k": {
            "ka": "საძირე",
            "en": "Bases"
          },
          "v": {
            "ka": "4 სახის, ნებისმიერი ჩაფხუტისთვის",
            "en": "4 types, for any helmet"
          }
        },
        {
          "k": {
            "ka": "რეგულირება",
            "en": "Adjustment"
          },
          "v": {
            "ka": "2 სფერული სახსარი, ხელის ხრახნით",
            "en": "2 ball joints with thumb nuts"
          }
        },
        {
          "k": {
            "ka": "სტაბილურობა",
            "en": "Stability"
          },
          "v": {
            "ka": "~100 კმ/სთ-მდე (62 mph)",
            "en": "Up to ~100 km/h (62 mph)"
          }
        }
      ]
    },
    {
      "id": "mirror-wrist",
      "cat": "accessories/mirrors",
      "priceGel": 50,
      "name": {
        "ka": "მაჯის სარკე",
        "en": "Wrist mirror"
      },
      "blurb": {
        "ka": "ამოზნექილი სარკე Velcro-ს სამაგრით, ხელზე ან ხელთათმანზე.",
        "en": "A convex mirror on a Velcro strap, worn on the hand or glove."
      },
      "desc": {
        "ka": "კომპაქტური უკანა ხედის სარკე, რომელიც ხელზე იკეთება. Velcro-ს რეგულირებადი ღვედი ხელისგულზე ან ხელთათმანზე სწრაფად მაგრდება, ასე რომ, უკან გასახედად საკმარისია ხელის აწევა. ამოზნექილი ლინზა ფართო ხედს იძლევა და დამზადებულია დარტყმაგამძლე აკრილისგან. როცა არ გჭირდება, პატარა ზომის გამო ადვილად ინახება.",
        "en": "A compact rear-view mirror you wear on your hand. The adjustable Velcro strap goes around the palm or a glove in seconds, so a look behind is just a raise of the hand away. The convex lens gives a wide view and is made of impact-resistant acrylic. Small enough to stow easily when you don't need it."
      },
      "specs": [
        {
          "k": {
            "ka": "ლინზა",
            "en": "Lens"
          },
          "v": {
            "ka": "ამოზნექილი, დარტყმაგამძლე აკრილი",
            "en": "Convex, impact-resistant acrylic"
          }
        },
        {
          "k": {
            "ka": "დამაგრება",
            "en": "Mounting"
          },
          "v": {
            "ka": "Velcro-ს რეგულირებადი ღვედი ბალთით",
            "en": "Adjustable Velcro strap with buckle"
          }
        },
        {
          "k": {
            "ka": "ფერი",
            "en": "Colour"
          },
          "v": {
            "ka": "შავი",
            "en": "Black"
          }
        }
      ]
    },
    {
      "id": "air-pump-cyclami-portable-pump",
      "cat": "accessories/air-pump",
      "name": {
        "ka": "პორტატული ნასოსი CYCLAMI",
        "en": "Portable Pump CYCLAMI"
      },
      "priceGel": 120
    }
  ],
  "brands": [
    {
      "id": "nosfet",
      "name": "NOSFET",
      "tagline": {
        "ka": "მსუბუქი მაგნიუმის ჩარჩო",
        "en": "Light magnesium frames"
      },
      "blurb": {
        "ka": "მაგნიუმის ჩარჩო, 126V და 151V პლატფორმები, 24.5-დან 39 კგ-მდე.",
        "en": "Magnesium frames, 126V and 151V platforms, from 24.5 to 39 kg."
      }
    },
    {
      "id": "leaperkim",
      "name": "LEAPERKIM",
      "tagline": {
        "ka": "სიმძლავრე და გარბენი",
        "en": "Power and range"
      },
      "blurb": {
        "ka": "შორ მანძილზე რაიდერების არჩევანი. 4700 Wh-მდე ბატარეა და ჩარჩო, რომელიც ბევრს იტანს.",
        "en": "Long-distance riders pick. Up to 4700 Wh and a frame that can take a beating."
      }
    },
    {
      "id": "kingsong",
      "name": "KINGSONG",
      "tagline": {
        "ka": "ქალაქის მოდელებიდან ოფროუდამდე",
        "en": "From city wheels to off-road"
      },
      "blurb": {
        "ka": "მსუბუქი ქალაქის მოდელებიდან (14D Pro, 16S Pro) ოფროუდის F-სერიამდე (F16, F18): 420-დან 2664 Wh-მდე ბატარეა და ყველაზე ხელმისაწვდომი ფასები კატალოგში.",
        "en": "From light city wheels (14D Pro, 16S Pro) to the off-road F series (F16, F18): 420 to 2664 Wh and the most affordable prices in the catalogue."
      },
      "hidden": true
    }
  ],
  "wheels": [
    {
      "id": "nosfet-aero",
      "brand": "nosfet",
      "model": "Aero",
      "priceGel": 6000,
      "oldPriceGel": null,
      "blurb": {
        "ka": "24.5 კგ, მაგნიუმის ჩარჩო და 70 მმ ამორტიზაცია. Aero კატალოგში ამორტიზატორიანებს შორის ყველაზე მსუბუქი მოდელია.",
        "en": "24.5 kg, a magnesium frame, and 70 mm of suspension travel. Aero is the lightest model in the suspension lineup."
      },
      "features": {
        "ka": [
          "ჩარჩო ერთიანი მაგნიუმის შენადნობისგანაა ჩამოსხმული.",
          "ჭკვიანი ბატარეის მართვის სისტემის(BMS) მეშვეობით ბატარეის მდგომარეობა ტელეფონის აპლიკაციაში ჩანს.",
          "საბურავის შესაცვლელად გვერდითი პანელი რამდენიმე ჭანჭიკით იხსნება.",
          "სადგამი, სატარებელი სახელური, ორნაწილიანი სატალახე და სამრეჟიმიანი განათება დღის Led სანათით."
        ],
        "en": [
          "The frame is a single-piece casting of magnesium alloy.",
          "A smart battery management system (BMS) shows the battery's condition in the phone app.",
          "To change the tire, the side panel comes off with just a few bolts.",
          "Kickstand, carry handle, two-piece mudguard, and three-mode lighting with an LED daytime running light."
        ]
      },
      "specs": {
        "motorW": 2000,
        "peakW": 5000,
        "batteryWh": 1110,
        "voltage": 126,
        "cells": "Samsung 50S (21700)",
        "topSpeedKmh": 50,
        "rangeKm": 60,
        "tire": "3.0-R10",
        "suspensionMm": 70,
        "suspType": "hydraulic",
        "weightKg": 24.5,
        "chargerA": 5,
        "chargeH": "2.5-3",
        "fastA": 10,
        "fastH": "1.5",
        "maxLoadKg": 120,
        "climbDeg": null,
        "ip": "IPX6"
      }
    },
    {
      "id": "nosfet-aeon",
      "brand": "nosfet",
      "model": "Aeon",
      "priceGel": 6500,
      "oldPriceGel": null,
      "blurb": {
        "ka": "151V, 1300 Wh და 2200 W ძრავი (8000 W პიკზე) 12-ინჩიან დისკზე. Aero-ს კომპაქტური ჩარჩო, უფრო დიდი ბორბლით და მაღალი ძაბვით.",
        "en": "151V, 1300 Wh and a 2200 W motor (8000 W peak) on a 12-inch rim. The Aero's compact frame with a bigger wheel and a higher voltage."
      },
      "features": {
        "ka": [
          "მაგნიუმის კომპაქტური ჩარჩო 29 კგ წონით: ქალაქშიც მოქნილია და ხელში აწევაც არ გაგიჭირდება.",
          "90 მმ ამორტიზაცია; შეკუმშვის და დაბრუნების სიხისტე რეგულირდება.",
          "კომპლექტში ორი ზომის პედლის საფარია: დიდი და საშუალო.",
          "RGB უკანა სანათი ყველა მხრიდან ჩანს; წინა ფარი სიკაშკაშის რეგულირების 3 რეჟიმით",
          "სადგამით და დასაკეცი სატარებელი სახელურით."
        ],
        "en": [
          "Compact magnesium frame at 29 kg: It's nimble in the city, and it's easy to pick up and carry.",
          "90 mm of suspension travel with adjustable compression and rebound damping.",
          "Comes with two sizes of pedal pads: large and medium.",
          "RGB taillight visible from every angle; headlight with 3 brightness modes.",
          "Kickstand and folding carry handle."
        ]
      },
      "specs": {
        "motorW": 2200,
        "peakW": 8000,
        "batteryWh": 1300,
        "voltage": 151,
        "cells": "Samsung 50S (21700)",
        "topSpeedKmh": 60,
        "rangeKm": 80,
        "tire": "3.0-R12",
        "suspensionMm": 90,
        "suspType": "hydraulic",
        "weightKg": 29,
        "chargerA": 5,
        "chargeH": "2-3",
        "fastA": 10,
        "fastH": "1.5",
        "maxLoadKg": 120,
        "climbDeg": 35,
        "ip": "IPX6"
      }
    },
    {
      "id": "nosfet-xeno",
      "brand": "nosfet",
      "model": "Xeno",
      "priceGel": 8000,
      "oldPriceGel": null,
      "blurb": {
        "ka": "2500 W, 2200 Wh და 20-ინჩიანი ბორბალი 33 კილოგრამში. Xeno Nosfet-ის მსუბუქი სერიის ყველაზე დიდი მოდელია: გრძელ მარშრუტზე სტაბილურია, ხელში ასაწევად კი არც ისე მძიმე.",
        "en": "2500 W, 2200 Wh and a 20-inch wheel at 33 kg. The Xeno is the biggest of Nosfet's light series: steady on long routes, still manageable by hand."
      },
      "features": {
        "ka": [
          "ქარხნულ ტესტში 80 კგ წონის რაიდერმა საშუალოდ 36 კმ/სთ სიჩქარით ერთი დატენვით 103 კმ გაიარა.",
          "90 მმ ჰიდრავლიკური ამორტიზაცია რეგულირებადი შეკუმშვით და დაბრუნებით.",
          "სატარებელი სახელური მაქსიმალურად გაშლილ პოზიციაში იკეტება, რაც ხელით გაგორებას ამარტივებს."
        ],
        "en": [
          "In the factory test an 80 kg rider covered 103 km on one charge at a 36 km/h average.",
          "90 mm of hydraulic suspension with adjustable compression and rebound.",
          "The trolley handle locks in its fully extended position, making it easier to roll by hand."
        ]
      },
      "specs": {
        "motorW": 2500,
        "peakW": 10000,
        "batteryWh": 2200,
        "voltage": 126,
        "cells": "Samsung 50S (21700)",
        "topSpeedKmh": 75,
        "rangeKm": 110,
        "tire": "80/90-R14",
        "suspensionMm": 90,
        "suspType": "hydraulic",
        "weightKg": 33,
        "chargerA": 5,
        "chargeH": "4-5",
        "fastA": 10,
        "fastH": "2-2.5",
        "maxLoadKg": 120,
        "climbDeg": 40,
        "ip": "IPX6"
      }
    },
    {
      "id": "nosfet-apex",
      "brand": "nosfet",
      "model": "Apex",
      "priceGel": 9600,
      "oldPriceGel": null,
      "blurb": {
        "ka": "3200 W ძრავი და 2700 Wh ბატარეა 151V-ზე. Apex Nosfet-ის ფლაგმანია: ძრავი, ბატარეა და კონტროლერი Leaperkim-ის კონსტრუქციაა, ამორტიზაციის სვლა კი 150 მმ-მდე იზრდება.",
        "en": "A 3200 W motor and a 2700 Wh pack at 151V. The Apex is Nosfet's flagship: motor, battery and controller are Leaperkim designs, and suspension travel goes up to 150 mm."
      },
      "features": {
        "ka": [
          "ბერკეტიანი ამორტიზაცია DNM-ის ამორტიზატორით. სვლა 55-დან 150 მმ-მდე ხელით, ხელსაწყოს გარეშე რეგულირდება.",
          "ამორტიზაციასთან ერთად პედლების სიმაღლეც იცვლება: 225-დან 313 მმ-მდე.",
          "ამორტიზაციის მიმმართველები 6061-T6 ალუმინისაა, ზუსტად დამუშავებული და ანოდირებული, როგორც ველოსიპედის ჩანგალში.",
          "20 W წინა ფარი მოჭრილი სხივით, რომ შემხვედრი არ დააბრმავოს; სამი რეჟიმი და ავტომატური სიკაშკაშე.",
          "ორი დასატენი პორტი: შესაბამისი დამტენებით 20 ამპერამდე, სრული დატენვა დაახლოებით 2 საათში.",
          "სადგამი დაცემისას იკეცება და არ ტყდება, ფრთა კი დარტყმისას უბრალოდ იხსნება."
        ],
        "en": [
          "Linkage suspension with a DNM shock. Travel adjusts by hand from 55 to 150 mm, no tools needed.",
          "Pedal height moves with the suspension setting: 225 to 313 mm.",
          "The stanchions are 6061-T6 aluminium, precision ground and anodised, like a bicycle fork.",
          "A 20 W headlight with a cut-off beam so it does not blind oncoming traffic; three modes and auto brightness.",
          "Two charge ports: up to 20 A with matching chargers, a full charge in about 2 hours.",
          "The kickstand folds away on a hard drop instead of snapping, and the mudguard breaks away on impact."
        ]
      },
      "specs": {
        "motorW": 3200,
        "peakW": 8000,
        "batteryWh": 2700,
        "voltage": 151,
        "cells": "Samsung 50S (21700)",
        "topSpeedKmh": 90,
        "rangeKm": 130,
        "tire": "80/90-R14",
        "suspensionMm": 150,
        "suspType": "hydraulic",
        "weightKg": 38.8,
        "chargerA": 5,
        "chargeH": "4",
        "fastA": 20,
        "fastH": "2",
        "maxLoadKg": 136,
        "climbDeg": 30,
        "ip": "IPX6"
      }
    },
    {
      "id": "leaperkim-patton-s",
      "brand": "leaperkim",
      "model": "Patton-S",
      "priceGel": 8000,
      "oldPriceGel": null,
      "blurb": {
        "ka": "126V, 2220 Wh და 3000 W ძრავი (7000 W პიკზე) 12-ინჩიან საბურავზე. Patton-S სიმძლავრისა და მოქნილობის ბალანსით Leaperkim-ის ერთ-ერთი ყველაზე პოპულარული მოდელია.",
        "en": "126V, 2220 Wh and a 3000 W motor (7000 W peak) on a 12-inch tyre. The balance of power and agility makes the Patton-S one of Leaperkim's most popular wheels."
      },
      "features": {
        "ka": [
          "24 MOSFET-იანი კონტროლერი 680 ამპერი პიკური დენით. ჰოლის სენსორის მწყობრიდან გამოსვლისას ბალანსს ინარჩუნებს.",
          "80 მმ FastAce ჰიდრავლიკური ამორტიზაცია პროგრესიული ზამბარით; შეკუმშვა და დაბრუნება რეგულირდება.",
          "ჭკვიანი BMS აჩვენებს თითოეული ელემენტის ძაბვას, ტემპერატურას და დატენვა-განმუხტვის დენს.",
          "ბატარეის კოლოფები მაგნიუმისაა: პირველი თაობის Patton-ზე დაახლოებით 3.5 კგ-ით მსუბუქია.",
          "ორი 18 W წინა ფარით (2000 ლუმენი) და ხმოვანი სიგნალით, როცა ბატარეა იცლება.",
          "ორი დამტენი პორტი: შესაბამისი დამტენით 20 ამპერამდე."
        ],
        "en": [
          "A 24-MOSFET controller with 680 A peak current. It keeps balancing if a hall sensor fails.",
          "80 mm FastAce hydraulic suspension with a progressive spring; compression and rebound adjust.",
          "Smart BMS showing each cell's voltage, temperature and charge/discharge current.",
          "Magnesium battery boxes: about 3.5 kg lighter than the original Patton.",
          "Twin 18 W headlights (2000 lumens) and an audible warning as the battery runs down.",
          "Two charge ports: up to 20 A with matching charger."
        ]
      },
      "specs": {
        "motorW": 3000,
        "peakW": 7000,
        "batteryWh": 2220,
        "voltage": 126,
        "cells": "Samsung 50S 21700, 30S4P",
        "topSpeedKmh": 80,
        "rangeKm": 110,
        "tire": "3.0-R12",
        "suspensionMm": 80,
        "suspType": "hydraulic",
        "weightKg": 36.5,
        "chargerA": 5,
        "chargeH": "4.5",
        "fastA": 20,
        "fastH": "1.5",
        "maxLoadKg": 145,
        "climbDeg": 40,
        "ip": "IPX6"
      }
    },
    {
      "id": "leaperkim-lynx-s",
      "brand": "leaperkim",
      "model": "Lynx-S",
      "priceGel": 9900,
      "oldPriceGel": null,
      "blurb": {
        "ka": "3800 W ძრავი (10000 W პიკზე), 2700 Wh და სრული ამორტიზაცია 20-ინჩიან ბორბალზე. იდეალური ასფალტიდან დაწყებული, ორმოების და მთის ბილიკებით გაგრძელებული ნებისმიერი რელიეფისთვის გათვლილი.",
        "en": "3800 W (10000 W peak), 2700 Wh and full suspension on a 20-inch wheel. Built for any terrain, from smooth asphalt to potholed roads and mountain trails."
      },
      "features": {
        "ka": [
          "C42 ძრავი 42 მმ სიგანის მაგნიტებით: პირველი თაობის Lynx-ზე 25%-ით მძლავრი.",
          "36 MOSFET-იანი კონტროლერი 840 ამპერი პიკური დენით; ძრავს ტემპერატურის სენსორი აქვს.",
          "90 მმ FastAce ჰიდრავლიკური ამორტიზაცია ზამბარით და ჰაერის კამერით; შეკუმშვა და დაბრუნება ორივე მხარეს რეგულირდება.",
          "დიდი წვეტიანი პედლები ორ სიმაღლეზე ყენდება. ფეხის კაუჭები და დარტყმაგამძლე დასაკეცი სადგამი ჩაშენებულია.",
          "დატენვა 15 ამპერამდე (მწარმოებლის ინსტრუქციით): 10 ამპერით ბატარეა დაახლოებით 2 საათში ივსება."
        ],
        "en": [
          "C42 motor with a 42 mm magnets: 25% more power than the original Lynx.",
          "A 36-MOSFET controller with 840 A peak current; the motor has a temperature sensor.",
          "90 mm FastAce hydraulic suspension with a coil spring and an air chamber; compression and rebound adjust on both sides.",
          "Large spiked pedals with two height positions. Toe hooks and a crash-resistant folding kickstand are built in.",
          "Charging up to 15 A (per the manufacturer's manual): at 10 A the pack fills in about 2 hours."
        ]
      },
      "specs": {
        "motorW": 3800,
        "peakW": 10000,
        "batteryWh": 2700,
        "voltage": 151,
        "cells": "Samsung 50S (21700)",
        "topSpeedKmh": 100,
        "rangeKm": 130,
        "tire": "80/90-R14",
        "suspensionMm": 90,
        "suspType": "hydraulicAir",
        "weightKg": 42.5,
        "chargerA": 5,
        "chargeH": "4",
        "fastA": 15,
        "fastH": "1.5",
        "maxLoadKg": 150,
        "climbDeg": 45,
        "ip": "IPX6"
      }
    },
    {
      "id": "leaperkim-sherman-p",
      "brand": "leaperkim",
      "model": "Sherman-P",
      "priceGel": 11500,
      "oldPriceGel": null,
      "blurb": {
        "ka": "176V, 4700 Wh და 3800 W ძრავი (10000 W პიკზე). Sherman-P-ში Oryx-ის დიდი ბატარეა Sherman-L-ის კომპაქტურ კორპუსშია ჩასმული: ერთი დატენვით მთელი დღე.",
        "en": "176V, 4700 Wh and a 3800 W motor (10000 W peak). The Sherman-P puts the Oryx's big battery into the compact Sherman-L body: a whole day out of one charge."
      },
      "features": {
        "ka": [
          "176V-იანი 4700 Wh ბატარეა Samsung 50S ელემენტებით, ორ ბლოკად. Oryx-ზე 4.5 კგ-ით მსუბუქია.",
          "Lynx-S-ის C42 ძრავი, 176V-ზე გადაწყობილი: 351 ნიუტონ-მეტრი მაქსიმალური მომენტი და ტემპერატურის სენსორი.",
          "36 MOSFET-იანი კონტროლერი 960 ამპერი პიკური დენით. ჰოლის სენსორის მწყობრიდან გამოსვლისას ბალანსს ინარჩუნებს.",
          "BMS 3.0 ორ ბლოკს შორის ელემენტებს აბალანსებს და ტემპერატურას ექვს ზონაში აკონტროლებს.",
          "90 მმ FastAce ჰიდრავლიკური ამორტიზაცია ზამბარით და ჰაერის კამერით, Lynx-S-ზე ხისტი ზამბარით მძიმე ბატარეისთვის.",
          "დამალული სატარებელი სახელური, დასაკეცი სადგამი, ფეხის კაუჭები და IPX6 წყალგამძლეობა."
        ],
        "en": [
          "A 176V 4700 Wh pack of Samsung 50S cells in two blocks. About 4.5 kg lighter than the Oryx.",
          "The Lynx-S C42 motor rewound for 176V: 351 Nm peak torque and a temperature sensor.",
          "A 36-MOSFET controller with 960 A peak current. It keeps balancing if a hall sensor fails.",
          "BMS 3.0 balances cells between the two blocks and watches temperature in six zones.",
          "90 mm FastAce hydraulic suspension with a coil and an air chamber, sprung stiffer than the Lynx-S for the heavier pack.",
          "Hidden trolley handle, folding kickstand, toe hooks and IPX6 water resistance."
        ]
      },
      "specs": {
        "motorW": 3800,
        "peakW": 10000,
        "batteryWh": 4700,
        "voltage": 176,
        "cells": "Samsung 50S (21700)",
        "topSpeedKmh": 120,
        "rangeKm": 230,
        "tire": "80/90-R14",
        "suspensionMm": 90,
        "suspType": "hydraulicAir",
        "weightKg": 52,
        "chargerA": 5,
        "chargeH": "5-6",
        "fastA": 20,
        "fastH": "1.5",
        "maxLoadKg": 150,
        "climbDeg": 45,
        "ip": "IPX6"
      }
    },
    {
      "id": "kingsong-14d-pro",
      "brand": "kingsong",
      "model": "14D Pro",
      "priceGel": 1700,
      "oldPriceGel": null,
      "blurb": {
        "ka": "800 W ძრავი (2400 W პიკზე), 420 Wh ბატარეა და 14-ინჩიანი ბორბალი 14.5 კილოგრამში. 14D Pro კატალოგში ყველაზე მსუბუქი და ხელმისაწვდომი მოდელია: სწავლისთვის და ქალაქში მოკლე მარშრუტებისთვის.",
        "en": "An 800 W motor (2400 W peak), a 420 Wh battery and a 14-inch wheel at 14.5 kg. The 14D Pro is the lightest and most affordable wheel here: made for learning and short city trips."
      },
      "features": {
        "ka": [
          "Samsung 35E ელემენტებით აწყობილი ბატარეა და ჩაშენებული BMS (ბატარეის მართვის სისტემა).",
          "სრული დატენვა დაახლოებით 3.5 საათში.",
          "მაქსიმალური სიჩქარე 30 კმ/სთ; დამწყებისთვის ზღვარი აპლიკაციაში შეგიძლია კიდევ უფრო შეამცირო.",
          "14.5 კგ და კომპაქტური 14-ინჩიანი ბორბალი: ხელში აწევა და მანქანაში ჩადება მარტივია.",
          "რაიდერის მაქსიმალური წონა 120 კგ."
        ],
        "en": [
          "A battery built from Samsung 35E cells with an integrated BMS (battery management system).",
          "A full charge in about 3.5 hours.",
          "30 km/h top speed; beginners can set a lower limit in the app.",
          "14.5 kg and a compact 14-inch wheel: easy to carry and to put in a car.",
          "Maximum rider weight 120 kg."
        ]
      },
      "specs": {
        "motorW": 800,
        "peakW": 2400,
        "batteryWh": 420,
        "voltage": 67,
        "cells": "Samsung 35E (18650)",
        "topSpeedKmh": 30,
        "rangeKm": 35,
        "tire": "2.125xR10",
        "suspensionMm": 0,
        "suspType": "none",
        "weightKg": 14.5,
        "chargerA": 2,
        "chargeH": "3.5",
        "fastA": 2,
        "fastH": "3.5",
        "maxLoadKg": 120,
        "climbDeg": 32,
        "ip": "IPX5"
      }
    },
    {
      "id": "kingsong-16s-pro",
      "brand": "kingsong",
      "model": "16S Pro",
      "priceGel": 2500,
      "oldPriceGel": null,
      "blurb": {
        "ka": "1200 W ძრავი (3800 W პიკზე), 840 Wh ბატარეა და 16-ინჩიანი ბორბალი 17.4 კილოგრამად. 16S Pro ქალაქის მონობორბალია UL 2272 სერტიფიკატით: 14D Pro-ზე ორჯერ დიდი ბატარეით და გარბენით.",
        "en": "A 1200 W motor (3800 W peak), an 840 Wh battery and a 16-inch wheel at 17.4 kg. The 16S Pro is a UL 2272 certified city wheel with twice the battery and range of the 14D Pro."
      },
      "features": {
        "ka": [
          "Samsung 35E ელემენტები და ჭკვიანი BMS (ბატარეის მართვის სისტემა).",
          "მაქსიმალური სიჩქარე 40 კმ/სთ, რომელიც პირველი 5 კილომეტრის შემდეგ იხსნება.",
          "გარბენი 70 კმ-მდე; რეალური გარბენი წონაზე, სიჩქარეზე და ამინდზეა დამოკიდებული.",
          "კომპლექტის დამტენით დატენვა დაახლოებით 7 საათი, სწრაფი 5 ამპერიანი დამტენით დაახლოებით 3.5 საათი."
        ],
        "en": [
          "Samsung 35E cells and a smart BMS (battery management system).",
          "40 km/h top speed, unlocked after the first 5 km.",
          "Up to 70 km of range; real-world range depends on weight, speed and weather.",
          "About 7 hours to charge with the included charger, about 3.5 hours with an optional 5 A fast charger."
        ]
      },
      "specs": {
        "motorW": 1200,
        "peakW": 3800,
        "batteryWh": 840,
        "voltage": 67,
        "cells": "Samsung 35E (18650)",
        "topSpeedKmh": 40,
        "rangeKm": 70,
        "tire": "2.125xR12",
        "suspensionMm": 0,
        "suspType": "none",
        "weightKg": 17.4,
        "chargerA": 2,
        "chargeH": "7",
        "fastA": 5,
        "fastH": "3.5",
        "maxLoadKg": 120,
        "climbDeg": 35,
        "ip": "IPX5"
      }
    },
    {
      "id": "kingsong-f16",
      "brand": "kingsong",
      "model": "F16",
      "priceGel": 7800,
      "oldPriceGel": null,
      "blurb": {
        "ka": "3500 W ძრავი (10000 W პიკზე), 2200 Wh ბატარეა და ოთხ ამორტიზატორიანი დაკიდება 38 კილოგრამში. F16 (Aven) KingSong-ის ახალი ოფროუდ F-სერიის მოდელია: ქალაქისთვისაც და ბილიკებზეც.",
        "en": "A 3500 W motor (10000 W peak), a 2200 Wh battery and four-shock suspension at 38 kg. The F16 (Aven) is the entry model of KingSong's new off-road F series, in the city and on trails."
      },
      "features": {
        "ka": [
          "170 ნიუტონ-მეტრი მომენტი; სრული სიჩქარე პირველი 5 კილომეტრის შემდეგ იხსნება.",
          "ოთხი ამორტიზატორი 80 მმ-მდე სვლით: შეკუმშვა, დაბრუნება და ზამბარის დაჭიმულობა ცალ-ცალკე რეგულირდება.",
          "ბორბალი ძრავთან ერთად ცხრა ჭანჭიკით იხსნება, ამიტომ საბურავის შეცვლა მარტივია.",
          "ავტომატური ჩაკეტვა: მონობორბალი პატრონის მიახლოებისას თავისით ირთვება და დაშორებისას იკეტება.",
          "30 W წინა ფარი, RGB უკანა განათება სამუხრუჭე სანათით და მოხვევის მაჩვენებლებით."
        ],
        "en": [
          "170 Nm of torque; full speed unlocks after the first 5 km.",
          "Four shocks with up to 80 mm of travel: compression, rebound and spring preload adjust separately.",
          "The wheel and motor come out after removing nine screws, which makes tyre changes easy.",
          "Proximity lock: the wheel powers up as its owner walks up and locks when they walk away.",
          "A 30 W headlight and RGB rear lights with a brake light and turn signals."
        ]
      },
      "specs": {
        "motorW": 3500,
        "peakW": 10000,
        "batteryWh": 2200,
        "voltage": 126,
        "cells": "Samsung 50S (21700)",
        "topSpeedKmh": 80,
        "rangeKm": 110,
        "tire": "3.0-R12",
        "suspensionMm": 80,
        "suspType": "hydraulic",
        "weightKg": 38,
        "chargerA": 5,
        "chargeH": "4-5",
        "fastA": 10,
        "fastH": "2.5",
        "maxLoadKg": 120,
        "climbDeg": 45,
        "ip": "IPX6"
      }
    },
    {
      "id": "kingsong-f18",
      "brand": "kingsong",
      "model": "F18",
      "priceGel": 9200,
      "oldPriceGel": null,
      "blurb": {
        "ka": "5000 W ძრავი (9000 W პიკზე), 2664 Wh ბატარეა და 100 მმ ჰაერის ამორტიზაცია 41 კილოგრამში. F18 KingSong-ის ოფროუდ სერიის ძლიერი მოდელია: მოდულური კონსტრუქციით და მაგნიუმის ჩარჩოთი.",
        "en": "A 5000 W motor (9000 W peak), a 2664 Wh battery and 100 mm of air suspension at 41 kg. The F18 is the muscle of KingSong's off-road series, with a modular build and a magnesium frame."
      },
      "features": {
        "ka": [
          "ოთხწერტილიანი ჰაერის ამორტიზაცია 100 მმ სვლით.",
          "მოდულური კონსტრუქცია: ძრავი, განათება და დინამიკები სწრაფად მოხსნადი შემაერთებლებით უერთდება.",
          "Samsung 50S ელემენტები, 144 ცალი; ქარხნული 10 ამპერიანი დამტენით ბატარეა 2-3 საათში ივსება.",
          "პედლების სიმაღლის რეგულირება 30მმ-მდე ზემოთ/ქვემოთ.",
          "მაგნიუმის მეტალის ჩარჩო, კარბონის სახელური და ჩაშენებული Apple Find My."
        ],
        "en": [
          "Four-point air suspension with 100 mm.",
          "Modular build: motor, lights and speakers plug in with quick-release connectors.",
          "144 Samsung 50S cells; the included 10 A charger fills the pack in 2-3 hours.",
          "Pedal height adjustable by up to 30 mm up or down.",
          "Magnesium alloy frame, carbon-fibre handle and built-in Apple Find My."
        ]
      },
      "specs": {
        "motorW": 5000,
        "peakW": 9000,
        "batteryWh": 2664,
        "voltage": 151,
        "cells": "Samsung 50S (21700)",
        "topSpeedKmh": 90,
        "rangeKm": 130,
        "tire": "2.75-R14",
        "suspensionMm": 100,
        "suspType": "air",
        "weightKg": 41,
        "chargerA": 10,
        "chargeH": "2-3",
        "fastA": 20,
        "fastH": "1-1.5",
        "maxLoadKg": 140,
        "climbDeg": 45,
        "ip": "IPX6"
      }
    }
  ],
  "calcModels": [
    {
      "id": "calc-kingsong-16x",
      "brand": "KINGSONG",
      "model": "16X",
      "wh": 1554,
      "kg": 24.3,
      "range": 140
    },
    {
      "id": "calc-kingsong-18xl",
      "brand": "KINGSONG",
      "model": "18XL",
      "wh": 1554,
      "kg": 25.4,
      "range": 140
    },
    {
      "id": "calc-kingsong-s18",
      "brand": "KINGSONG",
      "model": "S18",
      "wh": 1110,
      "kg": 25,
      "range": 88
    },
    {
      "id": "calc-kingsong-s19-pro",
      "brand": "KINGSONG",
      "model": "S19 Pro",
      "wh": 1776,
      "kg": 33,
      "range": 80
    },
    {
      "id": "calc-kingsong-s22-pro",
      "brand": "KINGSONG",
      "model": "S22 Pro",
      "wh": 2220,
      "kg": 35,
      "range": 200
    },
    {
      "id": "calc-kingsong-f22-pro",
      "brand": "KINGSONG",
      "model": "F22 Pro",
      "wh": 3108,
      "kg": 48,
      "range": 161
    },
    {
      "id": "calc-leaperkim-lynx",
      "brand": "LEAPERKIM",
      "model": "Lynx",
      "wh": 2700,
      "kg": 40,
      "range": 160
    },
    {
      "id": "calc-leaperkim-sherman-l",
      "brand": "LEAPERKIM",
      "model": "Sherman L",
      "wh": 4000,
      "kg": 46.5,
      "range": 200
    },
    {
      "id": "calc-leaperkim-oryx",
      "brand": "LEAPERKIM",
      "model": "Oryx",
      "wh": 4700,
      "kg": 57.5,
      "range": 150
    },
    {
      "id": "calc-inmotion-v8s",
      "brand": "INMOTION",
      "model": "V8S",
      "wh": 728,
      "kg": 16,
      "range": 75
    },
    {
      "id": "calc-inmotion-v9",
      "brand": "INMOTION",
      "model": "V9",
      "wh": 750,
      "kg": 23,
      "range": 60
    },
    {
      "id": "calc-inmotion-v12s",
      "brand": "INMOTION",
      "model": "V12S",
      "wh": 1440,
      "kg": 35,
      "range": 80
    },
    {
      "id": "calc-inmotion-v11",
      "brand": "INMOTION",
      "model": "V11 / V11Y",
      "wh": 1500,
      "kg": 30,
      "range": 96
    },
    {
      "id": "calc-inmotion-v12",
      "brand": "INMOTION",
      "model": "V12",
      "wh": 1750,
      "kg": 29,
      "range": 113
    },
    {
      "id": "calc-inmotion-v14",
      "brand": "INMOTION",
      "model": "V14",
      "wh": 2400,
      "kg": 39,
      "range": 121
    },
    {
      "id": "calc-inmotion-v13-pro",
      "brand": "INMOTION",
      "model": "V13 Pro",
      "wh": 3024,
      "kg": 53.2,
      "range": null
    }
  ]
};
