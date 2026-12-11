# OA Swipe

> Swipuj karty s nápady na třídní akce a jídla a na konci uvidíš svoje „matche“: věci, které tě opravdu baví.

Aplikaci vymyslela třída (nápad #3), analýzu napsal Claude a schválil Václav.

## Pro koho

Studenti obchodní akademie na mobilu, kteří si o přestávce chtějí rychle a zábavně ujasnit, kam na výlet, co k jídlu nebo jakou akci by chtěli. Hodnotí se nápady, ne spolužáci.

## Co umí první verze

1. **Swipovací karty:** Na kartě je emoji, název a krátký popis, třeba „🎳 Bowling“ nebo „🍕 Pizza den“. Kartu odsuneš prstem doleva (ne) nebo doprava (ano) a karta přitom plynule odletí.
2. **Tlačítka ❌ a 💚:** Pod kartou jsou dvě velká tlačítka, se kterými jde hodnotit i bez swipování.
3. **Tři balíčky karet:** Na začátku si vybereš balíček: Třídní výlet, Jídlo nebo Akce ve škole. V každém je asi 10 připravených karet.
4. **Přehled matchů:** Po poslední kartě se objeví seznam všeho, co jsi poslal doprava, a tlačítko „Hrát znovu“.
5. **Uložení v telefonu:** Matche z každého balíčku zůstanou uložené i po zavření prohlížeče.
6. **Přezdívka:** Na úvodu můžeš zadat nepovinnou přezdívku (max. 20 znaků) a vybrat jedno ze 6 emoji. Přehled se pak jmenuje třeba „Matche hráče 🦊 Kuba“. Ukládá se jen v telefonu pod klíčem „oaswipe-nick“, žádné osobní údaje ani profily.
7. **It's a match!:** Když kartu pošleš doprava (swipem, 💚 nebo šipkou →), na zhruba 1 sekundu vyskočí nápis „It's a match! 🎉“ s emoji a názvem karty a sám zmizí. Při swipu doleva se nic neukáže.

## Obrazovky

- Úvod s názvem OA Swipe a výběrem balíčku
- Swipovací obrazovka s kartou, počítadlem (např. 3/10) a tlačítky ❌ 💚
- Přehled matchů s tlačítky Hrát znovu a Zpět na balíčky

## Data

V localStorage pod klíčem „oaswipe-matches“ je uložený objekt, kde každý balíček má seznam ID karet, které uživatel dal doprava. Karty samotné jsou napevno v kódu.

## Co v první verzi nebude

- Profily, fotky ani hodnocení skutečných lidí
- Přihlašování a sdílení výsledků mezi telefony
- Chat a zprávy
- Vlastní karty od uživatelů
- Hlasování celé třídy dohromady

## Co ověří testy

- Swipe doprava přidá kartu do matchů, swipe doleva ne
- Po poslední kartě se zobrazí přehled matchů
- Matche se uloží do localStorage a po načtení stránky jsou zpátky
- Hrát znovu vynuluje počítadlo a začne od první karty balíčku
- Každý balíček má své vlastní matche, které se nemíchají

## Nápady na později

- Přidávání vlastních karet, třeba nápadu na výlet, přímo v aplikaci
- Kód pro sdílení výsledku: zkopíruješ text se svými matchi a pošleš ho do třídní skupiny
- Super like ⭐ pro jednu kartu, která se pak v přehledu ukáže nahoře

## Technika

Vite + TypeScript bez frameworku, testy ve Vitestu. Data jen v `localStorage`, žádný server.
