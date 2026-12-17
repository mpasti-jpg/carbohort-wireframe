/* status.js – public copy of the page-state manifest (generated at deploy;
   the vault keeps the full file with internal notes). */
window.CW_STATUS = {
  "meta": {
    "wersja": "0.2.0",
    "zaktualizowano": "2026-12-18",
    "projektAC": 837,
    "bazaAC": "https://pm.bizwebstudio.pl/projects/837/tasks/",
    "live": "https://mpasti-jpg.github.io/carbohort-wireframe/v7/",
    "tabelaLive": "https://mpasti-jpg.github.io/carbohort-wireframe/stan-podstron.html",
    "katalogWersji": "v7/"
  },
  "tory": [
    {
      "klucz": "makieta",
      "nazwa": "Makieta",
      "pelna": "Makieta – akceptacja układu",
      "kto": "CarboHort",
      "stany": [
        {
          "klucz": "w-przygotowaniu",
          "nazwa": "w przygotowaniu",
          "ton": "neutral"
        },
        {
          "klucz": "do-akceptacji",
          "nazwa": "do akceptacji",
          "ton": "czeka"
        },
        {
          "klucz": "poprawki",
          "nazwa": "poprawki",
          "ton": "poprawki",
          "wraca_do": "do-akceptacji"
        },
        {
          "klucz": "zaakceptowany",
          "nazwa": "układ zaakceptowany",
          "ton": "ok"
        }
      ]
    },
    {
      "klucz": "tresc",
      "nazwa": "Treść",
      "pelna": "Treść – ostateczne teksty i dane",
      "kto": "CarboHort",
      "stany": [
        {
          "klucz": "oczekuje",
          "nazwa": "oczekuje na ostateczną treść",
          "ton": "czeka"
        },
        {
          "klucz": "zaakceptowana",
          "nazwa": "zaakceptowana",
          "ton": "ok"
        }
      ]
    },
    {
      "klucz": "projekt",
      "nazwa": "Projekt graficzny",
      "pelna": "Projekt graficzny",
      "kto": "crear",
      "stany": [
        {
          "klucz": "do-grafika",
          "nazwa": "do grafika",
          "ton": "neutral"
        },
        {
          "klucz": "w-trakcie-projektowania",
          "nazwa": "w trakcie projektowania",
          "ton": "praca"
        },
        {
          "klucz": "poprawki",
          "nazwa": "poprawki",
          "ton": "poprawki",
          "wraca_do": "w-trakcie-projektowania"
        },
        {
          "klucz": "gotowy",
          "nazwa": "gotowy",
          "ton": "ok"
        },
        {
          "klucz": "bez-projektu",
          "nazwa": "bez osobnego projektu",
          "ton": "neutral"
        }
      ]
    },
    {
      "klucz": "media",
      "nazwa": "Media",
      "pelna": "Media – zdjęcia i filmy",
      "kto": "crear",
      "stany": [
        {
          "klucz": "do-zebrania",
          "nazwa": "do zebrania",
          "ton": "neutral"
        },
        {
          "klucz": "w-przygotowaniu",
          "nazwa": "w przygotowaniu",
          "ton": "praca"
        },
        {
          "klucz": "poprawki",
          "nazwa": "poprawki",
          "ton": "poprawki",
          "wraca_do": "w-przygotowaniu"
        },
        {
          "klucz": "gotowe",
          "nazwa": "gotowe",
          "ton": "ok"
        },
        {
          "klucz": "nie-dotyczy",
          "nazwa": "nie dotyczy",
          "ton": "neutral"
        }
      ]
    },
    {
      "klucz": "infografiki",
      "nazwa": "Infografiki",
      "pelna": "Infografiki",
      "kto": "crear",
      "stany": [
        {
          "klucz": "do-zrobienia",
          "nazwa": "do zrobienia",
          "ton": "neutral"
        },
        {
          "klucz": "gotowe",
          "nazwa": "gotowe",
          "ton": "ok"
        },
        {
          "klucz": "nie-dotyczy",
          "nazwa": "nie dotyczy",
          "ton": "neutral"
        }
      ]
    },
    {
      "klucz": "wdrozenie",
      "nazwa": "Wdrożenie",
      "pelna": "Wdrożenie",
      "kto": "crear",
      "stany": []
    }
  ],
  "akceptacja_ukladu": "Akceptujesz układ: kolejność sekcji i to, o czym mówi każda z nich. Teksty, liczby i tabele są robocze – ich akceptacja będzie osobnym krokiem.",
  "strony": {
    "home.html": {
      "sekcja": "1. Strona główna",
      "nazwa": "Strona główna",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31562,
      "data": "07.12"
    },
    "produkty.html": {
      "sekcja": "2. Produkty Carbohort",
      "nazwa": "Produkty Carbohort",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31789,
      "data": "17.12"
    },
    "produkty-katalog.html": {
      "sekcja": "2. Produkty Carbohort",
      "nazwa": "Produkty Carbohort – przekierowanie na produkty.html",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31789,
      "wTabeli": false,
      "data": "22.11"
    },
    "carbomat.html": {
      "sekcja": "2. Produkty Carbohort",
      "nazwa": "CARBOMAT ECO",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31223,
      "data": "10.12"
    },
    "carbomat-mata.html": {
      "sekcja": "2. Produkty Carbohort",
      "nazwa": "CARBOMAT Mata Uprawowa",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31563,
      "data": "17.12"
    },
    "carbohumic-doglebowy.html": {
      "sekcja": "2. Produkty Carbohort",
      "nazwa": "CARBOHUMIC doglebowy",
      "stan": {
        "makieta": "zaakceptowany",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31564,
      "data": "10.12"
    },
    "carbohumic-dolistny.html": {
      "sekcja": "2. Produkty Carbohort",
      "nazwa": "CARBOHUMIC dolistny",
      "stan": {
        "makieta": "zaakceptowany",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31564,
      "data": "18.12"
    },
    "carbomat-humic.html": {
      "sekcja": "2. Produkty Carbohort",
      "nazwa": "CARBOMAT HUMIC",
      "stan": {
        "makieta": "zaakceptowany",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31565,
      "data": "17.12"
    },
    "kukurydza.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Kukurydza",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31566,
      "data": "23.11"
    },
    "kukurydza-wykres-odwrocony.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Kukurydza – wykres z zamienionymi osiami (wersja alternatywna)",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31566,
      "wTabeli": false,
      "data": "07.12"
    },
    "ziemniak.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Ziemniak",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31567,
      "data": "06.11"
    },
    "borowka.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Borówka",
      "stan": {
        "makieta": "zaakceptowany",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31568,
      "data": "22.11"
    },
    "borowka-wykres.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Borówka – pakiety na wykresie faz (wersja alternatywna)",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31568,
      "wTabeli": false,
      "data": "07.12"
    },
    "sadownicze.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Sadownicze",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "jagodowe.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Jagodowe",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "warzywnicze.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Warzywnicze",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "zboza.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Zboża i pole",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "szkolki.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Szkółki",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "trawnik.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Trawnik",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "ogrod.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Ogród i działka",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "krzewy.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Krzewy i tuje",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "zielen.html": {
      "sekcja": "3. Rodzaje upraw",
      "nazwa": "Zieleń miejska",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "07.11"
    },
    "prochnica-plus.html": {
      "sekcja": "4. Programy i badania",
      "nazwa": "Próchnica+",
      "stan": {
        "makieta": "zaakceptowany",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31569,
      "data": "18.12"
    },
    "centrum-wiedzy.html": {
      "sekcja": "5. Centrum wiedzy",
      "nazwa": "Centrum wiedzy",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 32306,
      "data": "18.12"
    },
    "centrum-wiedzy-kategoria.html": {
      "sekcja": "5. Centrum wiedzy",
      "nazwa": "Centrum wiedzy – kategoria",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 32306,
      "data": "17.12"
    },
    "artykul.html": {
      "sekcja": "5. Centrum wiedzy",
      "nazwa": "Centrum wiedzy – artykuł",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 32306,
      "data": "10.12"
    },
    "artykul-dlaczego-wegiel.html": {
      "sekcja": "5. Centrum wiedzy",
      "nazwa": "Centrum wiedzy – artykuł „Dlaczego węgiel brunatny?”",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31863,
      "data": "17.12"
    },
    "o-firmie.html": {
      "sekcja": "6. O nas",
      "nazwa": "O nas",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31863,
      "data": "18.12"
    },
    "kontakt.html": {
      "sekcja": "7. Kontakt",
      "nazwa": "Kontakt",
      "stan": {
        "makieta": "zaakceptowany",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31570,
      "data": "07.11"
    },
    "konfigurator.html": {
      "sekcja": "8. Konfigurator",
      "nazwa": "Konfigurator",
      "stan": {
        "makieta": "w-przygotowaniu",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 30721,
      "data": "07.11"
    },
    "sklep.html": {
      "sekcja": "9. Sklep",
      "nazwa": "Lista produktów",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31864,
      "data": "07.12"
    },
    "pdp.html": {
      "sekcja": "9. Sklep",
      "nazwa": "Karta produktu – CARBOMAT ECO pH 6,0–6,5",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31512,
      "data": "01.12"
    },
    "pdp-kwasny.html": {
      "sekcja": "9. Sklep",
      "nazwa": "Karta produktu – CARBOMAT ECO pH 4,5–5,0",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": "poprawki",
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 31865,
      "data": "01.12"
    },
    "koszyk.html": {
      "sekcja": "9. Sklep",
      "nazwa": "Koszyk",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "data": "05.12"
    },
    "checkout.html": {
      "sekcja": "9. Sklep",
      "nazwa": "Kasa",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "data": "07.11"
    },
    "potwierdzenie.html": {
      "sekcja": "9. Sklep",
      "nazwa": "Potwierdzenie zamówienia",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "data": "07.11"
    },
    "logowanie.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Logowanie",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ekrany": [
        {
          "nazwa": "Logowanie – komunikat „wniosek oczekuje”",
          "adres": "logowanie.html?stan=oczekuje"
        },
        {
          "nazwa": "Logowanie – komunikat „wniosek odrzucony”",
          "adres": "logowanie.html?stan=odrzucony"
        },
        {
          "nazwa": "Logowanie – konto bez dostępu PRO",
          "adres": "logowanie.html?stan=bez-pro"
        }
      ],
      "ac": 32305,
      "data": "30.11"
    },
    "rejestracja.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Wniosek o konto PRO",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 32305,
      "data": "01.12"
    },
    "platforma-b2b.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Pulpit",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 32305,
      "data": "05.12"
    },
    "b2b-zamow.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Zamów",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 32305,
      "data": "05.12"
    },
    "b2b-dostawa.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Dostawa i płatność",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ekrany": [
        {
          "nazwa": "Panel – Dostawa i płatność, konto z terminem płatności",
          "adres": "b2b-dostawa.html?stan=termin"
        }
      ],
      "ac": 32305,
      "data": "05.12"
    },
    "potwierdzenie-b2b.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Zamówienie",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ekrany": [
        {
          "nazwa": "Panel – Zamówienie z pro formą",
          "adres": "potwierdzenie-b2b.html?stan=2000000127"
        },
        {
          "nazwa": "Panel – Zamówienie zmienione",
          "adres": "potwierdzenie-b2b.html?stan=2000000122"
        },
        {
          "nazwa": "Panel – Zamówienie wysłane",
          "adres": "potwierdzenie-b2b.html?stan=2000000118"
        },
        {
          "nazwa": "Panel – Zamówienie zrealizowane",
          "adres": "potwierdzenie-b2b.html?stan=2000000109"
        },
        {
          "nazwa": "Panel – Zamówienie anulowane",
          "adres": "potwierdzenie-b2b.html?stan=anulowane"
        },
        {
          "nazwa": "Panel – Zamówienie przy koncie z terminem płatności",
          "adres": "potwierdzenie-b2b.html?stan=termin"
        }
      ],
      "ac": 32305,
      "data": "05.12"
    },
    "b2b-zamowienia.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Zamówienia",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 32305,
      "data": "05.12"
    },
    "b2b-uzgodnienie.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Uzgodnienie z opiekunem",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "archiwum": "archiwum-wersji/b2b-stanowisko-handlowca-i-uzgodnienie-v7-2026-11-30.zip",
      "data": "18.10"
    },
    "b2b-oferta.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Oferta od opiekuna",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "archiwum": "archiwum-wersji/b2b-stanowisko-handlowca-i-uzgodnienie-v7-2026-11-30.zip",
      "data": "18.10"
    },
    "b2b-dokumenty.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Dokumenty",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": 32305,
      "data": "05.12"
    },
    "b2b-opiekun.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Panel – Opiekun",
      "stan": {
        "makieta": "do-akceptacji",
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ekrany": [
        {
          "nazwa": "Sklep – strona produktu dla zalogowanego profesjonalisty",
          "adres": "pdp.html#widok=pro"
        }
      ],
      "ac": 32305,
      "data": "01.12"
    },
    "admin.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Handlowiec – Zamówienia klientów PRO",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "archiwum": "archiwum-wersji/b2b-stanowisko-handlowca-i-uzgodnienie-v7-2026-11-30.zip",
      "data": "04.10"
    },
    "handlowiec-zamowienie.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Handlowiec – Zamówienie z telefonu",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "archiwum": "archiwum-wersji/b2b-stanowisko-handlowca-i-uzgodnienie-v7-2026-11-30.zip",
      "data": "18.10"
    },
    "handlowiec-klient.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Handlowiec – Karta klienta",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "archiwum": "archiwum-wersji/b2b-stanowisko-handlowca-i-uzgodnienie-v7-2026-11-30.zip",
      "data": "18.10"
    },
    "handlowiec-uzgodnienie.html": {
      "sekcja": "10. Platforma B2B",
      "nazwa": "Handlowiec – Odpowiedź na prośbę",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "archiwum": "archiwum-wersji/b2b-stanowisko-handlowca-i-uzgodnienie-v7-2026-11-30.zip",
      "data": "18.10"
    },
    "zalecenia.html": {
      "sekcja": "Poza tabelą",
      "nazwa": "Zalecenia (QR)",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "data": "07.11",
      "wTabeli": false
    },
    "rejestr-uwag.html": {
      "sekcja": "Poza tabelą",
      "nazwa": "Rejestr uwag",
      "stan": {
        "makieta": null,
        "tresc": null,
        "projekt": null,
        "media": null,
        "infografiki": null,
        "wdrozenie": null
      },
      "ac": null,
      "wTabeli": false,
      "data": "10.12"
    }
  }
};
