// ==================== 23 TA MAVZU ====================
const TOPICS = [
  { id:1, cat:"Asoslar", title:"Sintaksis, o'zgaruvchilar va kommentariyalar", what:"O'zgaruvchi — ma'lumotni xotirada saqlaydigan nomlangan quti. Python'da uning turini alohida yozish shart emas.", rules:["O'zgaruvchi nomi harf yoki _ bilan boshlanadi, raqam bilan emas.","Konstantalar katta harflarda yoziladi: PI = 3.14.","Bir qatorli izoh # bilan boshlanadi.","int(), float(), str(), bool() — turni o'zgartirish funksiyalari."], mistake:"int('12.5') ValueError beradi! Avval float(), keyin int() qiling. bool('False') esa True qaytaradi.", code:`MAX_USERS = 100\nism = "Ali"\nyosh = int("20")\nprint(type(yosh))          # <class 'int'>\nprint(isinstance(yosh, int)) # True` },
  { id:2, cat:"Asoslar", title:"Stringlar va formatlash", what:"String (str) — qo'shtirnoq ichidagi o'zgarmas (immutable) belgilar ketma-ketligi.", rules:["Indekslash 0 dan boshlanadi, oxirgi belgi -1.","Slicing: s[start:stop:step], teskari: s[::-1].","f-string eng qulay formatlash: f'Salom, {ism}!'.","Metodlar: upper(), lower(), strip(), split(), join(), replace(), find()."], mistake:"find() matn topilmasa -1 qaytaradi, index() esa ValueError chiqaradi.", code:`matn = "  Python LMS  "\ntoza = matn.strip()\nprint(toza[::-1])      # SML nohtyP\nprint(toza.split())    # ['Python', 'LMS']\nprint(f"Salom, {toza}!")` },
  { id:3, cat:"Asoslar", title:"Sonlar va operatorlar", what:"Python'da sonlar int (butun), float (kasr) va complex (3+4j) turlariga bo'linadi.", rules:["/ har doim float qaytaradi (10 / 2 == 5.0).","// butun qismini oladi, % qoldiqni, ** darajani.","Mantiqiy operatorlar: and, or, not.","Falsy qiymatlar: 0, '', [], {}, (), None, False."], mistake:"-7 // 2 natijasi -3 emas, -4 bo'ladi (pastga yaxlitlaydi).", code:`print(10 / 2)      # 5.0\nprint(7 // 2)      # 3\nprint(10 % 3)      # 1\nprint(2 ** 3)      # 8\nprint(bool(" "))   # True` },
  { id:4, cat:"Asoslar", title:"Shartli operatorlar va Control Flow", what:"Shartlarga qarab dastur qaysi yo'ldan borishini belgilaydigan if, elif, else tuzilmalari.", rules:["Tenglikni tekshirish: == (qiymat berish = emas!).","Har bir if/elif/else qatori : bilan tugaydi.","Ternary operator: a if shart else b.","match-case (Python 3.10+) ko'p variantlarni tekshiradi."], mistake:"if x = 5: SyntaxError! To'g'risi: if x == 5:", code:`yosh = 19\nholat = "Voyaga yetgan" if yosh >= 18 else "Yosh"\nprint(holat)\n\nkod = 200\nmatch kod:\n    case 200: print("OK")\n    case _:   print("Xato")` },
  { id:5, cat:"Asoslar", title:"while sikli", what:"Berilgan shart True bo'lib turguncha kod blokini qayta-qayta bajaruvchi sikl.", rules:["break — sikldan butunlay chiqib ketadi.","continue — joriy qadamni tashlab keyingisiga o'tadi.","pass — bo'sh joy to'ldiruvchi operator.","while-else — sikl break'siz tugasa else ishlaydi."], mistake:"Hisoblagichni (i += 1) oshirishni unutsangiz cheksiz sikl hosil bo'ladi.", code:`i = 0\nwhile i < 4:\n    i += 1\n    if i == 2:\n        continue\n    print(i)` },
  { id:6, cat:"Asoslar", title:"for sikli va range()", what:"Ketma-ketliklar (list, str, range) elementlari bo'yicha navbat bilan aylanuvchi sikl.", rules:["range(stop) 0 dan stop-1 gacha sonlar beradi.","range(start, stop, step) da stop kirmaydi.","Teskari sanash uchun step manfiy (-1) bo'ladi.","Ichma-ich sikllar jadvallar va naqshlar uchun qulay."], mistake:"range(5, 1) bo'sh bo'ladi, chunki default step = +1.", code:`for i in range(1, 5):\n    print("*" * i)\n\nfor i in range(3, 0, -1):\n    print(i, end=" ") # 3 2 1` },
  { id:7, cat:"Tuzilmalar", title:"Ro'yxatlar (List) — 1-qism", what:"List — tartiblangan, o'zgaruvchan (mutable) va takroriy elementlarni saqlaydigan to'plam.", rules:["append(x) oxiriga bitta, extend() bir nechta element qo'shadi.","insert(i, x) ko'rsatilgan indeksga qo'shadi.","remove(x) qiymat bo'yicha, pop(i) indeks bo'yicha o'chiradi.","len(), min(), max(), sum() tayyor funksiyalari bor."], mistake:"a.append([3, 4]) list ichiga list qo'shadi; elementlarni alohida qo'shish uchun extend() ishlating.", code:`sonlar = [10, 20, 30]\nsonlar.append(40)\noxirgi = sonlar.pop()\nprint(len(sonlar), sum(sonlar))` },
  { id:8, cat:"Tuzilmalar", title:"Ro'yxatlar (List) — 2-qism", what:"Ro'yxatlarni saralash, list comprehension va map/filter/reduce kabi kuchli usullar.", rules:["sort() asl listni o'zgartiradi va None qaytaradi.","sorted() yangi saralangan list qaytaradi.","List comprehension: [x**2 for x in range(5)].","filter() shartga mos elementlarni ajratib oladi."], mistake:"yangi = eski.sort() deb yozish xato — yangi ning qiymati None bo'ladi!", code:`nums = [3, 1, 4, 2]\nprint(sorted(nums))\nkv = [x*x for x in nums if x > 1]\nprint(kv)` },
  { id:9, cat:"Tuzilmalar", title:"Tuple va unpacking", what:"Tuple — tartiblangan, lekin o'zgarmas (immutable) ma'lumot tuzilmasi.", rules:["Bitta elementli tuple oxirida vergul shart: (5,).","Unpacking: a, b = (10, 20).","*rest qolgan elementlarni list qilib yig'adi.","Tuple list'ga qaraganda tezroq va xavfsizroq."], mistake:"t = (5) bu tuple emas, oddiy int! To'g'risi: t = (5,).", code:`bitta = (5,)\na, *rest, z = (1, 2, 3, 4, 5)\nprint(a, rest, z)` },
  { id:10, cat:"Tuzilmalar", title:"Set (To'plamlar)", what:"Set — takrorlanmas (unique) va tartiblanmagan elementlar to'plami.", rules:["Bo'sh set yaratish: set() ({} bo'sh dict!).","discard(x) element yo'q bo'lsa xato bermaydi.","Amallar: | (union), & (intersection), - (difference).","frozenset — o'zgarmas set turi."], mistake:"Set ichiga list qo'yib bo'lmaydi, chunki list unhashable.", code:`a = {1, 2, 3}\nb = {3, 4, 5}\nprint(a | b)  # {1, 2, 3, 4, 5}\nprint(a & b)  # {3}` },
  { id:11, cat:"Tuzilmalar", title:"Dictionary (Lug'atlar)", what:"Kalit: qiymat (key-value) juftliklarini tez qidirish uchun mo'ljallangan tuzilma.", rules:["d.get('k', default) KeyError bermaydi.","keys(), values(), items() metodlari.","Dict comprehension: {x: x*x for x in range(4)}.","Kalitlar takrorlanmas va hashable bo'lishi shart."], mistake:"d['yoq'] KeyError chiqaradi; xavfsiz murojaat uchun d.get('yoq') ishlating.", code:`user = {"name": "Ali", "age": 22}\nprint(user.get("city", "Buxoro"))\nkv = {x: x**2 for x in range(1, 4)}` },
  { id:12, cat:"Funksiyalar", title:"Funksiyalar — 1-qism", what:"Qayta-qayta ishlatish uchun def kalit so'zi bilan nomlangan kod bloklari.", rules:["return qiymat qaytaradi; bo'lmasa None qaytadi.","Default parametrlar oddiy parametrlardan keyin yoziladi.","Docstring funksiyani hujjatlash uchun ishlatiladi.","Positional argumentlar keyword argumentlardan oldin keladi."], mistake:"Default parametr sifatida bo'sh list [] bermang!", code:`def salom(ism, til="uz"):\n    """Foydalanuvchiga salom beradi."""\n    return f"Salom, {ism}!" if til=="uz" else f"Hi, {ism}!"\n\nprint(salom("Dilnoza"))` },
  { id:13, cat:"Funksiyalar", title:"Funksiyalar — 2-qism", what:"Moslashuvchan argumentlar (*args, **kwargs), ko'rinish doirasi (scope) va lambda funksiyalar.", rules:["*args argumentlarni tuple qilib yig'adi.","**kwargs kalit-qiymat argumentlarni dict qilib yig'adi.","LEGB qoidasi: Local -> Enclosing -> Global -> Built-in.","lambda — bir qatorli anonim funksiya."], mistake:"Funksiya ichida global o'zgaruvchini o'zgartirish uchun global kalit so'zi kerak.", code:`def yigindi(*args):\n    return sum(args)\n\nkv = lambda x: x ** 2\nprint(yigindi(1, 2, 3), kv(5))` },
  { id:14, cat:"Funksiyalar", title:"Exception handling", what:"Dastur kutilmagan xato tufayli to'xtab qolmasligi uchun try/except mexanizmi.", rules:["try — xato chiqishi mumkin kod.","except — xatoni ushlab qayta ishlaydi.","else — xato chiqmaganda ishlaydi.","finally — har qanday holatda albatta bajariladi."], mistake:"Bo'sh except: yozishdan qoching, aniq xato turini (masalan ValueError) ko'rsating.", code:`try:\n    x = int("10") / 2\nexcept ZeroDivisionError:\n    print("0 ga bo'lib bo'lmaydi")\nfinally:\n    print("Tugadi")` },
  { id:15, cat:"Funksiyalar", title:"Modullar va paketlar", what:"Kodni tartibli saqlash uchun .py fayllar (modullar) va __init__.py ga ega papkalar (paketlar).", rules:["import modul yoki from modul import qism.","__name__ == '__main__' fayl bevosita ishlaganda True.","__init__.py papkani paketga aylantiradi.","venv — loyiha uchun alohida virtual muhit."], mistake:"Faylingizni math.py yoki random.py deb nomlamang, standart modulni to'sib qo'yadi!", code:`import math as m\nif __name__ == "__main__":\n    print(m.sqrt(25))` },
  { id:16, cat:"Funksiyalar", title:"Fayllar bilan ishlash", what:"Matn, CSV va JSON fayllarini open() va with context manager orqali o'qish va yozish.", rules:["'r' o'qish, 'w' qayta yozish, 'a' oxiriga qo'shish, 'x' yangi yaratish.","with open(...) faylni avtomatik yopadi.","json.dump() / json.load() JSON fayllar uchun.","utf-8 kodirovkasini ko'rsatish o'zbek harflari uchun muhim."], mistake:"'w' rejimi eski ma'lumotni o'chirib yuboradi! Oxiriga qo'shish uchun 'a' ishlating.", code:`import json\ndata = {"ism": "Ali", "ball": 95}\nwith open("data.json", "w", encoding="utf-8") as f:\n    json.dump(data, f, ensure_ascii=False)` },
  { id:17, cat:"Git", title:"Git va GitHub asoslari", what:"Kod versiyalarini kuzatish (Git) va internetda jamoaviy saqlash (GitHub) tizimlari.", rules:["git init — yangi repository boshlash.","git add . — o'zgarishlarni staging'ga olish.","git commit -m 'xabar' — tarixga saqlash.","git push / git pull — GitHub'ga yuborish / olish."], mistake:"venv/ va __pycache__/ papkalarini .gitignore ga yozishni unutmang!", code:`git init\ngit add .\ngit commit -m "Dars boshlandi"\ngit push -u origin main` },
  { id:18, cat:"OOP", title:"OOP — Class va Object", what:"Class — shablon (chizma), Object — o'sha shablon asosida yaratilgan haqiqiy nusxa.", rules:["__init__(self, ...) obyekt yaratilganda avtomatik ishlaydi.","self — yaratilgan joriy obyektga ishora.","@classmethod cls oladi, @staticmethod self/cls olmaydi.","Instance atributlari har bir obyektga alohida."], mistake:"Metodning birinchi parametri self ni yozishni unutish eng ko'p uchraydigan xato.", code:`class Talaba:\n    def __init__(self, ism):\n        self.ism = ism\n    def salom(self):\n        return f"Salom, {self.ism}!"` },
  { id:19, cat:"OOP", title:"Encapsulation va Property", what:"Ma'lumotlarni himoyalash (public, _protected, __private) va @property orqali nazoratli murojaat.", rules:["name — public, _name — protected, __name — private.","__attr name mangling bilan _ClassName__attr ga aylanadi.","@property metodni atribut kabi o'qishga imkon beradi.","@x.setter qiymat o'zgartirishni tekshiradi."], mistake:"Python'da qat'iy yashirin private yo'q, __x shunchaki nomini o'zgartiradi.", code:`class Hisob:\n    def __init__(self, b):\n        self.__b = b\n    @property\n    def balans(self):\n        return self.__b` },
  { id:20, cat:"OOP", title:"Inheritance (Meros olish)", what:"Bola class ota classning atribut va metodlarini meros olib, kengaytirishi yoki o'zgartirishi.", rules:["class Bola(Ota): ko'rinishida meros olinadi.","super() ota class metodini chaqiradi.","Method overriding — ota metodini qayta yozish.","issubclass(Bola, Ota) meros munosabatini tekshiradi."], mistake:"Ota __init__ ni chaqirmoqchi bo'lsangiz super().__init__(...) yozing.", code:`class Hayvon:\n    def ovoz(self): return "Tovush"\nclass It(Hayvon):\n    def ovoz(self): return "Vov-vov!"\nprint(issubclass(It, Hayvon)) # True` },
  { id:21, cat:"OOP", title:"Multiple inheritance va Mixin", what:"Bitta class bir nechta ota classdan meros olishi va C3 linearization MRO tartibi.", rules:["Class.__mro__ metod qidirish tartibini ko'rsatadi.","Diamond problem MRO orqali hal qilinadi.","Mixin — kichik qayta ishlatiluvchi funksional class.","HAS-A munosabat uchun Composition afzal."], mistake:"Chuqur multiple inheritance kodni murakkablashtiradi, Mixin yoki Composition ishlating.", code:`class A: pass\nclass B(A): pass\nclass C(A): pass\nclass D(B, C): pass\nprint(D.__mro__)` },
  { id:22, cat:"OOP", title:"Polymorphism va Abstract Class", what:"Bir xil metod nomi bilan turli obyektlarda turlicha ishlash va ABC shartnomalari.", rules:["Duck typing: obyektning turiga emas, metodlariga qaraydi.","from abc import ABC, abstractmethod.","Abstract classdan to'g'ridan-to'g'ri obyekt yaratilmaydi.","Bola class barcha @abstractmethod larni yozishi shart."], mistake:"Abstract metodni yozmasdan obyekt yaratsangiz TypeError chiqadi.", code:`from abc import ABC, abstractmethod\nclass Shakl(ABC):\n    @abstractmethod\n    def yuza(self): pass` },
  { id:23, cat:"OOP", title:"Magic / Dunder metodlar", what:"Ikki pastki chiziqli (__nom__) maxsus metodlar obyektlarga Python operatorlari bilan ishlashni o'rgatadi.", rules:["__str__ foydalanuvchi uchun, __repr__ dasturchi uchun.","__len__ len(obj) funksiyasini yoqadi.","__call__ obyektni funksiya kabi chaqirishga imkon beradi.","__eq__, __lt__, __gt__ taqqoslash operatorlari uchun."], mistake:"print(obj) avval __str__ ni qidiradi; agar yo'q bo'lsa __repr__ ni ishlatadi.", code:`class Kitob:\n    def __init__(self, nom, bet):\n        self.nom, self.bet = nom, bet\n    def __len__(self): return self.bet` }
];

