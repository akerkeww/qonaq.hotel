# ruff: noqa: E501
"""Демо-данные для витрины (SEED_DEMO=true). Названия отелей вымышленные."""

S = "/img/scenes"

DEMO_HOTELS = [
    {
        "name": "Nomad Palace", "city": "Astana", "stars": 5, "image_url": f"{S}/city.svg",
        "address": "пр. Мәңгілік Ел, 12",
        "description": "Флагманский отель в сердце столицы: панорамные номера на 30-м этаже, спа-центр и ресторан казахской кухни нового поколения.",
        "amenities": ["wifi", "breakfast", "pool", "spa", "gym", "parking", "airport", "restaurant", "ac"],
        "rooms": [("101", "standard", 2, 45000), ("201", "suite", 4, 95000), ("305", "deluxe", 3, 68000)],
    },
    {
        "name": "Baiterek View Suites", "city": "Astana", "stars": 4, "image_url": f"{S}/city.svg",
        "address": "ул. Достық, 5",
        "description": "Апартаменты с кухней и видом на главную площадь. Удобно для командировок и длительных остановок.",
        "amenities": ["wifi", "breakfast", "gym", "parking", "ac", "kids"],
        "rooms": [("12A", "standard", 2, 32000), ("14B", "family", 4, 54000)],
    },
    {
        "name": "Silk Road Inn", "city": "Almaty", "stars": 4, "image_url": f"{S}/mountains.svg",
        "address": "ул. Фурманова, 88",
        "description": "Уютный бутик-отель в историческом центре Алматы. Из окон видны горы Заилийского Алатау, а до Зелёного базара — десять минут пешком.",
        "amenities": ["wifi", "breakfast", "restaurant", "parking", "pets", "ac"],
        "rooms": [("12", "standard", 2, 32000), ("14", "family", 4, 52000), ("21", "deluxe", 2, 41000)],
    },
    {
        "name": "Tengri Peaks Lodge", "city": "Almaty", "stars": 5, "image_url": f"{S}/mountains.svg",
        "address": "урочище Мынжилки",
        "description": "Горный лодж рядом с Шымбулаком: камин, сауна и завтрак с видом на ледник. Трансфер от аэропорта по запросу.",
        "amenities": ["wifi", "breakfast", "spa", "gym", "parking", "airport", "restaurant", "pets"],
        "rooms": [("A1", "deluxe", 2, 78000), ("A4", "suite", 4, 125000)],
    },
    {
        "name": "Steppe Hostel", "city": "Shymkent", "stars": 2, "image_url": f"{S}/steppe.svg",
        "address": "ул. Тауке хана, 40",
        "description": "Простой и чистый хостел для тех, кто путешествует налегке. Общая кухня, тихие часы после 23:00.",
        "amenities": ["wifi", "ac"],
        "rooms": [("1", "dorm", 6, 6000), ("7", "standard", 2, 14000)],
    },
    {
        "name": "Garden Hotel Shymkent", "city": "Shymkent", "stars": 3, "image_url": f"{S}/steppe.svg",
        "address": "пр. Республики, 71",
        "description": "Тихий отель с внутренним садом и бассейном. Подходит для семей: детская площадка и семейные номера.",
        "amenities": ["wifi", "breakfast", "pool", "parking", "kids", "ac"],
        "rooms": [("2", "standard", 2, 21000), ("9", "family", 5, 36000)],
    },
    {
        "name": "Caspian Breeze Resort", "city": "Aktau", "stars": 5, "image_url": f"{S}/sea.svg",
        "address": "15-й микрорайон, набережная",
        "description": "Курорт на берегу Каспия с собственным пляжем. Закаты из каждого номера, открытый и крытый бассейны.",
        "amenities": ["wifi", "breakfast", "pool", "spa", "gym", "parking", "restaurant", "kids", "airport"],
        "rooms": [("B11", "standard", 2, 58000), ("B20", "family", 4, 92000), ("P1", "suite", 3, 140000)],
    },
    {
        "name": "Burabay Pine Retreat", "city": "Burabay", "stars": 4, "image_url": f"{S}/lake.svg",
        "address": "озеро Боровое, ул. Сосновая, 3",
        "description": "Деревянные коттеджи среди сосен на берегу озера. Лыжи зимой, лодки и велосипеды летом.",
        "amenities": ["wifi", "breakfast", "spa", "parking", "pets", "kids", "restaurant"],
        "rooms": [("C1", "standard", 2, 39000), ("C5", "family", 6, 76000)],
    },
    {
        "name": "Caravanserai Turkestan", "city": "Turkestan", "stars": 3, "image_url": f"{S}/dome.svg",
        "address": "ул. Бекзат Саттарханов, 22",
        "description": "Отель в стиле средневекового караван-сарая в пяти минутах от мавзолея Ходжи Ахмеда Ясави. Двор с чайханой.",
        "amenities": ["wifi", "breakfast", "restaurant", "parking", "ac"],
        "rooms": [("1", "standard", 2, 18000), ("4", "deluxe", 3, 27000)],
    },
    {
        "name": "Charyn Canyon Yurt Camp", "city": "Charyn", "stars": 3, "image_url": f"{S}/canyon.svg",
        "address": "Чарынский каньон, въезд №2",
        "description": "Юрты с тёплыми полами в двух шагах от каньона. Ужин у костра и рассвет в «Долине замков» входят в стоимость.",
        "amenities": ["breakfast", "restaurant", "parking", "pets", "kids"],
        "rooms": [("Y1", "yurt", 3, 24000), ("Y6", "yurt", 6, 38000)],
    },
]