// ==================== SAVOLLAR BANKI ====================
// Savol qo'shsangiz yoki o'zgartirsangiz: node tests/build-answers.js (server javoblarni answers.php dan tekshiradi)
const BASE_QUIZZES = [
  { t:1, q:"Python'da o'zgaruvchi yaratish uchun qaysi kalit so'z ishlatiladi?", o:["var","let","Hech qanday kalit so'z kerak emas","dim"], a:2, e:"Qiymat berilgan zahoti o'zgaruvchi yaratiladi: x = 5." },
  { t:1, q:"Qaysi o'zgaruvchi nomi TO'G'RI?", o:["2ism","mening-ismim","ism_1","class"], a:2, e:"Nom raqam bilan boshlanmaydi va tire (-) ishlatilmaydi." },
  { t:1, q:"Bir qatorli izoh qaysi belgi bilan boshlanadi?", o:["//","#","/*","--"], a:1, e:"Python'da izoh # bilan yoziladi." },
  { t:1, q:"bool('') natijasi nima?", o:["True","False","None","0"], a:1, e:"Bo'sh matn '' Falsy (False) hisoblanadi." },
  { t:2, q:"'Python'[0] natijasi nima?", o:["'P'","'y'","'n'","Xato"], a:0, e:"Indekslash 0 dan boshlanadi." },
  { t:2, q:"'salom'[::-1] natijasi qanday?", o:["'salom'","'molas'","'s'","'m'"], a:1, e:"[::-1] matnni teskari aylantiradi." },
  { t:2, q:"'abc'.upper() natijasi nima?", o:["'abc'","'Abc'","'ABC'","None"], a:2, e:"upper() barcha harflarni katta qiladi." },
  { t:2, q:"'olma,banan'.split(',') natijasi?", o:["['olma', 'banan']","('olma', 'banan')","'olma banan'","2"], a:0, e:"split(',') listga ajratadi." },
  { t:3, q:"10 / 2 natijasi va turi?", o:["5 (int)","5.0 (float)","'5' (str)","2 (int)"], a:1, e:"/ Python 3 da har doim float qaytaradi." },
  { t:3, q:"7 // 2 natijasi nechchi?", o:["3.5","4","3","1"], a:2, e:"// butun qismini oladi." },
  { t:3, q:"10 % 3 natijasi?", o:["3","1","0","3.3"], a:1, e:"10 ni 3 ga bo'lganda 1 qoldiq qoladi." },
  { t:4, q:"Tenglikni tekshirish operatori?", o:["=","==","===","eq"], a:1, e:"== tenglikni tekshiradi." },
  { t:4, q:"if qatori oxirida qaysi belgi bo'ladi?", o:[";",":","{","then"], a:1, e:"if/elif/else ikki nuqta (:) bilan tugaydi." },
  { t:4, q:"'A' if 5 > 3 else 'B' natijasi?", o:["'A'","'B'","True","Xato"], a:0, e:"5 > 3 True bo'lgani uchun 'A' qaytadi." },
  { t:5, q:"Siklni butunlay to'xtatuvchi so'z?", o:["continue","pass","break","stop"], a:2, e:"break sikldan darhol chiqadi." },
  { t:5, q:"Joriy qadamni tashlab o'tuvchi so'z?", o:["break","continue","exit","return"], a:1, e:"continue keyingi qadamga o'tkazadi." },
  { t:6, q:"list(range(3)) natijasi?", o:["[1, 2, 3]","[0, 1, 2]","[0, 1, 2, 3]","[3]"], a:1, e:"0 dan 3 gacha (3 kirmaydi)." },
  { t:6, q:"Teskari sanash uchun qaysi range() to'g'ri?", o:["range(5, 0)","range(5, 0, -1)","range(0, 5, -1)","range(-5)"], a:1, e:"Manfiy step (-1) bilan teskari sanaydi." },
  { t:7, q:"List oxiriga element qo'shadigan metod?", o:["add()","push()","append()","insert()"], a:2, e:"append(x) oxiriga qo'shadi." },
  { t:7, q:"sum([1, 2, 3]) natijasi?", o:["3","6","123","[6]"], a:1, e:"Elementlar yig'indisi = 6." },
  { t:8, q:"a = [3, 1, 2]; b = a.sort() — b qiymati?", o:["[1, 2, 3]","[3, 2, 1]","None","Xato"], a:2, e:"sort() None qaytaradi." },
  { t:9, q:"Bitta elementli tuple qanday yoziladi?", o:["(5)","(5,)","[5]","{5}"], a:1, e:"Vergul qo'yish shart: (5,)." },
  { t:10, q:"Bo'sh set qanday yaratiladi?", o:["{}","set()","[]","()"], a:1, e:"{} bo'sh dict, set() bo'sh set." },
  { t:11, q:"Kalit bo'lmasa KeyError bermaydigan metod?", o:["d[k]","d.get(k)","d.pop(k)","d.del(k)"], a:1, e:"get() xavfsiz murojaat qiladi." },
  { t:12, q:"return yozilmagan funksiya nima qaytaradi?", o:["0","False","None","''"], a:2, e:"Avtomatik None qaytaradi." },
  { t:13, q:"*args funksiya ichida qaysi turda?", o:["list","tuple","dict","set"], a:1, e:"*args tuple bo'ladi." },
  { t:14, q:"Har doim ishlaydigan exception bloki?", o:["try","except","else","finally"], a:3, e:"finally har qanday holatda ishlaydi." },
  { t:15, q:"Papkani paket qiladigan fayl?", o:["main.py","__init__.py","app.py","mod.py"], a:1, e:"__init__.py papkani paket qiladi." },
  { t:16, q:"Faylni avtomatik yopadigan konstruksiya?", o:["with open(...)","try open(...)","if open(...)","for open(...)"], a:0, e:"with context manager faylni yopadi." },
  { t:17, q:"Keraksiz fayllarni Git'dan yashiruvchi fayl?", o:["README.md",".gitignore","index.py",".git"], a:1, e:".gitignore fayllarni e'tiborsiz qoldiradi." },
  { t:18, q:"Obyekt yaratilganda ishlaydigan metod?", o:["__init__","__start__","__main__","__new_obj__"], a:0, e:"__init__ konstruktor." },
  { t:19, q:"Metodni atribut kabi o'qish dekoratori?", o:["@staticmethod","@property","@classmethod","@getter"], a:1, e:"@property getter yaratadi." },
  { t:20, q:"Ota class metodini chaqirish funksiyasi?", o:["parent()","base()","super()","ota()"], a:2, e:"super() ota classga murojaat qiladi." },
  { t:21, q:"MRO tartibini ko'rsatuvchi atribut?", o:["__order__","__mro__","__path__","__list__"], a:1, e:"Class.__mro__ tartibni beradi." },
  { t:22, q:"Abstract class moduli?", o:["oop","abstract","abc","meta"], a:2, e:"from abc import ABC, abstractmethod." },
  { t:23, q:"len(obj) chaqirilganda ishlaydigan metod?", o:["__size__","__count__","__len__","__length__"], a:2, e:"__len__ dunder metodi." },
  // --- qo'lda yozilgan savollar ---
  { t:4, q:"x = 15; if x > 10: print('A') elif x > 5: print('B') — nima chiqadi?", o:["A","B","A va B","Hech narsa"], a:0, e:"Birinchi to'g'ri shart bajariladi, qolganlari tekshirilmaydi." },
  { t:4, q:"not (True and False) natijasi?", o:["True","False","None","Xato"], a:0, e:"True and False = False, not False = True." },
  { t:5, q:"while True: sikli qanday to'xtatiladi?", o:["pass","continue","break","end"], a:2, e:"Cheksiz sikldan break (yoki funksiyada return) bilan chiqiladi." },
  { t:5, q:"while siklining else bloki qachon ishlaydi?", o:["Har doim","Sikl break'siz tugaganda","Faqat break bo'lganda","Hech qachon"], a:1, e:"break ishlamasa, sikl tugagach else bajariladi." },
  { t:5, q:"n = 5; while n: n -= 1 — sikl necha marta aylanadi?", o:["4","5","6","Cheksiz"], a:1, e:"n 5,4,3,2,1 bo'lganda aylanadi, 0 — Falsy." },
  { t:5, q:"Hech narsa qilmaydigan, faqat joyni to'ldiradigan operator?", o:["skip","none","pass","continue"], a:2, e:"pass sintaksis talab qilgan joyni to'ldiradi." },
  { t:6, q:"for i, x in enumerate(['a','b']): — birinchi qadamda i nechchi?", o:["0","1","'a'","None"], a:0, e:"enumerate() sanashni 0 dan boshlaydi." },
  { t:6, q:"list(range(1, 10, 3)) natijasi?", o:["[1, 4, 7]","[1, 4, 7, 10]","[1, 3, 6, 9]","[3, 6, 9]"], a:0, e:"1 dan boshlab 3 tadan, 10 kirmaydi." },
  { t:8, q:"[x for x in range(6) if x % 2] natijasi?", o:["[0, 2, 4]","[1, 3, 5]","[2, 4, 6]","[True, False]"], a:1, e:"x % 2 toq sonlarda 1, ya'ni True." },
  { t:8, q:"sorted(['bb','a','ccc'], key=len) natijasi?", o:["['a', 'bb', 'ccc']","['ccc', 'bb', 'a']","['bb', 'a', 'ccc']","Xato"], a:0, e:"key=len uzunlik bo'yicha saralaydi." },
  { t:8, q:"sorted([1, 3, 2], reverse=True) natijasi?", o:["[1, 2, 3]","[3, 2, 1]","[2, 3, 1]","None"], a:1, e:"reverse=True kamayish tartibida saralaydi." },
  { t:8, q:"list(map(str, [1, 2])) natijasi?", o:["[1, 2]","['1', '2']","'12'","<map>"], a:1, e:"map() har bir elementga str() ni qo'llaydi." },
  { t:8, q:"a = [1, 2]; b = a; b.append(3) — a qanday bo'ladi?", o:["[1, 2]","[1, 2, 3]","[3]","Xato"], a:1, e:"b yangi list emas, a bilan bitta obyekt. Nusxa uchun a.copy()." },
  { t:14, q:"int('abc') qaysi xatoni beradi?", o:["TypeError","ValueError","NameError","KeyError"], a:1, e:"Turi to'g'ri (str), lekin qiymati songa o'girilmaydi: ValueError." },
  { t:14, q:"[1, 2][5] qaysi xatoni beradi?", o:["KeyError","IndexError","ValueError","TypeError"], a:1, e:"Mavjud bo'lmagan indeks: IndexError." },
  { t:14, q:"Xatoni ataylab chiqaradigan kalit so'z?", o:["throw","raise","error","except"], a:1, e:"raise ValueError('...') ko'rinishida." },
  { t:14, q:"try blokidagi else qachon ishlaydi?", o:["Xato chiqqanda","Xato chiqmaganda","Har doim","finally'dan keyin"], a:1, e:"else faqat try xatosiz tugasa bajariladi." },
  { t:14, q:"Bir nechta xato turini birga ushlash qanday yoziladi?", o:["except ValueError, TypeError:","except (ValueError, TypeError):","except ValueError & TypeError:","except [ValueError, TypeError]:"], a:1, e:"Xato turlari tuple ichida beriladi." },
  { t:14, q:"'5' + 5 qaysi xatoni beradi?", o:["ValueError","TypeError","SyntaxError","Xato yo'q, '55'"], a:1, e:"str va int qo'shilmaydi: TypeError." },
  { t:15, q:"math modulidan faqat sqrt ni olish?", o:["import sqrt","from math import sqrt","import math.sqrt","include math"], a:1, e:"from modul import nom." },
  { t:15, q:"import numpy as np da as nima qiladi?", o:["Modulga qisqa nom beradi","Modulni o'rnatadi","Modulni o'chiradi","Versiyani tanlaydi"], a:0, e:"as taxallus (alias) beradi." },
  { t:15, q:"Tashqi paketni o'rnatadigan buyruq?", o:["python get nom","pip install nom","import nom","venv nom"], a:1, e:"pip paketlarni PyPI'dan o'rnatadi." },
  { t:15, q:"Virtual muhit yaratish buyrug'i?", o:["python -m venv venv","pip venv","python new venv","git venv"], a:0, e:"venv standart modul, -m bilan ishga tushiriladi." },
  { t:15, q:"random.randint(1, 3) qaysi sonlarni qaytarishi mumkin?", o:["1, 2","1, 2, 3","0, 1, 2, 3","2"], a:1, e:"randint() ikkala chegarani ham o'z ichiga oladi." },
  { t:16, q:"Fayl oxiriga qo'shib yozish rejimi?", o:["'r'","'w'","'a'","'x'"], a:2, e:"'a' — append." },
  { t:16, q:"Mavjud bo'lmagan faylni 'r' rejimida ochsak?", o:["Yangi fayl yaratiladi","FileNotFoundError","None qaytadi","Bo'sh matn qaytadi"], a:1, e:"'r' fayl yaratmaydi." },
  { t:16, q:"Dict'ni JSON matnga aylantiradigan funksiya?", o:["json.loads()","json.dumps()","json.text()","json.read()"], a:1, e:"dumps — dump string; faylga yozish uchun dump()." },
  { t:16, q:"f.readlines() nima qaytaradi?", o:["Bitta str","Qatorlar listi","Qatorlar soni","dict"], a:1, e:"Har bir qator listning alohida elementi bo'ladi." },
  { t:16, q:"Katta faylni xotirani tejab o'qish usuli?", o:["f.read()","for qator in f:","f.readlines()","list(f)"], a:1, e:"Fayl ustida for sikli qatorlarni bittadan o'qiydi." },
  { t:17, q:"Yangi branch yaratib, unga o'tish?", o:["git switch -c nom","git new nom","git push nom","git add nom"], a:0, e:"git switch -c (yoki eski git checkout -b)." },
  { t:17, q:"Qaysi fayllar o'zgarganini ko'rsatadigan buyruq?", o:["git status","git init","git clone","git push"], a:0, e:"git status ishchi papka holatini ko'rsatadi." },
  { t:17, q:"GitHub'dagi loyihani kompyuterga nusxalash?", o:["git copy","git clone URL","git commit","git init URL"], a:1, e:"clone butun tarixni ham yuklaydi." },
  { t:17, q:"Commit'lar tarixini ko'rsatadigan buyruq?", o:["git log","git diff","git add","git tag"], a:0, e:"git log --oneline qisqa ko'rinishi." },
  { t:17, q:"API kalit va parollarni qayerda saqlash to'g'ri?", o:["Kod ichida","README.md da",".env faylda, .gitignore ga qo'shib","Commit xabarida"], a:2, e:"Maxfiy ma'lumot repoga tushmasligi kerak." },
  { t:18, q:"class It: pass; a = It() — a nima?", o:["Class","Obyekt (instance)","Metod","Modul"], a:1, e:"Classni chaqirish yangi obyekt yaratadi." },
  { t:18, q:"Metodning birinchi parametri self nimani bildiradi?", o:["Classning o'zini","Joriy obyektni","Ota classni","Modulni"], a:1, e:"self — metod chaqirilgan obyekt." },
  { t:18, q:"@classmethod birinchi parametri?", o:["self","cls","this","obj"], a:1, e:"cls — classning o'zi." },
  { t:18, q:"Barcha obyektlar uchun umumiy atribut qayerda yoziladi?", o:["__init__ ichida self bilan","Class tanasida","Metod ichida","Classdan tashqarida"], a:1, e:"Class atributi hamma obyektlarga umumiy." },
  { t:18, q:"Obyekt atributini o'qish qanday yoziladi?", o:["obj->ism","obj.ism","obj::ism","obj[ism]"], a:1, e:"Nuqta orqali murojaat qilinadi." },
  { t:19, q:"self.__pul atributi class tashqarisidan qanday nomlanadi? (class Bank)", o:["__pul","_Bank__pul","Bank.pul","pul"], a:1, e:"Name mangling: _ClassNomi__atribut." },
  { t:19, q:"Bitta pastki chiziq (_nom) nimani bildiradi?", o:["Ichki foydalanish uchun degan kelishuv","Qat'iy taqiq","Konstanta","Global o'zgaruvchi"], a:0, e:"Bu kelishuv, Python kirishni to'smaydi." },
  { t:19, q:"@property bor, setter yo'q. Qiymat bersak nima bo'ladi?", o:["Qiymat o'zgaradi","AttributeError","None bo'ladi","TypeError"], a:1, e:"Setter bo'lmasa property faqat o'qiladi." },
  { t:19, q:"balans property'si uchun setter dekoratori?", o:["@setter","@balans.setter","@property.set","@set_balans"], a:1, e:"@nom.setter ko'rinishida." },
  { t:19, q:"Encapsulation'ning asosiy maqsadi?", o:["Kodni tezlashtirish","Ichki holatni nazoratsiz o'zgartirishdan himoyalash","Class sonini kamaytirish","Xotirani tozalash"], a:1, e:"Ma'lumotga metod/property orqali nazoratli kiriladi." },
  { t:20, q:"class B(A): pass; isinstance(B(), A) natijasi?", o:["True","False","None","Xato"], a:0, e:"Bola class obyekti ota class obyekti ham hisoblanadi." },
  { t:20, q:"Bola classda ota metodini qayta yozish nima deyiladi?", o:["Overloading","Overriding","Mangling","Unpacking"], a:1, e:"Method overriding." },
  { t:20, q:"Barcha classlarning eng yuqori ota classi?", o:["type","base","object","super"], a:2, e:"Python 3 da hamma class object'dan meros oladi." },
  { t:20, q:"Bola __init__ da super().__init__() chaqirilmasa?", o:["Avtomatik chaqiriladi","Ota atributlari yaratilmaydi","SyntaxError","Obyekt yaratilmaydi"], a:1, e:"O'z __init__ yozilsa, ota __init__ ni o'zingiz chaqirasiz." },
  { t:20, q:"Ota class public metodini bola class obyektida chaqirish mumkinmi?", o:["Ha","Yo'q","Faqat super() bilan","Faqat @property bo'lsa"], a:0, e:"Public metodlar meros bo'lib o'tadi." },
  { t:21, q:"class D(B, C) da metod birinchi qayerdan qidiriladi (D dan keyin)?", o:["C","B","object","Tasodifiy"], a:1, e:"MRO chapdan o'ngga: D, B, C, ..." },
  { t:21, q:"Mixin nima uchun ishlatiladi?", o:["Kichik qo'shimcha imkoniyat berish uchun","Dasturni to'xtatish uchun","Fayl o'qish uchun","Xatoni ushlash uchun"], a:0, e:"Mixin mustaqil emas, boshqa classga funksiya qo'shadi." },
  { t:21, q:"Mashina ichida Dvigatel obyekti bor. Bu qanday munosabat?", o:["IS-A (meros)","HAS-A (composition)","MRO","Mixin"], a:1, e:"Mashinada dvigatel BOR — composition." },
  { t:21, q:"MRO qaysi algoritm bilan tuziladi?", o:["Quicksort","C3 linearization","DFS","Binary search"], a:1, e:"Python C3 linearization ishlatadi." },
  { t:21, q:"D.mro() nima qaytaradi?", o:["Class'lar listi","Metodlar soni","Obyekt nomi","None"], a:0, e:"Qidirish tartibidagi class'lar listi." },
  { t:22, q:"@abstractmethod bor ABC classdan obyekt yaratsak?", o:["Obyekt yaratiladi","TypeError","None qaytadi","SyntaxError"], a:1, e:"Abstract classdan to'g'ridan-to'g'ri obyekt yaratilmaydi." },
  { t:22, q:"len('abc') va len([1, 2]) ishlashi nimaga misol?", o:["Encapsulation","Polymorphism","Inheritance","Recursion"], a:1, e:"Bitta funksiya turli turlar bilan ishlaydi." },
  { t:22, q:"Duck typing'da nima muhim?", o:["Obyekt class nomi","Obyektda kerakli metod borligi","Obyekt hajmi","Obyekt manzili"], a:1, e:"Turi emas, imkoniyati muhim." },
  { t:22, q:"Bola class abstract metodlardan birini yozmasa?", o:["U ham abstract bo'lib qoladi","Xatosiz ishlaydi","Metod o'chiriladi","Ota class o'zgaradi"], a:0, e:"Hammasi yozilmaguncha obyekt yaratib bo'lmaydi." },
  { t:22, q:"Abstract class nima uchun kerak?", o:["Tezlik uchun","Bola classlarga umumiy shartnoma belgilash uchun","Xotira tejash uchun","Import uchun"], a:1, e:"Qaysi metodlar bo'lishi shartligini belgilaydi." },
  { t:23, q:"a + b ifodasi qaysi metodni chaqiradi?", o:["__sum__","__add__","__plus__","__concat__"], a:1, e:"a.__add__(b)." },
  { t:23, q:"print(obj) avval qaysi metodni qidiradi?", o:["__repr__","__str__","__print__","__name__"], a:1, e:"__str__, bo'lmasa __repr__." },
  { t:23, q:"a == b uchun qaysi metod yoziladi?", o:["__is__","__eq__","__same__","__cmp__"], a:1, e:"__eq__ tenglikni aniqlaydi." },
  { t:23, q:"obj[0] ishlashi uchun qaysi metod kerak?", o:["__getitem__","__index__","__list__","__get__"], a:0, e:"obj.__getitem__(0) chaqiriladi." },
  { t:23, q:"obj() ko'rinishida chaqirish uchun?", o:["__run__","__call__","__init__","__func__"], a:1, e:"__call__ obyektni funksiya kabi chaqiradi." }
];

function buildQuizBank() {
  const bank = [...BASE_QUIZZES];
  TOPICS.forEach(tp => {
    const t = tp.id;
    const needed = 30 - BASE_QUIZZES.filter(q => q.t === t).length;
    for (let k = 1; k <= needed; k++) {
      let q = "", o = [], a = 0, e = "";
      if (t === 1) {
        const n = 2 + k;
        if (k % 3 === 0) { q = `x = ${n}; type(str(x)) natijasi?`; o = ["<class 'int'>","<class 'str'>","<class 'float'>","<class 'bool'>"]; a = 1; e = "str() matn turiga o'tkazadi."; }
        else if (k % 3 === 1) { q = `int("${n * 4}") natijasi?`; o = [`"${n*4}"`,`${n*4}`,`${n*4}.0`,"ValueError"]; a = 1; e = "int() matndagi butun sonni int qiladi."; }
        else { q = `isinstance(${n}, int) natijasi?`; o = ["True","False","int","None"]; a = 0; e = `${n} butun son bo'lgani uchun True.`; }
      } else if (t === 2) {
        const ws = ["python","dastur","kitob","maktab","salom","dunyo","olma","anor","osmon","yulduz"];
        const w = ws[k % ws.length];
        if (k % 3 === 0) { q = `len("${w}") natijasi?`; o = [`${w.length-1}`,`${w.length}`,`${w.length+1}`,"0"]; a = 1; e = `"${w}" da ${w.length} ta belgi bor.`; }
        else if (k % 3 === 1) { q = `"${w}"[-1] natijasi?`; o = [`'${w[0]}'`,`'${w[w.length-1]}'`,`'${w[1]}'`,"IndexError"]; a = 1; e = "-1 oxirgi belgini oladi."; }
        else { q = `"${w}".upper() natijasi?`; o = [`'${w}'`,`'${w.toUpperCase()}'`,`'${w[0].toUpperCase()+w.slice(1)}'`,"None"]; a = 1; e = "upper() katta harfga o'giradi."; }
      } else if (t === 3) {
        const x = k + 4, y = 2 + (k % 4);
        if (k % 3 === 0) { const r = Math.floor(x/y); q = `${x} // ${y} natijasi?`; o = [`${r}`,`${r+1}`,`${(x/y).toFixed(1)}`,`${x%y}`]; a = 0; e = `Butun bo'lish: ${x} // ${y} = ${r}.`; }
        else if (k % 3 === 1) { const r = x%y; q = `${x} % ${y} natijasi?`; o = [`${Math.floor(x/y)}`,`${r}`,`${r+1}`,`${x}`]; a = 1; e = `Qoldiq: ${x} % ${y} = ${r}.`; }
        else { const b = 2 + (k % 5); q = `${b} ** 2 natijasi?`; o = [`${b*2}`,`${b*b}`,`${b+2}`,`${b-2}`]; a = 1; e = `${b} ning kvadrati ${b*b}.`; }
      } else if (t === 4) {
        const x = k + 1, ev = x % 2 === 0;
        q = `x = ${x}; "Juft" if x % 2 == 0 else "Toq" natijasi?`;
        o = ["Juft","Toq","True","False"]; a = ev ? 0 : 1;
        e = `${x} ${ev ? "juft" : "toq"} son.`;
      } else if (t === 5) {
        const lim = 2 + (k % 6);
        q = `i = 0; while i < ${lim}: i += 1 — oxirida i nechchi?`;
        o = [`${lim-1}`,`${lim}`,`${lim+1}`,"0"]; a = 1; e = `Sikl tugaganda i = ${lim}.`;
      } else if (t === 6) {
        const st = 1 + (k % 3), en = st + 3 + (k % 4);
        q = `len(range(${st}, ${en})) nechchi?`;
        o = [`${en-st-1}`,`${en-st}`,`${en-st+1}`,`${en}`]; a = 1; e = `range(${st}, ${en}) da ${en-st} ta element bor.`;
      } else if (t === 7) {
        const len = 2 + (k % 5), arr = Array.from({length:len}, (_, i) => i + k);
        q = `len([${arr.join(", ")}]) natijasi?`;
        o = [`${len-1}`,`${len}`,`${len+1}`,`${arr[0]}`]; a = 1; e = `Ro'yxatda ${len} ta element bor.`;
      } else if (t === 8) {
        const n = 2 + (k % 5);
        q = `sorted([${n+2}, ${n}, ${n+1}]) natijasi?`;
        o = [`[${n}, ${n+1}, ${n+2}]`,`[${n+2}, ${n+1}, ${n}]`,"None",`[${n+2}, ${n}, ${n+1}]`]; a = 0; e = "sorted() o'sish tartibida saralaydi.";
      } else if (t === 9) {
        const v = k + 1;
        q = `t = (${v}, ${v+1}, ${v+2}); t[1] natijasi?`;
        o = [`${v}`,`${v+1}`,`${v+2}`,"TypeError"]; a = 1; e = "1-indeks ikkinchi elementni qaytaradi.";
      } else if (t === 10) {
        const v = k;
        q = `len({${v}, ${v}, ${v+1}, ${v+1}}) natijasi?`;
        o = ["4","3","2","1"]; a = 2; e = "Set takroriy elementlarni olib tashlaydi.";
      } else if (t === 11) {
        q = `d = {"a": ${k}}; d.get("yoq", 0) natijasi?`;
        o = ["None","0","KeyError",`${k}`]; a = 1; e = "Kalit topilmasa default (0) qaytadi.";
      } else if (t === 12) {
        const v = k + 2;
        q = `def f(x): return x + ${v} — f(3) natijasi?`;
        o = [`${v+2}`,`${v+3}`,`${v*3}`,"None"]; a = 1; e = `3 + ${v} = ${v+3}.`;
      } else if (t === 13) {
        const v = k + 1;
        q = `f = lambda x: x * ${v} — f(2) natijasi?`;
        o = [`${v+2}`,`${v*2}`,`${v}`,"None"]; a = 1; e = `2 * ${v} = ${v*2}.`;
      } else {
        const r = tp.rules[(k - 1) % tp.rules.length];
        if (k % 3 === 0) {
          q = `"${tp.title}" mavzusiga oid qaysi qoida TO'G'RI?`;
          o = [r, "Har qator oxirida ; qo'yish majburiy", "Bu Python 3 da olib tashlangan", "Faqat float bilan ishlaydi"]; a = 0; e = r;
        } else if (k % 3 === 1) {
          q = `"${tp.title}" bo'yicha qaysi ogohlantirish to'g'ri?`;
          o = ["Hech qanday cheklov yo'q", tp.mistake, "Izohlar dasturni sekinlashtiradi", "Faqat Windows'da ishlaydi"]; a = 1; e = tp.mistake;
        } else {
          q = `"${tp.title}" haqida qaysi ta'rif to'g'ri?`;
          o = [tp.what, "CSS ranglarini o'zgartirish", "HTML jadval yaratish", "OS qayta o'rnatish"]; a = 0; e = tp.what;
        }
      }
      bank.push({ t, q, o, a, e });
    }
  });
  // Takror savollarni va bir xil variantlarni tozalaymiz
  const seen = new Set();
  return bank.filter(x => {
    if (seen.has(x.t + x.q + x.o[x.a])) return false;
    seen.add(x.t + x.q + x.o[x.a]);
    const right = x.o[x.a], used = new Set([right]);
    x.o = x.o.map((v, i) => {
      if (i === x.a) return v;
      let n = Number(v);
      while (used.has(v)) v = String(++n);
      used.add(v);
      return v;
    });
    return true;
  });
}
const QUIZZES = buildQuizBank();
// Savolning doimiy identifikatori (server ham shu bilan tekshiradi)
const qid = q => q.id || [...(q.q + q.o.join("|"))].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7).toString(36);

// ==================== AMALIYOT ====================
// test — check.py ichida bajariladigan Python ifodasi: out (ekranga chiqqani), src (kod) va o'quvchi nomlari ko'rinadi
const TASKS = [
  { id:"d1", type:"debug", title:"1. Debug: input() va int()", desc:"Yoshga 1 qo'shganda TypeError chiqmasligi uchun input() ni int() ga o'tkazing.", start:`yosh = input("Yosh: ")\nprint(yosh + 1)`, hint:"yosh = int(input('Yosh: '))", sol:`yosh = int(input("Yosh: "))\nprint(yosh + 1)`, test:`"21" in out` },
  { id:"d2", type:"debug", title:"2. Debug: if tenglik va :", desc:"Tenglikni tekshirish va ikki nuqta (:) xatosini tuzating.", start:`x = 5\nif x = 5\n    print("Besh")`, hint:"== va qator oxirida : ishlating.", sol:`x = 5\nif x == 5:\n    print("Besh")`, test:`out.strip() == "Besh"` },
  { id:"d3", type:"debug", title:"3. Debug: sort() tuzog'i", desc:"Kod None chiqaryapti. Yangi saralangan list olish uchun sorted() ishlating.", start:`sonlar = [3, 1, 2]\nnatija = sonlar.sort()\nprint(natija)`, hint:"natija = sorted(sonlar)", sol:`sonlar = [3, 1, 2]\nnatija = sorted(sonlar)\nprint(natija)`, test:`out.strip() == "[1, 2, 3]"` },
  { id:"d4", type:"debug", title:"4. Debug: Dict KeyError", desc:"'city' kaliti yo'q. KeyError bermasdan o'qish uchun .get() ishlating.", start:`user = {"name": "Ali"}\nprint(user["city"])`, hint:`user.get("city", "Noma'lum")`, sol:`user = {"name": "Ali"}\nprint(user.get("city", "Noma'lum"))`, test:`".get(" in src and out.strip() != ""` },
  { id:"d5", type:"debug", title:"5. Debug: Bitta elementli tuple", desc:"t oddiy int bo'lib qoldi. Tuple bo'lishi uchun vergul qo'shing.", start:`t = (7)\nprint(type(t))`, hint:"t = (7,)", sol:`t = (7,)\nprint(type(t))`, test:`t == (7,)` },
  { id:"d6", type:"debug", title:"6. Debug: Bo'sh set yaratish", desc:"{} bo'sh dict yaratadi. Bo'sh set yaratadigan qiling.", start:`s = {}\nprint(type(s))`, hint:"s = set()", sol:`s = set()\nprint(type(s))`, test:`s == set() and type(s) is set` },
  { id:"d7", type:"debug", title:"7. Debug: OOP self", desc:"__init__ metodida self parametri tushib qolgan.", start:`class Kitob:\n    def __init__(nom):\n        self.nom = nom`, hint:"def __init__(self, nom):", sol:`class Kitob:\n    def __init__(self, nom):\n        self.nom = nom`, test:`Kitob("X").nom == "X"` },
  { id:"d8", type:"debug", title:"8. Debug: Funksiya return", desc:"Funksiya None qaytaryapti. Natijani return bilan qaytaring.", start:`def qosh(a, b):\n    c = a + b`, hint:"return c yoki return a + b", sol:`def qosh(a, b):\n    return a + b`, test:`qosh(2, 3) == 5 and qosh(-1, 1) == 0` },
  { id:"d9", type:"debug", title:"9. Debug: IndexError", desc:"Sikl ro'yxat chegarasidan chiqib ketyapti. Uchala mevani xatosiz chiqaring.", start:`mevalar = ["olma", "anor", "uzum"]\nfor i in range(4):\n    print(mevalar[i])`, hint:"range(len(mevalar)) yoki for m in mevalar:", sol:`mevalar = ["olma", "anor", "uzum"]\nfor m in mevalar:\n    print(m)`, test:`out.split() == ["olma", "anor", "uzum"]` },
  { id:"d10", type:"debug", title:"10. Debug: Default list", desc:"Default list chaqiruvlar orasida saqlanib qolyapti. Har chaqiruv yangi list bilan boshlansin.", start:`def qosh(x, royxat=[]):\n    royxat.append(x)\n    return royxat\n\nprint(qosh(1))\nprint(qosh(2))`, hint:"royxat=None qiling, ichida: if royxat is None: royxat = []", sol:`def qosh(x, royxat=None):\n    if royxat is None:\n        royxat = []\n    royxat.append(x)\n    return royxat\n\nprint(qosh(1))\nprint(qosh(2))`, test:`qosh(5) == [5] and qosh(6) == [6] and qosh(3, [1]) == [1, 3]` },

  { id:"s1", type:"solve", title:"1. Masala: Salomlashish", desc:"'ism' o'zgaruvchisi yaratib f-string bilan 'Salom, Ali!' chiqaring.", start:`ism = "Ali"\n# print() yozing\n`, hint:`print(f"Salom, {ism}!")`, sol:`ism = "Ali"\nprint(f"Salom, {ism}!")`, test:`out.strip() == "Salom, Ali!" and ("f'" in src or 'f"' in src)` },
  { id:"s2", type:"solve", title:"2. Masala: Matnni teskari qilish", desc:"slicing [::-1] bilan so'zni teskari chiqaring.", start:`soz = "python"\n`, hint:`print(soz[::-1])`, sol:`soz = "python"\nprint(soz[::-1])`, test:`out.strip() == "nohtyp"` },
  { id:"s3", type:"solve", title:"3. Masala: Juft sonlar (range)", desc:"for va range() bilan 2 dan 10 gacha juft sonlarni chiqaring.", start:`# for i in range(...)\n`, hint:`for i in range(2, 11, 2): print(i)`, sol:`for i in range(2, 11, 2):\n    print(i)`, test:`out.split() == ["2", "4", "6", "8", "10"]` },
  { id:"s4", type:"solve", title:"4. Masala: Ro'yxat yig'indisi", desc:"sum() funksiyasi bilan sonlar yig'indisini chiqaring.", start:`sonlar = [5, 10, 15]\n`, hint:`print(sum(sonlar))`, sol:`sonlar = [5, 10, 15]\nprint(sum(sonlar))`, test:`out.strip() == "30"` },
  { id:"s5", type:"solve", title:"5. Masala: List Comprehension", desc:"1 dan 5 gacha sonlarning kvadratlaridan list yarating.", start:`kv = \nprint(kv)`, hint:`kv = [x**2 for x in range(1, 6)]`, sol:`kv = [x**2 for x in range(1, 6)]\nprint(kv)`, test:`kv == [1, 4, 9, 16, 25]` },
  { id:"s6", type:"solve", title:"6. Masala: Kattasini topish", desc:"Ikkita son qabul qilib kattasini qaytaruvchi katta(a, b) yozing.", start:`def katta(a, b):\n    # kodingiz\n`, hint:`return a if a > b else b`, sol:`def katta(a, b):\n    return a if a > b else b`, test:`katta(3, 7) == 7 and katta(9, 2) == 9 and katta(4, 4) == 4` },
  { id:"s7", type:"solve", title:"7. Masala: Lambda kvadrat", desc:"Sonni kvadratga oshiruvchi lambda funksiya yozing.", start:`kv = lambda x: \nprint(kv(4))`, hint:`kv = lambda x: x ** 2`, sol:`kv = lambda x: x ** 2\nprint(kv(4))`, test:`kv(4) == 16 and kv(-3) == 9` },
  { id:"s8", type:"solve", title:"8. Masala: Magic __len__", desc:"Kitob classiga sahifalar sonini qaytaruvchi __len__ yozing.", start:`class Kitob:\n    def __init__(self, bet):\n        self.bet = bet\n`, hint:`def __len__(self): return self.bet`, sol:`class Kitob:\n    def __init__(self, bet):\n        self.bet = bet\n    def __len__(self):\n        return self.bet`, test:`len(Kitob(120)) == 120 and len(Kitob(7)) == 7` },
  { id:"s9", type:"solve", title:"9. Masala: FizzBuzz", desc:"fizzbuzz(n): 3 ga bo'linsa 'Fizz', 5 ga — 'Buzz', ikkalasiga — 'FizzBuzz', aks holda sonning o'zini matn qilib qaytaring.", start:`def fizzbuzz(n):\n    # kodingiz\n`, hint:"Avval n % 15 == 0 ni tekshiring, oxirida str(n) qaytaring", sol:`def fizzbuzz(n):\n    if n % 15 == 0:\n        return "FizzBuzz"\n    if n % 3 == 0:\n        return "Fizz"\n    if n % 5 == 0:\n        return "Buzz"\n    return str(n)`, test:`[fizzbuzz(i) for i in (1, 3, 5, 15, 30, 7)] == ["1", "Fizz", "Buzz", "FizzBuzz", "FizzBuzz", "7"]` },
  { id:"s10", type:"solve", title:"10. Masala: Palindrom", desc:"palindrom(soz): so'z teskarisiga o'qilganda ham bir xil bo'lsa True qaytaring. Katta-kichik harf farqi yo'q.", start:`def palindrom(soz):\n    # kodingiz\n`, hint:"soz = soz.lower(), keyin soz == soz[::-1]", sol:`def palindrom(soz):\n    soz = soz.lower()\n    return soz == soz[::-1]`, test:`palindrom("Kiyik") is True and palindrom("non") is True and palindrom("kitob") is False` },
  { id:"s11", type:"solve", title:"11. Masala: So'zlarni sanash", desc:"sana(matn): har bir so'z necha marta kelganini dict qilib qaytaring.", start:`def sana(matn):\n    # kodingiz\n`, hint:"matn.split() bo'yicha yuring: d[s] = d.get(s, 0) + 1", sol:`def sana(matn):\n    d = {}\n    for s in matn.split():\n        d[s] = d.get(s, 0) + 1\n    return d`, test:`sana("olma anor olma") == {"olma": 2, "anor": 1} and sana("") == {}` },
  { id:"s12", type:"solve", title:"12. Masala: Faktorial", desc:"faktorial(n): n! ni qaytaring. faktorial(0) = 1.", start:`def faktorial(n):\n    # kodingiz\n`, hint:"natija = 1, keyin for i in range(2, n + 1): natija *= i", sol:`def faktorial(n):\n    natija = 1\n    for i in range(2, n + 1):\n        natija *= i\n    return natija`, test:`[faktorial(i) for i in (0, 1, 5, 7)] == [1, 1, 120, 5040]` },
  { id:"s13", type:"solve", title:"13. Masala: Xavfsiz bo'lish", desc:"bol(a, b): a / b ni qaytaring. b nol bo'lsa dastur yiqilmasin, None qaytsin.", start:`def bol(a, b):\n    # kodingiz\n`, hint:"try: return a / b, except ZeroDivisionError: return None", sol:`def bol(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None`, test:`bol(10, 2) == 5 and bol(1, 0) is None and bol(0, 5) == 0 and "return" in src` },
  { id:"s14", type:"solve", title:"14. Masala: Bank hisobi", desc:"Hisob classi: balans 0 dan boshlanadi, kirim(x) qo'shadi, chiqim(x) ayiradi. Pul yetmasa chiqim() ValueError chiqarsin.", start:`class Hisob:\n    def __init__(self):\n        self.balans = 0\n`, hint:"chiqim ichida: if x > self.balans: raise ValueError('Pul yetarli emas')", sol:`class Hisob:\n    def __init__(self):\n        self.balans = 0\n    def kirim(self, x):\n        self.balans += x\n    def chiqim(self, x):\n        if x > self.balans:\n            raise ValueError("Pul yetarli emas")\n        self.balans -= x`, test:`[h := Hisob(), h.kirim(100), h.chiqim(30)] and h.balans == 70 and raises(ValueError, h.chiqim, 500) and h.balans == 70` }
];

if (typeof module !== "undefined") module.exports = { TOPICS, QUIZZES, TASKS, qid };
